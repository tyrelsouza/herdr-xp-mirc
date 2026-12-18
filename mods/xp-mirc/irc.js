// The IRC side: tabs as #channels (switchbar and tree), agents as nicks,
// and each pane's own title bar.

import { div, svg, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, panes, agents, machines, run, hc, home, props, openOverlay, window as appWindow } from "herdr";
import { XP, UI, gradient, capButton, channel, lead, nick, elapsed, tickFor, statusColor } from "./xp.js";
import { taskSummary } from "./names.js";

const ICON = "mods/workspace-chrome";
const visible = () => appWindow()?.visible !== false;
const workingSince = (tabs) => tabs.filter((t) => t.status === "working").map((t) => t.working_since);

// ---- switchbar: the shown space's tabs

export class Switchbar {
  render(cx) {
    const s = spaces().find((x) => x.active);
    const tabs = s?.tabs ?? [];
    const all = panes();
    tickFor(this, workingSince(tabs), visible(), cx);
    const button = (t) =>
      h_flex()
        .id(`sw-${t.id}`)
        .relative()
        .flex_none()
        .h(22)
        .px(8)
        .gap(6)
        .items_center()
        .rounded(3)
        .overflow_hidden()
        .border(1)
        .border_color(t.active ? "#5a7db5" : "#9aa7b8")
        .child(t.active ? gradient("#c9d8f1", "#dde7f7") : gradient(XP.white, "#e6e3d6"))
        .hover((st) => st.border_color(XP.hoverLine))
        .on_click(() => run("tab.select", { id: t.id }))
        .on_mouse_down("middle", () => run("tab.close", { id: t.id }))
        .tooltip(`${channel(t, all)}${t.status ? ` (${t.status})` : ""}`)
        .child(
          div().relative().truncate().max_w(180)
            .text_color(t.active ? XP.text : statusColor(t.status))
            .when(t.active || t.status === "blocked", (el) => el.font_weight(700))
            .child(channel(t, all)),
        )
        .when(t.status === "working" && t.working_since != null, (el) =>
          el.child(div().relative().flex_none().text_size(11).text_color(XP.event).child(elapsed(t.working_since))),
        );
    return h_flex()
      .id("xp-switchbar")
      .size_full()
      .px(4)
      .gap(3)
      .items_center()
      .overflow_x_scroll()
      .font_family(UI)
      .text_size(12)
      .bg(XP.face)
      .border_b(1)
      .border_color(XP.border)
      .children(tabs.map(button));
  }
}

// ---- tree: machines as servers, spaces as networks, tabs as channels

export class Tree {
  init(_p, cx) {
    this.machines = []; // `hc machine ls`, without temporary ones
    try { this.folded = new Set(JSON.parse(localStorage.getItem("tree.folded") ?? "[]")); } catch { this.folded = new Set(); }
    this.refreshMachines(cx);
    cx.timer.every(15000, (cx) => this.refreshMachines(cx));
  }

  refreshMachines(cx) {
    cx.spawn(async (cx) => {
      try {
        const r = await hc(["machine", "ls", "--json"]);
        if (r.code === 0) this.machines = (JSON.parse(r.stdout).machines ?? []).filter((m) => !m.temporary);
      } catch {}
      cx.notify();
    });
  }

  fold(key, cx) {
    this.folded.has(key) ? this.folded.delete(key) : this.folded.add(key);
    localStorage.setItem("tree.folded", JSON.stringify([...this.folded]));
    cx.notify();
  }

  render(cx) {
    const all = panes();
    const list = spaces();
    tickFor(this, list.flatMap((s) => workingSince(s.tabs)), visible(), cx);
    // This computer first, then every machine Herdr knows, with spaces or not.
    const names = [null, ...[...new Set([...list.map((s) => s.machine).filter(Boolean), ...this.machines.map((m) => m.name)])].sort()];
    const caret = (open) => svg(`${ICON}/chevron-${open ? "down" : "right"}.svg`).flex_none().size(10).text_color(XP.gray);
    const plus = (id, tip, onClick) =>
      div().id(id).flex_none().size(16).rounded(2).flex().items_center().justify_center()
        .hover((st) => st.bg(XP.hoverFill).border(1).border_color(XP.hoverLine))
        .tooltip(tip)
        .on_click((_e, cx) => { cx.stop_propagation(); onClick(); })
        .child(svg(`${ICON}/plus.svg`).size(11).text_color(XP.text));

    const server = (m) => {
      const info = this.machines.find((k) => k.name === m);
      const connected = !m || info?.state === "connected";
      const ready = machines().find((k) => k.name === m)?.layout !== "unavailable";
      const key = `m:${m ?? ""}`;
      const state = m && !connected ? (info?.state ?? "asleep").replace(/_/g, " ") : null;
      return h_flex()
        .id(`tr-m-${m ?? "local"}`)
        .flex_none()
        .h(20)
        .px(4)
        .gap(4)
        .items_center()
        .hover((st) => st.bg(XP.hoverFill))
        .on_click((_e, cx) => this.fold(key, cx))
        .tooltip(m ? `${m}: ${state ?? "connected"}` : "This computer")
        .child(caret(!this.folded.has(key)))
        .child(svg(`${ICON}/${m ? "server" : "monitor"}.svg`).flex_none().size(14).text_color(connected ? "#3a6ea5" : XP.gray))
        .child(div().flex_1().min_w(0).truncate().font_weight(700).text_color(connected ? XP.text : XP.gray).child(m ?? "This computer"))
        .when(Boolean(state), (el) => el.child(div().flex_none().text_size(11).text_color(XP.gray).child(state)))
        .when(connected && ready, (el) =>
          el.child(plus(`tr-m-new-${m ?? "local"}`, `New space on ${m ?? "this computer"}`, () => run("space.new", { machine: m ?? "" }))));
    };

    const network = (s) => {
      const key = `s:${s.id}`;
      return h_flex()
        .id(`tr-s-${s.id}`)
        .flex_none()
        .h(20)
        .ml(12)
        .mr(2)
        .px(4)
        .gap(4)
        .items_center()
        .when(s.active, (el) => el.bg("#dde7f7"))
        .hover((st) => st.bg(XP.hoverFill))
        .tooltip(`${s.name}${s.branch ? ` (${s.branch})` : ""}: right-click for more`)
        .on_click((e) => {
          if (e.click_count >= 2) run("space.rename", { id: s.id });
          else run("space.select", { id: s.id });
        })
        .on_mouse_down("right", (_e, cx) => {
          cx.stop_propagation();
          openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: s.id } } });
        })
        .child(div().id(`tr-s-f-${s.id}`).flex_none().on_click((_e, cx) => { cx.stop_propagation(); this.fold(key, cx); }).child(caret(!this.folded.has(key))))
        .child(div().flex_none().size(14).rounded(2).bg(s.active ? XP.select : "#3a6ea5").flex().items_center().justify_center()
          .text_size(10).font_weight(700).text_color(XP.white).child(String(s.index)))
        .child(div().flex_1().min_w(0).truncate().text_color(statusColor(s.status)).when(s.active, (el) => el.font_weight(700)).child(s.name))
        .child(plus(`tr-s-new-${s.id}`, "New tab here", () => run("tab.new", { space: s.id })));
    };

    const chan = (s, t) => {
      const sel = s.active && t.active;
      return h_flex()
        .id(`tr-t-${t.id}`)
        .flex_none()
        .h(19)
        .ml(34)
        .mr(2)
        .px(4)
        .gap(4)
        .items_center()
        .when(sel, (el) => el.bg(XP.select))
        .on_click(() => {
          if (!s.active) run("space.select", { id: s.id });
          run("tab.select", { id: t.id });
        })
        .on_mouse_down("right", (_e, cx) => {
          cx.stop_propagation();
          openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: t.id, space: s.id } } });
        })
        .on_mouse_down("middle", () => run("tab.close", { id: t.id }))
        .child(
          div().flex_1().min_w(0).truncate()
            .text_color(sel ? XP.white : statusColor(t.status))
            .when(t.status === "blocked", (el) => el.font_weight(700))
            .child(channel(t, all)),
        )
        .when(t.status === "working" && t.working_since != null, (el) =>
          el.child(div().flex_none().text_size(11).text_color(sel ? XP.white : XP.event).child(elapsed(t.working_since))),
        );
    };

    const addServer = h_flex()
      .id("tr-add-machine")
      .flex_none()
      .h(20)
      .mt(4)
      .px(4)
      .gap(4)
      .items_center()
      .text_color(XP.gray)
      .hover((st) => st.bg(XP.hoverFill).text_color(XP.text))
      .on_click(() => openOverlay({ mod: "machine-add", kind: "dialog", width: 560 }))
      .child(svg(`${ICON}/plus.svg`).flex_none().size(12))
      .child(div().truncate().child("Add a server…"));

    const rows = names.flatMap((m) => {
      if (this.folded.has(`m:${m ?? ""}`)) return [server(m)];
      const mine = list.filter((s) => (s.machine ?? null) === m);
      return [
        server(m),
        ...mine.flatMap((s) => [network(s), ...(this.folded.has(`s:${s.id}`) ? [] : s.tabs.map((t) => chan(s, t)))]),
      ];
    });

    return v_flex()
      .id("xp-tree")
      .size_full()
      .py(3)
      .overflow_y_scroll()
      .font_family(UI)
      .text_size(12)
      .bg(XP.white)
      .border(1)
      .border_color(XP.list)
      .children(rows)
      .child(addServer);
  }
}

// ---- nicklist: the shown space's agents

const RANK = { blocked: 0, working: 1, done: 2, idle: 3 };
const PREFIX = { blocked: "@", working: "+", done: "", idle: "" };

export class Nicks {
  init() {
    this.selected = null;
  }

  render(cx) {
    const s = spaces().find((x) => x.active);
    const taken = new Set();
    const all = panes();
    const list = agents()
      .filter((a) => a.space === s?.id)
      .map((a) => ({ a, nick: nick(a, taken, all), task: taskSummary(a.title, a.program) }))
      .sort((x, y) => RANK[x.a.status] - RANK[y.a.status] || x.nick.localeCompare(y.nick));
    tickFor(this, list.filter((x) => x.a.status === "working").map((x) => x.a.since), visible(), cx);
    const row = ({ a, nick: n, task }) => {
      const sel = a.address === this.selected;
      return h_flex()
        .id(`nick-${a.address}`)
        .flex_none()
        .min_h(18)
        .py(1)
        .px(4)
        .gap(4)
        .items_start()
        .when(sel, (el) => el.bg(XP.select))
        .tooltip(`${a.program?.name ?? "agent"} in ${a.space_name} \\ ${a.tab_name}: ${a.status}`)
        .on_click((e, cx) => {
          this.selected = a.address;
          if (e.click_count >= 2) run("agent.focus", { terminal: a.address });
          cx.notify();
        })
        .child(
          v_flex().flex_1().min_w(0)
            .child(
              div().truncate()
                .text_color(sel ? XP.white : a.status === "idle" ? XP.text : statusColor(a.status))
                .when(a.status === "blocked", (el) => el.font_weight(700))
                .child(`${PREFIX[a.status] ?? ""}${n}`),
            )
            // What it's doing, from the terminal title its program sets.
            .when(Boolean(task), (el) => el.child(div().pl(8).truncate().text_size(11).text_color(sel ? "#dde6f7" : XP.gray).child(task))),
        )
        .when(a.status === "working" && a.since != null, (el) =>
          el.child(div().flex_none().text_size(11).text_color(sel ? XP.white : XP.gray).child(elapsed(a.since))),
        );
    };
    return v_flex()
      .id("xp-nicks")
      .size_full()
      .py(2)
      .overflow_y_scroll()
      .font_family(UI)
      .text_size(12)
      .bg(XP.white)
      .border(1)
      .border_color(XP.list)
      .child(div().flex_none().px(4).pb(2).text_size(11).text_color(XP.gray).child(`${list.length} ${list.length === 1 ? "nick" : "nicks"}`))
      .children(list.map(row));
  }
}

// ---- mdi: a pane's title bar

function shortPath(path) {
  const h = home();
  if (!path) return "~";
  return h && path.startsWith(h) ? `~${path.slice(h.length)}` : path;
}

function programIcon(prog) {
  if (!prog?.icon) return svg(`${ICON}/monitor.svg`).flex_none().size(14).text_color(XP.white);
  return prog.tint ? svg(prog.icon).flex_none().size(14).text_color(XP.white) : image(prog.icon).flex_none().size(14);
}

export class Mdi {
  render(_cx) {
    const id = props()?.pane;
    const all = panes();
    const p = all.find((x) => x.pane === id);
    const active = Boolean(p?.focused);
    const tab = spaces().flatMap((s) => s.tabs).find((t) => t.id === p?.tab);
    const user = (home() ?? "").split(/[\\/]/).filter(Boolean).pop() ?? "you";
    let title;
    if (!p) title = "";
    else if (p.mod) title = p.title || p.mod;
    else if (p.program?.agent) title = `${tab ? channel(tab, all) : "#channel"} [+nt]: ${p.title?.trim() || p.program.name}`;
    else title = `Status: ${user} [${shortPath(p.cwd)}]${p.program && !p.program.shell ? ` - ${p.program.name}` : ""}`;
    return h_flex()
      .id(`mdi-${id}`)
      .relative()
      .size_full()
      .rounded_t(5)
      .overflow_hidden()
      .items_center()
      .pl(6)
      .pr(3)
      .gap(5)
      .font_family(UI)
      .text_size(12)
      .child(active ? gradient(XP.titleTop, XP.titleBottom) : gradient(XP.idleTop, XP.idleBottom))
      .on_click((e) => {
        if (e.click_count >= 2) run("pane.zoom", { pane: id });
        else run("pane.focus", { pane: id });
      })
      .child(div().relative().child(programIcon(p?.program)))
      .child(div().relative().flex_1().min_w(0).truncate().font_weight(700).text_color(active ? XP.white : "#e8eefc").child(title))
      .child(
        h_flex().relative().flex_none().gap(2)
          .child(capButton(`mdi-z-${id}`, p?.zoomed ? "restore" : "max", () => run("pane.zoom", { pane: id }), 17))
          .child(capButton(`mdi-x-${id}`, "close", () => run("pane.close", { pane: id }), 17)),
      );
  }
}
