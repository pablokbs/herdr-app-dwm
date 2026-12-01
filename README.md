# Herdr App DWM

Two layouts for **Herdr App**, inspired by the workflow of
[dwm](https://dwm.suckless.org/): keep the terminals in the active tab visible,
move focus with the keyboard, and keep the interface centered on the work.

> This is a mod for **Herdr App**, not Herdr TUI. It arranges terminals that
> already exist in Herdr; it does not replace or rewrite Herdr's native split
> tree.

[Read this guide in Spanish](README.es.md).

## The layouts

The animated preview switches between both layouts, with OpenCode, Claude, and
a synthetic log stream running side by side. Captured at 150% UI zoom.

![Animated demo of the dwm and dwm-modern layouts](docs/herdr-app-dwm.gif)

### `dwm`: compact and direct

The window has three regions: a control bar, the native tab bar, and the
terminal area. The master starts at 55% of the width on the left; remaining
terminals are stacked evenly on the right.

![dwm layout: master on the left and a terminal stack on the right](docs/dwm.png)

The top bar contains the tiling controls and shows the number of terminals and
the master's width. The tab bar appears when the space has more than one tab.

### `dwm-modern`: navigation on top, terminals up front

Modern removes the sidebar. Two compact rows at the top show **spaces** and
**agents** as selectable tabs. Click a space to switch context or an agent to
focus it. Colored indicators show agent status.

![dwm-modern layout: top navigation and master/stack composition](docs/dwm-modern.png)

Below are the native tabs and a full-width terminal area. The footer has `[]=`
for tiled mode and `[M]` for monocle on the left, with a status bar alongside.
The native tab bar is hidden when there is only one tab.

Space and agent names in these screenshots are blurred to avoid publishing
personal information; the layout and controls are real Herdr App captures.

## How tiling works

The controller orders the terminals in the active tab and draws a master/stack
composition:

```text
┌──────────────────────────┬─────────────────────┐
│                          │       stack 1       │
│                          ├─────────────────────┤
│         master           │       stack 2       │
│        55% initially     ├─────────────────────┤
│                          │       stack …       │
└──────────────────────────┴─────────────────────┘
```

- A new terminal becomes the master.
- Remaining terminals share the vertical stack evenly.
- Tiled/monocle mode, focus, order, and master ratio are saved per tab.
- Layouts can opt into returning to tiled mode on terminal navigation while in
  monocle by setting `exit_monocle_on_navigation: true` in the `dwm` mod's
  `props`; it is off by default.
- Terminals remain Herdr's original panes. Switching to another layout shows
  their native split tree; switching back to DWM recomposes the view.
- Use DWM controls to create, close, and navigate terminals. Native split and
  zoom commands do not operate on the visual composition blocks.

## Keyboard shortcuts

Shortcuts apply **only while `dwm` or `dwm-modern` is active**. On macOS,
`Cmd` is ⌘ and `Ctrl` is ⌃.

| Shortcut | Action |
|---|---|
| `Cmd+Shift+Enter`, `Cmd+D`, `Cmd+Shift+D` | New terminal |
| `Cmd+Shift+O` | New terminal running OpenCode |
| `Cmd+Shift+C` | New terminal running Claude |
| `Cmd+J` / `K` (also `L` / `H`) | Focus next / previous terminal |
| `Cmd+Enter` | Swap the focused terminal with the master |
| `Cmd+M` or `Cmd+Alt+Enter` | Toggle tiled / monocle |
| `Cmd+Shift+W` | Close the focused terminal |
| `Ctrl+1`…`9` | Focus an agent by navigation order |
| `Cmd+Ctrl+Enter` | Create a terminal as the master |
| `Cmd+Ctrl+J` / `K` | Next / previous terminal |
| `Cmd+Ctrl+Space` | Swap with the master |
| `Cmd+Ctrl+H` / `L` | Shrink / grow the master |
| `Cmd+Ctrl+M` / `T` | Monocle / tiled |
| `Cmd+Ctrl+W` | Close the focused terminal |

Modern keeps only tiled and monocle buttons in the footer; the other controls
remain available through shortcuts. `Cmd+Shift+L` continues to use Herdr App's
layout cycle.

### Configure monocle navigation

By default, navigating with `Cmd+H/J/K/L` keeps the current tiled/monocle mode.
To return to the full tiled composition whenever you navigate from monocle, set
the option on the `dwm` mod block in your layout:

```json
"content": {
  "mod": "dwm",
  "props": { "exit_monocle_on_navigation": true }
}
```

Omit the option or set it to `false` to keep monocle active while navigating.

OpenCode and Claude launch from `~/.opencode/bin/opencode` and
`~/.local/bin/claude`, respectively. If they are installed elsewhere, update
the argv paths in `mods/dwm/main.js`.

## Install

1. Install and open Herdr App at least once.
2. Clone or download this repository.
3. From the project directory, run:

   ```sh
   python3 scripts/install.py
   herdr-app do layout.switch '{"name":"dwm-modern"}'
   ```

The installer installs the mod and both layouts, adds layout-scoped shortcuts,
and refuses to overwrite existing layouts or mods that do not belong to this
project. Modern uses `pelado-tabs` and `pelado-status` when available; otherwise
it substitutes Herdr's standard mods. It also uses the `pelado-nerd` theme when
present. Sessions and terminals are not copied.

Requirements: Herdr App with the API described in the
[Herdr App mod guide](https://github.com/herdrdev/herdr-app/blob/master/defaults/AGENTS.md),
and Python 3. Node.js is only needed to run the tests. Set `HERDR_APP_HOME` to
use a different Herdr configuration directory.

Switch back to another layout with:

```sh
herdr-app do layout.switch '{"name":"main"}'
```

## Optional subscription usage footer

Show **Claude, Codex, and Grok** side by side in Modern's footer:

```sh
python3 scripts/install-usagebar.py
python3 scripts/install.py --usage
herdr-app do layout.switch '{"name":"dwm-modern"}'
```

Requires Git, Go, Python 3 and `herdr-app` in PATH. For live Codex/Grok
readings, install their CLIs in PATH and sign in with `codex login` /
`grok login`. The build script installs `~/.local/bin/usagebar` from
[herdr-agent-usage](https://github.com/senna-lang/herdr-agent-usage), pinned to
`001ae75634a03fb654bd249c1b90131abbb781cf`. Go may download its required
toolchain. An existing usagebar binary is left untouched.

Each account shows **consumed** percentages: Claude/Codex 5h and 7d windows;
Grok the period actually returned by its CLI, or `plan` when unspecified.
Minibars turn yellow at 80% and red at 95%. Missing, expired, or failed readings
show `—`, never a fabricated zero. Hover for source, status, timestamp and
reset details; click to refresh. Automatic refresh runs every 60 seconds while
the window is visible, without overlapping requests.

| Provider | Data source | Troubleshooting |
|---|---|---|
| Claude | usagebar reads local Claude usage caches | Cache can lag behind `/usage`; upstream offers optional statusLine integration, not installed here |
| Codex | `codex app-server --stdio`, `account/rateLimits/read` | Requires a signed-in CLI supporting that method; no prompt or thread is created |
| Grok | `grok usage --json` | Requires a signed-in CLI; may start Grok's background service; plan names come from the CLI |

The footer reads accounts on **this computer**, even when a remote space is
selected. `collect.py` calls usagebar, then replaces default Codex/Grok readings
with live CLI results. Explicit profile configurations or multiple accounts
keep the upstream collector to avoid attributing the default login's quota to
another account.

The collector reads agent files outside the mod and queries providers through
existing logins. Browser-cookie access, legacy Grok RPC fallback, and usage
notifications are disabled. It does not copy credentials into this repository.
Configuration: `~/.config/agent-usage-dwm/config.toml`, seeded from
`config/agent-usage.toml` without overwriting existing settings.

`--usage` installs the optional `dwm-usage` mod and changes Modern's `status`
block. The previous layout is backed up to
`layouts/dwm-modern.before-usage.json.bak`. To remove only usage, change that
block back to `pelado-status` or `workspace-status` and remove `mods/dwm-usage`.
Avoid restoring the whole backup if you have made later layout changes.
The minimal layout is unaffected.

### Moving to another Mac

Clone/copy the repository and run the installation commands there. Build
usagebar on that Mac; do not copy an architecture-specific binary. Sign in
locally to each CLI. Quota state, sessions, credentials and personal `pelado-*`
mods are not included in the repository.

## Known limitations

- The composition shows all terminals in the **active tab**, not all tabs or
  spaces at once.
- A tab containing mod panes switches back to the native view so those panes
  are not hidden.
- Composition blocks are not native panes. Dragging their dividers does not
  change the saved master ratio; use the DWM shortcuts to resize the master.
- There are no multiple tags, floating windows, multiple masters, presets, or
  favorites.

## Development and GitHub Pages

```sh
npm test
herdr-app check mods/dwm
herdr-app check mods/dwm-nav
herdr-app check mods/dwm-usage
herdr-app status
```

The tiling model is in `mods/dwm/model.js`; the shared controller and shortcuts
are in `mods/dwm/main.js` and `keys.json`. `layouts/` defines the visual
structure. To publish this guide with GitHub Pages, configure Pages to publish
from the repository's main branch and root folder. `index.md` includes this
README as the homepage.

The usage view is in `mods/dwm-usage/main.js`, report normalization in
`model.js`, and CLI collection in `collect.py`. `test/usage.test.js` covers
missing/stale readings, used-versus-remaining percentages and provider windows.

## Uninstall

Switch to another layout first. Then remove `mods/dwm`, `mods/dwm-nav`,
`layouts/dwm.json`, `layouts/dwm-modern.json` and their SVG previews, and remove
the `layout:dwm` and `layout:dwm-modern` sections from `keys.json`. Do not
restore a full keys backup if you made later changes.
If enabled, also remove `mods/dwm-usage`. The optional collector binary and
`~/.config/agent-usage-dwm` are installed separately; keep them if still in use.

## License

MIT. See [LICENSE](LICENSE).
