English | [Français](README.fr.md)

# matrix-rain

![Dark theme and light "Ink" theme](docs/preview.png)

A mod for the Claude Code desktop app: a dark phosphor-green theme with animated digital rain in the
background.

- On desktop the rain runs on the GPU: a fixed glyph grid, white heads that write as they fall, a trail that
  fades in place, a glow, columns that part under the mouse and a ripple of light on each click.
- With reduced motion, or when the GPU cannot keep up, a lighter SVG version takes over.
- Not supported on phones: the Claude app for iPhone cannot install plugins, and the mod was observed not
  to display on a smartphone.
- The terminal and editor extensions draw no theme.

## Install

Requirements: Claude Code (desktop app or CLI). The repository is public: no GitHub account or sign-in is
needed to install.

In a terminal (PowerShell on Windows, a shell on macOS or Linux):

1. Add the marketplace:

```
claude plugin marketplace add MoebiuS451/claude-desktop-matrix-rain
```

2. Install the plugin (user scope):

```
claude plugin install matrix-rain@matrix-rain
```

3. Check:

```
claude plugin list
```

Expected: `matrix-rain@matrix-rain`, `Scope: user`, `Status: enabled`.

4. Quit the Claude app completely (including its notification-area icon), then reopen it. Each thread keeps
   the plugin version loaded when it started: a thread opened before the install does not change.

### Update

```
claude plugin marketplace update matrix-rain
claude plugin update matrix-rain@matrix-rain
```

Then restart the app (step 4).

The **Update** button on the plugin's page (desktop app, Settings) compares the installed version with the
local copy of the marketplace catalogue, not with GitHub: it stays greyed out until that catalogue is
refreshed (`claude plugin marketplace update matrix-rain`). A new version is only detected when the
`version` field of `.claude-plugin/plugin.json` changes.

### Automatic updates

Claude Code only refreshes Anthropic's official marketplaces on its own; for a third-party marketplace like
this one, automatic updates are off by default. To turn them on, in `~/.claude/settings.json`
(`%USERPROFILE%\.claude\settings.json` on Windows):

```json
{
  "env": {
    "FORCE_AUTOUPDATE_PLUGINS": "1"
  },
  "extraKnownMarketplaces": {
    "matrix-rain": {
      "source": { "source": "github", "repo": "MoebiuS451/claude-desktop-matrix-rain" },
      "autoUpdate": true
    }
  }
}
```

- `autoUpdate: true` turns updates on for this marketplace (the same as the **auto-update** setting in the
  Marketplaces tab of `/plugin`, in a terminal session).
- `FORCE_AUTOUPDATE_PLUGINS` is needed with the desktop app: it starts Claude Code with
  `DISABLE_AUTOUPDATER=1`, which also turns off plugin auto-updates; this variable brings them back for plugins
  only.
- Merge these keys with the ones already in the file; do not replace it.
- The update runs in an interactive session within ten minutes of the first message; the new version loads
  the next time the app starts.

Reference: [Plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces) and
[Discover plugins](https://code.claude.com/docs/en/discover-plugins).

### Uninstall

```
claude plugin uninstall matrix-rain@matrix-rain
```

Author: Olivier BERTHIER Msc (MoebiuS451).

MIT licence: see the `LICENSE` file.

## Settings

| Setting | Values | Default |
| :-- | :-- | :-- |
| `theme` | `dark` (phosphor green on black), `light` ("Ink", ink on paper) | `dark` |
| `density` | `very-dense` (5 pt), `dense` (7 pt), `normal` (9 pt), `wide` (13 pt), for your screen's resolution | `very-dense` |
| `speed` | `slow`, `normal`, `fast` | `normal` |
| `trail` | `short`, `normal`, `long` | `normal` |
| `glow` | `none`, `soft`, `normal`, `strong` | `normal` |
| `pointer` | `true` / `false` | `true` |
| `gauge` | `true` / `false`: context gauge drawn as a live line | `true` |

Upgrading from 0.6.0 or earlier: the setting values were French (`sombre`, `clair`, `tres-dense`, `normale`,
`lente`…). Claude Code treats a stored value that is no longer listed as unset, so those settings fall back to
their defaults until you set them again with `claude plugin configure matrix-rain@matrix-rain`.

### Light "Ink" theme

`theme: light` replaces the phosphor-green terminal with ink on paper: an off-white background, navy text and
serif headings. The rain keeps its motion but changes its gesture: each head is a drop of navy ink that writes
its cell, then the mark dries to teal and sinks into the paper. A light veil passes over the rain so the text
stays in front (main text at 12.7:1 on the page).

| Element | Dark | Light "Ink" |
| :-- | :-- | :-- |
| Background | green black `#040a06` | paper `#ece6d9` |
| Text | pale green `#d2f7da` | navy `#13233a` |
| Drop head | white | navy ink `#0f2a44` |
| Trail | green `#3dff8f` | teal `#1b797e` |
| Cold cache | cyan | violet ink `#5a4fa0` |
| Gauge | green, amber, red | the same, darkened for paper |

### Context gauge

The rain lands on a line of live glyphs at the very bottom of the screen; each drop that reaches it leaves a
flash. The line fills in as the thread's context fills: 15% of its cells when empty, all of them at the
threshold. The fill is measured against the thread's **relaunch threshold**, not the whole window: ~250K tokens
for Opus, ~200K for Sonnet, 70% of the window for Haiku, 75% for any other model.

- Green under 60% of the threshold, amber from 60 to 100%, red past it, with a slow pulse.
- At the threshold (red), a second, half-dense line appears above it and fills in past it: time to relaunch
  the thread or compact.
- Updated at the end of each turn; nothing before the first reply or right after a compaction.

### Cold cache

When the thread goes more than an hour without a request (the prompt cache's lifetime), the rain turns from
green to **cyan** (from teal to **violet** in the light theme): the next reply will re-read the whole context
at full price. It turns green again with the next request. A thread reopened after a long pause shows cyan at
once.

- Desktop only: the fallback SVG version has no gauge.

Settings: `claude plugin configure matrix-rain@matrix-rain` lists the options and their state. The `/plugin`
dialogs are not available in desktop app sessions. Every option is optional: unset, the defaults apply.

## What the mod changes

The mod is a hooks module (`hooks/register.tsx`). It writes no file and reads none but the last-modified time of the thread's own transcript (cold-cache fallback, never the content); it runs no program, sends nothing
over the network and touches neither prompts, replies nor tool calls.

| Hook | Effect |
| :-- | :-- |
| `session.start` | Applies the chosen theme, dark or light (colours, background, message style); measures the context for the gauge; reads back the thread's last request time (for a thread with none recorded, the last-modified time of its own transcript, never the content) and deletes those older than three days; checks every 30 s whether the cache is cold. Shows a notification if the desktop cannot draw the rain, and a status-line message if the theme is not applied. |
| `ui.render` (`Backdrop`) | Draws the rain in the background (desktop); elsewhere, leaves the default background. |
| `turn.step` | Notes the time of each main-thread request (not subagents'), for the switch to cyan. |
| `classic.SessionStart` | When a thread is resumed or forked, reads the time since its last reply, given by the app. |
| `session.measure` | Updates the gauge when the thread's context changes (if `gauge` is on). |

The only data kept between sessions: the time of each thread's last request (key `last:<thread id>` in the
plugin's storage), deleted after three days without activity.

## Regenerate the fallback SVG scene

```
node gen-rain.mjs hooks/scene.ts 0.54
```

Writes both scenes (dark and light, same layout). The second argument is the share of columns drawn; each
scene must stay under 131,072 characters.
