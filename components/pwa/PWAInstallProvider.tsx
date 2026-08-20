"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface BeforeInstallPromptEvent
  extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

interface PWAInstallContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  install: () => Promise<void>;
}

const PWAInstallContext =
  createContext<PWAInstallContextValue | null>(
    null,
  );

export function PWAInstallProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [
    installPrompt,
    setInstallPrompt,
  ] =
    useState<BeforeInstallPromptEvent | null>(
      null,
    );

  const [
    isInstalled,
    setIsInstalled,
  ] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (
      event: Event,
    ) => {
      event.preventDefault();

      setInstallPrompt(
        event as BeforeInstallPromptEvent,
      );
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
    };

    const checkStandaloneMode = () => {
      const standalone =
        window.matchMedia(
          "(display-mode: standalone)",
        ).matches;

      const iosStandalone =
        "standalone" in window.navigator &&
        (
          window.navigator as Navigator & {
            standalone?: boolean;
          }
        ).standalone === true;

      setIsInstalled(
        standalone || iosStandalone,
      );
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    window.addEventListener(
      "appinstalled",
      handleAppInstalled,
    );

    checkStandaloneMode();

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled,
      );
    };
  }, []);

  const install = async () => {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();

    const result =
      await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const value = useMemo(
    () => ({
      canInstall:
        installPrompt !== null &&
        !isInstalled,
      isInstalled,
      install,
    }),
    [installPrompt, isInstalled],
  );

  return (
    <PWAInstallContext.Provider
      value={value}
    >
      {children}
    </PWAInstallContext.Provider>
  );
}

export function usePWAInstall() {
  const context = useContext(
    PWAInstallContext,
  );

  if (!context) {
    throw new Error(
      "usePWAInstall must be used inside PWAInstallProvider",
    );
  }

  return context;
}