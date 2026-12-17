// The XP chrome: the client's title bar and toolbar, the taskbar and the Start menu.

import { div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, panes, agents, run, home, layouts, shared, settings, openOverlay, closeOverlay, props, nextCommand, window as appWindow } from "herdr";
import { XP, UI, gradient, capButton, toolButton, channel, lead } from "./xp.js";

const ICON = "mods/workspace-chrome";

// ---- the client window's title bar

export class Title {
  render(_cx) {
    const w = appWindow();
    const s = spaces().find((x) => x.active);
    const tab = s?.tabs.find((t) => t.active);
    const all = panes();
    const p = tab ? lead(all, tab.id) : null;
    const topic = p?.title?.trim();
    const text = tab ? `Herdr IRC - [${channel(tab, all)} [+nt]${topic ? `: ${topic}` : ""}]` : "Herdr IRC";
    // macOS keeps its traffic lights over the left end of this bar.
    const left = w?.platform === "macos" && !w.fullscreen ? 76 : 8;
    return h_flex()
      .id("xp-title")
      .relative()
      .size_full()
      .rounded_t(8)
      .overflow_hidden()
      .items_center()
      .pl(left)
      .pr(5)
      .gap(6)
      .font_family(UI)
      .text_size(13)
      .child(gradient(XP.titleTop, XP.titleBottom))
      .child(div().relative().absolute().top(0).left(0).w_full().h(1).bg("#7fb4ff"))
      .child(
        div().relative().flex_none().size(16).rounded(3).bg("#ffd83a").border(1).border_color("#b88a00")
          .flex().items_center().justify_center().text_size(11).font_weight(700).text_color("#00007f").child("#"),
      )
      .child(div().relative().flex_1().min_w(0).truncate().font_weight(700).text_color(XP.white).child(text))
      .child(
        h_flex().relative().flex_none().gap(2)
          .child(capButton("xp-min", "min", () => run("window.minimize")))
          .child(capButton("xp-max", w?.maximized ? "restore" : "max", () => run("window.maximize")))
          .child(capButton("xp-close", "close", () => run("window.close"))),
      );
  }
}

// ---- the toolbar

export class Toolbar {
  render(_cx) {
    const sep = () => div().flex_none().w(1).h(20).mx(3).bg(XP.border);
    return h_flex()
      .id("xp-toolbar")
      .relative()
      .size_full()
      .items_center()
      .px(4)
      .gap(1)
      .font_family(UI)
      .text_size(12)
      .border_b(1)
      .border_color(XP.border)
      .child(gradient("#fbfaf6", XP.face))
      .child(
        h_flex().relative().items_center().gap(1)
          .child(toolButton("tb-tab", `${ICON}/plus.svg`, "New tab (join a channel)", () => run("tab.new", {})))
          .child(toolButton("tb-space", `${ICON}/folder-plus.svg`, "New space (connect to a network)", () => run("space.new", {})))
          .child(sep())
          .child(toolButton("tb-right", `${ICON}/panel-right.svg`, "Split right", () => run("pane.split", { direction: "right" })))
          .child(toolButton("tb-down", `${ICON}/panel-bottom.svg`, "Split down", () => run("pane.split", { direction: "down" })))
          .child(toolButton("tb-zoom", `${ICON}/layers.svg`, "Zoom pane", () => run("pane.zoom", {})))
          .child(toolButton("tb-close", "mods/pane/close.svg", "Close pane (part)", () => run("pane.close", {}), { color: "#a33" }))
          .child(sep())
          .child(toolButton("tb-palette", `${ICON}/search.svg`, "Command palette", () => run("app.palette")))
          .child(toolButton("tb-servers", `${ICON}/server.svg`, "Servers (listening ports)", () => run("mod.open", { name: "servers" })))
          .child(toolButton("tb-settings", `${ICON}/settings.svg`, "Settings", () => run("app.settings", {})))
          .child(toolButton("tb-layout", `${ICON}/monitor.svg`, "Next layout", () => run("layout.switch", {}))),
      );
  }
}

// ---- the taskbar

const START_W = 420;
const START_H = 420;

export class Taskbar {
  init(_p, cx) {
    this.now = new Date();
    const tick = (cx) => {
      this.now = new Date();
      cx.notify();
    };
    cx.timer.after(60000 - (Date.now() % 60000) + 50, (cx) => {
      tick(cx);
      cx.timer.every(60000, tick);
    });
    // xp-mirc.start (keys.json) opens the Start menu.
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "start") this.openStart(this.startBounds);
        cx.notify();
      }
    });
  }

  openStart(b) {
    // A reload forgets where the button is; the last hover remembers it.
    if (!b) {
      try { b = JSON.parse(localStorage.getItem("startBounds") ?? "null"); } catch { b = null; }
    }
    const z = Number(settings()?.zoom) || 1;
    openOverlay({
      mod: "xp-mirc",
      kind: "popup",
      frame: "none",
      width: START_W,
      height: START_H,
      ...(b ? { at: { x: b.x, y: Math.max(0, b.y - START_H * z) } } : {}),
      props: { role: "start" },
    });
  }

  render(_cx) {
    const all = agents();
    const blocked = all.filter((a) => a.status === "blocked").length;
    const working = all.filter((a) => a.status === "working").length;
    const h = this.now.getHours();
    const clock = `${h % 12 || 12}:${String(this.now.getMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;

    const start = h_flex()
      .id("xp-start")
      .relative()
      .flex_none()
      .h_full()
      .w(98)
      .pl(12)
      .gap(6)
      .items_center()
      .rounded_tr(12)
      .rounded_br(12)
      .overflow_hidden()
      .child(gradient(XP.startTop, XP.startBottom))
      .hover((s) => s.opacity(0.92))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_mouse_move((e) => {
        if (!e.bounds) return;
        this.startBounds = e.bounds;
        const json = JSON.stringify(e.bounds);
        if (json !== this.savedBounds) localStorage.setItem("startBounds", (this.savedBounds = json));
      })
      .on_click((e) => this.openStart(e.bounds ?? this.startBounds))
      .child(div().relative().flex_none().size(16).rounded(8).bg(XP.white).border(3).border_color("#2f9a2f"))
      .child(div().relative().italic().font_weight(700).text_size(18).text_color(XP.white).child("start"));

    const task = (s) =>
      h_flex()
        .id(`xp-task-${s.id}`)
        .relative()
        .flex_none()
        .w(170)
        .h(24)
        .px(8)
        .gap(6)
        .items_center()
        .rounded(3)
        .overflow_hidden()
        .border(1)
        .border_color(s.active ? "#13398f" : "#5a8ff0")
        .child(s.active ? gradient("#1d4ab0", "#2c64d4") : gradient("#5d9df7", "#3a78e6"))
        .hover((st) => st.opacity(0.9))
        .tooltip(`${s.name}${s.status ? ` (${s.status})` : ""}`)
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
        .on_click(() => run("space.select", { id: s.id }))
        .child(svg(`${ICON}/server.svg`).relative().flex_none().size(14).text_color(XP.white))
        .child(div().relative().flex_1().min_w(0).truncate().text_color(XP.white).when(s.active, (el) => el.font_weight(700)).child(s.name))
        .when(s.status === "blocked" || s.status === "done", (el) =>
          el.child(div().relative().flex_none().size(8).rounded(4).border(1).border_color(XP.white).bg(s.status === "blocked" ? XP.highlight : "#ffd83a")),
        );

    const dot = (color, n, tip) =>
      h_flex().flex_none().gap(3).items_center().tooltip(tip)
        .child(div().size(9).rounded(5).bg(color).border(1).border_color(XP.white))
        .child(div().text_color(XP.white).child(String(n)));

    const tray = h_flex()
      .relative()
      .flex_none()
      .h_full()
      .px(12)
      .gap(10)
      .items_center()
      .border_l(1)
      .border_color("#0950b3")
      .child(gradient(XP.trayTop, XP.trayBottom))
      .when(blocked > 0, (el) => el.child(div().relative().child(dot(XP.highlight, blocked, `${blocked} agent(s) need you`))))
      .when(working > 0, (el) => el.child(div().relative().child(dot("#3fd13f", working, `${working} agent(s) working`))))
      .child(div().relative().text_color(XP.white).child(clock));

    return h_flex()
      .id("xp-taskbar")
      .relative()
      .size_full()
      .items_center()
      .font_family(UI)
      .text_size(12)
      .child(gradient(XP.taskTop, XP.taskBottom))
      .child(div().absolute().top(0).left(0).w_full().h(1).bg("#6aa2fb"))
      .child(start)
      .child(h_flex().relative().flex_1().min_w(0).h_full().px(8).gap(3).items_center().overflow_hidden().children(spaces().map(task)))
      .child(tray);
  }
}

// ---- the Start menu

const LAYOUT_NAMES = {
  main: "Herdr",
  "my-main": "Herdr with tab timers",
  terminals: "Terminals",
  win98: "Herdr 98",
  "my-98": "Herdr 98 + Buddy List",
  "xp-mirc": "XP-mIRC",
};

export class Start {
  render(_cx) {
    const close = () => closeOverlay(props().overlay);
    const act = (command, args) => () => {
      close();
      run(command, args);
    };
    const user = (home() ?? "").split(/[\\/]/).filter(Boolean).pop() ?? "you";
    const item = (id, icon, title, sub, onClick, color = "#1f3f8f") =>
      h_flex()
        .id(id)
        .flex_none()
        .min_h(sub ? 38 : 28)
        .px(8)
        .gap(8)
        .items_center()
        .rounded(2)
        .hover((s) => s.bg(XP.select).text_color(XP.white))
        .on_click(onClick)
        .child(svg(icon).flex_none().size(sub ? 24 : 18).text_color(color))
        .child(
          v_flex().min_w(0)
            .child(div().truncate().when(Boolean(sub), (el) => el.font_weight(700)).child(title))
            .when(Boolean(sub), (el) => el.child(div().truncate().text_size(11).opacity(0.7).child(sub))),
        );
    const current = shared("layout");

    const left = v_flex().flex_1().min_w(0).h_full().bg(XP.white).p(6).gap(2)
      .child(item("st-tab", `${ICON}/plus.svg`, "New Tab", "Join a new channel", act("tab.new", {})))
      .child(item("st-space", `${ICON}/folder-plus.svg`, "New Space", "Connect to a new network", act("space.new", {})))
      .child(div().h(1).mx(4).my(4).bg("#d6d3ce"))
      .child(item("st-right", `${ICON}/panel-right.svg`, "Split Right", null, act("pane.split", { direction: "right" })))
      .child(item("st-down", `${ICON}/panel-bottom.svg`, "Split Down", null, act("pane.split", { direction: "down" })))
      .child(item("st-palette", `${ICON}/search.svg`, "Command Palette", null, act("app.palette")))
      .child(item("st-servers", `${ICON}/server.svg`, "Servers", null, act("mod.open", { name: "servers" })))
      .child(item("st-help", `${ICON}/file-text.svg`, "Help and Shortcuts", null, act("app.help")));

    const right = v_flex().w(200).flex_none().h_full().bg("#d3e5fa").border_l(1).border_color("#95bdee").p(6).gap(2).text_color("#00136b")
      .child(item("st-settings", `${ICON}/settings.svg`, "Settings", null, act("app.settings", {}), "#00136b"))
      .child(item("st-look", `${ICON}/monitor.svg`, "Look and Themes", null, act("app.settings", { section: "look" }), "#00136b"))
      .child(div().h(1).mx(4).my(4).bg("#95bdee"))
      .child(div().px(8).py(2).text_size(11).text_color(XP.gray).child("Layouts"))
      .children(
        layouts().map((name) =>
          item(`st-l-${name}`, name === current ? `${ICON}/check.svg` : `${ICON}/layers.svg`, LAYOUT_NAMES[name] ?? name, null, act("layout.switch", { name }), "#00136b"),
        ),
      );

    const footBtn = (id, color, text, onClick) =>
      h_flex().id(id).gap(5).items_center().px(6).h(26).rounded(3).hover((s) => s.bg("#ffffff22")).on_click(onClick)
        .child(div().size(20).rounded(3).border(1).border_color(XP.white).bg(color))
        .child(div().text_color(XP.white).child(text));

    return v_flex()
      .id("xp-startmenu")
      .size_full()
      .bg(XP.white)
      .rounded_t(8)
      .overflow_hidden()
      .border(1)
      .border_color(XP.frame)
      .font_family(UI)
      .text_size(12)
      .text_color(XP.text)
      .child(
        h_flex().relative().flex_none().h(56).px(8).gap(10).items_center()
          .child(gradient("#2b7ae8", "#0f54c4"))
          .child(
            div().relative().flex_none().size(42).rounded(4).border(2).border_color(XP.white).bg("#f08a2c")
              .flex().items_center().justify_center().text_size(22).font_weight(700).text_color(XP.white)
              .child(user.slice(0, 1).toUpperCase()),
          )
          .child(div().relative().text_size(16).font_weight(700).text_color(XP.white).child(user)),
      )
      .child(div().flex_none().h(2).bg("#f39a3b"))
      .child(h_flex().flex_1().min_h(0).items_stretch().bg(XP.white).child(left).child(right))
      .child(
        h_flex().relative().flex_none().h(40).px(8).gap(6).items_center().justify_end()
          .child(gradient("#2b7ae8", "#0f54c4"))
          .child(div().relative().child(footBtn("st-closewin", "#e8a33b", "Close Window", act("window.close"))))
          .child(div().relative().child(footBtn("st-quit", XP.close, "Quit Herdr", act("app.quit")))),
      );
  }
}
