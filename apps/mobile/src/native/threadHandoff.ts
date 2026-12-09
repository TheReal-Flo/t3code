import type { ScopedThreadRef } from "@t3tools/contracts";
import { THREAD_HANDOFF_ACTIVITY_TYPE } from "@t3tools/shared/promptLinks";
import { hostedThreadLink } from "@t3tools/shared/threadLinks";
import { requireOptionalNativeModule } from "expo";
import { useEffect } from "react";
import { Platform } from "react-native";

interface ThreadHandoffControls {
  setThreadHandoff?(type: string, url: string): Promise<void>;
  clearThreadHandoff?(url: string): Promise<void>;
}

const native =
  Platform.OS === "ios"
    ? requireOptionalNativeModule<ThreadHandoffControls>("T3NativeControls")
    : null;

/** Offers the thread to the user's Mac through Apple Handoff while `threadRef` is set. */
export function useThreadHandoff(threadRef: ScopedThreadRef | null): void {
  const url = threadRef === null ? null : hostedThreadLink(threadRef);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- mirrors the open thread into the iOS Handoff activity
  useEffect(() => {
    if (url === null || !native?.setThreadHandoff) return;
    void native.setThreadHandoff(THREAD_HANDOFF_ACTIVITY_TYPE, url).catch(() => undefined);
    return () => void native.clearThreadHandoff?.(url).catch(() => undefined);
  }, [url]);
}
