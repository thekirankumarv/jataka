import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
let offer: InstallEvent | null = null;

/** Starts offline support and keeps the browser's install offer for later. Runs once, when the app opens. */
export function preparePwa() {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    offer = e as InstallEvent;
    dispatchEvent(new Event("installable"));
  });
  if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
}

/** Shown only where the browser offers to install. */
export function InstallApp() {
  const [ready, setReady] = useState(!!offer);
  useEffect(() => {
    const show = () => setReady(true);
    addEventListener("installable", show);
    return () => removeEventListener("installable", show);
  }, []);
  if (!ready) return null;
  return (
    <button
      type="button"
      className="link"
      onClick={() => {
        offer?.prompt().catch(() => {});
        offer = null;
        setReady(false);
      }}
    >
      {t("Install as an app")}
    </button>
  );
}
