"use client";

import { useSyncExternalStore } from "react";

const SW_URL = "/sw.js";

export type PushPermission = NotificationPermission | "unsupported";

function isSupported(): boolean {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

const noopSubscribe = () => () => {};

export function usePushSupported(): boolean | null {
  return useSyncExternalStore(noopSubscribe, isSupported, () => null);
}

const permissionListeners = new Set<() => void>();

/** Chamar após Notification.requestPermission para atualizar quem lê a permissão. */
export function notifyPermissionChange(): void {
  permissionListeners.forEach((listener) => listener());
}

function subscribePermission(listener: () => void): () => void {
  permissionListeners.add(listener);
  window.addEventListener("focus", listener);
  document.addEventListener("visibilitychange", listener);

  return () => {
    permissionListeners.delete(listener);
    window.removeEventListener("focus", listener);
    document.removeEventListener("visibilitychange", listener);
  };
}

function readPermission(): PushPermission {
  return isSupported() ? Notification.permission : "unsupported";
}

export function usePushPermission(): PushPermission | null {
  return useSyncExternalStore(subscribePermission, readPermission, () => null);
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const padded = value + "=".repeat((4 - (value.length % 4)) % 4);
  const raw = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function getOrRegisterWorker(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration();
  if (!existing) {
    await navigator.serviceWorker.register(SW_URL, { scope: "/" });
  }
  return navigator.serviceWorker.ready;
}

export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function subscribeDevice(publicKey: string): Promise<PushSubscription> {
  const registration = await getOrRegisterWorker();
  const existing = await registration.pushManager.getSubscription();
  if (existing) return existing;

  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: base64UrlToBytes(publicKey),
  });
}
