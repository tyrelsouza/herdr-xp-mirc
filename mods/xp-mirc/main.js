// XP-mIRC: a Windows XP-style desktop with an IRC-style client as the main
// window. One mod, in roles (the layout and overlays give each copy props { role }):
//   title      the client window's blue title bar (drags the window)
//   toolbar    the client's toolbar: new tab/space, splits, zoom, palette, settings
//   switchbar  the shown space's tabs as #channel buttons, with working timers
//   tree       machines as servers, spaces as networks, tabs as #channels
//   nicks      the shown space's agents as nicks (@ needs you, + working)
//   mdi        a pane's own title bar (the layout's pane header)
//   taskbar    Start, spaces as task buttons, the tray and clock
//   start      the Start menu (a popup)

import { View, div } from "gpui-kit";
import { props } from "herdr";
import { Title, Toolbar, Taskbar, Start } from "./chrome.js";
import { Switchbar, Tree, Nicks, Mdi } from "./irc.js";

const ROLES = { title: Title, toolbar: Toolbar, taskbar: Taskbar, start: Start, switchbar: Switchbar, tree: Tree, nicks: Nicks, mdi: Mdi };

export default class HerdrXP extends View {
  init(p, cx) {
    const pr = props() ?? p ?? {};
    const R = ROLES[pr.role];
    this.role = R ? new R() : null;
    this.role?.init?.(pr, cx);
  }

  render(cx) {
    if (!this.role) return div().child(`xp-mirc: no role "${props()?.role}"`);
    return this.role.render(cx);
  }
}
