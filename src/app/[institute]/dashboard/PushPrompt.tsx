"use client";

import { useEffect, useState } from "react";
import { enablePush, pushState, PushState, subscribePush } from "@/lib/push";
import adminStyles from "./admin/admin.module.css";
import styles from "./push.module.css";

const DISMISS_KEY = "push-prompt-dismissed";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

const recentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return !!at && Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
};

const FAILED = "Could not turn on pop-ups. Check your connection and try again.";

// A strip asking to turn on pop-up notifications. Shown until answered; once the
// browser has permission it just keeps the subscription up to date.
export default function PushPrompt({ userId }: { userId: string }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const state = pushState();
    if (state === "granted") subscribePush().catch(() => {});
    setShow(state === "default" && !recentlyDismissed());
  }, [userId]);

  if (!show) return null;

  const turnOn = async () => {
    setBusy(true);
    setError("");
    try {
      const state = await enablePush();
      if (state !== "default") setShow(false);
    } catch {
      setError(FAILED);
    } finally {
      setBusy(false);
    }
  };

  const later = () => {
    setShow(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // private mode: it simply asks again next visit
    }
  };

  return (
    <div className={styles.banner} role="region" aria-label="Pop-up notifications">
      <div className={styles.text}>
        <strong>Turn on pop-up notifications</strong>
        <span>Get class reminders, new videos, messages and results on this device, even when this tab is closed.</span>
        {error && <span className={adminStyles.messageError}>{error}</span>}
      </div>
      <div className={styles.actions}>
        <button type="button" className={adminStyles.primaryButton} onClick={turnOn} disabled={busy}>
          {busy ? "Turning on…" : "Turn on"}
        </button>
        <button type="button" className={adminStyles.smallButton} onClick={later}>
          Not now
        </button>
      </div>
    </div>
  );
}

// The same switch, always available on the Notifications page.
export function PushStatus() {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setState(pushState());
  }, []);

  if (!state) return null;

  const turnOn = async () => {
    setBusy(true);
    setError("");
    try {
      setState(await enablePush());
    } catch {
      setError(FAILED);
    } finally {
      setBusy(false);
    }
  };

  return (
    <p className={styles.status}>
      {state === "granted" && "Pop-up notifications are on for this browser."}
      {state === "denied" &&
        "Pop-up notifications are blocked. Click the icon left of the web address, allow Notifications, then reload the page."}
      {state === "unsupported" &&
        "This browser can't show pop-up notifications here. Use Chrome on the https address (on iPhone, add the app to the Home Screen first)."}
      {state === "default" && (
        <>
          Pop-up notifications are off.{" "}
          <button type="button" className={adminStyles.smallButton} onClick={turnOn} disabled={busy}>
            {busy ? "Turning on…" : "Turn on"}
          </button>
        </>
      )}
      {error && <span className={adminStyles.messageError}> {error}</span>}
    </p>
  );
}
