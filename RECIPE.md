# Herdr XP + IRC

A Windows XP Luna desktop with an IRC client as its only window. The whole
Herdr window is a blue-to-green desktop. On it sits one big client window
with a blue XP title bar and an XP taskbar along the bottom. Inside the
client, spaces are IRC networks, tabs are `#channels`, panes are MDI child
windows, and the shown space's agents are listed as nicks: `@` when they
need you, `+` while they're working.

![Herdr XP + IRC](preview.png)

## What you see

Top to bottom:

1. **Desktop.** The layout root background is a vertical gradient from
   `#3b86ec` (sky) to `#5aa838` (grass), with 10px padding around the
   client window. The system title bar is hidden (`"titlebar": "none"`), and
   the macOS traffic lights sit at `[20, 18]`, over the client's title bar.
2. **Client title bar**, 30px. It's a gradient from `#3a8cf9` to `#0251db`
   with a 1px `#7fb4ff` highlight on top and 8px rounded top corners. On the
   left is a 16px yellow (`#ffd83a`, border `#b88a00`) square with a navy
   `#`, then bold white Tahoma 13px text:
   `Herdr IRC - [#channel [+nt]: <topic>]`. The topic is the lead pane's
   terminal title. On macOS (not fullscreen), the text starts 76px in to
   leave room for the traffic lights; elsewhere it starts 8px in. On the
   right are XP caption buttons (21px: minimize, maximize/restore, and a red
   close). The bar drags the window.
3. **Client frame.** It has an `#ece9d8` background and a 3px `#0b4fd6`
   border, and holds:
   - **Toolbar**, 32px. Its gradient runs from `#fbfaf6` to `#ece9d8`, with
     an `#aca899` line below. It has flat 26px buttons with 16px icons in
     `#1f3f8f`. On hover each button gets a `#7da2ce` outline and `#e3ecfa`
     fill. The buttons, in order: new tab, new space, a separator, split
     right, split down, zoom, close pane (red `#a33` ✕), a separator, command
     palette, settings, and next layout. Each has a tooltip with IRC wording
     ("New tab (join a channel)").
   - **Switchbar**, 28px, `#ece9d8`. It shows one 22px button per tab of the
     shown space, labelled with the tab's channel name. The active button is
     bold, with a `#c9d8f1`→`#dde7f7` gradient and a `#5a7db5` border.
     Inactive buttons have a white→`#e6e3d6` gradient and a `#9aa7b8` border,
     and their text takes the status color. Working tabs show a green
     elapsed timer. The bar scrolls sideways when it's full.
   - **Body row**, 4px padding and 4px gaps:
     - **Tree**, 180px (110–360). A white list with a `#7f9db9` border. Each
       space is a network row (chevron, server icon in `#3a6ea5`, its name in
       the status color and bold if shown, and the machine name in gray if
       remote). Each tab is a channel row under it, indented 22px. The shown
       tab's row is `#316ac5` with white text.
     - **Panes**, the active tab. Each pane has a 3px `#7a9ae0` border
       (`#0b4fd6` when focused), a white background, square corners and 6px
       gaps. A lone pane is framed too.
     - **Nick list**, 150px (100–300). A white list with a `#7f9db9` border.
       It starts with a gray "N nicks" count, then one row per agent in the
       shown space.
4. **Taskbar**, 32px. A gradient from `#3c84f5` to `#1f55cf` with a 1px
   `#6aa2fb` line on top. From left to right:
   - A 98px green Start button (`#4bb04b`→`#2a862a`, right corners rounded
     12px) with a white ring and an italic bold white "start".
   - One 170px task button per space, with a server icon and the space's
     name. The shown space is darker (`#1d4ab0`→`#2c64d4`) and bold.
   - A tray (`#17a2f7`→`#0c79e3`, `#0950b3` left border) with a clock like
     `9:50 AM`.

Terminals use white backgrounds, black text and the PxPlus IBM VGA 8x16
font at 16px, with 4px padding. Every mod uses Tahoma.

### Theme (`themes/my-xp.json`)

- Background `#ffffff`, foreground `#000000`, selection `#316ac5`, cursor
  `#000000`.
- ANSI colors are the classic IRC palette, darkened to read on white:
  `#000000 #7f0000 #009300 #b86a00 #00007f #9c009c #009393 #9a9a9a
  #7f7f7f #e00000 #00a800 #a89400 #0000fc #d000d0 #008a9a #d2d2d2`.
- Panel colors: surface, chrome and canvas `#ece9d8`; border `#aca899`;
  input `#7f9db9`; accent `#316ac5`; working `#009300`; blocked `#ff0000`;
  done `#00007f`; idle `#808080`.

## How it behaves

### Names

- A tab's channel is `#` plus a slug of its name. A tab nobody named is
  called after its lead pane (its first agent, else its first pane), using
  the pane's name, its live folder's last part, or its program's name. The
  home folder is called `home`. Slugs are lowercase, spaces become `-`, and
  only letters, digits, `-`, `_` and `.` are kept.
- An agent's nick is its pane's name, else its folder's last part, else its
  program. Spaces become `_`, and duplicates get `2`, `3`, ...
- An agent's task line is its terminal title. A leading spinner or status
  glyph is dropped, and the line is hidden when the title is just the
  program name, a path or `user@host`.

### Agent status

These colors are shared by the switchbar, tree and nick list.

| Status | Text color | Nick list | Elsewhere |
|---|---|---|---|
| blocked | `#ff0000`, bold | `@nick`, sorted first | Red dot on the space's task button; red count in the tray |
| working | `#009300` | `+nick` with a timer | Green timer on its tab; green count (`#3fd13f`) in the tray |
| done | `#00007f` | `nick` | Yellow dot on the space's task button |
| idle | black | `nick` | — |

Nicks are sorted by status, then name. A gray 11px line under each nick
shows its task. Working timers show `42s`, then `12m`, then `1h 05m`. They
redraw only when the shown text would change, and stop while the window is
hidden.

### Clicks and keys

- Title bar caption buttons: `window.minimize`, `window.maximize`,
  `window.close`.
- Toolbar: `tab.new`, `space.new`, `pane.split` right and down, `pane.zoom`,
  `pane.close`, `app.palette`, `app.settings`, `layout.switch`.
- Switchbar: a click runs `tab.select`; a middle-click runs `tab.close`.
- Tree: a network runs `space.select`. A channel selects its space, then
  its tab.
- Nick list: a click highlights the row (`#316ac5`, white text); a
  double-click runs `agent.focus`.
- Pane title bars: a click runs `pane.focus`, a double-click or the
  maximize button runs `pane.zoom`, and ✕ runs `pane.close`.
- Taskbar: a task button runs `space.select`. Start, or `ctrl-escape`, opens
  the Start menu.
- Start menu (a 420×420 popup above the Start button, with no Herdr frame):
  - A blue header with an orange square showing your username's first
    letter, then the username.
  - A white left column: New Tab, New Space, Split Right, Split Down,
    Command Palette, Help and Shortcuts.
  - A pale blue (`#d3e5fa`) right column: Settings, Look and Themes, then
    every layout. The current layout has a check mark.
  - A blue footer with Close Window and Quit Herdr.
  - Every item closes the menu, then runs its command.

### Pane title bars

Each pane has a 24px MDI-style bar with 5px rounded top corners. It's blue
(`#3a8cf9`→`#0251db`) when focused and pale (`#a6bdec`→`#7a9ae0`) when not.
It shows the program's icon (a monitor icon if the program has none), then a
bold title:

- Agent pane: `#channel [+nt]: <terminal title>`.
- Shell or other program: `Status: <user> [~/path]`, plus ` - <program>` for
  a program that isn't the shell.
- Mod pane: the mod's title.

On the right are 17px maximize/restore and close buttons.

## Built from

- **Layout `layouts/my-xp.json`**, root `column`:
  - `desk` (column, padding 10) holds `client` (column, shadow `lg`).
  - `client` holds `title` (block, 30px, `window_drag`) and `frame`
    (column).
  - `frame` holds `toolbar` (32px), `switchbar` (28px) and `body` (row).
  - `body` holds `tree`, `main` and `nicks`. `main` is the
    `{ "tab": "active" }` block. Its pane style has a header
    `{ mod: "my-xp", props: { role: "mdi" }, height: 24, position: "top",
    reveal: "always" }`.
  - `taskbar` is a block, 32px, `window_drag`.
  - Root look: `theme: "my-xp"`, `font: "PxPlus IBM VGA 8x16"`,
    `font_size: 16`, `ui_font: "Tahoma"`, `terminal_padding: [4, 4]`,
    `preview: "layouts/my-xp.svg"`.
- **One mod, `mods/my-xp`**, with `mod.json`
  `{ "place": "none", "title": "XP + IRC" }`. `main.js` picks a class from
  `props().role`:
  - `title`, `toolbar`, `taskbar` and `start` are in `chrome.js`.
  - `switchbar`, `tree`, `nicks` and `mdi` are in `irc.js`.
  - `xp.js` has the palette, a gradient layer (`paint_path` with
    `Background.linear_gradient`), caption and toolbar buttons, the
    channel and nick naming, and the shared working-timer scheduler.
  - `names.js` has the folder names and task summaries.
- **Herdr API:**
  - Data: `spaces`, `panes`, `agents`, `home`, `layouts`, `shared("layout")`,
    `settings().zoom` (to place the Start popup), `window()` (platform,
    maximized, visible), `props`.
  - Overlays and keys: `openOverlay` / `closeOverlay` and `nextCommand`.
    The Taskbar copy listens for `start`.
  - Commands: `run`.
- **Shipped assets, used in place:** icons from `mods/workspace-chrome/`
  (plus, folder-plus, panel-right, panel-bottom, layers, search, settings,
  monitor, server, chevron-down, file-text, check), `mods/pane/close.svg`,
  and the VGA font from `mods/win98/fonts/`.
- **`keys.json`:** `"layout:my-xp": { "ctrl-escape": "my-xp.start" }`.
- It runs no programs, makes no network requests and stores nothing.

## Watch out

- Gradients are absolute layers. Every sibling drawn on top needs
  `.relative()`, or it ends up under the gradient.
- Caption buttons, toolbar buttons, the Start button and task buttons sit
  in `window_drag` blocks. They stop `on_mouse_down("left")`, or a click
  drags the window instead.
- The Start menu opens from `nextCommand()` in the taskbar copy, so
  `ctrl-escape` only works while the taskbar is shown. The popup's `at` is
  the Start button's bounds (remembered from `on_mouse_move` / the click)
  minus the menu height times `settings().zoom`. Without bounds it centers.
- The Start menu's footer "Quit Herdr" runs `app.quit`, which only exists on
  macOS.
- Timers are driven by `tab.working_since` and `agent.since`, through one
  `cx.timer.after` per copy, rescheduled only when the next visible change
  moves. Don't use a ticking `every`.
- The `start` overlay renders only after the class is chosen from props.
  Read `props()` in `init`, falling back to the `init` argument.
- Keep the styling generic: no Windows flag logo, no mIRC name or artwork.
- Built and tested on herdr-app 0.1.21 on macOS. Tahoma is assumed to be
  installed.

## Done when

- `herdr-app check mods/my-xp` passes, and `layout.switch {name: "my-xp"}`
  shows the desktop, client window and taskbar with no `layout.error`.
- The title bar reads `Herdr IRC - [#<channel> [+nt]: <title>]` and drags
  the window. Its three buttons minimize, maximize and close.
- An unnamed tab in your home folder shows as `#home` in the switchbar and
  the tree. Renaming it to "Fix Login" shows `#fix-login`.
- Starting an agent adds a nick. While it works it reads `+nick` in green
  with a counting timer, and the tab shows the same timer. When it's blocked
  it reads `@nick` in bold red at the top, and the tray shows a red count.
- Double-clicking a nick focuses that agent. Double-clicking a pane title
  bar zooms the pane.
- Each space has a task button. Clicking one switches space.
- `ctrl-escape` opens the Start menu above the Start button. Its layout list
  checks the current layout, and clicking another switches to it.
