/** Geräte-Funktionen der iPhone-App. Wird nur im Build „ios“ geladen (siehe main.tsx), nie in der Web-App. */
import { registerPlugin } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { setNative } from "../core/native";

/** Feste Nummer: eine neue Uhrzeit ersetzt die alte Erinnerung. */
const REMINDER_ID = 1;
const still = () => undefined;

/** Eigenes Plugin der App: ios/App/App/KontoPlugin.swift. */
const Konto = registerPlugin<{
  apple(o: { nonce: string }): Promise<{ idToken: string; code: string }>;
  web(o: { url: string }): Promise<{ url: string }>;
  lesen(): Promise<{ wert: string }>;
  schreiben(o: { wert: string }): Promise<void>;
  bewerten(): Promise<void>;
}>("Konto");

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
    askReview: () => void Konto.bewerten().catch(still),
    appleLogin: nonce => Konto.apple({ nonce }),
    webLogin: async url => (await Konto.web({ url })).url,
    vault: {
      get: async () => (await Konto.lesen()).wert || null,
      set: value => Konto.schreiben({ wert: value ?? "" }),
    },
  });
}
