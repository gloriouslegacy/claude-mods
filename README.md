# my-mods

Five Claude Code mods (plugins of function hooks). Requires **Claude Code 2.1.287 or later**.
Korean guide: [README.ko.md](README.ko.md)

---

## Commands at a glance

| Command | Example | Does |
|---|---|---|
| `/pin <note>` | `/pin upload to the drive when the render is done` | Pin a note and send it to Claude |
| `/pin ! <note>` | `/pin ! check the .env keys before deploying` | Same, marked important (red ★) |
| `/pin !! <note>` | `/pin !! stop, keep the old API` | Stop Claude's running turn and send the note now |
| `/pin done N` / `/pin undo N` | `/pin done 2` | Check off / reopen pin 2 |
| `/pin rm N` | `/pin rm 1` | Remove pin 1 |
| `/pin clear` | `/pin clear` | Remove every done pin |
| `/pin list` | `/pin list` | Print the board |
| `/pin` | `/pin` | Fold or unfold the board |
| `/aflow` | `/aflow` | Open the AFlow pane (main and subagents: models, tokens, calls, what each does, diffs) |
| `/aflow text` | `/aflow text` | Print the agent tree as text |
| `/aflow stats [days]` | `/aflow stats 30` | Sum the logged subagent runs by agent and model (default 7 days) |
| `/qhud-usage` | `/qhud-usage` | Read the usage endpoint now and print its answer |

---

## 1. What each mod does

### qhud — the session at a glance (formerly tcw)

Two lines under the prompt (`qhud.layout`: `bottom`, the default), no prefix:

```
Opus 5.5 · high · ⤷ Sonnet › Haiku   ⎇ main ↑2 ~3   67%
0% (2d 11h)  |  98% (2h16m)  |  82% (2d 12h)
```

With `qhud.layout` = `band` the same two lines sit above the prompt. For a single line, set `qhud.layout` = `compact`: the same content in one line under the prompt, coloured like `bottom` and without a prefix.

| Part | Meaning |
|---|---|
| `Opus 5.5` | The current model (`(1M)` on a 1M-context variant); follows `/model` switches |
| `high` | Reasoning effort of the last response (`low` / `medium` / `high` / `xhigh` / `max`; `--effort`, `/effort`); before the first response, the model's own `effortLevel` from settings (`{ "claude-opus-5-5": { "effortLevel": "high" } }`), else the top-level `effortLevel` |
| `⤷ Sonnet › Haiku` | The fallback chain from `fallbackModel` in settings.json. While a fallback is answering it reads `⤷ now Sonnet 4.5`. A chain given only with `--fallback-model` is not visible to mods, so it shows only once a fallback answers |
| `⎇ main ↑2 ~3` | Git status: branch (`@1a2b3c4` when detached), `↑` to push, `↓` to pull, `+` staged, `~` modified, `?` untracked, `!` conflicts; `✓` when clean. Left out outside a repository |
| `67%` | Context window fill; `-%` before the first response. Turns yellow past 50% and red past 80% |
| `98% (2h16m)` · `82% (2d 12h)` | Usage left in the 5-hour and weekly (all models) windows and time to reset; green, yellow under 50%, red under 20%. Subscriptions only |
| `0% (2d 11h)` | A model-specific weekly window, unnamed and always first; shown only for models the account has a separate cap on, as `/usage` shows it (one per model that has its own cap). Read from the account usage endpoint at most every 5 minutes, no tokens; off with `qhud.plan` = `false`. `/qhud-usage` reads the endpoint now and shows what it answered |

Refreshes every 15 seconds and whenever a response arrives. Shows a toast once, 5 minutes before the prompt cache expires (1 minute for a 5-minute cache). **Uses no tokens**: it only reads figures the engine already has.

### pinboard — notes pinned above the prompt

`/pin <note>` pins a note on a small board above the prompt that stays put however long the conversation gets. Start the note with `!` to mark it important (red, with ★), or with `!!` to interrupt Claude (below). Each row has `[✓]` to check it off (struck through, `[↺]` to reopen) and `[×]` on the right to remove it. The board is kept per folder: a new session in the same folder shows it as it was left. A session starts with the board folded to its header line (`N pins [Show]`), and adding a pin does not unfold it: click `[Show]` or type `/pin` to see the rows. Turn on `pinboard.showBoard` in `/config` to start unfolded.

Each new pin is also **sent to Claude at once**, and `/pin` runs even while Claude is working:

- Claude idle: the pin goes in as your prompt (`📌 Pin #1: …`), so Claude starts on it right away.
- Claude working: the pin is added to the conversation as a note from you and read at Claude's next step (when its current reply or tool call finishes), the same moment a message typed mid-turn is read. If the turn ends before another step reads it, it follows as a prompt (`📌 Pinned while you were working: …`).
- Claude working, `/pin !! <note>`: the running turn is stopped and the pin goes in at once as your prompt (`📌 Pin #1 (urgent — I stopped your turn for this): …`). Use it to change course now; a half-done reply or tool call is cut off, and Claude picks the work up again after reading the pin.

Off with `pinboard.deliver` = `false`.

The board also lists the prompts you type with Enter, whether Claude is working or idle, below the pins: dimmed, marked `»`, numbered separately from pins, each with a `[×]` button. Each one also leaves a dim `» #N` marker line in the transcript; click the row's text to scroll the conversation to that marker (`[×]` still removes). If the marker is gone (e.g. after compaction outside fullscreen), a toast says the turn is no longer in view and the row is kept. To get back to the latest turn, use Claude Code's own `Jump to bottom (ctrl+End)`. Each row shows only the first line; a row with more text has a `[+]` button (`[-]` once expanded) that shows the full prompt on the board (up to 20 lines, 200 characters per line). Slash commands (including `/pin`), notifications, plugin-sent prompts and prompts that are only control characters are not listed. The prompt is sent to Claude unchanged, and the list is not sent again. It lives in the session only (never saved to the folder, gone when the session ends, latest 20). On by default; turn off with `pinboard.capture` = `false` in `/config`.

| Command | Does |
|---|---|
| `/pin <note>`, `/pin ! <note>` | Pin a note (important with `!`) and send it to Claude |
| `/pin !! <note>` | Pin it as important, stop Claude's running turn and send it at once |
| `/pin done N`, `/pin undo N` | Check off / reopen pin N |
| `/pin rm N` | Remove pin N (same as its `[×]`) |
| `/pin clear` | Remove the done pins |
| `/pin list` | Print the board |
| `/pin` | Fold or unfold the board |

### agent-flow — main agent and subagents in one pane

Once a subagent exists, a one-line strip `main + N agents · R running · W waiting [Show]` (headline in magenta bold) appears above the prompt, folded like the pin board's line. `[Show]` / `[Hide]` unfolds one line each for main and every subagent (each row has the same `[+]`, `[sub_Diff]` and `[main_Diff]` buttons as the pane, the Diff ones only for an agent that edited files; clicking one opens the `/aflow` pane on that row's detail or diff, and clicking the same button again, while the pane shows what that button opened, closes the pane; the strip itself stays one line per agent). Turn the strip off with `agent-flow.band`, or start it unfolded with `agent-flow.showFlow`, in `/config`.

`/aflow` opens a pane (it no longer opens by itself; turn that on with `agent-flow.autoOpen` in `/config`) with the main agent and every subagent of the session, with details and diffs:

```
AFlow · main + 2 agents · 2 running · 0 waiting
● main  Fable 5.1  running  38.2k tok  ×14  ✎3  [main_Diff] [+]  Agent Fix the parser 41s
├ ● Explore "Summarize src/greet.js"  Haiku 4.5  2s 14:02–14:02  4.1k tok  ×3  ✎0  [+]
└ ● implementer "Fix the parser"  Fable 5.1  41s 14:02–  22.7k tok  ×9  ✎2  [sub_Diff] [+]  Bash npm test 3m20s  ⚠ slow 3m20s
▸ unlisted loops (1)
last: implementer · Edit src/parser.ts
```

| Part | Meaning |
|---|---|
| `●` | Yellow working (from its first request until its run ends, and again if main wakes it with a message), green done, red failed or stopped, gray idle. The headline's `running` counts main too while it is in a turn |
| `Explore "Summarize …"` | The subagent's type and task; children are indented under the agent that spawned them |
| `Fable 5.1` | The model it runs on; Fable is drawn magenta, since it spends its own weekly cap |
| `41s` | How long it has run (or ran) |
| `14:02–14:04` | Subagent rows only, right after the run time: start and end time, local 24-hour. A running agent shows `14:02–`. Same in the strip, the pane and `/aflow text`; no setting |
| `22.7k tok` | Tokens it spent: input, cache writes and output (cache reads left out) |
| `×9` | Tool calls it made |
| `✎2` | Files it created or edited |
| `Bash npm test 38s` | The tool call it is running now and for how long (`+1` when several run at once) |
| `⚠ slow 3m20s` | A tool call running past its threshold: 60 s, or 3 min for Bash / PowerShell. Yellow past it, red past 3×. Tools that wait by design (Agent, Monitor, AskUserQuestion, …) are never slow and are drawn dim |
| `thinking 1m10s` | A model request running 15 s or more with no tool call: long reasoning, not a stall |
| `⚠ silent 2m05s` | A working agent with no tool call and no model request under way for 2 min (red past 6 min) |
| `[+]` | Opens the model, the start of its task prompt and its last 5 tool calls with their times |
| `[main_Diff]` / `[sub_Diff]` | That agent's changes, one diff at a time |
| `▸ unlisted loops (N)` | Loops the engine's agent list does not name (a workflow's agents, engine forks like compaction), folded; click to unfold |
| `last:` | The latest thing that happened |

The pane shows this session's agents only, and `/aflow stats` records are kept across sessions. No tokens spent: it reads what the engine already has. `/aflow text` prints the same tree as text, and where no pane can be drawn (a `-p` run, an editor extension) `/aflow` prints it that way by itself.

### qcompact — a Compact button above the prompt

A `[Compact]` button (cyan bold) is always shown above the prompt. Click it once and it reads `[Compact?]` (yellow bold); click again within 5 seconds to run Claude Code's built-in `/compact` (no model is called separately). If the 5 seconds pass, it goes back to `[Compact]`. While compacting it reads `[Compacting…]` (dim) and clicks are ignored. No settings and no commands.

Idea from effortless (HeyCubit); no code was copied.

### todo-mark — colour the to-do lines

A line that starts with `▶ **할 일:** ` (the mark Claude Orchestration v0.43.0+ uses when it lists what you must do yourself) is coloured in the terminal. So is a line where a list marker (`-`, `*`, `+`, `1.`, `1)`) and one space come first, as in `- ▶ **할 일:** …`; the marker is coloured too. Lines inside code blocks, indented sub-list lines, quotes and all other lines stay as they are. A list to-do line that has an indented line under it (a sub-list or a continuation) is not coloured either, so the list nesting stays intact. Only the screen changes: the saved message and `/copy` keep the original text, and the colour stays after you resume a session. The desktop app, VS Code and other non-terminal views are not changed. Setting `todo-mark.color` (default `error`, the theme's red) takes a theme key such as `claude` or a value such as `#ff0000`. It is on as soon as it is installed; turn it off in `/plugin`. Checked on Claude Code 2.1.346.

---

## 2. Install

### Install script (recommended)

Download the release, unzip it, and run the script inside it. The repository is private, so you need `gh auth login` or a `GITHUB_TOKEN` (fine-grained token for this repository, Contents: Read-only).

```bash
# macOS / Linux / WSL
gh release download --repo gloriouslegacy/claude-mods --pattern 'my-mods-*.zip' --pattern SHA256SUMS.txt
unzip my-mods-*.zip && sh my-mods/install.sh
```

```powershell
# Windows
gh release download --repo gloriouslegacy/claude-mods --pattern 'my-mods-*.zip' --pattern SHA256SUMS.txt
Expand-Archive my-mods-*.zip -DestinationPath .
powershell -ExecutionPolicy Bypass -File .\my-mods\install.ps1
```

Run from the unzipped release, the script installs that bundle (no download, no checksum step). Run it on its own (with `gh` logged in or `GITHUB_TOKEN` set) and it downloads the latest release and checks it against `SHA256SUMS.txt`. It installs all five plugins in user scope, puts the files in `${CLAUDE_CONFIG_DIR:-~/.claude}/claude-mods` (on Windows `%USERPROFILE%\.claude\claude-mods`), and registers the `my-mods` marketplace from there. WSL has its own `~/.claude`, separate from Windows: install in each environment you use.

The release carries four installer files at the top of `my-mods/`: `install.sh` + `install-lib.sh` and `install.ps1` + `install-lib.ps1`. Keep each pair together; the entry file looks for its lib beside itself, in the bundle, and in the install folder's `current` / `previous`.

If you sync `~/.claude` between machines (dotfiles), the install folder travels with it. The marketplace path is absolute, so it breaks on another PC: install on each PC, and consider leaving `claude-mods` out of the sync.

| Option (bash / PowerShell) | Does |
|---|---|
| `--plugins qhud,pinboard` / `-Plugins qhud,pinboard` | Only some plugins (default: all five) |
| `--version v1.0.0` / `-Version v1.0.0` | A given release (default: latest) |
| `--zip <file>` `--sums <file>` / `-Zip <file>` `-Sums <file>` | A zip you already have; `SHA256SUMS.txt` must sit beside it, or pass `--sums` |
| `--dir <path>` / `-Dir <path>` | Install folder (not your home folder, a drive root or the Claude config folder itself) |
| `--rollback` / `-Rollback` | Go back to the previous install |
| `--uninstall` / `-Uninstall` | Remove the plugins, the marketplace and the install folder; your pins and run logs (data) are kept, but your `/config` values are erased |
| `--dry-run` / `-DryRun` | Print what would be done, change nothing |

### Manual install

Unzip the release to a folder you will keep, e.g. `C:\Users\<you>` or `~`. It creates a top-level `my-mods/` folder. Run the commands below inside that `my-mods/` folder:

```bash
claude plugin marketplace add ./
claude plugin install qhud@my-mods --scope user
claude plugin install pinboard@my-mods --scope user
claude plugin install agent-flow@my-mods --scope user
claude plugin install qcompact@my-mods --scope user
claude plugin install todo-mark@my-mods --scope user
```

- `--scope user` loads them in every project, in the terminal and in the desktop app's Code tab. Install only the ones you want.
- An "option not yet set" note at install is fine: defaults apply. To set them up front, add `--config ttl=1h` to the qhud install (qhud's key), e.g. `claude plugin install qhud@my-mods --scope user --config ttl=1h`.
- The plugins are read straight from this folder: **do not move or delete it**. After editing a file, run `/reload-plugins`.

Other ways to load them:

```bash
# one session only
claude --plugin-dir ./qhud --plugin-dir ./pinboard --plugin-dir ./agent-flow --plugin-dir ./qcompact --plugin-dir ./todo-mark
```

```json
// ~/.claude/settings.json — always load (absolute paths; ";" on Windows, ":" on macOS/Linux)
{ "env": { "CLAUDE_CODE_PLUGIN_DIRS": "C:\\Users\\<you>\\my-mods\\qhud;C:\\Users\\<you>\\my-mods\\pinboard" } }
```

Update: run the same install script command again, then `/reload-plugins` (or start a new session). Settings you changed in `/config` are kept. (Manual install: unzip the new version over the same folder, then run `claude plugin marketplace update my-mods` and `/reload-plugins`.)

Upgrading from a version with **tcw**? It is now **qhud**: see [docs/migration/RENAME_TCW_TO_QHUD.md](docs/migration/RENAME_TCW_TO_QHUD.md) (settings are set again under `qhud`).

Remove: run the script with `--uninstall` (`-Uninstall` on Windows). (Manual install: `claude plugin uninstall <name>@my-mods`.)

blast-radius, replay-theater and change-tutor (removed in v2.0.0) are no longer part of this set. If you installed them before, remove them with `claude plugin uninstall blast-radius@my-mods`, `claude plugin uninstall replay-theater@my-mods` and `claude plugin uninstall change-tutor@my-mods --scope user`. For change-tutor, see [docs/migration/REMOVE_CHANGE_TUTOR.md](docs/migration/REMOVE_CHANGE_TUTOR.md).

---

## 3. Usage

### qhud

Nothing to do: the lines appear when a session starts. To show the fallback chain all the time, put it in `~/.claude/settings.json`: `{ "fallbackModel": ["sonnet", "haiku"] }`.

| Setting (`/config`) | Values | Default |
|---|---|---|
| `qhud.layout` | `bottom` (2 lines under the prompt), `band` (2 lines above it), `compact` (one coloured line under it) | `bottom` |
| `qhud.style` | `plain`, `chip` (each line on a shaded background), `box` (one rounded frame; two rows taller) — band only | `plain` |
| `qhud.model` | `true`, `false` — show the model, effort and fallback chain | `true` |
| `qhud.weather` | `true`, `false` — show `67%` (context fill) | `true` |
| `qhud.plan` | `true`, `false` — show the model-specific weekly window (read every 5 minutes, no tokens) | `true` |
| `qhud.git` | `true`, `false` — show the git part (runs `git status` on each refresh, no tokens) | `true` |
| `qhud.alert` | `true`, `false` — usage limit alert: when a window (5h, 7d, model weekly, spend) is nearly used up, show a toast and add a one-line note for the main Claude (not subagents) to its next tool result or prompt; once per window and reset cycle | `true` |
| `qhud.alertLeft` | percent left that triggers the alert for the 5h and spend windows, 1 to 50 (outside that range: 5); it can be up to 15 seconds late | `5` |
| `qhud.alertLeftWeekly` | percent left that triggers the alert for the 7d and model weekly windows, 1 to 50 (outside that range: 2) | `2` |
| `qhud.autoResume` | `true`, `false` — submit one resume prompt 60 seconds after the reset of a window that blocks the main Claude (5h, 7d, or the main model's weekly), and add an auto-resume note to the main alert. It is scheduled when such a window is really used up (100%), or when the nearly-used-up alert was sent for it (so it still works if Claude stops by itself before 100%; with `qhud.alert` off, only a real 100% schedules). If a window is used up, its reset wins; when a window that ends earlier is used up, a later schedule is moved up, but a time you cancelled by typing a prompt is not set again. Backup resume: if no main turn has started by 5 minutes after the reset following the first resume and the main Claude is idle, the same prompt is submitted once more; a prompt you type yourself or turning `autoResume` off cancels both. Only a person's prompt cancels it; task notices and other prompts Claude Code injects by itself do not. When your prompt cancels a pending resume, a toast shows the cancelled time and the main Claude is told. While a resume is scheduled, the limits line ends with `↻ HH:MM`. A toast shows when it is scheduled; reset times already past or more than 8 days away are not scheduled. To turn it off: `/config` → `autoResume` off. Claude Code must stay running until the reset. In a permission-bypass mode the resumed work runs tools with nobody watching. The prompt tells Claude to read `docs/mem.md` first if it exists | `true` |
| `qhud.ttl` | `1h`, `5m` — the prompt-cache TTL the expiry toast counts from | `1h` |

`/qhud-usage` reads the account usage endpoint right away and prints what it answered: use it when the model-specific window looks wrong or missing.

### pinboard

- Type **`/pin <note>`** at any time, even while Claude is working; `/pin ! <note>` marks it important, `/pin !! <note>` also stops Claude's turn so it reads the pin now. The other commands are in the table in section 1.
- Click `[✓]` / `[↺]` / `[×]` on a row, or focus the band with `ctrl+x tab` and move to the button. `[Hide]` / `[Show]` folds the board to its header line. The board starts folded (unless `pinboard.showBoard` is on) and only `[Show]`/`[Hide]` and `/pin` change that; a new pin does not unfold it.
- A new pin reaches Claude at once: when idle it is sent as your prompt and Claude starts on it; mid-turn it is read at Claude's next step (or sent as a prompt when the turn ends, if no step read it). Checking off or removing a pin is not sent.
- Pins are saved per folder (latest 50) and come back in any new session started in that folder.
- Prompts you send with Enter, while Claude is working or idle, are listed below the pins, dimmed with a `»` marker and numbered separately, each with a `[×]` to remove it (and `[+]`/`[-]` to unfold or fold a longer prompt). The header reads `N pins · » M`. `/pin` (fold) hides them too, and a new one does not unfold a folded board. `/pin done/undo/rm N` and `/pin clear` apply to pins only. They are kept for the session only (latest 20; up to 20 lines of 200 characters each). Anything you paste into a prompt (a token, say) stays visible on the board until you remove it with `[×]` or the session ends.

| Setting (`/config`) | Values | Default |
|---|---|---|
| `pinboard.deliver` | `true`, `false` — send each new pin to Claude | `true` |
| `pinboard.capture` | `true`, `false` — list the prompts you type below the pins (shown as "List what you type" in `/config`) | `true` |
| `pinboard.showBoard` | `true`, `false` — start each session with the board unfolded; off, it starts folded to its header line (shown as "Show the board at start" in `/config`) | `false` |

### agent-flow

- The strip above the prompt (`agent-flow.band`, on by default) starts folded; `agent-flow.showFlow` (off by default) starts it unfolded. That applies to the first session start only; resuming, compacting or clearing keeps the state you chose.
- With `agent-flow.autoOpen` on, the pane opens once when Claude Code starts its first session. It is off by default since 2.4.0; users who already saved a value keep it, and to get the old behavior turn it on in `/config`. Resuming or compacting does not reopen it, and an already open pane is left as is. Where no pane can be drawn, a one-time toast points you to `/aflow text`. Open it any time with **`/aflow`**.
- Click `[+]` on a row for its model, task prompt and last tool calls; `▸ unlisted loops` unfolds the loops the engine does not list.
- Click `[main_Diff]` / `[sub_Diff]` (or focus the pane with `ctrl+x tab` and move to it). In the diff view: `h` / `l` previous / next change, `v` show all / collapse, `b` back to the flow.
- A new session starts with an empty flow.
- Every finished subagent run is logged (agent, model, tokens, time, calls, edits; latest 3000 runs, kept across sessions). **`/aflow stats [days]`** sums them, costliest first:

```
Subagent runs, last 7 days: 42 runs, 1.85M tokens (cache reads left out)
agent        model      runs    tokens  share  tok/run  time/run  calls  edits
implementer  Fable 5.1    12    980.0k    53%    81.7k     1m46s    180     41
reviewer     Sonnet 5.5   15    610.0k    33%    40.7k       28s     90      0
runner       Haiku 5.5    15    260.0k    14%    17.3k       43s    120      0
```

Use it to see which agents are worth moving to a cheaper model.

| Setting (`/config`) | Values | Default |
|---|---|---|
| `agent-flow.slowSeconds` | seconds before a tool call is ⚠ slow | `60` |
| `agent-flow.slowShellSeconds` | the same for Bash / PowerShell | `180` |
| `agent-flow.silentSeconds` | seconds before a working agent is ⚠ silent | `120` |
| `agent-flow.band` | `true`, `false` — show the flow above the prompt | `true` |
| `agent-flow.showFlow` | `true`, `false` — show the flow unfolded at start (first session start only) | `false` |
| `agent-flow.autoOpen` | `true`, `false` — open the pane on session start (once per Claude Code run) | `false` |
| `agent-flow.log` | `true`, `false` — log finished subagent runs for stats | `true` |

---

## Check

```bash
claude plugin validate ./<mod>
claude plugin test ./<mod>
```

## License

MIT. See [LICENSE](LICENSE).
