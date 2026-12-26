/** Geräte-Funktionen der iPhone-App. Wird nur im Build „ios“ geladen (siehe main.tsx), nie in der Web-App. */
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { setNative } from "../core/native";

/** Feste Nummer: eine neue Uhrzeit ersetzt die alte Erinnerung. */
const REMINDER_ID = 1;
const still = () => undefined;

async function clearReminder(): Promise<void> {
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
}

export function installIos(): void {
  setNative({
    haptic(kind) {
      const done = kind === "move" ? Haptics.impact({ style: ImpactStyle.Light })
        : Haptics.notification({ type: kind === "error" ? NotificationType.Warning : NotificationType.Success });
      void done.catch(still);
    },
    async setReminder(time) {
      // Erst fragen, wenn jemand die Erinnerung selbst einschaltet (Apple-Richtlinie 4.5.4: Mitteilungen sind freiwillig).
      const { display } = await LocalNotifications.requestPermissions();
      if (display !== "granted") return false;
      const [hour, minute] = time.split(":").map(Number);
      await clearReminder();
      await LocalNotifications.schedule({
        notifications: [{
          id: REMINDER_ID, title: "Zeit für ein paar Karten", body: "Gambi wartet am Brett. Dauert nur ein paar Minuten.",
          schedule: { on: { hour, minute }, allowWhileIdle: true },
        }],
      });
      return true;
    },
    clearReminder,
  });
}
