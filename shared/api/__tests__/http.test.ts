jest.mock("expo-secure-store", () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: "whenUnlockedThisDeviceOnly",
  setItemAsync: jest.fn(async () => undefined),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => undefined),
}));

import * as SecureStore from "expo-secure-store";

type Http = typeof import("../http");
type TokenStore = typeof import("@/shared/auth/tokenStore");

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as Response;

const loadModules = (): { http: Http; tokenStore: TokenStore } => {
  let modules!: { http: Http; tokenStore: TokenStore };

  jest.isolateModules(() => {
    modules = {
      http: require("../http"),
      tokenStore: require("@/shared/auth/tokenStore"),
    };
  });

  return modules;
};

const fetchMock = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
  global.fetch = fetchMock as unknown as typeof fetch;
});

describe("request", () => {
  it("anexa o access token em memória como Bearer", async () => {
    const { http, tokenStore } = loadModules();
    tokenStore.setAccessToken("access-1");
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { ok: true }));

    await http.request("/api/ping");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer access-1");
  });

  it("não manda Bearer nem tenta refresh quando auth: false", async () => {
    const { http, tokenStore } = loadModules();
    tokenStore.setAccessToken("access-1");
    fetchMock.mockResolvedValueOnce(jsonResponse(401, null));

    await expect(http.request("/api/auth/login", { auth: false })).rejects.toBeInstanceOf(
      http.ApiError,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("no 401 faz refresh, guarda o token rotacionado e repete a requisição", async () => {
    const { http, tokenStore } = loadModules();
    tokenStore.setAccessToken("expirado");
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue("refresh-antigo");

    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, null))
      .mockResolvedValueOnce(
        jsonResponse(200, { accessToken: "access-2", refreshToken: "refresh-novo" }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

    await expect(http.request("/api/ping")).resolves.toEqual({ ok: true });

    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      refreshToken: "refresh-antigo",
    });
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      "medora.session.refreshToken",
      "refresh-novo",
      expect.anything(),
    );
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe("Bearer access-2");
  });

  it("dispara um único refresh para requisições concorrentes que tomam 401", async () => {
    const { http, tokenStore } = loadModules();
    tokenStore.setAccessToken("expirado");
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue("refresh-antigo");

    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.endsWith(http.REFRESH_PATH)) {
        return jsonResponse(200, { accessToken: "access-2", refreshToken: "refresh-novo" });
      }

      const headers = init.headers as Record<string, string>;

      return headers.Authorization === "Bearer access-2"
        ? jsonResponse(200, { ok: true })
        : jsonResponse(401, null);
    });

    await Promise.all([http.request("/api/a"), http.request("/api/b")]);

    const refreshCalls = fetchMock.mock.calls.filter(([url]: [string]) =>
      url.endsWith(http.REFRESH_PATH),
    );

    expect(refreshCalls).toHaveLength(1);
  });

  it("quando o refresh falha, limpa a sessão e avisa o handler", async () => {
    const { http, tokenStore } = loadModules();
    tokenStore.setAccessToken("expirado");
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue("refresh-invalido");

    const onExpired = jest.fn();
    http.setSessionExpiredHandler(onExpired);

    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, null))
      .mockResolvedValueOnce(jsonResponse(401, null));

    await expect(http.request("/api/ping")).rejects.toMatchObject({ status: 401 });

    expect(tokenStore.getAccessToken()).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      "medora.session.refreshToken",
      expect.anything(),
    );
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it("não tenta refresh se não houver refresh token guardado", async () => {
    const { http } = loadModules();
    fetchMock.mockResolvedValueOnce(jsonResponse(401, null));

    await expect(http.request("/api/ping")).rejects.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
