const mockSecureStore = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: "whenUnlockedThisDeviceOnly",
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStore.set(key, value);
  }),
  getItemAsync: jest.fn(async (key: string) => mockSecureStore.get(key) ?? null),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStore.delete(key);
  }),
}));

type Modules = {
  auth: typeof import("../auth");
  mfa: typeof import("../mfa");
  mfaSession: typeof import("@/features/auth/state/mfaSession");
  tokenStore: typeof import("@/shared/auth/tokenStore");
  storage: typeof import("@/shared/auth/secureTokenStorage");
};

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === null) throw new Error("no body");
      return body;
    },
  }) as unknown as Response;

const loadModules = (): Modules => {
  let modules!: Modules;

  jest.isolateModules(() => {
    modules = {
      auth: require("../auth"),
      mfa: require("../mfa"),
      mfaSession: require("@/features/auth/state/mfaSession"),
      tokenStore: require("@/shared/auth/tokenStore"),
      storage: require("@/shared/auth/secureTokenStorage"),
    };
  });

  return modules;
};

const fetchMock = jest.fn();

const authHeaderOf = (callIndex: number) =>
  fetchMock.mock.calls[callIndex][1].headers.Authorization;

const bodyOf = (callIndex: number) => JSON.parse(fetchMock.mock.calls[callIndex][1].body);

beforeEach(() => {
  jest.clearAllMocks();
  mockSecureStore.clear();
  global.fetch = fetchMock as unknown as typeof fetch;
});

describe("login", () => {
  it("nunca manda cookies: toda credencial vai em header ou corpo", async () => {
    const { auth } = loadModules();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { accessToken: "access-1", refreshToken: "refresh-1" }),
    );

    await auth.login({ email: "a@b.com", password: "x" });

    expect(fetchMock.mock.calls[0][1].credentials).toBe("omit");
  });

  it("manda o trusted device guardado como deviceId", async () => {
    const { auth, storage } = loadModules();
    await storage.saveTrustedDeviceToken("device-abc");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { accessToken: "access-1", refreshToken: "refresh-1" }),
    );

    await auth.login({ email: "a@b.com", password: "x" });

    expect(bodyOf(0)).toEqual({ email: "a@b.com", password: "x", deviceId: "device-abc" });
  });

  it("omite deviceId quando o aparelho ainda não é confiável", async () => {
    const { auth } = loadModules();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { accessToken: "access-1", refreshToken: "refresh-1" }),
    );

    await auth.login({ email: "a@b.com", password: "x" });

    expect(bodyOf(0)).not.toHaveProperty("deviceId");
  });

  it("no 403 mfa_required guarda o token intermediário e sinaliza o MFA", async () => {
    const { auth, mfaSession } = loadModules();

    fetchMock.mockResolvedValueOnce(
      jsonResponse(403, { type: "mfa_required", mfa_token: "mfa-token-1" }),
    );

    await expect(auth.login({ email: "a@b.com", password: "x" })).resolves.toEqual({
      kind: "mfaRequired",
    });

    expect(mfaSession.getMfaToken()).toBe("mfa-token-1");
  });

  it("trata mfa_required sem mfa_token como falha, não como MFA", async () => {
    const { auth, mfaSession } = loadModules();

    fetchMock.mockResolvedValueOnce(jsonResponse(403, { type: "mfa_required" }));

    await expect(auth.login({ email: "a@b.com", password: "x" })).rejects.toMatchObject({
      status: 403,
    });

    expect(mfaSession.getMfaToken()).toBeNull();
  });
});

describe("initiateMfa", () => {
  it("usa o token intermediário como Bearer", async () => {
    const { mfa, mfaSession } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { useAuthenticationApp: false, sentTo: "a@b.com" }),
    );

    await expect(mfa.initiateMfa()).resolves.toEqual({
      useAuthenticationApp: false,
      sentTo: "a@b.com",
    });

    expect(authHeaderOf(0)).toBe("Bearer mfa-token-1");
  });

  it("falha na hora se não houver token intermediário", async () => {
    const { mfa } = loadModules();

    await expect(mfa.initiateMfa()).rejects.toBeInstanceOf(mfa.MfaSessionExpiredError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("verifyMfa", () => {
  it("persiste a sessão devolvida no corpo e descarta o token intermediário", async () => {
    const { mfa, mfaSession, tokenStore, storage } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        accessToken: "access-2",
        refreshToken: "refresh-2",
        trustedDeviceToken: null,
      }),
    );

    await mfa.verifyMfa("123456", false);

    expect(tokenStore.getAccessToken()).toBe("access-2");
    await expect(storage.readRefreshToken()).resolves.toBe("refresh-2");
    expect(mfaSession.getMfaToken()).toBeNull();
  });

  it("guarda o trusted device devolvido no corpo quando o usuário pede para lembrar", async () => {
    const { mfa, mfaSession, storage } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        accessToken: "access-2",
        refreshToken: "refresh-2",
        trustedDeviceToken: "device-xyz",
      }),
    );

    await mfa.verifyMfa("123456", true);

    expect(bodyOf(0)).toEqual({ code: "123456", rememberDevice: true });
    await expect(storage.readTrustedDeviceToken()).resolves.toBe("device-xyz");
  });

  it("apaga o trusted device antigo quando o usuário não pede para lembrar", async () => {
    const { mfa, mfaSession, storage } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");
    await storage.saveTrustedDeviceToken("device-antigo");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        accessToken: "access-2",
        refreshToken: "refresh-2",
        trustedDeviceToken: null,
      }),
    );

    await mfa.verifyMfa("123456", false);

    await expect(storage.readTrustedDeviceToken()).resolves.toBeNull();
  });

  it("401 com corpo é código errado, e mantém a sessão de MFA viva", async () => {
    const { mfa, mfaSession } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");

    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, { title: "Acesso negado", status: 401 }),
    );

    await expect(mfa.verifyMfa("000000", false)).rejects.toMatchObject({ status: 401 });
    expect(mfaSession.getMfaToken()).toBe("mfa-token-1");
  });

  it("401 sem corpo é sessão de MFA expirada, e descarta o token", async () => {
    const { mfa, mfaSession } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");

    fetchMock.mockResolvedValueOnce(jsonResponse(401, null));

    await expect(mfa.verifyMfa("123456", false)).rejects.toBeInstanceOf(
      mfa.MfaSessionExpiredError,
    );
    expect(mfaSession.getMfaToken()).toBeNull();
  });

  it("não tenta refresh quando o Bearer é o token de MFA", async () => {
    const { mfa, mfaSession, storage } = loadModules();
    mfaSession.setMfaToken("mfa-token-1");
    await storage.saveRefreshToken("refresh-existente");

    fetchMock.mockResolvedValueOnce(jsonResponse(401, { title: "Acesso negado" }));

    await expect(mfa.verifyMfa("000000", false)).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
