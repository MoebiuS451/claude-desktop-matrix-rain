# Desktop Matrix Rain
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-yes-brightgreen.svg)](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-d97757.svg)](https://code.claude.com/docs/en/plugins)
[![Version](https://img.shields.io/badge/version-0.7.4-blue.svg)](.claude-plugin/plugin.json)
[![Claude desktop](https://img.shields.io/badge/app-Claude%20desktop-555.svg)](#install)
[![Light + dark](https://img.shields.io/badge/theme-light%20%2B%20dark-2f7d4f.svg)](#light-and-dark)

*Animated digital rain behind the Claude desktop app: phosphor green on black, or ink on paper.* A Claude Code mod.

English | [Français](README.fr.md)

![Dark theme and light "Ink" theme](docs/preview.png?v=2026-12-01)

**Try it in a browser**: [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-matrix-rain/main/web-version/index.html) runs the same shader live in a page, with the pointer, dark by default (`?mode=light` for the light mode, `?mode=auto` to follow the system).

## What it does

- **Rain on the GPU.** A fixed grid of original vector glyphs; white heads write as they fall, the trail fades in place, a glow surrounds the strokes, and about one cell in ten changes now and then.
- **The app's light or dark mode, followed** (see [Light and dark](#light-and-dark)): phosphor green on black in dark mode, "Ink" in light mode, navy and teal ink on off-white paper.
- **The pointer.** Columns part under the mouse; a click sends a ripple of light.
- **The context gauge.** The rain lands on a live line at the very bottom of the window that fills in and turns from green to amber to red as the thread's context nears its relaunch threshold (Opus ~250K, Sonnet ~200K, Haiku 70% of the window).
- **Cold cache.** After an hour without a request (the prompt cache's lifetime) the rain turns cyan (violet ink in light mode); the next request turns it back.
- **Claude at work.** While Claude thinks or calls tools, every column glows and breathes, more and more the longer the turn runs (capped at 30 s, half as much while it writes). Each tool call blips the glow. When the answer comes, a ripple of light leaves the prompt box, like a click.
- **A glass of adjustable transparency** between the rain and the conversation.
- With Reduce Motion, or when the GPU cannot keep up, a lighter vector version takes over. Not supported on phones: the Claude app for iPhone cannot install plugins. The terminal and editor extensions draw no theme.

## The conversation over the rain

Mockups of the thread in each palette, over a real render of the rain (the app's own layout differs in detail). Top, the three dark palettes over the green rain: **phosphor** (default), operator, amber. Bottom, the three light ones over the ink rain: **ink** (default), ledger, manila.

![The three dark palettes (phosphor, operator, amber) and the three light ones (ink, ledger, manila)](docs/mockup-palettes.png?v=2026-12-01b)

The cold cache, with the default palettes: the rain turns cyan in dark mode, violet in light mode.

![The cold cache in dark and light](docs/mockup-cold.png?v=2026-12-01b)

The four glass settings, from `transparent` to `frosted`, in dark and in light:

![The glass behind the conversation: transparent, clear, normal, frosted, in dark and light](docs/mockup-glass.png?v=2026-12-01)

## Install

Requirements: Claude Code, through the Claude desktop app or the CLI. The repository is public: no GitHub account is needed. The plugin is named `desktop-matrix-rain`; its marketplace is this repository, `MoebiuS451/claude-desktop-matrix-rain`.

### In the Claude desktop app (Code tab)

`/plugin` does not run in the desktop app's prompt box: install through the app's menus.

1. Click **+** next to the prompt box, then **Plugins**.
2. Choose **Add marketplace** and enter `MoebiuS451/claude-desktop-matrix-rain`.
3. Choose **Add plugin**, then **desktop-matrix-rain**, and accept the user scope.
4. Quit the app completely (including its notification-area icon) and reopen it: each thread keeps the plugin version it started with.

### In a terminal (PowerShell, or a shell on macOS or Linux)

1. Add the marketplace:

```
claude plugin marketplace add MoebiuS451/claude-desktop-matrix-rain
```

2. Install the plugin (user scope):

```
claude plugin install desktop-matrix-rain@desktop-matrix-rain
```

3. Check:

```
claude plugin list
```

Expected: `desktop-matrix-rain@desktop-matrix-rain`, `Scope: user`, `Status: enabled`.

4. Quit the Claude app completely and reopen it, or start a new terminal session.

Installed at the user scope from a terminal, the mod also loads in the desktop app's threads.

**Inside a Claude Code terminal session**, the same in one line: `/plugin install desktop-matrix-rain --marketplace MoebiuS451/claude-desktop-matrix-rain`. If you use the two `/plugin` commands instead (`/plugin marketplace add …`, then `/plugin install …`), send them **one at a time**: wait for the first to finish (answer `y` to *Add marketplace?*); pasted together, the second line is not run.

Use one background mod at a time: turn off any other background theme.

### Update

```
claude plugin marketplace update desktop-matrix-rain
```

```
claude plugin update desktop-matrix-rain@desktop-matrix-rain
```

Then restart the app. The **Update** button on the plugin's page in the desktop app compares with the local copy of the marketplace, not with GitHub: it stays greyed out until the first command above has run.

### Automatic updates

For a third-party marketplace, automatic updates are off by default. To turn them on, merge into `~/.claude/settings.json` (`%USERPROFILE%\.claude\settings.json` on Windows):

```json
{
  "env": { "FORCE_AUTOUPDATE_PLUGINS": "1" },
  "extraKnownMarketplaces": {
    "desktop-matrix-rain": {
      "source": { "source": "github", "repo": "MoebiuS451/claude-desktop-matrix-rain" },
      "autoUpdate": true
    }
  }
}
```

`FORCE_AUTOUPDATE_PLUGINS` is needed with the desktop app, which starts Claude Code with auto-updates off. The update runs within ten minutes of a session's first message; the new version loads the next time the app starts. Reference: [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces).

### Uninstall

```
claude plugin uninstall desktop-matrix-rain@desktop-matrix-rain
```

## Settings

Two ways to change them:

1. **The settings dialog.** Desktop app: click **+** next to the prompt box, **Plugins**, then **desktop-matrix-rain** and its settings; save, then start a new thread. Terminal session: `/plugin`, **Installed**, **desktop-matrix-rain**, **Configure**. From a shell: `claude plugin configure desktop-matrix-rain@desktop-matrix-rain`. These are kept by Claude Code and apply to every new thread.
2. **The command, live.** In any thread, `/desktop-matrix-rain` lists the settings and their current values; `/desktop-matrix-rain <setting> <value>` changes one at once, for example `/desktop-matrix-rain mode light`, `/desktop-matrix-rain density dense`, `/desktop-matrix-rain veil frosted`. The change is kept by the mod across threads and overrides the dialog until `/desktop-matrix-rain reset`. Two previews last for the thread only: `/desktop-matrix-rain cold on` (the cold cache) and `/desktop-matrix-rain fill 1.05` (the gauge past the threshold). `/desktop-matrix-rain think demo` plays a 36 s turn (thinking, tool calls, writing, the answer); `think on`, `tool`, `answer`, `off` hold one phase, `think auto` goes back to live. The command also works where the app shows no settings page, such as a mod loaded for one session.

| Setting (command name) | Values (default in bold) | What it does |
| :-- | :-- | :-- |
| Light or dark (`mode`) | **auto**, dark, light | auto follows the app's light or dark mode, with the palettes above. dark or light forces that mode on the app and tints the glass. |
| Dark palette (`night`) | **phosphor**, operator, amber | The conversation in dark mode. phosphor: green-black, phosphor-green text and accent. operator: neutral graphite, cool white text, a quiet mint accent. amber: a warm amber terminal beside the green rain. |
| Light palette (`paper`) | **ink**, ledger, manila | The conversation in light mode. ink: off-white paper, navy text, teal accent. ledger: pale green ledger paper, bottle-green accent. manila: buff folder paper, sepia text, burnt-orange accent. |
| Column density (`density`) | **very-dense**, dense, normal, wide | Column width: 5, 7, 9 or 13 pt. Pick it for your screen's resolution. |
| Fall speed (`speed`) | slow, **normal**, fast | How fast the heads fall. |
| Trail length (`trail`) | short, **normal**, long | How long glyphs take to fade behind the head. |
| Glow (`glow`) | none, soft, **normal**, strong | The glow round the glyphs. |
| Glass (`veil`) | transparent, clear, **normal**, frosted | How much the glass hides the rain behind the conversation (see the mockups above). |
| Pointer reaction (`pointer`) | **on**, off | Columns part under the mouse, a click sends a ripple. |
| Context gauge (`gauge`) | **on**, off | The live line at the bottom (see below). |
| Claude at work (`thinking`) | **on**, off | The glow while Claude works, a blip at each tool call, a ripple at the answer. |

Upgrading from 0.7.0 or earlier: the old `theme` setting is gone. A thread follows the app's mode unless `mode` is set to `dark` or `light`.

### Light and dark

With `mode` at **auto** (the default) the mod follows the light or dark mode chosen in the app and never imposes one. Each mode has its own three palettes for the conversation, chosen separately (`night`, `paper`); the rain keeps its colors. Dark mode is a green rain on black. Light mode, "Ink", is ink on paper: each head is a drop of navy ink that writes its cell, then the mark dries to teal and sinks into the paper; `dark` or `light` forces one mode whatever the app shows, with that mode's own message borders and, in light, serif headings.

| Element | Dark | Light "Ink" |
| :-- | :-- | :-- |
| Background | green black `#040a06` | paper `#ece6d9` |
| Text | pale green `#d2f7da` | navy `#13233a` |
| Drop head | white | navy ink `#0f2a44` |
| Trail | green `#3dff8f` | teal `#1b797e` |
| Cold cache | cyan | violet ink `#5a4fa0` |
| Gauge | green, amber, red | the same, darkened for paper |

### Context gauge

The rain lands on a line of live glyphs at the very bottom of the window; each drop that reaches it leaves a flash. The line fills in as the thread's context fills: 15% of its cells when empty, all of them at the threshold. The fill is measured against the thread's **relaunch threshold**, not the whole window: ~250K tokens for Opus, ~200K for Sonnet, 70% of the window for Haiku, 75% for any other model.

- Green under 60% of the threshold, amber from 60 to 100%, red past it, with a slow pulse.
- At the threshold, a second, half-dense line appears above it and fills in past it: time to relaunch the thread or compact.
- Updated at the end of each turn; nothing before the first reply or right after a compaction. The fallback vector version has no gauge.

### Cold cache

When the thread goes more than an hour without a request (the prompt cache's lifetime), the rain turns from green to **cyan** (from teal to **violet** in light mode): the next reply will re-read the whole context at full price. It turns back with the next request. A thread reopened after a long pause shows cold at once.

## How it works

`hooks/rain-shader.ts` is written in the app's shader language and checked by `claude plugin validate` (about 10 ms a frame on a weak GPU, 6 ms on a fast one, at 30 fps): two streams per column with their own speed, pause and trail, glyphs drawn as four strokes from a table of twelve, the pointer's push and ripple, the gauge line. The still vector picture (`hooks/scene.ts`, written by `gen-rain.mjs`) shows instead under Reduce Motion or on a GPU too weak; its ground follows the app's mode, and the shader learns that mode by reading the picture's left edge, kept bare for it.

`hooks/register.tsx` builds the theme with `makeColors`, measures the context against the relaunch threshold, and keeps the time of the last request per thread in the mod's store to show the cold cache.

| Hook | Effect |
| :-- | :-- |
| `session.start` | Reads the settings kept by `/desktop-matrix-rain`, registers the command, applies the theme (colors, background, message style), measures the context, reads back the thread's last request time (for a thread with none recorded, the last-modified time of its own transcript, never the content) and forgets those older than three days; checks every 30 s whether the cache is cold. |
| `ui.render` (`Backdrop`) | Draws the rain behind the app (desktop); elsewhere, leaves the default background. |
| `command.run` (`desktop-matrix-rain`) | Lists, changes or resets the settings; previews the cold cache, the gauge and Claude at work. |
| `turn.step` | Notes the time of each main-thread request (not subagents'), for the cold cache; reads only the kind of each step (thinking, text, tool call), for Claude at work. |
| `turn.start`, `turn.complete` | Start and end of a main-thread turn, for Claude at work. |
| `classic.SessionStart` | When a thread is resumed or forked, reads the time since its last reply, given by the app. |
| `session.measure` | Updates the gauge when the thread's context changes (if `gauge` is on). |

The mod writes no file, runs no program, sends nothing over the network and touches neither prompts, replies nor tool calls. Kept between sessions: the settings chosen with `/desktop-matrix-rain` (key `tune`) and the time of each thread's last request (key `last:<thread id>`, deleted after three days without activity).

### Tools

`tools/rain-preview.html` is a WebGL2 copy of the shader (`state=` +1 cold, +2 light, +4 dark; `scene=light` for the app in light mode on auto; `fill=`, `colw=`, `t0=`, `live=1`) for renders outside the app: `rain-shoot.ps1` shoots a frame in headless Edge, `mockups.ps1` renders the mockups above (with `mockup.html` and `tile.py`), `make-web.ps1` builds `web-version/index.html` from it. `docs/future-ideas/thinking-mockup.html` keeps the five reactions compared before choosing. `node gen-rain.mjs hooks/scene.ts` writes the vector scene (under 131,072 characters).

## Credits and licence

- Author: **Olivier BERTHIER Msc** ([MoebiuS451](https://github.com/MoebiuS451)).
- Code: MIT, © Olivier BERTHIER Msc 2026. See [LICENSE](LICENSE).
- The glyphs are original vector strokes; no character set, image or sound from any film is used.

## Links

- Repository: [MoebiuS451/claude-desktop-matrix-rain](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
- Live web version: [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-matrix-rain/main/web-version/index.html)
- Listed on [buildwithclaude.com/themes](https://buildwithclaude.com/themes)
- Other Claude desktop themes by the same author: [claude-desktop-fourfiveone](https://github.com/MoebiuS451/claude-desktop-fourfiveone), [claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon), [claude-desktop-blue-marble](https://github.com/MoebiuS451/claude-desktop-blue-marble)
- Claude Code: [plugins](https://code.claude.com/docs/en/plugins), [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces), [discover plugins](https://code.claude.com/docs/en/discover-plugins)
