// Browser pop-up notifications (web push). They work on https and on
// http://localhost; browsers refuse them on plain http addresses.
import { api } from "./api";

export type PushState = "unsupported" | "default" | "granted" | "denied";

export const pushState = (): PushState => {
  if (typeof window === "undefined" || !window.isSecureContext) return "unsupported";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  return Notification.permission;
};

// In development the worker is registered for push only, so it never serves a
// cached file over a code change.
const WORKER_URL = process.env.NODE_ENV === "production" ? "/sw.js" : "/sw.js?dev=1";

const keyBytes = (base64url: string) => {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(base64url.length / 4) * 4, "=");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
};

const sameKey = (current: ArrayBuffer | null, wanted: Uint8Array) => {
  if (!current) return true;
  const a = new Uint8Array(current);
  return a.length === wanted.length && a.every((v, i) => v === wanted[i]);
};

// Registers this browser with the server for the signed-in person. Safe to call
// again: it moves an existing subscription to whoever is signed in now.
export async function subscribePush(): Promise<void> {
  await navigator.serviceWorker.register(WORKER_URL, { scope: "/" });
  const registration = await navigator.serviceWorker.ready;
  const { publicKey } = await api.pushKey();
  const applicationServerKey = keyBytes(publicKey);

  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !sameKey(subscription.options.applicationServerKey, applicationServerKey)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ||= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
  await api.pushSubscribe(subscription.toJSON());
}

// Must run from a click: browsers only show the permission question then.
export async function enablePush(): Promise<PushState> {
  if (pushState() === "unsupported") return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission === "granted") await subscribePush();
  return permission;
}

// On logout, so the next person on this computer doesn't get these pop-ups.
export async function disablePush(): Promise<void> {
  if (pushState() === "unsupported") return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  await api.pushUnsubscribe(subscription.endpoint).catch(() => {});
  await subscription.unsubscribe();
}

// Calls `onArrive` when a notification reaches an open tab.
export function onPushMessage(onArrive: () => void): () => void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return () => {};
  const listener = (event: MessageEvent) => {
    if (event.data?.type === "notification") onArrive();
  };
  navigator.serviceWorker.addEventListener("message", listener);
  return () => navigator.serviceWorker.removeEventListener("message", listener);
}
