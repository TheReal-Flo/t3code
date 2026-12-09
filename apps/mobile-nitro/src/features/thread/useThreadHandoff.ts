import type { ScopedThreadRef } from "@t3tools/contracts";
import { THREAD_HANDOFF_ACTIVITY_TYPE } from "@t3tools/shared/promptLinks";
import { hostedThreadLink } from "@t3tools/shared/threadLinks";
import { useEffect } from "react";

import { t3Platform } from "../../platform/native.ts";

let offered: string | null = null;

/** Offers the thread to the user's Mac through Apple Handoff while `threadRef` is set. */
export function useThreadHandoff(threadRef: ScopedThreadRef | null): void {
  const url = threadRef === null ? null : hostedThreadLink(threadRef);
  useEffect(() => {
    if (url === null) return;
    offered = url;
    t3Platform().setHandoffActivity(THREAD_HANDOFF_ACTIVITY_TYPE, url);
    return () => {
      // A thread focused before this one blurred already holds the offer.
      if (offered !== url) return;
      offered = null;
      t3Platform().setHandoffActivity(THREAD_HANDOFF_ACTIVITY_TYPE, undefined);
    };
  }, [url]);
}
