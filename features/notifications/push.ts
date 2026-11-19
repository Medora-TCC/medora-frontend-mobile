import { registerPushDevice, unregisterPushDevice } from "@/features/home/api/notifications";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import i18n from "i18next";
import { Platform } from "react-native";

type PushPlatform = "android" | "ios";

// Push de verdade só no APK/IPA em aparelho físico: o Expo Go (SDK 53+) e a web não recebem.
// Nesses casos o app segue normal e os avisos continuam no sino.
export const isPushSupported = () =>
  (Platform.OS === "android" || Platform.OS === "ios") &&
  Device.isDevice &&
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

// carregado só onde funciona, para o Expo Go não reclamar do módulo
const loadNotifications = () => import("expo-notifications");

// token deste celular na conta logada; o logout usa para tirar o celular do push
let registered: { token: string; platform: PushPlatform } | null = null;

export async function configurePushPresentation(): Promise<void> {
  if (!isPushSupported()) return;
  const Notifications = await loadNotifications();

  // com o app aberto o aviso também aparece no topo
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    // o servidor manda channelId "default"
    await Notifications.setNotificationChannelAsync("default", {
      // nome que aparece nas configurações de notificação do Android
      name: i18n.t("common:notifications.channel"),
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

/**
 * Pede permissão (uma vez; se o paciente recusar, não insiste) e cadastra o celular na conta.
 * O texto do push aparece na tela bloqueada, por isso o servidor não manda especialidade nem motivo (LGPD, art. 11).
 */
export async function registerForPush(): Promise<void> {
  if (!isPushSupported()) return;
  const Notifications = await loadNotifications();

  const current = await Notifications.getPermissionsAsync();
  const permission = current.granted || !current.canAskAgain ? current : await Notifications.requestPermissionsAsync();
  if (!permission.granted) return;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  const platform = Platform.OS as PushPlatform;

  await registerPushDevice(token, platform);
  registered = { token, platform };
}

// chamado antes do logout, enquanto o token de acesso ainda vale
export async function unregisterFromPush(): Promise<void> {
  if (!registered) return;
  const { token, platform } = registered;
  registered = null;
  await unregisterPushDevice(token, platform);
}

// ao tocar no aviso, abre a consulta; sem consulta, o início
export async function listenPushTaps(open: (appointmentId: string | undefined) => void): Promise<() => void> {
  if (!isPushSupported()) return () => {};
  const Notifications = await loadNotifications();

  const read = (response: { notification: { request: { content: { data?: Record<string, unknown> } } } }) => {
    const id = response.notification.request.content.data?.appointmentId;
    open(id == null ? undefined : String(id));
  };

  // o app aberto pelo toque, estando fechado
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    read(last);
    Notifications.clearLastNotificationResponse();
  }

  const subscription = Notifications.addNotificationResponseReceivedListener(read);
  return () => subscription.remove();
}
