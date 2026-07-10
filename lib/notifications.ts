import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Notifications from "expo-notifications";

const IS_EXPO_GO =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (IS_EXPO_GO) {
    console.log(
      "[Notifications] Skipped — not supported in Expo Go. Will work in APK build.",
    );
    return false;
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleDailyReminder(hour = 6): Promise<boolean> {
  if (IS_EXPO_GO) return false;
  await cancelDailyReminder();
  const granted = await requestNotificationPermission();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Rhythm established.",
      body: "5 minutes carved out. Your session is ready.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
    },
  });

  return true;
}

export async function cancelDailyReminder(): Promise<void> {
  if (IS_EXPO_GO) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledReminders() {
  if (IS_EXPO_GO) return [];
  return Notifications.getAllScheduledNotificationsAsync();
}
