import { createContext, useContext } from "react";

// O Zupt instalável (fonte da verdade, seção 8, Etapa 8).

/** What Chrome hands over when the phone can install the app. */
export type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallValue = {
  /** True when the app was opened from its icon on the phone. */
  installed: boolean;
  /** Opens the phone's install window; false when the phone does not offer one. */
  install: () => Promise<boolean>;
};

export const InstallContext = createContext<InstallValue>({
  installed: false,
  install: async () => false,
});

/** Whether the app is installed, and how to open the phone's install window. */
export function useInstallApp() {
  return useContext(InstallContext);
}
