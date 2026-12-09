/**
 * Stores externas (para `useSyncExternalStore`) do convite de instalação.
 * O listener de `beforeinstallprompt` é registrado na carga do módulo porque o
 * evento pode disparar antes de o componente montar.
 */

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Listener = () => void;

const DISMISS_KEY = "fp-install-prompt-dismissed-at";
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const STANDALONE_QUERY = "(display-mode: standalone)";

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<Listener>();
const dismissListeners = new Set<Listener>();

function notify(listeners: Set<Listener>) {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify(promptListeners);
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify(promptListeners);
  });
}

export const installPromptStore = {
  subscribe(listener: Listener) {
    promptListeners.add(listener);
    return () => promptListeners.delete(listener);
  },
  getSnapshot: () => deferredPrompt,
  getServerSnapshot: () => null,
  consume() {
    deferredPrompt = null;
    notify(promptListeners);
  },
};

export const standaloneStore = {
  subscribe(listener: Listener) {
    const media = window.matchMedia(STANDALONE_QUERY);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  },
  getSnapshot() {
    const iosStandalone = (navigator as Navigator & { standalone?: boolean })
      .standalone;
    return window.matchMedia(STANDALONE_QUERY).matches || iosStandalone === true;
  },
  // No servidor assume instalado para não exibir o convite antes da hidratação.
  getServerSnapshot: () => true,
};

let dismissedThisSession = false;

function readDismissed() {
  if (dismissedThisSession) return true;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    const at = raw ? Number(raw) : 0;
    return Number.isFinite(at) && Date.now() - at < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

export const dismissStore = {
  subscribe(listener: Listener) {
    dismissListeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      dismissListeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  },
  getSnapshot: readDismissed,
  getServerSnapshot: () => true,
  dismiss() {
    dismissedThisSession = true;
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Modo privado sem storage: o convite some só nesta sessão.
    }
    notify(dismissListeners);
  },
};

export const iosStore = {
  subscribe: () => () => {},
  getSnapshot() {
    const ua = navigator.userAgent;
    const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    return /iPad|iPhone|iPod/.test(ua) || iPadOs;
  },
  getServerSnapshot: () => false,
};
