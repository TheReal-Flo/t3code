import { hostedThreadLink } from "@t3tools/shared/threadLinks";
import { useParams } from "@tanstack/react-router";
import { useEffect } from "react";

import { resolveThreadRouteTarget } from "../../threadRoutes";

/** Offers the open thread to the user's other Apple devices through Handoff. */
export function DesktopHandoffCoordinator() {
  const target = resolveThreadRouteTarget(useParams({ strict: false }));
  const url = target?.kind === "server" ? hostedThreadLink(target.threadRef) : null;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- mirrors the open thread into the macOS Handoff activity
  useEffect(() => {
    const setHandoffThread = window.desktopBridge?.setHandoffThread;
    if (!setHandoffThread || url === null) return;
    void setHandoffThread(url).catch(() => undefined);
    return () => void setHandoffThread(null).catch(() => undefined);
  }, [url]);

  return null;
}
