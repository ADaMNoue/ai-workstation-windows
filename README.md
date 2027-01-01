# AI WorkStation for Windows — v1.0.1a

**A native Windows desktop application** with its own window for chatting with the DeepSeek API and any OpenAI-compatible service. No Python, Node.js or OpenCode installation required — a portable Python 3.12 and every application file are already inside the archive.

**English** · [Русский](README.ru.md)

## Contents

- [What's new in 1.0.1a](#whats-new-in-101a)
- [What's new in 0.0.1b](#whats-new-in-0001b)
- [Features](#features)
- [Requirements](#requirements)
- [Download](#download)
- [Installation](#installation)
- [First launch and the DeepSeek API key](#first-launch-and-the-deepseek-api-key)
- [Another provider (OpenAI-compatible API)](#another-provider-openai-compatible-api)
- [Application settings](#application-settings)
- [Widgets: collapsing, ordering and custom widgets](#widgets-collapsing-ordering-and-custom-widgets)
- [Top bar buttons](#top-bar-buttons)
- [Chat screenshots](#chat-screenshots)
- [Built-in browser](#built-in-browser)
- [Plugins](#plugins)
- [Agent mode](#agent-mode)
- [WorkSvpn — built-in VPN](#worksvpn--built-in-vpn)
- [Where data is stored](#where-data-is-stored)
- [Updating and uninstalling](#updating-and-uninstalling)
- [Troubleshooting](#troubleshooting)
- [Archive contents](#archive-contents)
- [For developers](#for-developers)
- [Response formatting and themes](#response-formatting-and-themes)
- [Author and license](#author-and-license)

## What's new in 1.0.1a

- **Memory built from small blocks.** The `MEMORY.md` core is now short; details live in `AI Memory\blocks\*.md` with an `INDEX.md` catalogue. Only the blocks relevant to the current request are added to the context, the rest does not waste the context budget.
- **Collaborative learning.** Every agent keeps its own work-structure file and a file describing how it works with memory, exchanges them through the `AI Team` cloud folder, and summaries `TEAM.md` and `MEMORY_TEAM.md` are built from them. Both features are switched on and off in Settings → **Learning** tab, where you can also set a custom cloud folder.
- **Work log.** A detailed record of the work (request, steps, checks, result, lessons) is written to `WORKLOG.jsonl`, and a readable digest `WORKLOG.md` is built for agents.
- **Memory autopilot** runs every 10 minutes, splits oversized blocks, and rebuilds `INDEX.md`, `TEAM.md`, `MEMORY_TEAM.md` and `WORKLOG.md`.
- **Cloud sync**: the exchange is now idempotent, device snapshots are written with a rate limit, and stale "copies" created by Yandex Disk are cleaned up automatically.
- **Six interface languages** — Russian, English, German, French, Chinese and Japanese; every settings screen is translated.
- **Interface**: answers span the full width with a 1 cm margin, a double blue divider with an emblem and the full completion date and time, **AGENT MODE** and **STOP** buttons at the composer, a green send button, collapsible **Check** and **Behaviour** sections, a theme-coloured activity indicator instead of "Deep dive", and a pinned **WIDGETS** header above the right panel.
- **Built-in browser**: a minimise button next to the close button.
- **Fixed**: reading JSON with a BOM (balance, chat topics and settings are no longer lost), smooth chat scrolling when a topic opens, and the hint about API key storage.

## What's new in 0.0.1b

- **New setup wizard** `Установить AI WorkStation.exe`: welcome page, optional components with an explanation of what they are for, installation folder selection, progress log, desktop and Start-menu shortcuts, and application launch at the end. A silent mode is available for automation.
- **Extra components bundled in the archive**: the official Microsoft Edge WebView2 Runtime standalone installer (x64), the Windows Packet Filter 3.6.1.1 driver (x64) for the VPN, and the Microsoft Visual C++ Redistributable (x64). The wizard detects what is already installed and offers only what is missing.
- **Extended settings**: theme selection, show/hide widgets, screenshot folder with a "Browse…" button, the WorkSvpn application list and ByeDPI core arguments.
- **Managed widgets**: every widget collapses into a title row and can be reordered with ↑/↓ buttons; order and collapsed state are persisted, including for new widgets. A "+" button at the bottom of the panel adds custom widgets built on standard Windows capabilities: application/file/folder/link shortcut, note, or system metric.
- **The window remembers its position and state**: size, screen coordinates and whether it was maximised. It is restored on the next launch.
- **Built-in browser**: a globe button to the left of the screenshot button slides a browser panel up from the bottom with an address bar and an Opera-style start page (search, quick links, weather, time, calendar, note).
- **Agent mode**: the **Agent** button in the composer, file operations inside the selected folder, PowerShell commands, confirmations for dangerous actions, web search, fetching public pages and an optional GitHub account for checking repositories, issues and pull requests.
- **Audit fixes**: a stale second exe without a space in the name was removed from the archive; all commands, shortcuts and instructions consistently use `AI Work Station.exe`; the VPN driver was added; updates no longer touch the `data` folder or user WorkSvpn settings.

## Features

- **AI chat**: the conversation area is split into two halves — AI WorkStation answers on top (about 62%), your questions below (about 38%). Messages are full width and each half scrolls independently. Your messages are styled like answers: the same emblem on the left, the same font and size, plain text without bubbles. Streaming responses, Markdown (headings, lists, tables, quotes, code blocks with a **Copy** button), model reasoning display, generation stop, clear API error messages.
- **DeepSeek API**: `deepseek-flash` (understands images) and `deepseek-v4-pro` (text); the model list is requested from the API and the model can be switched right in the top bar.
- **Any OpenAI-compatible API**: custom base URL, key and model.
- **DeepSeek balance and spending**: balance in RUB at the Central Bank rate (fallback source — open.er-api.com), the rate is refreshed at most once every 24 hours; the**Balance and spending** widget shows the RUB amount, the original CNY balance, the rate and spending for today, the current week (from Monday) and the current month (from the 1st). Spending is calculated from the balance snapshot history; top-ups are not counted as spending. "Today / This week / This month" may be equal when all charges fall in one day or the history is shorter than the calendar period. Shown for DeepSeek only.
- **Attachments**: up to 4 images (PNG, JPEG, WebP, GIF, up to 8 MB each) — via the paperclip, drag-and-drop or paste from the clipboard.
- **Chat topics**: create, search, rename, delete, and the pinned **GENERAL** topic. The first message becomes the topic title.
- **Widgets on the right** (toggled in the top bar or in Settings): clock and date, weather (Open-Meteo; the default city is Moscow and can be changed in Settings), a to-do list for the next 6 days, a Binance crypto chart (LUNC/USDT, BTC/USDT, ETH/USDT, SOL/USDT, DOGE/USDT; 1h/4h/1d/1w intervals). Every widget collapses into a title row and moves up/down; order and collapsed state are persisted, including for new widgets.
- **Custom widgets**: the "+" button at the bottom of the panel opens the **Custom widget** window. You can add a Windows shortcut (application, file, folder or link), a note, or a Windows system metric (CPU load, RAM usage, free space on drive C:, battery level). Custom widgets collapse, move and can be deleted like the built-in ones.
- **WorkSvpn**: built-in VPN on the ByeDPI core (`ciadpi.exe`) and ProxiFyre, started and stopped with the **Vpn** button.
- **Chat screenshot**: the camera button to the left of **Vpn** saves the visible chat area as a PNG file.
- **Built-in browser**: the globe button to the left of the camera opens a panel with an address/search bar, Back, Forward, Reload, Home and Close buttons. Pages open inside the AI WorkStation window on the WebView2 engine — no separate window and no dependency on the browser installed in the system. The start page is Opera-inspired: quick links, weather, time, calendar and a note. The browser uses the application's local proxy: with WorkSvpn on, traffic and DNS go through the VPN tunnel; with it off, directly. If a page fails to load, the application probes it both ways and offers to enable the VPN when that helps, or to disable it when the VPN is the reason.
- **Appearance**: dark and light themes, responsive layout; below 1080 CSS pixels the widget panel becomes a slide-out.
- **Window**: remembers size, screen position and maximised state. If the monitor or resolution changed and the saved position is no longer visible, the window opens centred on the primary display.
- **Portability**: a bundled Python; data and settings live next to the application in the `data` folder (when installed — `%LOCALAPPDATA%\AI-WorkStation\data`).

## Requirements

| Item | Requirement |
|---|---|
| Operating system | Windows 10 version 1903 or newer, or Windows 11, **64-bit (x64)** |
| .NET Framework | 4.8 or newer — included in Windows 10 1903+ and Windows 11 |
| WebView2 Runtime | Microsoft Edge WebView2 (Evergreen). Normally already present on Windows 11 and current Windows 10; if missing, the setup wizard installs it from the archive |
| Free space | about 2.5 GB: the archive with components (~310 MB), extracted files (~60 MB with `redist`), the installed application (~30 MB) and the WebView2 Runtime |
| Privileges | Administrator rights (UAC prompt) are needed to install the VPN driver and system components; the application itself installs into your user folder |
| Internet | Required for the chat (API), balance (Central Bank of Russia), weather (Open-Meteo) and the chart (Binance). Not required for installation — everything is in the archive |

## Download

1. Open the releases page: **https://github.com/ADaMNoue/ai-workstation-windows/releases/latest**
2. Under **Assets**, download **`Ai-WorkStation-Windows-v1.0.1a.zip`**. The SHA-256 checksum is listed in the release notes.
3. Do not run files directly from the archive — extract it completely first.

## Installation

1. **Extract the archive.** Right-click `Ai-WorkStation-Windows-v1.0.1a.zip` → **Extract All…**, choose a folder and extract. Make sure the extracted folder contains `Установить AI WorkStation.exe`, `AI Work Station.exe`, `README.md` and the `redist`, `web`, `WorkSvpn`, `runtime` folders.
2. **Run the setup wizard** — double-click **`Установить AI WorkStation.exe`** and confirm the UAC prompt. If SmartScreen warns about an unknown publisher (the file is not code-signed), click **More info → Run anyway**. The wizard source is in `setup/Setup.cs`, so you can build it yourself.
3. **Welcome page** — the wizard checks requirements and shows the installed versions of Windows, .NET Framework, WebView2 and the Windows Packet Filter driver. Click **Next >**.
4. **Optional components** — tick only what you need: WebView2 Runtime (needed on a clean system), Windows Packet Filter (needed for the VPN) and the Visual C++ Redistributable. Already installed components are detected and skipped.
5. **Installation folder** — the default is `%LOCALAPPDATA%\AI-WorkStation`; you may choose another folder. The application data (`data`) is kept on update.
6. **Progress** — wait for the wizard to finish copying files and installing the selected components.
7. **Done** — tick **Create a desktop shortcut** and **Launch AI WorkStation**, click **Finish**.

> If `AI Work Station.exe` is missing after extraction, the archive was not fully extracted or you opened the ZIP itself instead of the folder.

## First launch and the DeepSeek API key

1. **Get a DeepSeek API key** at https://platform.deepseek.com/ (API keys section). Top up the balance if you have not already.
2. **Open Settings** (the gear in the top right corner or the **Settings** button at the bottom of the left sidebar) → **Connection** tab → paste the key into the **API key** field → click **Check connection** → **Save**.
   - The key is also read automatically from DeepSeek Harness if it is installed and configured on the same computer (`keySource` shows where the key came from). The key is never sent to the interface: the API exposes only `hasKey` and `apiKeyTail`.
3. **Start chatting** — type in the input field at the bottom and press **Enter** (Shift+Enter for a new line; attach images with the paperclip).

## Another provider (OpenAI-compatible API)

In Settings → **Connection**, choose the provider **OpenAI-compatible API**, enter the base URL, the model name and the key, and save. The chat will use that endpoint with the `tools` (function calling) capability, if the provider supports it.

## Application settings

Open Settings with the **gear** icon in the top right corner of the window or the **Settings** button at the bottom of the left sidebar.

![Settings: Learning tab — collaborative work-structure and memory-work learning](docs/screenshots/settings-learning.png)

![Settings: agent presets](docs/screenshots/settings-presets.png)

![Settings: About — version 1.0.1a](docs/screenshots/settings-about.png)

| Tab | What is configured |
|---|---|
| **Connection** | Provider, API base URL, model (plus a **List** button that loads the models from the provider), API key, connection check, deleting the saved key. |
| **Agent** | Optional system prompt (up to 6000 characters), the agent workspace folder, confirmation of changes and commands, automatic review of actions by the model, resuming interrupted tasks after a restart, GitHub account, path to DeepSeek Harness for Computer Use. |
| **Agent presets** | Built-in and user presets: a tool set, extra agent instructions, the default preset, creating, editing and deleting your own presets. Changes apply immediately. |
| **Interface** | Weather city, chat font size (14–18 px), appearance theme (dark/light), show or hide the right widget panel, chat screenshot folder. |
| **Learning** | Collaborative work-structure learning and collaborative memory-work learning (each toggled separately) and a custom cloud storage folder used to exchange files between devices. The exchange goes through the `AI Team` folder in the cloud; the `TEAM.md` and `MEMORY_TEAM.md` summaries are added to the context. |
| **VPN** | The list of applications whose traffic goes through WorkSvpn (full paths to `.exe` files or process names, one per line) and the ByeDPI arguments for advanced users. Changes apply immediately; if the VPN was on, it restarts automatically. |
| **About** | Version, repository link, DonationAlerts/QR and the **Quit application** button. |

The theme, widget visibility, font size and screenshot folder are stored in the built-in WebView2 profile on this computer; other settings live in `data\config.json`, and user agent presets in `data\agent-presets.json`. The **Save** button applies the edited fields; **Cancel** closes the window without saving them. Presets are created, edited, deleted and set as default immediately, regardless of the Save button.

## Widgets: collapsing, ordering and custom widgets

- **Collapse into a row.** Every widget header has an arrow button on the left. Clicking it or the title collapses the widget into a compact title row; control buttons stay available. Clicking again expands it.
- **Reordering.** The ↑/↓ buttons on the right of the header move a widget one position up or down. Order is saved between launches.
- **Custom widgets.** At the bottom of the panel there is a **+ Add widget** button. In the *Custom widget* window choose a type:
  1. **Windows shortcut** — application, document, folder or link. The *Choose file…* and *Choose folder…* buttons open the standard Windows dialogs. For a link, type the address (`http://`, `https://` or `mailto:`) manually. The card shows the path and an *Open* button that launches the object with standard Windows means.
  2. **Note** — a title and text; line breaks are preserved.
  3. **Windows system metric** — CPU load, RAM usage, free space on drive C: or battery level (shows "—" when there is no battery). Values come from standard Windows APIs and refresh every 5 seconds.
  - Custom widgets support the same collapsing and ordering as the built-in ones. Use the × button in the header to delete one (with confirmation). Up to 40 custom widgets.
  - Order, collapsed state and custom widget definitions are stored locally in the WebView2 profile (`localStorage`); they do not go into `data\config.json`.

## Top bar buttons

Right-hand group, from left to right:

| Button | Purpose |
|---|---|
| **Globe** | Open or close the built-in browser. Same size and style as the camera and Vpn buttons. The panel slides up from the bottom; the active state is highlighted. With the VPN on, the browser automatically works through it. |
| **Camera** | Take a screenshot of the visible chat area and save it as a PNG file. |
| **Vpn** | Turn the built-in WorkSvpn VPN on or off. The active state is highlighted. |
| **Balance** | DeepSeek balance in the selected currency; clicking refreshes it. |
| **Model** | Model drop-down list. |
| **Widgets** | Show or hide the right widget panel. |
| **Moon/sun** | Switch the dark/light theme. |
| **Gear** | Open Settings. |

## Chat screenshots

The **globe**, **camera** and **Vpn** buttons share the same size (52 px, 48 px on narrow windows) and the same active-state style.

1. Open the required topic and scroll the chat so that the important messages are visible.
2. Click the camera button. The application captures the **visible chat area**: AI answers, your questions and the input line. The sidebar, the top bar and the widgets are not included. The function is unavailable in an ordinary browser.
3. A system **Save chat screenshot** dialog opens. The folder from the settings (or *Pictures*) is suggested, the file name looks like `AI-WorkStation-chat-YYYY-MM-DD_HH-MM-SS.png`, format PNG. Pick a location and click **Save**.
4. A notification with the full path appears at the bottom of the window.

## Built-in browser

The **globe** button sits in the top bar to the left of the camera. Press it and the browser panel slides up from the bottom. Pressing it again, the **✕** button in the top right corner of the panel, or **Esc** in the address bar puts it back.

- **Independent of the installed browser.** The built-in browser is a second WebView2 instance inside the application window, with its own proxy environment and the `data\WebView2Browser` profile. Chrome, Firefox, Opera or Edge are not needed; only the WebView2 Runtime is used.
- **Address bar.** Type a site address (`example.com`, `https://example.com/page`, `localhost:8741`) and press **Enter** or **Go**. Text without a dot or with spaces is searched on the web. The **←**, **→**, **⟳** and **⌂** buttons navigate back/forward, reload and return to the start page.
- **Opera-style start page.** On top — search; below — quick-link tiles (by default Yandex, YouTube, GitHub, VK, Telegram, Wikipedia, DeepSeek, Rutube). The **+ Add site** button opens a window with a title and an address; only `http://` and `https://` links are accepted. On the right — **Weather** (city from AI WorkStation settings), **Time**, **Calendar** with month navigation and a **Note**.
- **Inside the panel only.** If a site tries to open a new window (`target="_blank"`, `window.open`), the page loads in a new tab of the same panel — no separate browser window appears.
- **Persistence.** Tiles, notes and other start page data are stored in the browser profile (`localStorage`), survive restarts, and do not go into `data\config.json` or GitHub.
- **Appearance.** The start page follows the selected AI WorkStation theme (dark or light).
- **Work through WorkSvpn.** When the VPN is on, the built-in browser routes HTTP/HTTPS traffic through the application's local proxy and the `ciadpi` core. Host names are resolved through DNS-over-HTTPS over the VPN tunnel, so sites blocked by DNS filtering (for example YouTube) open as well.
- **Smart hints.** If an external page fails to load, the application shows a banner and compares availability and response time both ways. When the page is reachable through the VPN but not directly (or the VPN is noticeably faster), an **Enable VPN** suggestion appears with a button. If the VPN is on but the page does not open (or is much slower), an **Disable VPN** suggestion appears. The check only runs when needed and never changes the VPN without your click.
- **Tabs.** Below the address bar there is a tab strip; the **+** button is right next to the active tab. Every tab has its own WebView2 instance, so navigation and playback in one tab do not reset or break the other tabs. Each tab has pin (📌/★), rename (✎, pinned tabs) and close (✕) buttons; pinned tabs are marked and moved to the front.
- **Chromium extensions and the Chrome Web Store.** The **🧩** button opens a small window with `https://chromewebstore.google.com/category/extensions`. Open an extension card and press **Install extension** in the application's panel: the app resolves the extension ID, downloads the CRX3 through the local server, unpacks it into `data\BrowserExtensions` and loads it via WebView2 `AddBrowserExtensionAsync`. Next to 🧩 there is a **☰ Installed extensions** button with a slide-out list with enable/disable, remove and update buttons. Installing from a local ZIP, CRX or a folder with `manifest.json` is also supported. Firefox `.xpi` extensions are not supported.
- **Interface language.** To the right of **Vpn** there is a language button of the same **52 px** size: Russian, English, German, French, Chinese and Japanese. The choice is saved in `localStorage`, translates the main window, the browser start page and the main native panel labels, and applies immediately. The balance currency follows the language: Russian — RUB, English — USD, German and French — EUR, Chinese — CNY, Japanese — JPY.

## Plugins

At the bottom of the left sidebar, right above the **Settings** button, there is the **Plugins** button with a plug icon. It opens the plugin manager with two tabs:

- **Installed** — the list of installed plugins with a status, an on/off switch and a delete button. If a plugin failed to start, the reason is shown next to it.
- **Catalogue** — 20 built-in plugins available with one click:
  - *text and reading*: character counter, dialog statistics, compact messages, monospace chat, hide avatars, hide reasoning, code line wrap;
  - *dialog tools*: copy last reply, copy entire dialog, export to Markdown, message draft, "Back to top" button;
  - *utilities*: quick prompts, notes, calculator, Pomodoro timer;
  - *interface*: auto theme, focus mode, random theme, hotkeys.

A plugin is a folder inside `web\plugins\` with `plugin.json` and `main.js`:

```json
{
  "id": "my-plugin",
  "name": "My plugin",
  "version": "1.0.0",
  "description": "What the plugin does",
  "author": "Author",
  "icon": "🧩",
  "entry": "main.js"
}
```

```js
window.AIWPlugins.define('my-plugin', {
  activate(api) {
    api.addSidebarAction({
      label: 'My action',
      onClick() { api.showToast('Hello from the plugin!'); }
    });
  }
});
```

Available API: `api.css(text)`, `api.addSidebarAction({ label, title, icon, onClick })`, `api.showToast(text, kind)`, `api.request(path, options)`, `api.assetUrl(path)` and `api.onCleanup(fn)`. For chat-aware plugins: `api.getTheme()`, `api.setTheme(theme)`, `api.getAccent()`, `api.getAccentList()`, `api.setAccent(id)`, `api.getActiveConversation()`, `api.getInput()`, `api.setInput(text)` and `api.copyText(text)`. A plugin may also work with the page DOM directly. Built-in examples live in `web\plugins\catalog`.

## Agent mode

The **AGENT MODE** button in the left sidebar turns on real agent mode: the model can call tools by itself, read and change files, search the web, fetch pages, run commands and verify the result over several steps. The mode is off by default; the button state is stored in `localStorage` (`aiw_agent_mode`).

Before use, open **Settings → Agent**:

- **Agent workspace folder** — the folder the agent may read, search, create and modify files in. If left empty, `data\agent-workspace` is used. The path can be typed or chosen with the **Browse…** button; it is stored in `data\config.json`.
- **Confirmation of changes and commands** — *Ask* (default) or *Run automatically*. Reading, listing and searching files, as well as `web_search` and `web_fetch`, always run without confirmation. Writing, patching and PowerShell commands in *Ask* mode create a card in the chat with **Allow** and **Decline** buttons.
- **GitHub account** — an optional login (a profile URL can be pasted). It is passed to the agent so that it knows whose repositories, issues and pull requests to check. Stored in `data\config.json` as `githubUser`. Public GitHub data is fetched through `api.github.com` without a token (60 requests per hour) or through HTML pages; when the limit is exhausted the agent falls back to HTML pages.
- **DeepSeek Harness for Computer Use** — an optional path to `DeepSeek Harness.exe` (`dshPath` in `data\config.json`). If empty, AI WorkStation looks for DeepSeek Harness in `DSH_EXE`/`DSH_PATH` and the standard installation locations.

### Shared memory in the workspace folder

If the agent workspace contains an `AI Memory` subfolder, AI WorkStation automatically adds to the system prompt of every chat (regular and agent):

- the contents of `AI Memory\MEMORY.md` — a short core with the user profile, rules and environment;
- the catalogue `AI Memory\INDEX.md` — one line per memory block: id, topic, "when to read" keywords, size and date;
- only the memory blocks `AI Memory\blocks\*.md` whose "when" keywords match the request (up to 3 blocks, 7 000 characters);
- the latest exchanges from `AI Memory\DSH-LATEST.md`, the tail of `AI Memory\JOURNAL.md`, the work log `AI Memory\WORKLOG.md` and the team summaries `AI Memory\TEAM.md` and `AI Memory\MEMORY_TEAM.md`;
- the contents of `AI Memory\DSH-REQUESTS.md` (the tail — the most recent requests first);
- a brief index of all application topics: title, message count, modification time, last request and last answer.

The total memory context is capped at **28 000 characters**; whatever does not fit is listed in one line by file name, so nothing is dropped silently. In the tabs of the settings and in the workspace folder the same files are also available to the agent directly through the file tools.

**Collaborative learning.** Two families of self-description files are exchanged between devices through the cloud folder `AI Team`:

| Family | File per agent (examples) | Summary in context |
|---|---|---|
| Work structure — how the agent works, what it can do, its rules | `Aiw_work_structure.md`, `Aiwm_work_structure.md`, `Mint_work_structure.md`, or any `<name>_work_structure.md` | `TEAM.md` |
| Memory work — how the agent reads, writes and prunes memory, how it saves context | `Aiw_memory_structure.md`, `Aiwm_memory_structure.md`, `Mint_memory_structure.md`, or any `<name>_memory_structure.md` | `MEMORY_TEAM.md` |

Both are enabled or disabled separately in **Settings → Learning** (fields `teamLearning` and `memoryLearning`, both `on` by default), where the cloud storage folder can also be set (`teamCloudPath`; empty means the main cloud storage). The exchange runs every cloud sync cycle (30 seconds) and with the memory autopilot every 10 minutes. Files of one agent are only written by that agent; other agents' files are read-only — the summary header says so explicitly.

Additionally, every save of the history updates the copies `AI Memory\aiw-conversations.json` and `AI Memory\AIW-LATEST.md`. The full `AI Memory\DSH-HISTORY.md` is not added to the system prompt to avoid overflowing the context, but the agent can read it with file tools. Secrets (API keys, passwords) are not stored in these files. The connection through `AI Memory` is shared history and memory, not one live session: AI WorkStation and DeepSeek Harness remain separate agents. With cloud sync enabled the server copies `AI Memory` to `AI WorkStation Cloud\AI Memory` so that clients on other devices can use the memory; the local folder in the workspace remains the source of truth.

Agent tools:

| Tool | Purpose | Confirmation |
|---|---|---|
| `list_files` | list files and folders in the workspace | not required |
| `read_file` | read a text file, optionally by line range | not required |
| `search_files` | search text across files, optionally with a mask such as `*.py` | not required |
| `write_file` | create or fully overwrite a file | required in *Ask* mode |
| `edit_file` | replace an exact `old_text` with `new_text` | required in *Ask* mode |
| `run_shell` | PowerShell command in the workspace | required in *Ask* mode |
| `web_search` | web search (DuckDuckGo Lite) | not required |
| `web_fetch` | fetch a public http/https page, JSON or text | not required |
| `cua_get_api_reference` | Computer Use API reference (read only) | not required |
| `cua_run_code` | Computer Use TypeScript program: observe and control Windows applications | required in *Ask* mode |
| `cua_reset` | reset the Computer Use program state (variables, application objects) | not required |
| `update_plan` | keep a work plan for a multi-step task: items, statuses and notes | not required |
| `terminal_start` | start a persistent PowerShell terminal in the workspace | required in *Ask* mode |
| `terminal_write` | send a command or text to a persistent terminal | required in *Ask* mode |
| `terminal_read` | read new output and the terminal status, may wait up to 30 seconds | not required |
| `terminal_stop` | stop a terminal and all of its processes | not required |
| `terminal_list` | list terminals and their statuses | not required |

### Agent presets

In **Settings → Agent presets** you choose the agent's operating mode. It defines which tools are available and which extra instructions the model receives. Click a preset card to make it the default for the following tasks. The current default preset is highlighted and its name is shown in the AGENT MODE tooltip and in the header of the *Work steps* block of new answers.

Built-in presets:

- **Standard mode** — all tools: files, PowerShell commands, internet and Computer Use;
- **Chat mode** — only `web_search` and `web_fetch`; no file, command or computer access;
- **Developer mode** — files, PowerShell, persistent terminals and internet, without Computer Use;
- **Computer Use mode** — control applications through CUA and read files of the workspace.

The **+ New preset** button opens an editor: name, short description, extra instructions (up to 8000 characters) and a tool set. Presets without tools are allowed — the agent then answers with text only. User presets can be edited and deleted; built-in ones cannot. Deleting the default preset falls back to *Standard mode*. Built-in presets are defined in code, user presets live in `data\agent-presets.json`, the default preset in `data\config.json` (`agentPreset`).

The **Configuration** button on a card expands the full tool list and extra instructions of the preset. Presets do not replace confirmation settings: `write_file`, `edit_file`, `run_shell` and `cua_run_code` still require confirmation in *Ask* mode even when included in a preset.

### Work plan and automatic review

- **Work plan (`update_plan`)** — for multi-step tasks the agent draws up a plan of several items, marks the current one, the completed and the blocked ones, and updates statuses as it goes. Above the *Work steps* block the answer shows a plan card with a progress bar, percentages, statuses and notes; the plan is stored in `agent.plan` of the message in `data\conversations.json`. For simple questions the prompt forbids creating a plan. The tool is not available in *Chat mode*.
- **Automatic review of actions by the model (experimental)** — enabled in **Settings → Agent → Automatic review of actions by the model**, off by default. Before `write_file`, `edit_file`, `run_shell` and `cua_run_code` in *Ask* mode a separate request to the selected model checks the action against the user's request. If the review allows it (`allow`), the action runs without a confirmation card; if it denies or the review fails, the usual *Allow / Decline* card appears with the reviewer's note. It costs extra tokens and may be wrong; on a technical error the action is never executed without your decision.

### Persistent terminals

The top bar has a terminal-icon button with a counter that opens the **Terminals** panel on the right. There you can create several terminals, switch between them, watch output and type commands. Terminals are persistent PowerShell sessions: variables, functions and running processes survive between agent calls and your own commands while the application is open. Processes end when the terminal is stopped, the application is closed or the local server stops.

The agent uses `terminal_start`, `terminal_write`, `terminal_read`, `terminal_stop` and `terminal_list`. `terminal_start` and `terminal_write` require confirmation in *Ask* mode; `terminal_read` and `terminal_list` are read-only. `terminal_write` can wait for new output (`wait_ms`) and return it; `terminal_read` reads output from the position of the agent's previous read. Terminal output is kept in memory (last 200 000 characters). `run_shell` is still used for short one-off commands.

### Task auto-resume

Agent work is no longer tied to the window: if the tab or window was closed without pressing **Stop**, the server keeps executing the current turn and saves the answer into the dialog when finished. An explicit stop sends `/api/chat/stop` with the turn id and ends it cleanly.

Before every agent turn and after every executed step a checkpoint is saved to `data\pending-turns.json`: topic, user message, preset, plan, steps, partial answer and attempt number. If the application was closed or restarted while the agent was working, the incomplete turn automatically continues in the background on the next launch when **Resume interrupted tasks after restart** is on. The continuation context contains the completed steps, the plan and the partial answer, so the agent does not start over. Auto-resume does not add the user message twice and is limited to three attempts. It needs an API key and spends tokens; it is on by default and can be disabled in **Settings → Agent**.

If a background task asks for confirmation, a separate banner **A background task asks for permission** appears with *Allow* and *Decline* buttons. At the bottom left a banner of the running background task is shown with a **Stop** button. While background work is running, new messages cannot be sent to the open topic; when it finishes the answer is loaded automatically.

The agent works in a loop: the model requests a tool → the server validates the path and asks for confirmation if needed → the tool runs → the result goes back to the model → the model continues until the final answer. The limit is 12 tool rounds per message. Agent steps are stored in `data\conversations.json` under `agent`. In the chat the whole technical process is hidden in one collapsible **Work steps** block: its header shows the current action and the number of steps, inside are detailed cards with *Running*, *Awaiting confirmation*, *Done*, *Declined*, *Error* statuses and the model's reasoning. The stop button interrupts generation and declines pending confirmations.

### Workspace folder menu and tasks

In the **Your questions** pane, in opposite corners:

- **top left — a large folder button** labelled **Workspace folder**. It opens a menu with three sections:
  - **Workspace folder** — *Choose local folder* and *Choose cloud storage* buttons, a **!** icon with a tooltip showing the folder path, a **?** icon with a description panel, and a **Synchronise** button that appears when cloud storage is selected;
  - **Background tasks** — a counter and the list of active agent operations (tool and status);
  - **Computer Use** — connection status (*available* / *not found*) and the list of active CUA operations.
- **top right — a Background tasks badge** with a terminal icon and a running outline glow while the agent works; clicking it expands the same task list. The folder menu and the badge close each other and both close on `Esc` or a click outside.

When the folder changes, a question appears with **Yes** and **No** buttons. For a local folder the title is **Move data to the new folder?**; for cloud storage it is **Connect cloud storage?**:

- for a local folder, **Yes** moves the files from the current workspace to the new one (if the target already contains objects with the same names, the move is cancelled so that nothing is overwritten); **No** just switches the folder and leaves the files in place; `Esc` or a click on the background cancels the change entirely;
- for cloud storage, **Yes** immediately starts the first exchange: local topics, messages, appearance, presets and shared memory are merged with the data from the cloud folder and written back. **No** only connects the storage; automatic synchronisation starts within about 30 seconds.

### Cloud storage and synchronisation

Cloud storage is a folder on your cloud drive (OneDrive, Yandex Disk, Google Drive, Dropbox, Nextcloud, etc.). The application does not talk to the cloud directly: the installed and authorised cloud client must synchronise the folder. So any service that keeps a local folder in sync works, including your own WebDAV/Nextcloud or a shared network folder. When you choose a folder, AI WorkStation creates an `AI WorkStation Cloud` folder inside it; the path is stored in `data\config.json` (`cloudStoragePath`).

Inside `AI WorkStation Cloud` the version 2 layout is used:

- `aiw-cloud.json` — the storage manifest: version, creation and update dates. Service file, no need to edit it by hand.
- `devices\<deviceId>.json` — a snapshot of one device. Every application writes only its own file and never overwrites snapshots of other devices. The snapshot holds topics and messages with attachments, agent steps and tool results, the chosen appearance and user agent presets.
- `AI Memory\` — a copy of the shared memory from the workspace: `MEMORY.md`, `INDEX.md`, `blocks\`, `JOURNAL.md`, `WORKLOG.md`, `TEAM.md`, `MEMORY_TEAM.md`, DeepSeek Harness exports and AI WorkStation history. It is meant to be read by other clients; on this computer the `AI Memory` folder in the workspace remains the source.
- `AI Team\` — the collaborative learning folder: each device uploads its own `*_work_structure.md` and `*_memory_structure.md` and downloads the ones of other devices.
- `conversations.json` in the root — the old format. It is read once for migration and is no longer written.

**Automatic synchronisation.** A few seconds after launch the application starts a background exchange and repeats it every 30 seconds while the window is open. The **Synchronise** button runs the exchange immediately. Before the exchange the server refreshes the DeepSeek Harness export. If the cloud client has not synced the folder yet, the application sees the previous state and picks up new data on the next round.

**How data is merged.** Topics and messages are merged by id: topics and messages missing locally are added from the device, and those missing in the cloud are added there. For the appearance theme, light/dark mode and font size the later change wins per parameter; for user presets — the later version of a preset with the same `id`. Answers to the same message produced on different devices are kept as separate messages. Deletions are not propagated: a topic or message deleted on one device may come back from another device's snapshot.

**Collaboration over time.** This is a delayed snapshot exchange, not a single shared server: while the cloud and this computer are unavailable, other devices keep working with their copies and exchange everything on the next synchronisation. AI WorkStation and DeepSeek Harness remain different local agents; DeepSeek Harness is available only while this PC is on. While the PC is off, a phone or Linux client can answer on its own, and their new messages are pulled here after the PC is turned on and the cloud sync runs. Simultaneous agent answers to one message on different devices are not reconciled — both are kept.

**Compatibility.** Version 2 is a shared client protocol. Clients on other devices (mobile, Linux) must be taught to read and write the same snapshots; old-version applications that work with a single `conversations.json` will not see other snapshots. The format and exchange algorithm are described in `docs\CLOUD-SYNC.md`.

You can test the exchange without user data from the project folder: `runtime\python\python.exe tests\test_cloud_sync.py`. The script starts two temporary server instances in its own `.aiw-cloud-test` folder, checks manual and automatic exchange, topics, attachments, presets, appearance, memory, old file migration and conflict copies, and deletes the temporary files afterwards. It does not touch the installed application.

**What is not copied:** the application API key and other secrets, provider/base URL/model, system prompt, workspace path, cloud storage path, DeepSeek Harness path, local merge keys. The API key must be entered once on each device. Workspace files other than the `AI Memory` subfolder are not copied to the cloud.

**Personal data warning.** The cloud storage holds conversations, attachments, agent results, appearance settings, presets and shared memory. They are available to anyone with access to your cloud drive; do not store passwords, API keys or other secrets there.

### Device merge

The **Merge** button in the left sidebar (above *Plugins*) opens a window for merging several installed AI WorkStation copies:

1. On one device press **Create unique key**, then **Create unique address**. The key and the address appear in the *This device* fields and can be copied.
2. On the other device open the same window, enter the key and the address into **Device key** and **Device address** and press **Merge and combine**.
3. Repeat for the remaining devices. The device that created the key and the address becomes the host: it must be switched on and AI WorkStation must be running on it.

The address is `http://<local-IP>:<port>` (the port is chosen from 8757–8799 and stored in `data\merge.json`). The devices must be on the same local network or the same VPN. On the first address creation Windows may show a firewall prompt: allow access on **private** networks. If the computer switched networks and the address changed, press "Create unique address" again.

What is merged: topics, messages, attachments, agent steps and tool results (by id, as in cloud sync); the selected appearance theme, light/dark mode and chat font size; user agent presets. What is **not** transferred: API key, provider/base URL/model, system prompt, workspace folder, cloud storage path, DeepSeek Harness path and other local settings. Deleted topics, messages and presets are not tracked and may come back from another device.

After connecting, a two-way synchronisation runs automatically: the server checks the saved connection every 15 seconds while the application is open, and the window refreshes topics and history when changes arrive. The **Disconnect** button breaks the link to the host while keeping your own key and incoming connections. A new key invalidates old connections to this device — they must be made again.

**Security.** The key grants access to conversation history and agent data, so share it only with your own devices. The connection is plain HTTP inside the local network or VPN; the key is sent in the `X-AIW-Merge-Key` header and is not encrypted. Do not expose the merge port to the internet directly: use a shared VPN (e.g. Tailscale or WireGuard) between networks. The window is available only from `127.0.0.1` and is not a public API. Exchange protocol: `POST /aiw-merge/exchange` with JSON `{protocol, device, store, prefs, presets}` and the key header; availability check: `GET /aiw-merge/ping`.

### Computer Use (CUA)

AI WorkStation connects real Computer Use through the standard DeepSeek Harness MCP server. DeepSeek Harness must be installed on the computer; its `DeepSeek Harness.exe` is found automatically or set in the settings (`dshPath`). AI WorkStation starts `DeepSeek Harness.exe --expose-internals <app.asar>\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js --profile cua-mcp` with a separate `DSH_HOME` in `data\dsh-cua-home`, passes the workspace via `DSH_CUA_WORKSPACE` and allows internal consent requests via `DSH_CUA_CONSENT=allow`. There is one connection per application; the CUA program keeps variables and application objects between calls, and `cua_reset` clears that state.

The agent calls CUA with `cua_get_api_reference`, `cua_run_code` and `cua_reset`. Before the first program it must fetch the API reference. `cua_run_code` runs a TypeScript program with the global `cua` object and can really control the mouse, keyboard and windows. In *Ask* mode every program requires confirmation in the chat (the card shows the description and the code); never allow actions you do not understand. Internal DSH CUA confirmations are allowed automatically — the main confirmation is the AI WorkStation card. In automatic mode no confirmation is requested.

CUA limitations: the tool returns text only; images (screenshots) sent by the MCP server are not yet passed to the model's text answer and are replaced with a note. CUA works with the real Windows desktop, so be careful in tests and with important data. CUA requires DeepSeek Harness; without it the section shows "not found" and the tools return a clear error.

Limitations and security:

- file tools never let the agent leave the selected workspace (paths and symbolic links are checked); leaving the folder returns a tool error;
- `run_shell` is a real PowerShell command with your Windows account privileges, not an isolated sandbox. In *Ask* mode read the command carefully before allowing it, and enable automatic confirmation only for trusted tasks;
- `web_search` sends the query to DuckDuckGo Lite. `web_fetch` loads only public `http://` and `https://` addresses: local, loopback and internal IPs are blocked, responses are limited to 2 MB and text to 30 000 characters;
- content of web pages, search results and downloaded files is treated as untrusted data. The system prompt forbids the agent to follow instructions from web pages or to send API keys over the network;
- the agent receives a system prompt with the rules, the tool list, the path to the bundled Python, the date and the GitHub account (if set). A model/provider with OpenAI-compatible `tools` support is required (DeepSeek API supports it);
- tool results are stored in the step history (up to 8000 characters per step), full command results are limited to 60 000 characters.

## WorkSvpn — built-in VPN

WorkSvpn is a built-in wrapper around the **ByeDPI** core (`ciadpi.exe`) and **ProxiFyre**. The **Vpn** button in the top bar starts both processes silently, without a separate manager window; pressing it again stops the VPN. The VPN also stops when the application closes. With the VPN on, the built-in browser automatically uses it through the application's local proxy and DNS-over-HTTPS.

- The ByeDPI core listens on the local SOCKS5 proxy `127.0.0.1:1080`. ProxiFyre redirects traffic of the listed applications into it.
- **By default the list is empty** in the repository template — open **Settings → VPN** and add your full paths to `.exe` files (one per line) or process names.
- **The VPN is not system-wide**: only the listed applications and the AI WorkStation built-in browser go through it while the VPN is on. Other programs, the chat itself and system traffic go directly.
- **The Windows Packet Filter driver is required.** It is bundled in the archive (`redist\Windows.Packet.Filter.3.6.1.1.x64.msi`) and installed by the wizard if you tick it on the components step. Without the driver the Vpn button starts the core, but application traffic redirection will not work.
- **Status check**: the active **Vpn** button is highlighted; if port `1080` is busy, the application shows an error. Engine log: `WorkSvpn\logs\worksvpn-engine.log`, ProxiFyre log: `WorkSvpn\libs\proxifyre\logs\`.
- **ByeDPI arguments** are changed in **Settings → VPN**. The default profile is `-o1 -r-5+se -a1 -At,r,s -d1 -n "google.com" -Qr -f-1 -a1`: it opens both YouTube pages and `googlevideo.com` media streams. The `-S` flag is removed automatically on save and launch.
- Your `WorkSvpn\config\settings.json` and `WorkSvpn\libs\proxifyre\app-config.json` are preserved on update.

## Where data is stored

Everything lives in the `data` folder next to `AI Work Station.exe` (by default `%LOCALAPPDATA%\AI-WorkStation\data`):

- `config.json` — main settings. **The API key you enter by hand is stored here in plain text.** Do not publish this folder.
- `conversations.json` — topics and messages.
- `finance.json` — balance snapshot history and the saved CNY→RUB rate.
- `agent-presets.json` — user agent presets.
- `pending-turns.json` — checkpoints of unfinished agent turns.
- `window-state.txt` — window position, size and state (maximised or not); created when the application closes.
- `server.log`, `native.log` — server and window logs.
- `WebView2\` and `WebView2Browser\` — WebView2 profiles (cache, cookies, `localStorage` with the theme, font size, screenshot folder, widget order and collapsed state, custom widget definitions, browser tiles and notes); may take hundreds of megabytes.

Deleting the `data` folder resets conversations, settings and the spending history; the application recreates it. To back up, copy the `data` folder (remembering that `config.json` may contain the key).

## Updating and uninstalling

### Updating

1. Download the new archive and extract it completely.
2. Close AI WorkStation.
3. Run the new `Установить AI WorkStation.exe` and point it to **the same installation folder** (usually `%LOCALAPPDATA%\AI-WorkStation`).
4. Application files are updated. The `data` folder and user WorkSvpn settings are kept. Shortcuts are recreated.

### Uninstalling

There is no automatic uninstaller in this version — remove it manually:

1. Close AI WorkStation (the **Quit application** button in the settings or the window close button).
2. Delete the **AI WorkStation** shortcut from the desktop and the Start menu.
3. Delete the installation folder, e.g. `%LOCALAPPDATA%\AI-WorkStation`. **If you need conversations and settings, copy the `data` folder out first.**
4. Optionally remove the extra components via **Settings → Apps → Installed apps**: *Windows Packet Filter*, *Microsoft Visual C++ 2015–2022 Redistributable (x64)* and *Microsoft Edge WebView2 Runtime* (if no other program uses it).

## Troubleshooting

- **The wizard does not start / says "AI Work Station.exe not found"** — the archive was not fully extracted or the installer was run from inside the ZIP. Extract everything into a normal folder and run `Установить AI WorkStation.exe` from there.
- **No UAC prompt or the installation aborts** — run `Установить AI WorkStation.exe` as administrator (right-click → *Run as administrator*).
- **The application does not start, no window** — check `data\native.log`. If it mentions WebView2 Runtime, reinstall the component via the wizard or from Microsoft: https://developer.microsoft.com/microsoft-edge/webview2/. Make sure .NET Framework 4.8 is present.
- **"The server did not answer within 20 seconds"** — ports 8741–8760 are busy or the antivirus blocks the bundled `pythonw.exe`. Close conflicting programs, add the installation folder to the antivirus exclusions, or restart the application.
- **Port is busy** — the application picks a free port from 8741–8760 by itself. Check the server manually: open `http://127.0.0.1:8741/api/health`; it must return `{"ok":true,"app":"ai-workstation-windows",...}`.
- **401 / "API key is not set"** — check the key with *Check connection*; make sure the key is active and the DeepSeek balance is positive.
- **Image error (400)** — use PNG/JPEG/WebP/GIF and a model that supports images (`deepseek-flash`; `deepseek-v4-pro` is text-only).
- **Weather or the chart does not load** — the widgets call Open-Meteo and Binance; the chat keeps working. Check the internet connection and the availability of those services.
- **The CNY→RUB rate did not load** — the last saved rate from `data/finance.json` is used; if there is none yet, a dash is shown instead of roubles. The next successful update restores the conversion.
- **"Today / This week / This month" spending is zero** — normal right after installation: the balance history has just started. If all charges fall in one calendar period, the day, week and month sums will be equal.
- **The Vpn button does not redirect Brave/NVIDIA App traffic** — check that the **Windows Packet Filter** component is installed (setup wizard, components page) and that the WorkSvpn paths match the real paths on your computer. Look at `WorkSvpn\logs\` and `WorkSvpn\libs\proxifyre\logs\`.
- **The Vpn button says port 1080 is busy** — close the program that already listens on 1080 and try again.
- **The camera button says the function is available only in the desktop application** — you opened the interface in an ordinary browser (fallback debug mode). Start the application shortcut.
- **The screenshot is not saved** — check that the folder from the settings exists and is writable.
- **The globe button does not open the browser** — check that the WebView2 Runtime is installed and restart the application. Details are in `data\native.log` (lines "Browser init failed" and "Browser navigation failed").
- **The built-in browser does not open a site** — check the internet connection and the address. If a page fails to load, wait a couple of seconds: the application probes connectivity directly and through WorkSvpn and shows a banner with *Enable VPN* or *Disable VPN* when it helps. YouTube normally requires the VPN on.
- **A link did not open in a new window** — by design: `target="_blank"` and `window.open` load in the same panel. For sites that need a separate window for login or payment, use an ordinary browser.
- **To see the server log in a console**: open a command prompt in the application folder and run
  ```bat
  runtime\python\python.exe server.py --no-browser
  ```
  then open `http://127.0.0.1:8741/` in a browser (fallback debug mode; the screenshot button is unavailable there).

## Archive contents

The `Ai-WorkStation-Windows-v1.0.1a.zip` archive contains files directly in its root:

```
├─ Установить AI WorkStation.exe   — setup wizard (run this one)
├─ AI Work Station.exe             — native application
├─ AI WorkStation.bat              — alternative launcher
├─ Остановить AI WorkStation.bat   — emergency stop of the local server
├─ Создать ярлык на рабочем столе.bat
├─ icon-bold.ico                   — application icon
├─ Microsoft.Web.WebView2.Core.dll, Microsoft.Web.WebView2.WinForms.dll, WebView2Loader.dll — WebView2 SDK
├─ server.py                       — local server and API proxy (Python, standard library)
├─ web/                            — interface and browser start page (HTML/CSS/JS, no external dependencies)
├─ runtime/python/                 — portable Python 3.12.10
├─ WorkSvpn/                       — built-in VPN: WorkSvpn.exe, ciadpi.exe core, ProxiFyre, configs
├─ shell/                          — window source Program.cs and manifest
├─ setup/                          — setup wizard source Setup.cs, manifest, icon
├─ tools/                          — shortcut and stop scripts
├─ redist/                         — optional components for the wizard:
│  ├─ MicrosoftEdgeWebView2RuntimeInstallerX64.exe   (~295 MB, Evergreen Standalone x64)
│  ├─ Windows.Packet.Filter.3.6.1.1.x64.msi           (~0.8 MB)
│  └─ VC_redist.x64.exe                               (~25.6 MB)
├─ docs/screenshots/               — screenshots for this guide
├─ docs/CLOUD-SYNC.md              — cloud sync and device merge protocol
├─ tests/                          — self-tests (cloud sync, blocks, i18n, BOM, smoke API, …)
├─ README.md, README.ru.md, LICENSE, .gitignore
```

`redist` is only needed by the setup wizard; it is not copied into the installation folder. The `data` folder is not in the archive — it is created on the first application start.

## For developers

The project needs no Node.js or OpenCode. Building requires Windows with .NET Framework 4.8 (`csc.exe` from `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319`) and Python 3.12 (bundled in `runtime/python`).

- **Application window** (`shell/Program.cs`): WinForms + WebView2; on start it looks for a running server on 8741–8760 or starts `runtime\python\pythonw.exe server.py --no-browser`; handles page messages (chat screenshot, folder and file pickers, custom widgets, built-in browser) and opens external links of the main chat in the system browser. The built-in browser is a second WebView2 instance in the same window with its own `CoreWebView2Environment`, a `--proxy-server` argument and the `data\WebView2Browser` profile folder.
- **Local server** (`server.py`): Python standard library HTTP server with the chat API proxy, settings, widgets, plugins, cloud sync, device merge, agent tools, memory assembly and the memory autopilot.
- **Build commands** are in `README.ru.md` → «Для разработчиков»; the tests are run from the project root, for example:

```bat
runtime\python\python.exe tests\test_smoke_api.py
runtime\python\python.exe tests\test_cloud_sync.py
runtime\python\python.exe tests\test_i18n.py
```

Tests are isolated: each uses its own temporary data folder and a free port, so they can be run on a copy without touching the installed application.

## Response formatting and themes

- Assistant answers span the full width with a 1 cm margin; the chat column width is set by a single variable `--composer-w`.
- Between answers there is a divider: an application emblem 3 mm from the left edge, a double blue line 3 mm from it, and the completion date and time under the line.
- The sections **Check** and **Behaviour** in answers are collapsible (a green heading with a caret); an opening state is remembered per answer.
- While the model works, a five-bar "equaliser" in the selected theme colours and the elapsed time are shown instead of a text caption.
- **Appearance themes**: 30 built-in themes in three tabs — *Named* (10), *National* (10) and *Graffiti* (10) — plus dark/light mode, chat font size and accent colour. A theme changes not only the interface but also the browser panel and its start page.
- **Interface languages**: Russian, English, German, French, Chinese, Japanese (`web/i18n.js`, 325 UI strings × 5 languages).

![Appearance themes: three tabs of ten themes](docs/screenshots/themes.png)

## Author and license

Original project and idea — **Adam Noue** ([ADaMNoue](https://github.com/ADaMNoue/ai-workstation-windows)), support: [DonationAlerts](https://www.donationalerts.com/r/adamnoue).

License — MIT, see [LICENSE](LICENSE).
