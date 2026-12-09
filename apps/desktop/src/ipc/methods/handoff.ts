import { DEFAULT_HOSTED_APP_URL } from "@t3tools/shared/connectAuth";
import { promptLinkAppPath } from "@t3tools/shared/promptLinks";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Electron from "electron";

import * as IpcChannels from "../channels.ts";
import * as DesktopIpc from "../DesktopIpc.ts";

// AppKit throws on a non-web webpageURL, so only a hosted thread link is offered.
const isHostedThreadLink = (url: string) =>
  url.startsWith(`${DEFAULT_HOSTED_APP_URL}/threads/`) && promptLinkAppPath(url) !== null;

export const setThread = DesktopIpc.makeIpcMethod({
  channel: IpcChannels.SET_HANDOFF_THREAD_CHANNEL,
  payload: Schema.NullOr(Schema.String.check(Schema.isMaxLength(2_048))),
  result: Schema.Void,
  handler: Effect.fn("desktop.ipc.handoff.setThread")(function* (url) {
    if ((yield* HostProcess.Platform) !== "darwin") return;
    if (url === null || !isHostedThreadLink(url)) {
      Electron.app.invalidateCurrentActivity();
      return;
    }
    // A browsing activity opens on iPhone as a universal link, which the mobile apps already
    // route, and in the browser on devices without the app.
    Electron.app.setUserActivity("NSUserActivityTypeBrowsingWeb", {}, url);
  }),
});
