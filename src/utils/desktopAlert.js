// Alerts of the operating system. Browsers offer them only on https pages and on localhost.

const isSupported = () => "Notification" in globalThis && globalThis.isSecureContext;

// "granted", "denied", "default" (not asked yet) or "unsupported".
export const desktopAlertState = () => (isSupported() ? Notification.permission : "unsupported");

// Browsers show the question only after a click.
export const askForDesktopAlerts = () => Notification.requestPermission();

export function showDesktopAlert({ title, body, tag, onClick }) {
  if (desktopAlertState() !== "granted") return;
  try {
    const alert = new Notification(title, { body, tag, icon: "/favicon.svg" });
    alert.onclick = () => {
      window.focus();
      alert.close();
      onClick();
    };
  } catch {
    // Chrome on Android offers this only to service workers. The alert in the app is enough there.
  }
}
