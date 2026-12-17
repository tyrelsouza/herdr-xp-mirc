// Shared bits: the XP palette, gradients, buttons, IRC names and working timers.

import { div, svg, PathBuilder, Background } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes } from "herdr";
import { folderName } from "./names.js";

export const XP = {
  face: "#ece9d8",
  border: "#aca899",
  list: "#7f9db9", // a list box's border
  white: "#ffffff",
  text: "#000000",
  gray: "#808080",
  select: "#316ac5",
  titleTop: "#3a8cf9",
  titleBottom: "#0251db",
  frame: "#0b4fd6",
  idleTop: "#a6bdec",
  idleBottom: "#7a9ae0",
  taskTop: "#3c84f5",
  taskBottom: "#1f55cf",
  startTop: "#4bb04b",
  startBottom: "#2a862a",
  trayTop: "#17a2f7",
  trayBottom: "#0c79e3",
  close: "#e2552f",
  hoverFill: "#e3ecfa",
  hoverLine: "#7da2ce",
  // IRC treebar and nicklist colors.
  highlight: "#ff0000", // needs you
  message: "#00007f", // done
  event: "#009300", // working
};

export const UI = "Tahoma";

const RECT = () => PathBuilder.fill().move_to("0%", "0%").line_to("100%", "0%").line_to("100%", "100%").line_to("0%", "100%").close().build();

/** A layer filling its (relative) parent with a gradient; angle 180 runs top to bottom. */
export function gradient(from, to, angle = 180) {
  return globalThis.window.paint_path(RECT(), Background.linear_gradient(angle, from, to)).absolute().top(0).left(0).size_full();
}

/** The XP title bar buttons: min, max, restore, close. */
export function capButton(id, kind, onClick, size = 21) {
  const glyph = {
    min: div().absolute().left(size * 0.28).bottom(size * 0.25).w(size * 0.36).h(3).bg(XP.white),
    max: div().absolute().left(size * 0.25).top(size * 0.25).w(size * 0.5).h(size * 0.5).border(1).border_t(3).border_color(XP.white),
    restore: div().absolute().left(size * 0.22).top(size * 0.36).w(size * 0.42).h(size * 0.4).border(1).border_t(2).border_color(XP.white),
    close: div().absolute().size_full().flex().items_center().justify_center().text_color(XP.white).font_weight(700).text_size(size * 0.62).child("✕"),
  }[kind];
  const red = kind === "close";
  return div()
    .id(id)
    .relative()
    .flex_none()
    .size(size)
    .rounded(3)
    .border(1)
    .border_color(XP.white)
    .overflow_hidden()
    .child(gradient(red ? "#f08a6b" : "#5e9af7", red ? XP.close : "#2862e0"))
    .hover((s) => s.opacity(0.85))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((e, cx) => {
      cx.stop_propagation();
      onClick(e, cx);
    })
    .child(glyph);
}

/** A flat XP toolbar button: an outline and pale fill on hover. */
export function toolButton(id, icon, tip, onClick, o = {}) {
  return h_flex()
    .id(id)
    .flex_none()
    .h(o.h ?? 26)
    .px(o.label ? 6 : 4)
    .gap(4)
    .items_center()
    .rounded(3)
    .border(1)
    .border_color("#00000000")
    .hover((s) => s.border_color(XP.hoverLine).bg(XP.hoverFill))
    .tooltip(tip)
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((e, cx) => onClick(e, cx))
    .when(Boolean(icon), (el) => el.child(svg(icon).size(16).text_color(o.color ?? "#1f3f8f")))
    .when(Boolean(o.label), (el) => el.child(div().child(o.label)));
}

// ---- IRC names

const slug = (s) =>
  String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}\-_.]/gu, "") || "channel";

/** The pane that speaks for a tab: its first agent, else its first pane. */
export function lead(all, tabId) {
  return all.find((p) => p.tab === tabId && p.program?.agent) ?? all.find((p) => p.tab === tabId);
}

/** A tab as a channel, after the folder its lead pane is in: "#herdr-app".
 *  A tab someone named keeps its name: "#fix-login". */
export function channel(tab, all = panes()) {
  if (tab.named) return `#${slug(tab.name)}`;
  const p = lead(all, tab.id);
  return `#${slug(p?.name || folderName(p?.cwd) || p?.program?.name || tab.name)}`;
}

/** An agent as a nick, after its pane's name or folder: no spaces, unique in `taken`. */
export function nick(a, taken, all = panes()) {
  const p = all.find((x) => x.pane === a.pane);
  const base = String(a.pane_name || folderName(p?.cwd) || a.program?.key || a.app || "agent").replace(/\s+/g, "_");
  let n = base;
  for (let i = 2; taken.has(n); i++) n = `${base}${i}`;
  taken.add(n);
  return n;
}

// ---- working timers

/** "42s", "12m", "1h 05m". */
export function elapsed(since, now = Date.now()) {
  const s = Math.max(0, Math.floor((now - since) / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

function untilChange(since, now) {
  const ms = Math.max(0, now - since);
  const step = ms < 60_000 ? 1000 : 60_000;
  return step - (ms % step) + 5;
}

/** One timer on `owner` that redraws only when one of `sinces` would show a new value. */
export function tickFor(owner, sinces, visible, cx) {
  const now = Date.now();
  const list = sinces.filter((s) => s != null);
  const delay = list.length && visible ? Math.min(...list.map((s) => untilChange(s, now))) : null;
  const due = delay == null ? null : now + delay;
  if (due === owner._tickDue) return;
  owner._tick?.cancel();
  owner._tick = null;
  owner._tickDue = due;
  if (delay == null) return;
  owner._tick = cx.timer.after(delay, (cx) => {
    owner._tick = null;
    owner._tickDue = null;
    cx.notify();
  });
}

/** A status's IRC color. */
export function statusColor(status, fallback = XP.text) {
  return status === "blocked" ? XP.highlight : status === "done" ? XP.message : status === "working" ? XP.event : fallback;
}
