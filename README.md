# XP-mIRC

A Windows XP–style desktop for the [Herdr app](https://herdr.dev), with an
IRC-style client as the main window. Spaces are networks, tabs are
`#channels`, and your agents sit in the nick list: `@` when they need you,
`+` while they're working.

![XP-mIRC](preview.png)

Built on herdr-app 0.1.21 on macOS.

## Features

- **Client window.** It has a blue XP title bar that drags the window, with
  minimize, maximize and close buttons. The toolbar has buttons for new tab,
  new space, split right/down, zoom, close pane, command palette, settings
  and next layout.
- **Switchbar.** The shown space's tabs appear as `#channel` buttons. Working
  tabs show how long their agent has been running. Middle-click a button to
  close its tab.
- **Network tree** (left). Every space is a network with its tabs nested
  under it as channels. Click one to go there.
- **Nick list** (right). It lists the shown space's agents, sorted by status:
  `@nick` in bold red when blocked, `+nick` in green with a timer while
  working, then done and idle. A gray line under each nick shows what the
  agent is doing, taken from its terminal title. Double-click a nick to focus
  that agent.
- **Pane title bars.** Each pane gets an MDI-style title bar with the
  program's icon, its folder, and zoom and close buttons. Double-click the
  title bar to zoom.
- **Taskbar.** It has a Start button, one task button per space, and a tray
  with a clock.
- **Start menu.** It lists spaces and layouts. Open it with the Start button
  or `ctrl-escape`.
- **Names.** A tab or agent nobody named is called after its pane's live
  folder (`~` shows as "home").

## Install

Ask your agent, from a terminal in Herdr:

```
Read ~/.config/herdr-app/AGENTS.md, then add this layout: https://github.com/tyrelsouza/herdr-xp-mirc
```

Or by hand:

```sh
git clone https://github.com/tyrelsouza/herdr-xp-mirc.git
cd herdr-xp-mirc
cp -R mods/xp-mirc ~/.config/herdr-app/mods/
cp layouts/xp-mirc.json layouts/xp-mirc.svg ~/.config/herdr-app/layouts/
cp themes/xp-mirc.json ~/.config/herdr-app/themes/
herdr-app check ~/.config/herdr-app/mods/xp-mirc
herdr-app do layout.switch '{"name":"xp-mirc"}'
```

To get `ctrl-escape` for the Start menu, merge this repo's `keys.json` into
`~/.config/herdr-app/keys.json`:

```json
"layout:xp-mirc": { "ctrl-escape": "xp-mirc.start" }
```

`ctrl-shift-l` switches back to your own layout.

**What it needs**

- herdr-app 0.1.21 or later.
- Tahoma for the UI font. It ships with macOS and Windows; on Linux,
  install it, or the system falls back to another font.
- Herdr's shipped `win98`, `workspace-chrome` and `pane` mods, which every
  install has. The terminals use the VGA font from `mods/win98/fonts/`, and
  the toolbar uses icons from the other two.

## Remove

Delete `mods/xp-mirc`, `layouts/xp-mirc.json`, `layouts/xp-mirc.svg` and
`themes/xp-mirc.json` from `~/.config/herdr-app`, and the `layout:xp-mirc`
section from `keys.json`.

## What it runs and stores

Nothing. It doesn't run programs, make network requests, or read files
outside the Herdr app. Its buttons run ordinary Herdr commands (`tab.new`,
`pane.split`, `space.select`, ...).

## What's inside

| Path | What it is |
|---|---|
| `layouts/xp-mirc.json` | The layout: a desktop with the client window and taskbar |
| `layouts/xp-mirc.svg` | The preview Settings shows |
| `themes/xp-mirc.json` | The XP Luna theme: white terminals, `#ece9d8` chrome, `#316ac5` selection |
| `mods/xp-mirc/main.js` | Picks a role from `props().role` |
| `mods/xp-mirc/chrome.js` | `title`, `toolbar`, `taskbar`, `start` |
| `mods/xp-mirc/irc.js` | `switchbar`, `tree`, `nicks`, `mdi` |
| `mods/xp-mirc/xp.js` | Colors, gradients and caption buttons |
| `mods/xp-mirc/names.js` | Folder-based names and task summaries |
| `keys.json` | `ctrl-escape` opens the Start menu |
| `RECIPE.md` | A brief to build this layout from scratch |

The styling is generic: no Windows logo, no mIRC artwork. This is a
community layout, not affiliated with or endorsed by Herdr, Microsoft or mIRC.

## License

MIT. See [LICENSE](LICENSE).
