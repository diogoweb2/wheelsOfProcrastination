# Wheels of Procrastination — Business Requirements

> Living document. Update this file whenever a rule changes. The code should always match this doc.
> Last updated: 2026-12-16

## 1. Concept

A mobile-first PWA habit builder + task manager. **Multi-user**: a small fixed set of profiles (currently **Diogo** and **Ben**) share the device, each with their own tasks, streak, economy, and badges (see §11).
Core loop, inspired by Duolingo's "one small thing every day":

1. Open app → spin the **Wheel of Fortune** → it picks one task for you.
2. Do the task → tap **Complete** → earn gems, keep your streak.
3. Come back tomorrow.

Theme: **One Piece** (personal/private app — original fan-art SVG, no official assets). **Monkey D. Luffy** is the main mascot ([src/components/Luffy.tsx](src/components/Luffy.tsx)): a loud, hungry, fearless hype-man who narrates, cheers, and celebrates ("Shishishi!"). Supporting crew each have their own SVG bust in [src/components/Crew.tsx](src/components/Crew.tsx) and appear where they fit: **Zoro** on the Training log (habits/grind), **Chopper** on the Streak Freeze card (he's the doctor), **Nami** on the Berry-reward goal card (she handles money). Colors follow the official **One Piece Series** palette (schemecolor.com): Waterfall `#60BFF5`, Azure Blue `#2E63A4`, Dark Bronze `#AF6528`, Dark Yellow `#FFCE00`, Glossy Red `#D70000`, Black `#000000` — a deep-azure sea with straw-gold & red accents. No green anywhere: the effort scale is Waterfall-blue (low) → gold (medium) → red (high), and success/"done" accents use Waterfall blue. Primary buttons are gold; the only non-palette accent kept is `--orange`, used solely as the streak "fire" tone beside the 🔥 emoji.
Sound, animation and personality are a feature, not a nice-to-have ("grand prize app competition" bar).

## 1b. Navigation — home screen + apps

The app is organised like a phone, not like a tab bar. There is **no global tab bar and no always-on stat bar** — the numbers that used to sit at the top of every screen are widgets on the Dashboard, which buys back the vertical space.

- **Dashboard (home screen)** — the landing screen after the PIN: a greeting, six **widgets**, then the app icons.
  - **Widgets** (2-up on phones, 3-up on wide screens), each a shortcut into its app:
    **📋 Today** (quests on the plate · done today) · **🔥 Streak** (current, best, freezes, last 7 days) ·
    **🪙 Berries** (Berries + Devil Fruits) · **🏦 Treasure** (bank total; the parent's watches Ben's chests) ·
    **📖 Log Book** (stickers owned / total) · **🏫 Academy** (questions due today · topics conquered).
  - **Reordering icons**: tap **✥ Arrange** (or press and hold any icon for ~0.3s) to enter edit mode — the grid jiggles and a plain drag moves an icon into a new slot; tap **✓ Done** to leave. The order is saved to `settings.homeOrder` (per profile, synced). Newly shipped apps append at the end; "Reset icon layout" lives in Settings → About.
  - Icons carry an iOS-style **red badge** when something needs attention (incoming sticker trades, freeze asks + unpaid prizes on the Captain app, unacknowledged paybacks on the Bank).
- **Inside an app**: one sticky header row holds the **`⌂ Main` button**, the app name, and the **🪙 Berry counter** (it lives here because earned coins fly to it — `logic/fx.ts` targets `.stat--gem`). Below that, each app has **its own bottom menu**. An app with a single page shows no menu.
- **The roster** ([src/apps/registry.ts](src/apps/registry.ts)) is the single source of truth — one entry per app (name, artwork, tile colours, bottom-menu tabs, `adminOnly`, `gate`, `hidden`, `inheritSlotFrom`), plus one branch in `AppBodyRouter` ([src/App.tsx](src/App.tsx)). Adding an app touches nothing else.

**App names are deliberately plain.** The One Piece flavour lives in the artwork, the copy and the game content — never in the icon label. "Log Book", "Davy Back", "Captain" and "Log Pose" were unreadable as navigation: you cannot find the sticker album from a tile called Log Book. Each tile now says what the app *is*; the flavour name (Grand Line Academy, Nami's Black Market, Davy Back Fight) survives as a subtitle inside.

| App | Bottom menu |
|---|---|
| 📋 **Tasks** *(the wheel + the daily loop)* | Spin · Quests · Streak · Map · Record — *on `dailyMode: 'today'` (§2b):* Today · Week · Quests · Streak · Record |
| 🎓 **Quiz** | Topics · Maps · Subjects · School · Warm-up · Study · Progress |
| 🏦 **Bank** | *Ben:* Chests *(Bills · Grow · Tools · Log hidden by default, §1e)* — *Diogo:* Vault · Bills · Shock · Rules · Ledger |
| 🛒 **Shop** | Wallpapers · Treasures · Orders |
| 🎴 **One Piece Album** | Binder · Packs · Trade |
| 🖼️ **Stickers** *(hidden — still at `/album/*`)* | Album · Packs · Trade |
| 🃏 **Card Game** *(in 🎮 Games)* | Play · Deck · How to |
| ♟️ **Chess** *(in 🎮 Games)* | Play · Pieces · How to |
| 🔴 **Checkers** *(in 🎮 Games)* | Play · Pieces · How to |
| 🚢 **Sea Battle** *(in 🎮 Games)* | Play · Fleet · How to |
| 💪 **Gym** | Train · Stats · Gear · Coach |
| 🎒 **Test Prep** *(one page pair per school test, §27)* | Humans · Hum quiz · History · Hist quiz · Science · Sci quiz |
| ✍️ **Essays** | *Ben:* Write · Ideas · Words · Marked — *Diogo:* Desk · Red pen · Topics · Words · Marked |
| 💡 **Ideas** | Open · Done · New |
| 🕐 **Clocks** | Clocks *(single page)* |
| ⚙️ **Settings** | Profile · Alerts · Sound · About |
| 👀 **Quiz Watch** (Diogo only) | Live · Answers · Mistakes |
| 📈 **Usage** (Diogo only) | Apps · Unused · Actions · People · Log |
| 👨‍👦 **Parent** (Diogo only) | Freezes · Limits · Quizzes · Prizes · Audit · Apps |

- **The Wheel app owns the whole daily loop.** Its **Streak** page (streak hero, goal, freeze shop, ask-Dad), **Map** page (§7) and **Record** page (trophy shelf §8 + training log + lifetime stats and the last-8-weeks bar chart) used to be a separate "Voyage" app; they belong beside the wheel that feeds them.
- **Folders.** An app may declare a `folder`, and every app naming the same one collapses into a single Dashboard tile that opens onto them — exactly what a phone does. **🎮 Games** holds ⚔️ Davy Back, ♟️ Chess, 🔴 Checkers and 🚢 Sea Battle; four games in a row of icons is four games' worth of noise. The folder tile carries a strip of the icons inside it and **one red badge summing everything waiting in there**, so nothing gets buried by being grouped. Dragging still works: the saved order (`settings.homeOrder`) holds tile ids, and a folder that has never been dragged inherits the earliest slot any app inside it held — which is why the Games folder appears where the Davy Back icon used to be rather than at the end.
- **Situational apps.** An app may declare a `gate` and then only appears on the home screen while that gate is open. **Clocks** (crew time zones) is gated on `converter` — it shows up only while **trip mode / the Brazil money converter** is switched on for Ben's bank (§8b), and disappears again when the trip is over.

App tile artwork is generated from art already in `public/` (see CLAUDE.md's image rules) into 128px webp files named `public/app-*.webp`. Apps without artwork fall back to their emoji on a coloured squircle.

## 1c. URLs — **every page has its own, always**

**Rule for all new features: a page you can open must be a page you can bookmark.** One sub-app must never share a URL with another. If a feature adds a screen, that screen gets a route — no exceptions, no "it's only a modal-ish thing".

- **The shape is `/<app>/<tab>`** — `/gym/train`, `/bank/chests`, `/essay/write`, `/chess/play`. The two segments are exactly the app id and tab id from the roster ([src/apps/registry.ts](src/apps/registry.ts)), so **adding an app or a tab adds its route for free** — there is nothing to register.
- **`/home`** is the Dashboard. **`/`** lands on the wheel (`/wheel/spin`) and rewrites itself there; it stays the PWA `start_url`.
- **Reload, bookmark, share** all land on the same page. Firebase Hosting rewrites `**` → `/index.html` (`firebase.json`), so a hard reload on a deep link serves the app instead of a 404.
- **Back button works.** Moving to a different app/tab pushes a history entry, so the phone's back gesture walks back through the apps you opened rather than leaving the app. A route that was merely cleaned up (unknown tab, `/`) *replaces* the entry instead, keeping junk out of the history.
- **The URL is not a way past a gate.** A path is only honoured once we're past the PIN, and it is re-checked against who is logged in: `/admin/...` in Ben's hands falls back to the landing page, as does any unknown app. `gate`d apps (Clocks) *are* reachable by URL — a gate hides an icon, it isn't a lock.
- Implementation: [src/lib/route.ts](src/lib/route.ts) (`pathToRoute` / `routeToPath`) plus the three sync effects in [src/App.tsx](src/App.tsx). No router library — the whole navigation state is `{app, tab}`, so the History API is enough.

## 1d. Ben's tablet runs an installed app, not a tab

Chrome cannot be put to bed. Family Link and Digital Wellbeing schedule and
time-limit **installed packages**, so the tablet gets one: `com.wheelsofprocrastination.app`,
a WebView shell over the live site ([android/](android/README.md)).

- **It holds no game logic.** The site is the app; a deploy reaches the tablet on
  the next launch, and the shell never needs rebuilding for a feature.
- **It hosts the site honestly**: back walks the site's history before it exits,
  gym demos go fullscreen, the gear-photo picker reaches Android's file chooser,
  off-site links (Roblox) leave for Chrome, and the screen stays awake while the
  app is in front — spin, rest and gym timers were the reason.
- **Push is the one native part** — see §10.
- **A new build says so.** The first open of a build this device hasn't seen
  shows a 🔄 "This got updated <day> at <time>" modal (build time, device
  clock), once. No modal means it is still the same build — so a deploy that
  didn't reach the tablet is visible at a glance. A device's very first visit
  stays quiet (`src/components/UpdatedModal.tsx`, localStorage `wheels.lastBuild`).
- Portrait-locked, matching the PWA manifest. Installed by sideload
  (`./gradlew assembleRelease`, `adb install -r`), never published to Play.

## 1e. Show and hide — the parent decides what each of us sees (`/admin/apps`)

The first usage week (§26, Nov 7–12 2026) showed Ben in three apps — St. Eugene 7, the Quiz and Tasks — and nobody opening sixteen others. Those are now **hidden by default**, and the Parent app has a page to change that by hand, per person, at any time.

- **Hidden is not deleted.** A hidden app has no home-screen icon; a hidden tab is off its bottom menu. Both keep working at their own URL (§1c) and keep every byte of data. Open a hidden tab by URL and it sits on the menu while you are on it.
- **Defaults live in the roster.** `hidden: true` on an app or a tab in [src/apps/registry.ts](src/apps/registry.ts). Hidden by default since 2026-11-12: One Piece Album, Card Game, One Piece TCG, Chess, Sea Battle, Rivals, Frontier, Checkers, Essays, Gym, Ideas (and Stickers, hidden earlier) — and on Ben's Bank menu, Bills · Grow · Tools · Log, so his Bank is the Chests page alone. Clocks stays as it was: it only appears during trip mode, so a week without a trip says nothing about it.
- **Overrides live with the person.** `settings.appVisibility` in that person's own world — keys `app` (`chess`) or `app/tab` (`bank/grow`), `true` = shown, `false` = hidden. Only what differs from the default is stored, so a default changed later still reaches him. Ben's half is written through `kidData` and only once his doc has come from the server (same rule as the night watch).
- **The page**: every app, a ✓/· switch for Diogo and one for Ben; ▸ opens its pages with the same two switches. Parent-only apps have no Ben switch. "Back to the defaults" per person clears their overrides.
- **What can't be hidden**: the Parent app and `/admin/apps` itself (no locking yourself out), and the last tab showing on someone's menu (an app with no menu is a dead end).
- **Night watch follows it.** The list of apps that stay open through the curfew (§23) only offers apps Ben can actually see.

## 2. Tasks

Fields when creating a task:

| Field | Values | Notes |
|---|---|---|
| Name | text | e.g. "Read for 10 min", "30 pushups" |
| Repeats? | one-shot / repeat / repeat until done | **One-shot** tasks disappear forever once completed. **Repeat** ("habits") can be completed once per day and reappear the next day. **Repeat until done** (`untilDone`) keeps coming back like a habit — respecting every other filter (days, seasons, start date, required window, unlock-after) — but the **first tick retires it for good**, and it can never carry a punishment. For jobs that wait on somebody else ("ask Dad if the form went in"): you can't fail them, you're just not done yet. They don't count towards habit streaks or the training log. |
| Effort | low / medium / high | Drives gem rewards, wheel filtering, node colors |
| Priority | urgent+important / not-urgent+important | Nothing unimportant is tracked — if it's not important it doesn't get in. Default: **not-urgent**. |
| Due date | optional | As the date approaches, the task's effective urgency rises. Overdue or due ≤ 48h ⇒ treated as urgent. |
| Start date | optional | Task stays **off the wheel** (and off manual/eligible pools) until this local day arrives. Blank ⇒ available immediately. |
| Days | all / weekdays / weekends / pick days / day of month | Restricts which days the task is live (wheel **and** must-do checklist). Weekdays = Mon–Fri, weekends = Sat/Sun (local). **Pick days** = hand-picked days of the week (e.g. Mon/Wed/Fri → `weekDays: [1,3,5]`, 0 = Sunday). **Day of month** = hand-picked calendar days (e.g. the 11th of every month → `monthDays: [11]`, 1–31); a picked day that a short month doesn't have (the 31st in February) fires on that month's **last day**, so it never skips a month. An empty pick list (either kind) means no restriction. Default: **all**. |
| Must-do | yes / no | A non-negotiable: leaves the wheel and lives in the daily checklist beside the wheel. |
| Add punishment? | no (default) / yes + Berries | **Nothing in the app is ever fined by default.** A quest only costs Berries when it was created with a punishment: pick "⚖️ Fine me" and type the amount (`penalty`, 0–999 🪙). Then — and only then — the quest is docked that amount when a must-do day passes unticked, or when a wheel pick is promised and left unfinished at midnight. Off ⇒ missing it costs **nothing**. Not offered for "repeat until done" quests (they can't be failed). |
| Seasons | winter / spring / summer / fall (multi-select) | Restricts the quest to the seasons you tick (`seasons`), on top of the day scope — so "every day, but only in summer" works. Northern hemisphere, by month: Dec–Feb winter, Mar–May spring, Jun–Aug summer, Sep–Nov fall. None ticked (or all four) = all year round. Default: **all year**. |
| Also on the wheel | must-dos only | A must-do can opt back **onto** the wheel (`onWheel`): it stays on the checklist AND can be spun/hand-picked, paying the full wheel reward. Off by default. |
| Unlock after | optional, another task | The task is hidden from **both** the wheel and the must-do checklist until the chosen task has been completed at least once. If the prerequisite is later deleted, the gate is treated as satisfied (a chain never gets stuck). |
| Split into parts | optional, new one-shot quests only | A big job broken into N sessions ("cut trees" → 6 parts). Creates N quests named `<name> (1/N)`…`(N/N)`, each **locked until the previous part is done** (`afterTaskId` chain), all sharing a `seriesId`. Max 20. |
| Rest days | optional, plain repeating tasks only (not "until done") | After a completion the task disappears for N days and only comes back on day N after the last time it was done (e.g. "cut the grass" with 15). Blank/0 ⇒ available again the next day. While resting it is off the wheel, off the checklist, and **not** penalised as a missed must-do. |

**Form layout**: the everyday path is short — name (with 🎤 dictation), must-do, repeats, effort, priority, add-punishment. Everything else (locked-until, split into parts, dates, which days) lives behind one **⚙️ Advanced** drawer, which opens itself when the quest being edited already uses any of those fields.

**Finishing a split early**: once any part of a split quest is done, its next remaining part shows a **🏁** button in the quest log. Tapping it deletes every part that hasn't been completed yet (history of the finished parts stays) — "I only needed 4 of the 6 sessions".

**Search**: the quest log shows a 🔍 search box once there are more than 4 active quests; it filters the list by name.

## 2b. The Today card — one task, and a day that ends

**There are two daily loops in this app and which one you get is a setting, not a rank.** `settings.dailyMode` is `'wheel'` (the original: spin, a plate of three, the must-do checklist) or `'today'` (this section). Per profile, because whether a wheel motivates you or buries you is not something the app gets to decide for you. Switch it in **Settings → Profile → 📌 How the day works**. Undefined means `'wheel'`, so nobody's app changes under them.

**Why it exists.** The wheel is random, and random means risk: it can hand you the two-hour job on the evening you have twenty minutes, and the only way out costs Berries. A daily checklist of small duties (teeth, floss, read) is the other failure — five rows that are all "not done yet" read as one big reproach, and the app stops being opened at all. The Today card is the opposite of both: it asks for **one** thing, it says **why** that thing, and when it is done it **says the day is over and stops asking**. The shape is lifted from the gym runner (§18c-1, §18y), which is the screen in this app that actually gets used day after day.

- **Its menu.** A profile in today mode gets the Tasks app's `todayTabs` — **📌 Today · 🗓️ Week · 📋 Quests · 🔥 Streak · 🏅 Record** — instead of the wheel's. `/wheel/spin` still works and still shows the wheel; it just isn't in the menu, and `/` lands on `/wheel/today` (see §1c).
- **One card, one task.** The pick is **ranked, never random**, and it is the same pick every time the app is reopened that day (`data.today.taskId`). The reason it won is printed under the name in one line, and the order of the clauses IS the priority:
  1. **overdue** — "12 days past its date"
  2. **due soon** — "due today" / "due in 3 days" (inside a week)
  3. **this week's pick** — "you picked this for the week" (§2c)
  4. **urgent** — "urgent · waiting 8 days"
  5. **waiting longest** — "waiting 51 days", or "new today"

  A week's pick outranks anything undated, and never jumps an overdue date. Ties break on the name, so the order never wobbles between renders.
- **What can be asked for**: any active quest available today (start date, day scope, season, prerequisite, rest days — every §2 filter still applies) that hasn't already been done today. **Must-do and wheel-only stop meaning anything here**: there is no checklist and no wheel, so the distinction has nowhere to land. **Study quests are excluded** — the Academy asks for those itself (§14).
- **Two buttons, and both are reachable from a standing start.**
  - **▶️ START** stamps the clock, shows a big count-up timer, and **pays `START_BONUS` = 5 🪙 immediately**. Starting is the part that fails, so starting is what gets paid. It is paid once a day and **never taken back** if the work doesn't finish — a fine on a started task would teach exactly the wrong lesson.
  - **✓ DONE** is a normal completion: full `rewardFor` on top of the start bonus, streak, badges, the map node, all of it.
- **The day closes.** A completion sets `today.closed` and the whole screen becomes **"That's the day — nothing else is asked of you."** Nothing else is offered, and the card does not repopulate. **＋ one more** reopens it with a fresh pick, and only because it was asked for.
- **"not today"** hands the card the next candidate. **Free, silent, no record, at most `MAX_PASSES` = 2 a day** — the passed quest sinks to the bottom of today's ranking rather than disappearing, so a day where everything was passed still has something to show. Passing is not a re-spin: it costs nothing, ever.
- **Nothing in this mode is ever fined.** Rollover skips the missed-must-do charge and the abandoned-pick charge entirely while `dailyMode` is `'today'` — including for a quest that picks up a `penalty` later, which must not start charging for the days before it did.
- **A new day is a new card.** At rollover `data.today` is thrown away and rebuilt: yesterday's pick, its clock and the things waved off all go. The Today card is never a backlog of its own.
- **The card self-heals.** A held task that gets archived from the Quests page, ticked off on another device, or edited out of today's schedule is detected as stale and replaced on the next render.
- ~~**The evening reminder names the task.**~~ Removed 2026-10-30 — there is no daily reminder any more (§10).
- Implementation: [src/logic/today.ts](src/logic/today.ts) (ranking, candidates, backlog), [src/screens/TodayScreen.tsx](src/screens/TodayScreen.tsx), state in `AppData.today`.

## 2c. The Sunday pick — the only list this mode shows

Its own page at **`/wheel/week`** (§1c — a screen you can open is a screen you can bookmark), reached from the **🗓️ Week** tab or the row under the Today card. The decision about what matters is made **once, while calm, for the whole week**; daily-you then never chooses. It is the only screen in today mode that shows a list.

- **Up to `WEEK_PICK_MAX` = 5 quests.** Five, because a week that asks for eight things is the list that killed the last app, and five ranked beats ten unranked.
- Saved as `AppData.week` = `{ weekOf, taskIds, pickedAt }`, where `weekOf` is the **Monday** of the week it covers. A plan from a previous week is not a plan at all — it stops counting the moment its week ends, and the Today card falls back to the plain ranking.
- Everything else stays visible **only here**, ranked the same way, each with the line that explains it — a backlog you open on purpose, never a thing that greets you.
- Each row also carries a **today** button that puts that quest straight onto the card, for the days you already know what you're doing.

## 3. The Wheel

- Must-dos are off the wheel unless they set **also on the wheel** (`onWheel`), in which case they sit in both places.
- Only **eligible** tasks are in the pool: not archived, not already completed/on the plate today, past their start date (if any), matching today's day scope (all / weekdays / weekends / hand-picked days) and season, unlocked (their prerequisite task is done), and not resting out a cooldown.
- Before spinning, user picks an effort filter: **Low / Medium / High / All** (you don't spin a High task when you have 10 minutes).
- The wheel is **weighted but fair**:
  - Base weight: urgent = 3, not-urgent = 1.
  - Due-date boost: weight × (1 + (7 − daysUntilDue)/7) when due within 7 days (min ×1, overdue ≈ ×2).
  - Fairness (anti-starvation): weight × (1 + 0.5 × spinsSinceLastPicked), capped at ×4. A task that keeps losing gets progressively luckier; repeats are still possible so it feels random.
- The spin has sound (ticks + fanfare), easing animation, and confetti on landing.
- **The plate (pending picks)**: a spun or hand-picked task lands on "today's plate". Choosing "Later" keeps it there until end of day. The plate holds at most **3** tasks (shown as a swipeable card stack); tasks on the plate leave the wheel pool until dealt with.
- **Quiz quests are must-dos, not wheel picks** (see §14): studying isn't left to luck, so every unlocked topic lands on the daily must-do checklist. The checklist row carries a **🏫** shortcut that switches to the Academy app and opens that topic's training round directly; a quiz card still on the plate from before the change keeps its **🏫 Start training →** button.
- **A ticked must-do leaves the checklist**, so what's on screen is only what's still to do. The row holds its place for a short celebration beat (green ✓, struck through, berries paid) and then drops off. The header count still reads **done/total for the whole day** ("3/5"), so nothing ticked is forgotten. A tick that changes the task underneath — a one-shot archiving itself, a rest-days quest starting its rest — must still not let it turn up in the "do one of the other N today" picker the same day.
- **The checklist is two panels, scheduled first**:
  - **🗓️ Scheduled must-dos** — anything with a schedule of its own: a day scope other than "all" (weekdays / weekends / pick days / day of month), rest days, a season, a `requiredFrom`/`requiredUntil` window, or a start date.
  - **🔁 Every day** — the plain daily habits (floss, read), which have no schedule to miss.
  - Each panel keeps its own done/total count for the day ("4/6"). A panel disappears the moment it has no rows left to show — nothing required in it today, or everything in it ticked. Once both are empty the checklist is a single **🎉 All must-dos cleared!** line.
- **A missed scheduled must-do is carried, in red, until it's done.** If its day passes unticked it stays on the checklist (top of the Scheduled panel, most overdue first) with a **⚠️ MISSED — due <day>, N days late** badge, a red row, and a red panel with a pulsing "N scheduled must-dos are LATE" banner. Rules:
  - Only **scheduled** must-dos carry. A daily habit missed yesterday is gone — yesterday's floss can't be done today.
  - Lateness is the earliest day in the **current unbroken run** of missed occurrences, looking back at most 90 days and never before the quest was created. Ticking it off ends the run.
  - A must-do whose schedule says **today** is due, never late — the live occurrence supersedes older ones.
  - A carried item can be ticked off exactly like a live one (and pays the same), and it never shows up in the "do one of the other N today" picker, since it's already on the list.
  - Carrying is display only: it changes no fine (and most quests have none — see "Add punishment?").
- **A carried must-do needs a decision — ignoring it is not one.** Every scheduled must-do row (late or due today) carries a **⋯** button opening a decision sheet with exactly three ways out. Study quests are exempt (their 🏫 shortcut ticks them) and so are daily habits, which have nothing to carry.
  - **✓ Done it** — a normal completion, pays the flat must-do reward.
  - **⏳ Delay** — pick 1 / 3 / 7 / 14 days (`delayedUntil` = today + N). The quest leaves the checklist and the late list until that day, and rollover **doesn't fine it while it waits**. When it comes back it is exactly as late as it was — a delay buys time, it doesn't erase the debt. Meanwhile it shows up in the "＋ Do one of the other N today" picker as "⏳ delayed Nd", so it can always be pulled back early. Ticking it off clears the delay.
  - **✕ Won't do it** — writes off every occurrence up to today (`waivedThrough` = today), so the red carry stops and today itself isn't fined. **A repeating quest still comes back on its next scheduled day** — the waiver settles the past, not the future. A one-shot is archived for good. Berries already docked for the days it was missed are not refunded.
- **"Do it today anyway"** (`doTodayDay`): under the must-do checklist sits **＋ Do one of the other N today**, listing every must-do that exists but isn't being asked for today — resting out its rest days, waiting for its `requiredFrom`/start date, or scoped to other weekdays — each with the reason it's dormant ("back in 3d", "starts 2026-08-20", "not scheduled today"). Tapping one pins it to **today only**; the row gets a **↩** to take it back off. Rules:
  - It bypasses the required window, the day scope and the rest-day cooldown for that one day, nothing else — a chained quest whose prerequisite is unmet, an archived quest, or one whose `requiredUntil` has already passed never appears in the picker.
  - Skipping a volunteered day costs **nothing**: it was offered, not demanded, so rollover never penalises it.
  - The same goes for a **repeat-until-done** must-do (`untilDone`): it stays on the checklist every day it's scheduled, its row reads "stays until done", rollover docks nothing for it, and the first tick pays the flat must-do reward and archives it for good.
  - Ticking it off is a normal completion, so a rest-day quest **restarts its full cooldown from today** — "cut the grass" (15 days) done 3 days early is next due 15 days from now, not 12.
- **Abandoned-pick penalty — opt-in only**: a task still on the plate at end of day costs gems at rollover **only if it carries a `penalty`**, and then exactly that amount (each pick fined separately). A quest with no punishment set costs **nothing** to leave undone. Gems floor at 0. This is separate from streak rules.
- **Re-spin ("the sloth shrugs")**: if you don't like the result you can pay gems to spin again.
  - First re-spin of the day, before any task is completed that day: **15 gems** (viable ~once/day).
  - Any further re-spin that day: **60 gems** (deliberately painful).

## 4. Manual pick ("I know what I want today")

- **Hand-picking any task is free**, urgent or not. Deciding to work is never taxed — the only limit is the plate cap of **3** pending tasks (§3), which is what keeps a day honest.
- Urgent+important tasks (including date-escalated ones) are still surfaced first and nudged hardest ("do the scary thing").

## 5. Economy (gems — displayed in-app as "Berries" 🪙; internal data field stays `gems`) — Duolingo-calibrated

Rewards per completion:

| Effort | Base gems |
|---|---|
| Low | 10 |
| Medium | 20 |
| High | 35 |

Modifiers:
- Urgent (or date-escalated urgent): × 1.5, rounded.
- First completion of the day: +5 bonus.
- **Starting** a Today card (§2b): **+5 🪙 the moment ▶️ START is pressed**, once a day, on top of whatever finishing pays. Never clawed back if the work doesn't finish.
- Streak-goal reached: one-time bonus of **10 🪙 per goal day** (7→70, 14→140, 30→300, 50→500, 100→1000) — bigger goals visibly pay more.

Costs:
- **Streak Freeze**: 150 gems, may stock at most **2** at a time (like Duolingo). Auto-consumed on a missed day.
- Re-spin: 15 first/day (pre-completion), 60 after. A re-spin replaces that card on the plate.
- Manual pick of non-urgent task: ceil(reward × 1.5).
- Abandoned pick at end of day: −5 / −10 / −18 gems (low/med/high), per pick (see §3).
- **Mystery Background** (Store → Wallpapers): **500 gems**. A SPECIAL luxury purchase — deliberately hard to afford. Buying one grants a **random** background the user doesn't own yet (gacha: the preview flashes through the whole catalog, slot-machine style, before revealing the prize). The catalog is generated from `public/backgrounds/`. The user **equips** one owned background at a time by tapping it in the Store collection (tap again to unequip); with nothing equipped the app shows the default solid color. Once all are owned the item is sold out.

Calibration intent: a freeze ≈ 8–12 typical completions. Not too easy, not too hard.

## 6. Streak

- A day counts if **≥ 1 task completed** that calendar day (local time). Multiple tasks per day are fine (all pay gems).
- No completion by end of day ⇒ day is **skipped**:
  - If a freeze is stocked → freeze auto-consumed, streak survives (shown as frozen day).
  - Else → streak resets to 0. The sloth will have opinions.
- **Streak goal**: user picks a goal (7 / 14 / 30 / 50 / 100). Reaching it pays **goal × 10 🪙** and a celebration. A **goal check-in modal** resurfaces the goal (with the bonus per option) every ~7 days, so it's no longer buried in the profile.
- **Streak repair**: if days were skipped and the streak died (no freezes left), the next app open shows a standing **repair offer**: revive the dead streak for **15 🪙 per lost day** (min 30, max 450). Repairing freezes the missed days; declining ("let it sink") clears the offer and the streak restarts from 0.
- **Free freeze from Dad**: real life (trips, illness) shouldn't cost a streak, so Ben can ask Diogo to cover a day instead of paying the repair cost.
  - Ben taps **🆘 Ask Dad for a free freeze** — on the streak-death modal, and on the freeze card in Wheel → Streak (available any time, not just after a death) — with an optional one-line reason. One open ask at a time; he can cancel it.
  - Diogo gets a **topbar banner + phone notification** ("Ben needs a Streak Freeze!", showing the reason) and answers from the **Admin desk** (`FreezeDesk` in `src/components/AdminSection.tsx`): pick how many freezes (1–9) and write a **custom message**. He can also gift unprompted, with no ask pending.
  - Granting adds the freezes to Ben's stock — **deliberately bypassing the `MAX_FREEZES` shop cap**, since Dad is overriding it — and, if his streak is currently dead, **revives it and freezes the missed days for free** (same effect as `repairStreak`, no Berries charged).
  - **The ask puts the streak ON HOLD, it never blocks the app.** While an ask is pending the repair modal disappears (Ben carries on playing) and the streak number keeps showing its pre-death value with a ⏳ "on hold — waiting for Dad" note, on the Home widget and the Streak page.
  - **Dad's answer decides it**: granting revives the streak (below); **declining zeroes it** — the dead streak is cleared and Ben's next app open shows a one-time *"Dad said no this time"* modal (`seenAt` on the request). Cancelling his own ask just brings the normal repair offer back.
  - Ben's next app open shows a Chopper celebration: *"Dad sent you a free Streak Freeze!"* + Dad's message verbatim + the revived streak value. Shown once (`seenAt`), and it takes priority over the repair offer.
  - Asks and gifts live in the shared Firestore doc **`app/freezeRequests`** (`{ requests: FreezeRequest[], gifts: FreezeGift[] }`), live-synced to both sides like sticker trades.
- Streak UI mimics Duolingo (flame, number, calendar of the week).

## 7. Map ("path of shame and glory")

- Lives in the **Wheel** app, on its **🗺️ Map** page.
- Duolingo-style vertical snaking path of **completed tasks**, newest at the top, grouped by day.
- Each node: circle with a checkmark, colored by effort (low = blue, medium = yellow, high = red), task name next to it.
- Urgent tasks get a special indicator (⚡ + glowing ring).
- Frozen days appear as ice nodes; today (if incomplete) is a pulsing "SPIN" node.

## 8. Badges

- Streak milestones: 3, 7, 14, 30, 50, 100, 200, 365 days.
- Per-habit milestones (repeating tasks only): 10, 30, 50, 100 completions (e.g. "10 reading days").
- Total completions: 10, 50, 100, 250.
- Badges are surfaced with a celebration modal + kept in a trophy shelf.
- The trophy shelf lives in **Wheel → 🏅 Record**, above the training log and the lifetime stats.

## 8b. Grand Line Bank (the 🏦 Bank app) — real CAD dollars

Goal: teach Ben (12, zero personal-finance background, loves One Piece) savings, investing and the power of compound interest. Replaces the paper sheet where Diogo adds $7 every Saturday. Luffy is the guide; animations keep it fun.

Design principle: **Ben decides every dollar himself — no auto-invest, no auto-split.** The point is to build the habit of making a choice each week.

- **The bank lives in Ben's profile data** (`AppData.bank`). Ben sees the kid bank; Diogo's Bank app is the **Banker's desk** (admin): Vault · Shock · Rules · Ledger.
- **Chests (accounts)** — three real ones plus College (no more Savings account):
  - **Pocket Chest** (chequing) — everyday money, no growth.
  - **Merchant Ship** (XGRO) — medium risk. Real MER (0.20%/yr) charged; buy/sell is free.
  - **Rocket Ship** (QQQ) — high risk, bigger swings; real MER 0.20%/yr.
  - **College Chest / RESP** — deposits are **matched 1:1 by Dad**. He *can* withdraw, but only **his own contributions**, and every dollar he pulls out **burns an equal dollar of Dad's match forever** (panic Luffy). Also shows Dad's real **RESP balance** (admin-updated, never his to move) for motivation.
- **Real market moves**: `npm run bank:market` (monthly cron, Yahoo Finance chart API — no API key) fetches ~30 days of real XGRO/QQQ daily % returns (adjusted close) into Firestore `app/marketData`; the sim replays them for the next ~30 days (looping if the next fetch is late). On failure it flags `status:"failed"` (keeping the last good series), retries daily, and the app shows a **red banner on Diogo's dashboard + Banker's desk**. When no series is available the sim falls back to the admin's monthly-rate estimates.
- **Allowance / payday**: admin sets weekly amount (default $7) + payday (default Saturday). On payday the money drops into a **pending pool** (accumulates across missed weeks) and a big **🎉 PAYDAY event** fires. On his next Bank visit a **mandatory allocation modal** makes him place every dollar across the chests — "all to Pocket Chest" is a valid choice, but doing nothing is not an option (no dismiss until allocated).
- **Moving money is fully free**: chequing → any chest is instant. Leaving an investment = **Sell**: a concerned-Luffy warning (shows growth earned + projected next-month growth he'd give up), then the ~10s One Piece "making the deal" animation → "DONE DEAL" stamp + coin rain → proceeds land in chequing.
- **Pay Dad back** (Interac-style): from the Pocket Chest only, optional note. Diogo gets a banner + best-effort local notification until he taps "Got it".
- **The Shock Test** (QQQ only, manual — no auto-crash): Diogo's desk has a crash lever + "days without a crash" counter from the start; −20% overnight; PANIC SELL (loss locked in) vs HOLD THE LINE. **On HOLD, Ben is told roughly how many days to full recovery**, and during that window the sim **ignores the market series and uses random realistic up/down moves** trending back to ~6% above the pre-crash value.
- **Teaching UI**: every chest shows a 30-day sparkline + a blue/gold "money you put in vs money your money made" bar. The **Treasure telescope** projects any chest at 1/2/3/5/10/20/50 years with a kid-adjustable "add $X/week" habit dial (College doubles it), splitting new money vs growth. Luffy quotes motivate saving.
- **Banker's desk (Diogo)**: market-feed health, pending paybacks, Shock Test control, Ben's balances (+ pending allowance), bank rules (weekly amount, payday, XGRO/QQQ fallback rates, RESP balance), manual adjustments (e.g. importing the paper-sheet money) and the **Captain's ledger** — every move Ben makes, for coaching.
- **Simulation** is deterministic per calendar day (seeded by date), so any device catching the bank up computes identical numbers; the parent's session also advances Ben's bank so it never falls behind. Crashes/recoveries appear in the ledger as 📉/📈 entries.

## 8c. Monthly bills — his own standing orders to Dad (`/bank/bills`)

A bill is the one money lesson the chests can't teach: **money that leaves on its
own**. Ben sets it up himself — the words, the dollars, the day of the month —
and from then on it comes out whether he remembered it or not. Keeping the
Pocket Chest ready for it is the whole exercise.

This does not break §8b's "Ben decides every dollar". He *is* deciding — once,
in advance, by hand — and he can pause or cancel any bill at any moment. Nothing
in the app ever creates one for him, and Dad does not approve one.

- **His page, his bills.** `/bank/bills` (kid) — description (his words, 40 chars),
  amount, and the day of the month, 1–31. Max **8** bills. The form spells out
  the first charge before he commits: "📨 $5 leaves your Pocket Chest for Dad
  every 1st — first time Sat, Nov 1".
- **A bill set up on its own day starts next month**, never the same afternoon —
  he gets to see it sitting on the page before it takes a dollar.
- **The 29th–31st**: a month without that day charges on its **last** day, so a
  month is never silently skipped (same rule as a monthly chore, §2).
- **It pays itself** out of the **Pocket Chest only**, in `simulateBank`'s daily
  catch-up, exactly once per calendar month per bill (`billedMonth` is the
  guard, so a device catching up twice never charges twice). The charge is a
  `bill` txn in the ledger, Ben → Dad, and it waits for Dad's **"Got it"** like
  an Interac payback (§8b): banner on his dashboard, the "Ben paid you" card on
  the desk, and a line in the Sunday email (§25).
- **Short chest = OVERDUE, never a fine.** A bill that can't be covered on its
  day goes overdue (red on both sides) and **pays itself the moment money
  lands** — allowance placed, a ship sold, a banker's adjustment — or on the
  next daily catch-up, or when Ben taps **Pay it now**. A bill still overdue
  when the next month comes round **stays one charge**: no stacking, no late
  fee, no debt spiral in a 12-year-old's bank.
- **The heads-up**: within 5 days of a charge the Pocket Chest can't cover, the
  bill shows an orange "due in 2 days and you're $3 short — sell something or
  wait for payday" chip. That warning is the point of the feature.
- **Pause** keeps the history and stops the money; **cancel** takes two taps and
  leaves every charge it already made in the ledger.
- **Dad's side** (`/bank/bills`, banker's desk): every bill with its next date,
  what it has paid lifetime, what's overdue, and pause/cancel. He never has to
  create one — if he wants a bill to exist, he asks Ben to set it up.
- Implementation: `BankBill` in [src/types.ts](src/types.ts), `settleBills` /
  `newBill` / `nextBillDay` / `billStatus` in [src/logic/bank.ts](src/logic/bank.ts),
  `addBankBill` · `setBankBillPaused` · `removeBankBill` · `payBankBillNow` in
  the store, both pages in [src/screens/BankScreen.tsx](src/screens/BankScreen.tsx).

## 9. Reports

- Page listing each **repeating** task (habit) with: total completions, current per-habit streak, best streak, last-30-day heatmap strip, completions-per-week mini chart.

## 10. Notifications

- **No reminders about tasks — for anyone.** There is no daily reminder and no 9:30pm "last call": nothing buzzes Diogo or Ben about what is still open today, or about a missed day. (Both existed; both were removed on 2026-10-30 at Diogo's request.) The streak, freezes and the Today card still work exactly as before — only the nudges are gone.
- **Diogo is only ever notified about St. Eugene 7** (§24h — Ben asking for more questions or another explanation). Every other push to him is dropped, enforced in `pushTo` itself so a runtime-targeted push (a trade offer, a freeze gift) can't slip through; his browser's local pings are off too. His **in-app** banners and badges (freeze asks, essays to mark, paybacks, trades) are unchanged — they show when he opens the app, they just don't buzz.
- Ben still gets his pings: freeze gifts, Roblox time, final test opened, essays back/graded, topic answers, trade offers, game challenges, St. Eugene answers.
- **Web push (FCM)** covers the cross-crew pings that must reach a **closed** app — Dad's freeze grant, trade offers, St. Eugene asks and answers:
  - Each crewmate turns it on per device in **Me → Settings → 📲 Push to this device**. That asks permission, registers `public/firebase-messaging-sw.js` on its own scope (`/firebase-cloud-messaging-push-scope`, so it coexists with the Workbox PWA worker), and saves the FCM token to `profiles/{id}.pushTokens`. iOS only allows this once the app is added to the Home Screen.
  - **On Ben's tablet the push device is the Android shell** (`android/`, §1d). A WebView has neither service-worker push nor the Notification API, so the shell fetches a **native FCM token** and hands it to the site over `window.WheelsShell` (`src/push.ts` → `inShell()`). It lands on `profiles/{id}.pushTokens` like any browser's, labelled "Android app", and the site asks for it on the same open-after-PIN pass — Android's own permission dialog stands in for the browser's. Because a token from the app is not a webpush token, the fan-out sends a platform-neutral `notification` (Android channel `crew_pings`) and lets the `webpush` block override it for browsers; the `data.link` it carries is the screen a tap opens.
  - Sending needs a service-account key, which a browser can't hold, so the fan-out lives in **Cloud Functions** (`functions/index.js`): `onFreezeDeskWrite` watches `app/freezeRequests`, `onStickerTradeWrite` watches `app/stickerTrades`, `onFinalTestWrite` watches `app/finalTests` and `onEssaysWrite` watches `app/essays` (§19i). Each diffs before/after **by id**, so unrelated writes to the doc (e.g. marking a gift seen, or an essay draft autosaving) never re-send an old notification. Tokens FCM rejects as dead are pruned from the profile.
  - The public VAPID key comes from `VITE_FCM_VAPID_KEY` (see `.env.example`); it ships in the client bundle by design. Deploy the senders with `firebase deploy --only functions` (requires the Blaze plan).

## 11. Security / Access

- **Profiles**: a small fixed roster (currently Diogo & Ben), seeded in `src/store/storage.ts` (`SEED_PROFILES`). Each profile is an isolated world — its own tasks, streak, economy, badges, settings — stored under a per-profile localStorage key (`wheels-of-procrastination:v1:<id>`); the roster + active login live in `wheels-of-procrastination:profiles:v1`.
- **First launch**: pick a profile → set a 4-digit PIN (entered twice to confirm). Returning to a profile that already has a PIN asks for it once.
- **Login is once per device**: the active profile persists across app opens (no PIN prompt on every launch). Switch profiles / sign out from the **Me** screen ("Switch crewmate"), which returns to the profile picker.
- PINs are stored hashed (SHA-256 + salt) in Firestore, per profile — never in the repo or shipped JS. Because the hash lives in the cloud roster, a PIN set on one device works on any device. Security is intentionally light (2 trusted users); it gates access, it is not hardened against a determined attacker.
- **Migration**: any earlier local save (the pre-Firebase localStorage roster + per-profile blobs, incl. PIN hashes) is pushed up to Firestore once, on the first run that finds an empty cloud roster.

## 12. Tech

- React + Vite + TypeScript PWA (vite-plugin-pwa), mobile-first, installable on Android.
- State: zustand. **Persistence: Firebase Firestore** (project `spinningwheel-6ff51`), cloud-synced across devices:
  - `src/lib/firebase.ts` — SDK init, anonymous auth (`ensureAuth`), Firestore with offline IndexedDB cache.
  - `src/store/cloud.ts` — the data layer: `app/roster` doc holds the crew + PIN hashes; `profiles/{id}` docs each hold one crewmate's whole `AppData`. `onSnapshot` gives live cross-device sync; the Firestore offline cache makes it work without a connection (after the first online sign-in).
  - `src/store/storage.ts` — now local-only helpers: default/merge of an `AppData` blob, the seed roster, the per-device active login, and one-time readers for migrating an old localStorage save up to the cloud.
  - Auth is **anonymous** (`signInAnonymously`); Firestore rules (`firestore.rules`) require `request.auth != null`. Deploy config in `firebase.json` / `.firebaserc`.
- All art is original inline SVG (Luffy mascot with mood poses in `src/components/Luffy.tsx`; Zoro/Chopper/Nami busts in `src/components/Crew.tsx`; the Straw Hat Jolly Roger in the wheel hub in `src/components/JollyRoger.tsx`, which does a silly squash-and-wobble while the wheel spins); all sounds synthesized with WebAudio (no external assets). No official One Piece artwork is bundled — everything is hand-drawn fan art, fine for this private, unpublished app.
- FCM web push is wired for the cross-crew pings (freeze grants, trade offers, St. Eugene) via Cloud Functions in `functions/` — see §10. There is no daily reminder.

## 13. Tone

Upbeat, hype-man energy, never mean about the user's actual life — Luffy roots for you, treats every task as an "adventure/quest", celebrates loudly, and shrugs off streak death with "we set sail again tomorrow". Examples live in `src/logic/crewLines.ts`.

## 14. Quiz — "Grand Line Academy" (the 🏫 Academy app)

**Each profile has its own academy.** The Academy app always shows the ACTIVE profile's topics; Diogo is additionally the **admin** (see §16). One Piece-themed presentation; the *content* is real learning material.

- **Topics** (registry in `src/logic/quiz.ts`, each with an `owner`):
  - **Ben** (born Feb 2014 — Ontario grade-6 level): Canada Geography, Science, Critical Thinking (scams/fake news), Logic, Canada History — all live, 50 seed questions each.
  - **Ben — 🏫 Grade 7 · St. Eugene** (track `grade7`, added 2026-10-30): his real school year (§24) as five Academy topics, **195 questions written by hand** from the St. Eugene packs — `g7-hist-a` New France & British North America (40) · `g7-hist-b` Canada 1800–1850 (35) · `g7-sci-a` Ecosystems & Mixtures (40) · `g7-sci-b` Structures & Heat (40) · `g7-geo` Physical Patterns & Resources (40). No Mathematics — that lives in St. Eugene only. Seeds in `src/quiz/g7*Seed.ts`, built with `src/quiz/grade7.ts`. The same year, chapter by chapter, is on the 📚 Subjects tab (§14d).
    - **A ladder, one rung at a time** (`unlockAfter`): Canada History → History A → History B → Science A → Science B → Geography. Each opens when the one before is passed, so his checklist carries one quiz must-do, never five (the ADHD rule: one task a day). The order is his school year's: History is term 1, Science all year, Geography term 2.
    - **St. Eugene teaches, the quiz checks.** Every question carries `seSubtopic`, the St. Eugene lesson that teaches it. A wrong training answer and every miss in the final-test review offer **🏫 Learn it in St. Eugene 7**, which starts that lesson and lands on `/steugene7/lesson` (`src/steugene/open.ts`, `SeLessonButton`). The topic card has **🏫 Learn it first in St. Eugene 7**: every subtopic its strands cover (`seStrands`), each marked ✅ lessons done or 🆕 not started — because a quiz on a chapter nobody has taught him yet is a quiz he can only guess.
    - **Harder than the grade-6 banks on purpose**: dates and names asked straight, distractors drawn from the neighbouring chapter (the 1812 battle offered against the 1759 one), and about a fifth of each bank is match / put-in-order / type-it, which elimination can't crack — **except History, which has been choice and write-in only since 2026-12-02 (§14j)**.
  - **Canada History reviewed** (2026-10-30): the year questions no longer offer 1066 next to 1867 — every wrong year is a neighbouring one — and `ch-51…62` add the post-Confederation story (BC and the railway, the Head Tax, the Persons Case, the Charter, Japanese Canadian internment, the TRC) as match, order and write-in as well as choice. Written but held back behind `comingSoon` until Dad opens them: Canada Geography II (physical geography — mountains, rivers, regions), Ontario Geography (Great Lakes, the Shield, cities outside Toronto), Toronto Geography (the city he lives in). The three geography banks are deliberately non-overlapping: book I owns provinces/capitals/flags, book II owns the physical map, Ontario stays out of Toronto, and Toronto owns the city.
  - **One topic open at a time** (2026-11-06, `ONE_TOPIC_OWNERS`): Ben works on one academy topic, the one he is trying to pass. Nothing opens itself beside it, however new; a pass opens the next (the ladder's successor, else the first locked topic in catalog order). Dad can still open anything from the Parent app, and Berries-only shelves (§14b, §14d) do not count.
  - **Canada Politics** (`canada-politics`, added 2026-11-06): **how the country he lives in is actually run** — 64 questions written by hand (`src/quiz/canadaPoliticsSeed.ts`). The three levels and who does what (Canada / Ontario / Toronto, with the school board as a fourth plausible answer), who you elect to each (MP · MPP · councillor · trustee; riding vs ward), how a government forms (seats not votes, majority vs minority, the job of the Opposition), how a bill becomes law (Commons → Senate → royal assent, and a bylaw is the city’s own), where the money comes from (13% HST split 5/8, the city lives on property tax and is not allowed to charge income tax) and the courts’ power to strike a law down. It ends on the First Nations’ own elected Chief and Council and on Treaty 13, the land Toronto stands on.
    - **Almost name-free, on purpose.** The only people named are the **Prime Minister of Canada, the Premier of Ontario and the Mayor of Toronto** — the three he can point at from his own street (`cp-14…16`, plus the match `cp-17`). Every other question survives the next election, which is why the head of state is “the King” and never a name, and why no question asks who leads a party.
    - **Usage, not definitions** (the §14b rule). Eleven questions are the ones he will actually meet: the TTC fare went up, a new health card, a passport, a pothole (311, not 911), an unshovelled sidewalk, the school roof, who wrote the law against stealing, and what a 12-year-old can really do to get a skatepark built.
    - **Live from the day it was written** — no `unlockAfter`, no `comingSoon`, so it opens itself once like his other grade-6 topics and joins his checklist. Unlike the three geography books, this one was asked for to be used.
  - **Diogo** (senior frontend dev; goal = practical AI-for-dev market edge, NO ML training theory). Two tracks (`QUIZ_TRACKS`, shown as sections):
    - **🛠️ The Agent Engineer Path** — six gated levels, deliberately **vendor-neutral** (no provider names: APIs churn, the ideas don't), each explained through his React/frontend background. L1 What a model actually is · L2 Talking to models on purpose · L3 Tools & the agent loop · L4 Context engineering & memory · L5 Agent architectures · L6 Shipping agents for real. 105 seed questions (`src/quiz/agentsSeed.ts`).
    - **🧰 Tooling & day job** — the products that *do* churn: AI in Software Dev, GitHub Copilot, Claude Code (~20 seed questions each, target 50 — `quiz:regen` tops them up).
- **Curriculum ladder** (`syncTopicUnlocks`): a topic with no `unlockAfter` is an entry point and opens itself; one with `unlockAfter` stays locked until that prerequisite is **officially passed** (passing L2 pops a "LEVEL 3 UNLOCKED" event). Every id the ladder has ever auto-opened is recorded in `quiz.autoUnlocked`, so a topic the admin deliberately re-locks stays locked and a newly added topic opens exactly once. Admin locks still win at any time.
- **Lessons** (`src/quiz/lessons/`, rendered by `src/components/Lesson.tsx`): each question may carry a `lessonId` pointing at a 2–5 min illustrated deep-dive (37 lessons, ~150 min total). Offered as "📖 Explain this properly" on a **wrong** training answer, in the final-test mistakes review, and after a missed Question of the Day; also browsable per topic via "📖 Study the lessons". Built from typed blocks so they can *draw* — flow diagrams, side-by-side comparisons, layer stacks, proportional bars, tables, code — plus four callout flavours: 🌊 "Imagine that…", ⚛️ React bridge, ⚠️ gotcha, 🗝️ takeaway. They live in **code, not the Firestore bank** (long, shared by several questions, and the bank is one document with a 1MB ceiling).
- **Question bank** lives in Firestore `app/quizBank` (seeded from `src/quiz/*Seed.ts` on first run; after that the cloud copy is the source of truth). Types: multiple choice, short write-in, tap-to-match pairs, put-in-order. `weight: 2` = core material, `weight: 1` = fun/nice-to-know.
- **🔊 Read it to me** (2026-10-31): every question card — training, mock and official tests, the Question of the Day — has a speaker button beside the prompt. It reads the question and then what is on screen to pick from (the four options in the order drawn, the items to order, the left side of a match), with "______" said as "blank". Same device voice and the same speed he set in St. Eugene 7 (§24c, `src/lib/speak.ts`), so it costs nothing. Tap only, never automatic; a new question cuts the old one off.
- **🔊 Say what I picked** (2026-10-31; it stopped making him wait 2026-11-08): on a multiple-choice question, tapping an option makes the voice say that option — **over the next card, not in front of it**. It used to move on only once the voice had finished, and since the Android shell has no "finished" signal, every tap on his tablet paid a worst-case timer sized to the words (~2.5 words/s at his speed): **~1.4 s for a two-word answer, ~2.7 s for a five-word one**, spoken or not. Across a 20-question test that is the better part of a minute of dead screen, and it was the first thing anyone noticed about sitting a test. The card now advances on the same brief colour flash a device with no voice always got (250 ms in training, 120 ms in a test) and the read-back carries on underneath. It is the **one** utterance a new card does not cut off (`keepTalking` in `QuestionCard`); everything else still stops the moment the next question appears, and tapping an option cancels a half-read 🔊 question, because `speak` cancels whatever was playing.
- **Spell-it questions are picked, not typed** (2026-10-31, options changed 2026-11-06): a write-in whose hard part is the SPELLING (a lake, a capital, a street, a word like *phishing*) is a choice question. **Its wrong options are real things of the same kind, never misspellings**: a river question offers real rivers, a capital question real capitals — `the St. Lawrence River · the Fraser River · the Red River · the Yukon River`. Typing a name he half-knows tested his keyboard, not his geography, and the first version's lookalikes (`Lake Ontiria`, `Lake Ontologo`) tested his eye for letters instead: too hard, and still not geography. 19 converted (cg-39…41, ct-42…44, cg2-40…43, og-42…45, tg-44, tg-45, ch-55, g7sb-28, g7g-20). Write-ins that stay: years, riddles, and words he types without trouble (Toronto, Earth, beaver, hockey, TTC).
- **Match questions came off Canada Geography II** (2026-11-08). He was **2 right out of 22** on that topic's match and order questions while answering the same facts correctly as plain choice questions — in one final test he answered *"Mount Logan stands in which territory?"* right and then failed `cg2-46`, which asks Mount Logan → Yukon. Every logged answer was the four right values pinned to the wrong rows, which is exactly what tapping straight down the two columns produces: columns side by side read as rows, and the only thing saying otherwise is a 12px grey line above them. So `cg2-46` (landmarks), `cg2-47` (rivers) and `cg2-48` (regions) are flagged **`removed`** in the bank rather than deleted — the asiad-vocab rule (§14b), so no out-of-date client can re-seed them — and four plain choice questions (`cg2-51`…`cg2-54`) carry the four facts nothing else in the bank asked: Mackenzie → Northwest Territories, Red River → Manitoba, Rockies → Alberta (book I only) and Maritimes → PEI. `cg2-48` was unfair as well as unreadable: **Alberta IS a Prairie province** and its key wanted Saskatchewan there. **The two order questions went the same way** (`cg2-49` Great Lakes biggest-first, `cg2-50` cities north-to-south: **0 right out of 8**, same pattern — tapping a column in the order it is drawn makes a complete, confident, wrong answer). `cg2-55`…`cg2-57` replace them with the ends of both ladders, which is what the ordering was teaching: second-largest Great Lake, farthest south city, farthest north city; the middles were already in `cg2-13` and `cg2-15`. **Canada Geography II is now 52 active questions, every one of them choice or write-in** — no match, no order. **Match questions stay everywhere else for now**, 68 of them across ten topics. (History lost its match and order questions on 2026-12-02, §14j.)
- **No length tell**: a choice question carries the answer plus ~6 distractors and shows 4 at a time, so every option must read at the same length, grammar and level of detail — the correct one must never be the longest or the most qualified, or it can be guessed without knowing the topic. Both AI scripts (`quiz:regen`, `quiz:review`) are instructed on this, and `pickChoiceOptions` swaps in a longer distractor if a sample would still leave the answer towering over the rest.
- **Training (own profile)**: correct answers never interrupt the flow — Berries fly to the topbar counter (which counts up) with a small "+N 🪙" flash, and the next question appears immediately; only WRONG answers pause on a correction card (right answer + fun fact). Berries: full `points` on the first-ever correct answer, **half** on later correct answers, **at most once per question per day** (anti-farming). Adaptive picker favours unseen/weak questions and ✨ fresh ones (see weekly review, §16).
  - **A question missed 3+ times (lifetime `stat.wrong`) is named out loud** (2026-11-12): *"Careful. You have missed this question N times. Listen to why."* before the usual right answer + fun fact, plus a red ⚠️ line on the card. Next stays locked until the voice finishes, as for any miss.
  - **A miss is read aloud** (2026-11-11): the correction card says "The right answer is …" and then the fun fact in the device voice (same speed as 🔊). **Next question stays locked (🔊 Listening…) until the voice finishes**, so he cannot skip past it. A device with no voice never locks.
- **Final test**:
  - *Official (Ben)* — launched from **Diogo's Admin desk**: either on the spot (hand Ben the device), or **remotely on Ben's own device** when Diogo isn't there (see below). Recorded to Ben's data either way.
  - **Train first (Ben, 2026-11-12)** — `FinalTestGate`: before an official final test starts, **every active question of the topic must be right** (`finalTestGaps`: answered correctly at least once AND not missed since — a wrong answer resets the streak, an old stat with no streak counts as right). If any are left he sees *"Train first — N to complete"* and a training round of exactly those questions (rest ignored); when it ends the gate is checked again and **loops until none are left**. It stands before the code pad on a remote test (so the single attempt is not spent while he trains) and before the on-the-spot launch from the Admin desk; the *Final test unlocked* popup warns him too. Once through, it is latched: a miss during the test does not pull him back out (it re-opens the gate for the *next* try). Mock final tests, Diogo's own tests and the warm-up are not gated.
  - *Official (Diogo)* — self-serve from his own Academy app (admin approves his own tests).
  - *Mock Final Test* (labelled that way to contrast with "Train") — anyone, any unlocked topic, no rewards.
  - Size auto-chosen from real per-question answer times (**15–20 questions**, ≤ ~18 min budget).
  - Selection: **~40% strong + ~60% weak/unseen**, interleaved; live mercy rule = after **3** wrong in a row the next question is the strongest remaining. Made harder in Oct 2026 (was 10–14 questions, 60/40, 80%, mercy after 2): Ben was clearing tests without studying for them.
  - Score revealed **only at the end**, with a mistakes review. Pass = **80%+** → "CONQUERED" stamp + **1 Devil Fruit 🍇** (once per topic, ever). **Two official tries per topic per day** (`OFFICIAL_TRIES_PER_DAY`, 2026-11-12; was one). After the second fail the button reads *2 tries used — tomorrow*, on the Admin desk (on-the-spot **and** remote) and on Diogo's own Academy. The **warm-up never counts**: it is filed `review`, so he can fail it any number of times without spending a try. Questions of the previous attempt are excluded from the retry.
- **Warm-up review round** (every OFFICIAL test, once at least one topic is conquered — mock tests skip it): old material must stay fresh, so a new topic is earned only by proving the old ones didn't fade.
  - **Length** — 14 questions for the first conquered topic, then half again for each extra one (14 + 7 + 3.5 + …), rounded up: 1 topic → 14, 2 → 21, 3 → 25, 4 → 27. Split as evenly as the banks allow and interleaved topic by topic.
  - **Mix** — ~60% questions he's strong at + ~40% weak or unseen ones (`REVIEW_HARD_SHARE`): a warm-up he cannot fail proves nothing. Last round's questions are excluded.
  - **Pass = 70%.** Clear it and the real final test starts right after. **Miss it and the run ends there** — the new topic is never sat, and the single authorisation is spent.
  - A miss shows **no answers** — only a per-topic tally, weakest first (`Canada Geography 4/8 · 50%`), i.e. what to go study. Dad gets the same tally in his banner + push.
  - **Cleared it today? It is not asked again today.** If he passed the warm-up and then failed the final test, the next official test the same day goes straight to the questions (`passedWarmupToday`). A *failed* warm-up never counts, and neither does a rehearsal (§14c). The next day it comes back as normal.
  - A **conquered topic stays trainable in the Academy** (it only leaves the wheel), so there's always a way to blow the fog off before the next test. And the round itself can be **rehearsed on demand** — see §14c.
- **Remote final test (a grown-up beside him, not Dad)** — shared `app/finalTests` doc, live-synced both ways:
  - Diogo authorises ONE run from the Admin desk: he picks a **4-digit code** and writes a **note for the grown-up** ("~15 min, no help, no phone"). Only one open authorisation per topic — a new one replaces it. He can withdraw it while it's unused.
  - Ben's device pops it up immediately: **do it now**, or **later** → a red top banner with **Start** nags until he does. Push notification reaches a closed app.
  - Tapping Start shows the note + a PIN pad: Ben hands the phone over, the grown-up types the code. **The single attempt is burnt the moment the code checks out** — closing the app doesn't buy a second run. Walking out mid-test ends it as *abandoned*.
  - Diogo is told the verdict (**push + a top banner with a dismiss button**) whether Ben passed, failed, or walked out.
  - **A pass automatically opens his next topic**: the ladder's successor where there is one, otherwise the first still-locked topic in his catalog. Plus the usual 🍇 and CONQUERED stamp.
- **Devil Fruits 🍇** = the diamond currency, per profile. Sources: first official topic pass + admin bonus grants. Shown in the topbar next to Berries (the admin sees Ben's count on his own topbar too).
- **Must-do integration**: every unlocked topic is auto-synced into the owner's **daily must-do checklist** ("<emoji> <topic> quiz training", medium effort, ⚡ high priority, `required: true`) — never a wheel segment, since study shouldn't depend on a spin. The checklist row gets a **🏫** button straight into that topic's training. Locking archives the habit. Quiz habits created before this rule are promoted to must-dos on the next sync.

## 14b. School quiz (a section at the bottom of `/academy/topics`)

**The material his teacher actually set, painted One Piece.** A separate category from the academy proper, because the academy is a game Dad runs and this is homework — the game must not be able to change what school asks of him, and school must not be able to hand out the game's prizes.

- **It had its own tab until 2026-11-07, and gave the slot up to 🎯 Mistakes (§14g).** Homework comes home a few times a year; for the rest of it `/academy/school` was an empty state holding a place in the bottom menu, while the mistakes report is useful every day. A live unit is now a **section at the bottom of `/academy/topics`**, under the tracks, with its own 🏫 heading and the same cards — and when nothing is set, nothing is drawn rather than a card explaining its own absence. The academy's tracks still leave school topics out, so a topic is still on exactly one page.
- **A school topic is a `QuizTopic` with `school: true`** (`src/logic/quiz.ts`), plus `source` (the class + the text it came from, printed on the card) and usually `optionCount`. What the flag buys:
  - **Berries 🪙 and nothing else.** No Devil Fruit, no CONQUERED stamp to chase, **no official final test** — the Parent desk hides the Final Test button and the 🍇 grant/revoke pair for these topics. School already runs the real test; this is the studying.
  - **Never the prize for passing something else** — `nextTopicToUnlock` skips school topics, so conquering Canada Geography can't "reward" him with homework.
  - **No daily must-do.** `syncQuizTasks` leaves school topics off the checklist: a unit ends, and a habit that outlives the unit is just noise (an already-created one archives itself on the next sync).
  - Otherwise it is ordinary training — same adaptive picker, same spaced repetition, same half-Berries-on-repeat, same once-per-question-per-day cap, and a **🧪 Mock test** for a dry run before the real one at school.
- **Retiring a finished unit**: the Parent desk's 🔓/🔒 toggle still works on a school topic. Locking it greys the card (the work he did stays visible), closes the way in and takes its questions out of the Question of the Day — which is how a unit gets put away once the class has moved on.
- **Three options, not four** (`optionCount: 3` on the topic, read by `pickChoiceOptions`). Still sampled from a bigger pool, so the set and the position change every showing.
- **Questions teach USAGE, not definitions.** Each word gets two questions: **(a)** a scene from his world (One Piece / Blue Lock) → *which word is this?*, distractors drawn from the other words on the same worksheet so the contrast is the lesson; **(b)** the word already inside a sentence → *what does it mean HERE?* — which is the only way to teach the two-sense words (`concussion` = shock **and** brain injury, `bore` = carried **and** made-you-yawn, `stakes` = what you can lose **and** wooden posts, `avalanche` literal **and** figurative). The `funFact` on a miss is the plain-English definition plus where he'll meet the word again.
- **Illustrations cost nothing**: questions point `image` at stickers already shipped in `public/stickers/` (the album's art). No new files (see CLAUDE.md on image storage). The picture drifts in and keeps breathing (`.quiz-illus`), the subject emoji bobs and the card carries a slow chalk-dust sheen (`.school-card`) — all disabled under `prefers-reduced-motion`.
- **No live unit** right now. The first one, `asiad-vocab` (*"All Summer in a Day"* vocabulary), was retired on 2026-10-30 when the unit ended: topic and seed deleted from the code, its 50 questions flagged `removed` in the bank (not deleted, so an out-of-date client cannot re-seed them), and the id dropped from Ben's unlocked list. The tab shows its empty state until the next worksheet arrives.
- **Adding the next unit**: one seed file in `src/quiz/`, one line in `ALL_SEEDS` (`src/store/cloud.ts`), one entry in `QUIZ_TOPICS` with `owner: 'ben'`, `track: 'school'`, `school: true`, `optionCount: 3`. It auto-unlocks once and appears at the bottom of the Topics tab; nothing else to register.

## 14c. Review + Mock Warm-up (the 🔁 tab of the Quiz app, `/academy/review`)

**Review is a pseudo-topic that is always open** (`REVIEW_TOPIC_ID`, 2026-11-12). Its questions are the ones available for review: every active question of the seas he has conquered (`reviewPool` = the warm-up's pool). The tab also lists **every question the warm-up can draw, by sea, with its right answer** (collapsible), so he can study them. The tab also lists **every question the warm-up can draw, by sea, with its right answer** (collapsible), so he can study them. The tab holds **🏋️ Train** (normal training over that pool: spaced repetition, Berries once/question/day) and the **🧠 Mock Warm-up** below. It replaced the Warm-up tab, so `/academy/warmup` no longer exists. Never on the wheel, in Progress or the daily must-do.

**The round that gates every final test, rehearsable on its own.** Every official test opens with a warm-up review on the seas he already conquered, and missing it shuts the test and spends the authorisation (§14) — which made the one round that can cost him a Devil Fruit the only one he could never practise. Now he can run it whenever he likes.

- **Its own URL** (§1c): `/academy/review`. It belongs to no single topic, so it could not live on a topic card.
- **The same round, not a lighter one.** Same pool (`warmupTopicIds` = every conquered topic he owns that still has questions), same length (`reviewSize(n)` — 1 sea → 14, 2 → 21, 3 → 25, 4 → 27), same ~60/40 strong-to-shaky mix, same **70% to clear**. A rehearsal at an easier setting rehearses nothing.
- **Different every time.** The topic shares are re-shuffled per run and **last rehearsal's questions are excluded** (`warmupAttempts`), so two runs back to back are two different rounds. Topics with an empty bank are dropped before the split, so the count the card promises is the count he gets.
- **Nothing at stake, and it shows its work.** No Berries (a mock never pays), no Devil Fruit, no effect on any topic's lock. Unlike the gating round — which deliberately reveals **no answers**, because that material has to be earned back by studying — the rehearsal shows him **every answer plus the per-topic tally**, weakest first, with the 📖 lesson and 🏫 St. Eugene buttons on each miss. Hiding the answer in a practice round teaches nothing.
- **The misses go straight back into training.** Answers count towards each question's record like any other (`updatedStat`): a right one rests for its streak's worth of days, a wrong one has its due date cleared and is back in tomorrow's training rotation. So the fog he finds here is the fog his daily practice picks up next.
- **Filed as `review: true`, `official: false`, under `topicId: '_warmup'`** (`WARMUP_TOPIC_ID`, `finishWarmupTest`). The pseudo-topic matters: `lastReviewAttempt` keys the official exclusion list off `topicId`, so a rehearsal filed under a real topic would start eating the questions the gating round before that test is allowed to ask. The Progress tab's final-test record is unaffected (it filters `official && !review`); the Warm-up tab shows his **last five runs**, and only those five are kept (`WARMUP_KEEP`) — `quiz.tests` is capped at 60 rows, and a round he can run at will would otherwise push every real test result, and the retry-exclusion list with it, out of his record.
- **Empty state is the honest one**: with no conquered topics there is no warm-up to rehearse, and the card says so rather than inventing a pool.

## 14d. Subjects — one quiz per chapter of his year (the 📚 tab of the Quiz app, `/academy/subjects`)

**Every non-maths chapter of St. Eugene 7 as its own quiz, grouped by subject, in the order his class teaches it.** 63 chapters — History 15, Language 18, Science 20, Geography 10 — 315 ideas, 944 questions, written by hand in session (CLAUDE.md: never with the OpenRouter key). This sits beside the five-topic Grade 7 ladder (§14), it does not replace it: the ladder is what he sits a final test on, the chapters are how he studies.

- **Its own URL** (§1c): `/academy/subjects`. Chapter topics are removed from `/academy/topics`, so a topic is on exactly one page.
- **The shelf.** Four painted subject cards. Tapping one unfolds its chapters (one subject open at a time, remembered per device), numbered, under their strand titles, in `SE_SUBJECTS` order. The first chapter he does not own yet is marked ▶, so there is always one obvious place to start rather than sixty to choose from.
- **Generated from the map.** `CHAPTER_TOPICS` in `src/logic/quiz.ts` builds one `QuizTopic` per subtopic, `id` = `se7-<subtopic>`, `chapter` = the subtopic id, so names and order can never disagree with St. Eugene. Maths (and with it Coding and Financial Literacy) stays out, as in §14.
- **Berries only, like a school quiz** (`berriesOnly`): no Devil Fruit, no official final test, no CONQUERED stamp, never the prize for passing something else, and **no daily must-do**. Sixty quizzes on the checklist would break the one-task-a-day rule, and sixty fruits would break the shelf's prices. No mock test either: a chapter holds five ideas and a test wants fifteen questions. They open themselves, Dad can 🔒 any of them from the Parent desk, where they fold away by subject, and a question he has got right can come up as a Question of the Day.
- **Three options** (`optionCount: 3`), the St. Eugene rule (§24f), sampled from a pool of four or five so the set changes every showing. All the §14 rules apply, above all **no length tell**.
- **An idea, in versions.** The unit of writing is an IDEA (about five a chapter), asked in about three VERSIONS — forwards, backwards, as a scene from his world, as a match or an order. (Not in History: there the match / order versions are retired and the facts asked one at a time, §14j.) Versions share `QuizQuestion.family`:
  - A right answer clears the **whole family** for the session (`sessionPool`): he showed he knows the fact. A clean run is about five cards, a few minutes.
  - A miss comes back as a **different version** while one is left, so he cannot pass it by remembering the card. The twin is never the very next card (that would be reading the answer off the last one), and a missed idea is twice as likely to be picked after that (`pickTraining`).
  - Tomorrow the other versions are still due, so the fact keeps being asked in new words.
  - Progress counts **ideas**, not questions (`ideaProgress`): an idea is his once any version of it has been answered right.
- **A miss teaches** (`src/components/QuizMissHelp.tsx`). On the wrong-answer card, under the right answer and its 💡 line: **📖 Here's the idea** — two to five short lines with a 🔊, the idea rather than this card's answer — and **🎬 Watch a video about it**, a St. Eugene video chosen per idea (from any chapter, whichever teaches it best), played in the same shielded frame as the 🎬 shelf (§24g, §24z) with no hold, and with a `watchFor` line of its own where one is written. **🏫 Learn it in St. Eugene 7** stays below, as on the ladder.
- **Where the words live.** Questions go in the bank; `explain`, `video` and `watchFor` stay in code (`src/quiz/se7/`), keyed by family, because three copies of every explanation would be dead weight in a Firestore document. The chapter quizzes are their own lazy chunk.
- **A second bank document.** `app/quizBank` is one document with a 1 MB ceiling and was already ~580 KB, so the chapter questions live in **`app/quizBankSe7`** (~480 KB). The app sees one bank: both are read, merged and watched together, and a save writes back only the half that changed (`src/store/cloud.ts`). `quiz:regen` and `quiz:review` only know `app/quizBank`, so they cannot touch these.
- **Question ids are permanent.** `se7-<subtopic>-<idea>-<n>` is positional: add versions at the END of an idea, never rename a key or reorder, or his history lands on the wrong card. Retire a bad version from the Parent desk (it is flagged `removed`, not deleted).
- **`npm run quiz:audit`** checks the banks structurally and costs nothing: every chapter present, every idea with at least two versions, a real video and an explanation, no match with two equal right-hand cards (MatchQ pairs by text, so such a card could never be finished), no answer much longer than its distractors, and the shard under 90% of a Firestore document. It cannot tell whether an answer is TRUE.

## 14f. Where Is This? — tap the map (the 🗺️ tab of the Quiz app, `/academy/maps`)

**A map with no names on it, and he taps the place.** Twelve quizzes, 963 questions written by hand in session (`src/quiz/whereIsSeed.ts`, `src/quiz/worldSeed.ts`): 🍁 Canada (59), 🌐 Physical World (58), 🏙️ Toronto & GTA (57), 🚇 TTC (43), 📜 Where Did It Happen? Canada (36), 🗽 USA (150), 🏰 Europe (123), 🌎 South America (36), 🌍 Africa (147), 🌏 Asia & Oceania (161), 🚩 Whose Flag Is This? (59), 🫀 Human Body (34).

- **Its own URL** (§1c): `/academy/maps`. Map topics (`track: 'maps'`) are removed from `/academy/topics`, so a topic is on exactly one page.
- **A ladder, one open at a time** (`unlockAfter`): Canada → Physical World → Toronto & GTA → TTC → Where Did It Happen? → USA → Europe → South America → Africa → Asia & Oceania → Flags → Human Body. Each is a normal Academy topic — Berries, a final test, a Devil Fruit, a daily must-do — so twelve open at once would be twelve must-dos (the one-task-a-day rule). Dad can open any of them early from the Parent app → Quizzes.
- **Two question shapes.** A `map` question has `map.targets`: one target is tap-and-done, several are tap-them-all-then-lock-it-in. A `choice` question with `map.show` lights a place up and asks him to name it. `map.pick` makes rivers or highways the tappable thing, and lines are drawn only when they are the question.
- **One tap in training, lock it in on a test.** A slip in training costs nothing. A slip on a test counts, so he picks, can change his mind, and confirms.
- **A miss shows the map**: the right place in green, what he tapped in red, both named. Final-test reviews show the same map under each miss.
- **🔍 close-ups.** PEI is a few pixels wide on a phone, so crowded corners have a zoom button (East coast · Northeast · Central · Balkans · West · Great Lakes · South · Middle East · Caucasus · Southeast · Pacific islands). Same drawing, smaller window. Very thin places also get an invisible wider edge, and Malta a visible ring.
  - **A close-up must still show the neighbours** (`ZOOM_FIX` in `MapBoard.tsx`). The builder crops tight to the places the button is about, and Canada's **East coast** box came out so tight that the Maritimes sat on screen with nothing around them — "where is New Brunswick" became "guess which of these four blobs", and it cut the island of Newfoundland off at the top. It was widened **1.5×** (226 → 340 units across) on 2026-11-08, which brings back the Gulf, eastern Quebec and the whole island, and still leaves PEI about 39×29 px in portrait and 84×62 in landscape. The override lives in the component, not in `*.generated.ts`, because the map builder is not in the repo: a regenerated file would silently take it back.
  - **Pinch, drag and wheel zoom anywhere** (`MapBoard.tsx`, 2026-11-10). The 🔍 buttons are only starting points: two fingers zoom around the spot between them (up to 40×), one finger drags the map, the mouse wheel zooms at the cursor. A drag never counts as a tap (8 px of slack for a shaky finger), so panning cannot lock in an answer. The map swallows touch scrolling (`touch-action: none`); in portrait, scroll the page by touching outside the map. **🗺️ Whole map** resets.
- **⤢ The map can take the whole screen, sideways.** Portrait on a phone leaves the map about 340 px across, and inside a close-up that is a PEI he cannot hit — he was giving up rather than guessing. A map quiz (and only a map quiz) puts **⤢** in the session header, which lays the whole panel along the long side of the screen: **the map edge to edge over everything**, the question on it as a pill that taps fall through, the 🔍 zooms stacked in one corner and **Lock it in ⚓** in the other, and **⤡** back to the upright card — a full-screen map with no way out would be a trap, since it covers the header the ✕ lives in.
  - **The app turns itself, because the device would not.** The Android shell pins every activity to portrait and the PWA manifest said `portrait` too, so rotating the phone did nothing at all (2026-11-08, Ben on a phone). Both are fixed — the manifest is now `any`, and the shell takes its lock off while a map sitting runs (`WheelsShell.allowLandscape`, SENSOR not USER, so a device with auto-rotate switched off still turns) — but an APK is only as new as the last install, so **⤢ rotates the panel itself** and works on whatever he already has. When the screen really is landscape and short, the same layout comes on by itself and ⤢ is not needed.
  - **It covers the map question only.** The right answer and the next question come back as ordinary cards, still laid out along the long side: a map question's **options sit beside its map** and a miss shows **the revealed map beside the answer**, so neither needs a scroll to be read.
- **The first goal comes first** (`QuizTopic.firstGoal`, `QuizQuestion.firstGoal`). Where things are, before anything about them: the 10 provinces · the 6 Toronto areas and the Humber and Don · the 50 states · every country of the map.
  - **Training asks nothing else until they are known.** Known = right **2 times in a row** (`FIRST_GOAL_STREAK`), read from the question's `streak`.
  - **It runs in rounds of up to 10** (`DRILL_ROUND`), in bank order, so a USA round is neighbours. Rounds ignore the spaced-repetition rest: it is a drill. Between rounds he sees how many are locked in, then **Next round**. At the last one: **ALL 10 PROVINCES LOCKED IN!** and the rest opens in the same sitting.
  - **A slip brings it back.** Miss a province later and its streak resets, so his next training opens with that province until it is locked in again.
  - A parent preview saves nothing, so a round could never end. Previews skip rounds and show the whole bank.
- **Canada's final test is longer, and only Canada's** (`firstGoal.everyInTest`, `buildTopicTest`): **Part 1 asks all 10 provinces, one by one, then Part 2 is the usual 15–20 on everything else**, 25–30 in all, mock and official alike. The mercy rule stays inside the part he is in. Pass mark stays 80% over the whole test. **Every other map quiz sits the traditional final test**: 15–20 questions drawn from the whole bank, like any Academy topic.
- **The newer five.** *Physical World*: continents and oceans first, then 9 rivers, 7 mountain ranges and 5 deserts on one world map. Oceans are drawn by hand and sit under the land, and only the kind a question is about is drawn. *TTC*: the five lines first in their real colours, then 18 key stations, where the lines meet, where to change, and four questions on riding it. A Downtown close-up covers Spadina and St. George. *Where Did It Happen?*: Canadian history on the provinces map, from the Vikings to 2010, in his Grade 7 order. *Flags*: a flag shown large (an emoji, no image files) and the map of its continent; 59 well-known flags, not all of them. *Human Body*: the organs first, then what each does, then 10 big bones, on two hand-drawn diagrams. The person faces him, so their left is on his right.
- **What each one covers.** *Canada*: provinces, capitals, Ottawa (capital of Canada, in Ontario), Vancouver/Calgary/Montreal, one famous place per province with a photo (no photos for the territories, too specific), ocean access, the St. Lawrence, the Rockies, languages, the 3 territories. *Toronto & GTA*: the six former municipalities, the two rivers (the Rouge is drawn too, as a wrong answer), 12 GTA cities, the 401, 404, 407 and 427. No neighbourhoods. *USA, Europe, South America, Africa, Asia & Oceania*: where it is and its capital, nothing else. Asia & Oceania is one quiz on two maps: a single drawing from Turkey to Samoa would make everything too small to tap.
- **Ocean access means salt water, Hudson Bay included**: 8 provinces. Only Alberta and Saskatchewan have none.
- **What is too small to tap is left out**: Europe’s five microstates (Andorra, Monaco, Liechtenstein, San Marino, Vatican City), Africa’s island nations (Cabo Verde, Comoros, Mauritius, Sao Tome and Principe, Seychelles), the Maldives, and six Pacific nations (Kiribati, Marshall Islands, Micronesia, Nauru, Palau, Tuvalu).
- **Borders follow Canada’s position where they are disputed.** Crimea is drawn as Ukraine and Kosovo as a country. Western Sahara is drawn grey and never asked; Morocco stops at its 27°40′N line. Somaliland is part of Somalia. Taiwan is on the map with Taipei.
- **Israel and Palestine are asked on the map only.** Both capitals are disputed, so neither gets a capital question.
- **Capitals can move.** They were checked against a reference list and Wikipedia when written: Equatorial Guinea’s changed to Ciudad de la Paz in January 2026. Where a country splits the job, the answer is the one on that list and the 💡 line says so (Bolivia, South Africa, Sri Lanka, Eswatini).
- **Tap questions pay 5 Berries, not 8**: they are quick and there are hundreds of them.
- **The maps** are SVG paths in `src/quiz/maps/*.generated.ts`, loaded one at a time, so a map costs nothing until a question needs it. Sources are named at the top of each file: Natural Earth (public domain), City of Toronto Open Data, OpenStreetMap (ODbL). Names live apart in `src/quiz/maps/names.ts`, and answers are written into the bank as text, so the bank never needs a drawing.
- **Photos** are in `public/where-is/`, 288 KB for all ten, with credits in `CREDITS.txt`.
- **Where the questions sit.** The first four are in `app/quizBank`, about 120 KB, which took that document to roughly 770 KB of its 1 MB ceiling. So the last three have a document of their own, `app/quizBankWorld` (~180 KB): any topic id starting `world-` lands there, and the app still sees one bank. `quiz:regen` and `quiz:review` only know `app/quizBank`.

## 14e. Quiz Watch (the 👀 app, Diogo only — `/watch/live`, `/watch/answers`, `/watch/mistakes`)

Ben's quizzes from Dad's side. The point is to see **what** he gets wrong, not just the score — a result of 64% says nothing about which ideas are missing.

- **Its own app, its own URLs** (§1c): three pages, each bookmarkable. `adminOnly`, so Ben has no icon and the URLs fall back for him. It is not on the Parent app because that menu is already full.
- **One record does both jobs.** Every sitting is one document, `quizSessions/{id}` (`QuizSessionLog`), written after each question and each answer. While it runs it is the live view; afterwards it is the report. It lives outside his profile because that blob caps tests at 60 and answers are the bulkiest thing the app could put in it.
- **What is logged:** Ben's sittings only — training, mock tests, mock warm-ups, warm-up rounds, final tests. Never Diogo's own, never a preview. The Question of the Day is not a sitting, so it is not in Live or Answers; it does count in Mistakes.
- **Each answer keeps the words he saw** (prompt and right answer are copied in), so editing or removing a question later does not rewrite the record. Match and order answers are spelled out as he set them.
- **Sittings:** one starts at its first question. Backing out before answering leaves nothing. An official run is two sittings — the warm-up round closes when graded, the final test opens a new one. A test left early stays on the record as *left early*.
- **Logging never touches Ben's quiz.** A failed write only warns in the console: no banner, no retry, no change to what he sees.
- **🔴 Live** (`/watch/live`) — updates by itself. Shows the quiz he is in: running tally, the question on his screen with a timer and its answer, then his answers newest first, wrong ones in red with what he said. A sitting counts as live until it ends or goes **10 minutes** silent (`LIVE_WINDOW_MS`), since a killed app never says goodbye. Nothing running → his last quiz, opened.
- **📝 Answers** (`/watch/answers`) — the last 200 sittings by day. Each opens in place to every question: his answer, the right one, and the seconds it took. Starts empty: answers were never stored before this, only right or wrong.
- **🎯 Mistakes** (`/watch/mistakes`) — % wrong, worst first, ties broken by how many times he missed it. **By question** (all quizzes, or pick one) and **By quiz** (tap one to see its questions). Reads his lifetime `quiz.stats`, so it covers **everything he has ever answered**, from day one. Active questions only. Defaults to questions asked at least **2×**, because 1 of 1 wrong is 100% and proves nothing; 1× and 3× are a tap away. Shows the worst 100.

## 14g. 🎯 My mistakes — the same report, for him (the 🎯 tab of the Quiz app, `/academy/mistakes`)

The Mistakes report (§14e) was the best page in the app that Ben could not see. It knows exactly which ideas are missing, and it was telling only me — so the one person who could do something about it had to wait for me to open a parent-only URL and read it out.

- **Its own URL** (§1c): `/academy/mistakes`, a tab on the Quiz app — **in the slot the 🏫 School tab used to hold** (§14b). Not a corner of 📊 Progress: Progress is how far he has got, this is what to do next.
- **The same arithmetic, shared** (`src/logic/quizReport.ts`): worst first, ties broken by how many times he missed it, over his lifetime `quiz.stats` — **everything he has ever answered**, active questions only. **By question** (all his quizzes, or pick one) and **By quiz**, defaulting to questions asked at least **2×** with 1× and 3× a tap away, worst 100. Dad's page and his page can never disagree about what he is getting wrong, because neither one owns the maths.
- **It answers the question it raises.** A list of what you get wrong with no way to find out the answer is a scoreboard, not a study page. So **every row opens onto the right answer** — and with it the map revealed in green (§14f), the flag, the picture, the 💡 fun fact, and 📖 *Here's the idea* with its video where the question has one (§14d).
- **The answers start hidden, one tap away.** Handing them over before he has tried to remember makes the page something he reads rather than something he studies. **👀 Show answers** opens them all at once for when reading down the list is the point.
- **🔊 Read it to me** on each open row — the question and its answer, in the same voice the lessons use (§24r).
- **⚔️ Train this quiz** once he has picked one, so the page ends in a go at fixing them rather than in a number.
- **Written in his words, not mine.** It leads with **how many questions there are to go over**, and the percentage it prints large is the share he got **right**. The % wrong stays on each row, where it is information about a question rather than a grade on him.
- Diogo gets the same tab for his own quizzes, from his own stats — it reads whoever is signed in.

## 14h. 🎯 Challenge question — one more shot at a near-miss (2026-12-02)

- **Who:** Ben's **school curriculum** final tests only — the Grade 7 St. Eugene ladder (`track: 'grade7'`, `isCurriculumTopic`). Not the warm-up (gating or mock), not Dad's own quizzes (maps, Canada, logic, critical thinking…), and not school/chapter quizzes, which have no pass mark (§14b, §14d). **Official final tests only** — a mock final test never offers it and shows its normal result (owner correction, 2026-12-02).
- **When:** the official test ends at **70–79%** (`CHALLENGE_MIN_PCT` ≤ score < `PASS_PCT` = 80).
- **Offer:** before the result, a little straw-hat ship sails to a treasure chest (~2.8 s, CSS + SVG, tap to skip) and asks *"Want to try a challenge question? Get it right and you pass!"* — **Yes / No**. No → the normal fail result.
- **The question** (`pickChallengeQuestion`): from the topic's active pool, the one he has got wrong most often (lifetime stats, which include this attempt) — **never the hardest**. Questions have no difficulty field, so the hardest is the seen question with the **worst success rate** (correct ÷ seen), and it is left out. No mistake history → a question he missed in this attempt (not the hardest). Nothing fits → no offer, normal result.
- **One shot.** Right → the test is **passed everywhere a pass counts**: result screen, CONQUERED stamp, Devil Fruit, next topic, Dad's remote banner. Wrong → the normal fail. `scorePct` stays the real score; the record carries `challenge: { qid, correct }` and the remote row `challengeCorrect`. Closing during the offer = No; closing during the question = a miss.

## 14i. 🚫 Remove a too-hard question — from the question screen, parent only (2026-12-02)

- **Where:** every quiz question card (`QuestionCard`) — training, mock and official final tests, the warm-up review and Mock Warm-up, map/chapter/school quizzes, the §14h challenge question and the Question of the Day. A small, faded 🚫 at the **bottom-right corner of the card**, away from the answers and the 🔊. Also on the **training miss screen** (bottom-right, under *Done for now* — a miss is when a parent sees it is too hard) and on every opened row of **🎯 My mistakes** (`/academy/mistakes`, under the answer; the row disappears once removed). Faded (55%) but big enough to find — a 13px/30% version was invisible to the parent (2026-12-02).
- **The lock:** tapping it asks *"qual bairro vc morou em seu primeiro apartamento"* in a password field. The answer is compared as a **SHA-256 of the normalised text** (case, accents and surrounding spaces ignored) in `src/components/RemoveQuestionButton.tsx` — still guessable, accepted; it only keeps the word out of plain sight. Wrong → "Wrong answer.", nothing removed. Cancel → back to the question.
- **Right answer → gone for good:** the question is flagged `status: 'removed'` + `removedAt` + `removedWhy: 'too-hard'` in the **shared bank** (`app/quizBank` / `app/quizBankSe7` / `app/quizBankWorld`, live-synced), the same flag the question-bank browser uses (§16). Every picker already serves only `active` questions — training, tests, warm-ups, Question of the Day, the §14h challenge pool, and the "most missed" lists (🎯 My mistakes, 👀 Quiz Watch) — so it never appears again on any device.
- **This sitting:** the quiz skips to the next question. In a test the question leaves the plan, so it counts **neither right nor wrong** and the percentage is taken without it (removing the last unanswered question ends the test). Removing the challenge question offers another (same rules) or, if none, grades the test as it stood. Removing today's Question of the Day swaps in another one (or none).
- **Restore:** Parent → Quizzes (`/admin/academies`) opens with **🚫 Removed questions** — every removed question, newest 🚫 first, topic + answer, and **↩ Restore** (back to `active`, stamps cleared). The per-topic question-bank browser still lists and restores them too.

## 14j. History asks one fact at a time — no match, no order (2026-12-02)

**No history question is a tap-to-match or a put-in-order.** Canada Geography II showed it first (§14, 2026-11-08): Ben pairs a match by row position and taps an order straight down the column, so the score measures the widget, not what he knows. History showed it again on the rung he is on now: on `g7-hist-a` he was **1 right out of 5–10 tries** on each of its five match / order questions (`g7ha-11`, the fall of New France in order: 1 of 10) while answering the same facts as plain choice questions.

- **What counts as history** (`isHistoryTopic`, `src/logic/quiz.ts` — topics have no subject field, so this is the one place that decides it): `canada-history`, every topic whose St. Eugene strands are all `hist-*` (`g7-hist-a`, `g7-hist-b`), every History chapter (`se7-hist-*`, §14d), and the Canada history map quiz (map questions only, so nothing changes there).
- **Enforced on load, not by a list** (`retireHistoryWidgets`, run in `loadShard`, `src/store/cloud.ts`): any live `match` or `order` question on a history topic is flagged **`removed`** in the bank and written back once — whoever wrote it, a seed, `quiz:regen`, an out-of-date client. The seeds run through the same rule, so a fresh bank never holds one either.
- **Flagged, never deleted, never renamed** (the asiad-vocab rule, §14b; ids are positional, §14d). The 33 retired questions keep their ids in place; his stats and test records stay filed under them, so an old test record and its review still find their card. They stop counting anywhere an *active* pool is used: training, tests, the warm-up, the train-first gate, chapter progress, the Question of the Day and the 🎯 Mistakes report (§14g) — which drops the misses that were the widget's, not his.
- **Every pair and every step became its own choice question** — the right partner against the other pairs' partners, and "Which came FIRST / LAST?", "X happened. What came right after?" for an order. 33 retired (22 match, 11 order) → **94 new choice questions**: 10 on Canada History (`ch-63…72`), 20 on History A (`g7ha-41…60`), 20 on History B (`g7hb-36…55`), 44 as new versions at the end of their own St. Eugene chapter idea (same `family`, so the same explanation and video). None of the 33 was dropped. Six single pairs were not asked again because the same bank already asks them the same way: 1867 → Canada (`ch-26`, `ch-49`), Banting → insulin (`ch-46`, `ch-55`), New France → the St. Lawrence (`powers-2`), the Quebec Act's French civil law (`kept-3`), the governor after 1848 (`before-after-2`), cheap land = a pull (`push-pull-2`).
- **One fact corrected on the way:** `g7ha-05` put the Wendat "by Georgian Bay" in 1713; they had been driven from there in 1649 (the chapter quiz says so). `g7ha-42` asks it with the date.
- **New questions are new to him.** They start with no stats, so on `g7-hist-a` / `g7-hist-b` the train-first gate (§14) wants them right before an official final test, like any question added to a topic.
- **Generators**: `quiz:regen` (the only one that writes history — `canada-history`) now lists the allowed types per topic and drops anything else it gets back; history is `choice` and `write`. `quiz:review` covers Diogo's topics only. `npm run quiz:audit` fails on a live match / order in a History chapter and counts only live versions per idea.
- **A 🚫 Restore (§14i) of one of these does not stick**: the next load retires it again. To bring a fact back, write it as a choice question.
- **Other subjects are unchanged** — match and order questions stay on geography, science, language, politics, logic and Diogo's topics.

## 15. Store pages & Treasures (prizes)

- Store pages: **🖼️ Wallpapers** (mystery gacha), **🍇 Treasures**, and **🧾 Orders** (every treasure ever ordered + its paid/pending status). Each profile shops from its OWN shelf with its OWN 🍇; prize logos live in `public/prizes/` and spin like the Luffy tab icon, and a prize **without** a logo spins its emoji instead.
- **The shelves are data, not code** — one shared doc `app/prizeCatalog`, live-synced, seeded once from `DEFAULT_PRIZES` in `src/logic/quiz.ts` and after that the cloud copy is the source of truth. Diogo **adds, edits and deletes** treasures from the Admin desk → **Prizes** (emoji, label, 🍇 price, limit), per profile. Deleting only takes it off the shelf: every order already placed carries its own label and cost, so the Orders log and the "to settle" list never lose a row.
  - Seed — **Ben**: Roblox $10 (3 🍇), Dollarama candy (2 🍇), Costco Sushi (6 🍇), **Fortnite Crew, one month (5 🍇)** — added 2026-10-30. It costs $15 + HST ≈ $17, so it is priced against Roblox $10 = 3 🍇, and 5 🍇 is five passed topics: reachable in a month of real final tests, not by accident. No logo (no brand art in `public/`), so the 🦙 spins. **Diogo**: LCBO $10 (3 🍇). All seeded at 1 per 30 days.
- **The limit is per treasure**, counted over a rolling 30 days (`perMonth`, `prizeAllowance`), so candy can be a steady habit while sushi stays an event. **`perMonth: 0` = no limit** — the 🍇 balance is the only thing in the way. Each store card shows its own state ("2 of 3 left this month" / "Sold out — back in 9 days"); a treasure being sold out never blocks the others. Lowering a limit never claws back something already ordered. Unpaid purchases **accumulate** — duplicates of the same item are fine, each is its own row.
- **A treasure can be screen time instead of a thing** (`minutes`, §20): buying it banks Roblox minutes on the spot and settles itself, so it never lands in the "to settle" list.
- Buying creates an unpaid purchase on the buyer's data. **Diogo sees persistent banners** at the top of the app for every unsettled purchase (Ben's and his own) with a **Paid** button; they're also listed in the Admin desk under "Prizes to settle".

## 15b. Sticker album — "Grand Line Log Book" (the 📖 Log Book app)

A Panini-style collection both crewmates fill and trade from. Rules live in `src/logic/album.ts`.

- **Packs** (`📖 Album → 🎁 Packs`): **70 🪙 for 7 stickers**, unlimited. Plus **one free pack per calendar day** ("Daily Delivery" from the News Coo) — `album.lastFreePackDay` throttles it — and any **Traded Pack** won in a swap, which sits sealed on the same shelf until it's opened.
- **Opening ceremony**: tap the sealed pack → cards come out one at a time, face-down, and flip on tap. New cards read **NEW!**, repeats read **SPARE** ("trade bait"), red rares fire confetti + `sfx.bigWin()`. Ends on a summary of the 7 with a new/to-trade tally.
- **Rarity comes from the source folder**, not the data: `assets/Album/` → **common (white border)**, `assets/Album/special stickers/` → **special (red border)**. Reds appear at `SPECIAL_CHANCE` (~6% per slot, so ~1 pack in 3 holds one) and are marked with a ★.
- **Repeats are deliberate and common** — trading is the point. `REPEAT_FLOOR` (40%) of every pack is forced to be a card you already own, from the very first pack. The remaining slots draw at true random from the whole pool, so the last few cards get genuinely hard and trading becomes the fastest way to finish (~40+ packs to complete a 65-card album).
- **Crews**: cards are grouped into 6 One Piece crews (Straw Hats, Emperors, Marines, Warlords, Worst Generation, Revolutionaries) shown as album sections with a `got/total` counter and a ★ COMPLETE marker. Assignment is a **stable hash of the sticker id, dealt round-robin** so crews stay evenly sized and **adding images never reshuffles cards anyone already owns**.
- **Trading** (`🤝 Trade`, shared `app/stickerTrades` doc, live-synced both ways):
  - Only **spares** (copies beyond the one glued in the album) can be offered.
  - **Card for card, value must balance: 1 red = 2 whites** (`TRADE_VALUE`); the Send button stays disabled until both sides are worth the same.
  - Flow: propose → the other crewmate gets a **topbar banner + notification** ("wants to trade!") and a badge on the Log Book icon → **🤝 Shake on it!** / **✕ No deal**. Accepting moves the cards in **both** albums (the accepter writes the other profile's doc; both sides are re-checked for the promised spares first, and the swap is cancelled if either no longer holds them). The proposer can withdraw while it's pending; one open offer per person at a time.
  - **Trade radar** always shows *"N cards {mate} can spare that you need"* and *"N of your spares that {mate} needs"* — so the answer to "can we trade?" is visible before asking. When neither holds anything the other needs, the screen says so instead of offering an impossible swap. 🎯 marks a spare the mate is missing; 🤝 marks an album gap the mate can fill.
  - **Nothing to trade? Pay for it.** The radar's dead end — *they* hold a card you need, *you* hold nothing they need — is the common case late in an album, and it used to end the conversation. On top of (or instead of) cards, an offer can carry **Berries** and **today's unopened free pack** (`giveGems` / `givePack`). The pack lands as a **sealed pack credit** (`album.packCredits`) on the Packs tab, so the receiver still gets the opening ceremony, and the giver's `lastFreePackDay` is spent — one free pack a day, whoever ends up opening it.
  - **Berries have no fixed price, on purpose.** The moment coins or a pack are on the table the fair-value gate is **off** — any amount can be offered. The ⚖️ scale only *hints* (`GEMS_PER_POINT` = 25 a point, a pack ≈ its 70 🪙 shelf price) and reads "😍 generous / 👍 about right / 🤏 a bit light". Enforcing a price would delete the negotiation, and the negotiation is the point.
  - **The haggle loop.** Whoever the offer is sitting with can **✕ No deal**, **🤝 Shake on it!**, or **💰 Ask more** — a Berry stepper that rewrites the amount, hands the decision straight back (`turn` flips, `round` +1) and leaves the cards on both sides untouched, so the offer card stays readable however long the loop runs. It bounces until somebody accepts or **refuses without a counter** — that refusal is the only thing that ends it. Every round is printed on the card as a chain (`40 → 65 → 50`) so neither side has to remember the last number, and each bounce fires a fresh push (`onStickerTradeWrite` keys on **id + round**, and pings whoever's court it's in — the proposer included).
  - A counter can never ask for **more Berries than the payer actually holds**, and Accept is disabled if the payer's purse has since dropped below the agreed amount — an impossible number would stall the loop forever. Settlement re-checks cards, Berries *and* the free pack before anything moves.

**Adding stickers later**: drop images into `assets/Album/` (or `assets/Album/special stickers/`) and run **`npm run stickers`** (also runs automatically before `dev`/`build`). It normalizes every image to one card ratio on a transparent canvas, compresses to webp (output in `public/stickers/`, originals untouched — they live outside `public/` so the full-size art never ships), regenerates `src/logic/stickerCatalog.generated.ts`, **and gives every card its Davy Back Fight battle stats** (§15c). Card names come from `scripts/sticker-names.json` — the script prints any sticker still using a guessed name so it can be curated.

## 15b-2. One Piece Album (the 🎴 One Piece Album app) — the second collection

**The same collecting game as §15b, over every card printed for the ONE PIECE Card Game** — 2 665 of them against the album's few dozen. Its own app, its own URL (`/binder/binder`, `/binder/packs`, `/binder/trade`), its own progress and its own swap table, so neither collection can disturb the other.

**The rules are not written twice.** Packs, the forced duplicates, the daily free pack, the sealed traded pack, the 1-rare-is-worth-2-commons swap, the haggle and the pack ceremony all live in [src/logic/collections.ts](src/logic/collections.ts) as a `CollectionKit` — a pile of cards plus its numbers. The sticker album is one kit ([src/logic/album.ts](src/logic/album.ts)), the binder is another ([src/logic/cardBinder.ts](src/logic/cardBinder.ts)), and the store's pack/trade actions, `<Sticker>`, `<StickerDetail>`, `<PackOpening>` and `<TradeOffer>` all take whichever kit they are handed. **The third collection — FC Lock's Premier League album (§21g) — is exactly that: one kit ([src/logic/fcAlbum.ts](src/logic/fcAlbum.ts)) and one screen.**

- **Nothing is stored on our server.** Card pictures are the same hotlinked public mirrors the card game uses (§15g), primary plus fallback, falling back to the card's name if both fail.
- **Rarity is the printed rarity.** The rare shelf is **SR, SEC, SP CARD, TR and every Leader** — 473 cards. A slot rolls off it at **4%**, lower than the album's 6%, because the rare tiers are ~18% of this catalog and the album's are a handful: the same odds would make rares routine.
- **Packs cost the same 70 🪙 for 7 cards**, and the daily free pack works exactly as it does in the album. Completion is deliberately a long voyage — ~31% of the binder after 200 packs — which is what makes trading with the other crewmate the only sane way to finish.
- **Two ways to look at it**: **📚 By set** — one shelf at a time (`Romance Dawn — 41/220`, with a *missing only* filter) — and **🎴 My collection**, every card owned across every set on one page. Both stay cheap to render: the shelf draws one set, the collection draws only what is owned. The whole catalog on one page is thousands of hotlinked images, which no phone renders twice.
- **Cards are shown at reading size wherever they are meant to be read.** The pack reveal, the end-of-pack stack and the tap-to-zoom card all run at `min(300–340px, ~80vw)` rather than a thumbnail, and — because the mirrored scans have an **empty text box** — the binder prints the card's own cost/power/Counter and effect underneath.
- **The pack ends on a browsable stack, not a contact sheet.** After the seven flips, the haul is walked one full-size card at a time with **← Prev / Next →** and a dot pager, so a card pulled in a hurry can still be read. The new/to-trade tally and *Into the album →* sit under it.
- **Browsing is one SET at a time** (a `Romance Dawn — 41/220` picker, plus a *missing only* filter). **Set names are harvested, not typed**: `npm run optcg:scrape` reads them off the publisher's own series picker into `scripts/data/optcg-sets.json`, so all 59 shelves — starter decks and promos included — carry their printed title rather than a bare code. This is the one thing the binder does differently from the album, and it is forced by scale: the whole catalog on one page is thousands of hotlinked images, which no phone renders twice.
- **Swaps live in their own shared doc** (`app/cardTrades`), with the identical propose → haggle → shake-on-it loop, because a swap list mixing stickers and cards would be unreadable.
- **The catalog stays out of the main bundle.** The binder screen is lazily routed, and the store — which every screen loads — judges a swap's fairness from a tiny generated rare list (`cardBinderIndex.generated.ts`) instead of the ~1 MB catalog.

## 15c. Card game — "Davy Back Fight" (the ⚔️ Davy Back app)

A Pokémon-TCG-style duel played with the cards from the Log Book. **You can only field cards you actually own**, which makes the album worth completing twice over. Rules live in [src/logic/cardGame.ts](src/logic/cardGame.ts) — pure, JSON-only functions with no React and no Firestore, which is what lets the identical engine drive a solo match in React state and a live one through a shared Firestore doc.

**Every card has stats, generated — never hand-written.** `scripts/stickers.mjs` derives them from the **stable hash of the sticker id**, so new album art is battle-ready the moment it lands and an existing card's numbers never drift:

- **Element** — one of six, in a **weakness ring** where each beats the next: 🔥 Flame → 🐗 Beast → ⚔️ Blade → 👻 Spirit → ⚡ Storm → 🌊 Tide → 🔥. Attacking with the element that beats the defender's does **double damage**.
- **Archetype** — the balance lever. **Guardian** (120–150 HP, small hits, finisher heals 20) · **Bruiser** (105–135, finisher gives the next attack +20) · **Striker** (80–110, hits hardest, no rider) · **Trickster** (90–120, finisher stuns for a turn). The hash only picks *where inside a narrow band* a card lands, so no roll can produce a broken card.
- **Two attacks** — a **quick** move (⚡1) and a **finisher** (⚡2, or ⚡3 for red rares). A finisher is worth ~2.6 quick attacks for twice the energy, so **hoarding a turn genuinely beats swinging every turn** — that trade-off is the decision the game asks a player to make, and it's why matches don't drag.
- **Red rares** get +20 HP and +5/+10 damage, and pay for it with the 3-energy finisher.
- **Named characters get hand-written identities** from `scripts/card-powers.json` (Luffy's Gum-Gum Red Roc, Zoro's Three Sword Style, Katakuri's Mochi Spear…) — element, archetype, both move names and a **voice**. Keys match as substrings of the card's display name, longest first, so `Luffy · Gear 5` takes the Gear 5 entry over the plain Luffy one. Anything unrecognised gets an element-flavoured move name from a pool.

**A match**: each captain fields **4 cards** (first = front line, three on the bench) and opens a **treasure chest** · **+⚡1 at the start of your turn**, capped at 5 · **one action per turn** — attack, send out a bench card (costs the front-liner's retreat), or **Focus** (+⚡1 and heal 10) — **plus one treasure card, free** · **knock out 3 of their cards and you win**. A fallen card is replaced automatically by the next in line. Simulated over 600 AI-vs-AI matches: median **23 turns / 31 taps**, longest 39 turns, none hitting the 60-turn backstop, wins split 50/50.

**Three rules exist purely to stop it being a button-mashing race**, and they're the difference between a TCG and a toy:

- **💎 Treasure cards ([src/logic/treasures.ts](src/logic/treasures.ts)) — the loot box.** Every duel opens with a chest of **3 secret cards** the other captain never sees, and playing one is **FREE — it does not use your action**. That single rule is what makes a turn a decision ("what do I spend, and when?") instead of a tap. There are **30**, built from a shared set of primitives so a new card is a data change and never an engine change: **12 common** (Sea King Feast heals 40, Cola Barrel gives ⚡⚡, Rubber Guard softens the next hit), **10 rare** (Armament Haki doubles your damage this turn, Soul Solid stuns, Sea-Prism Cuffs empties their energy, Mirror Coating turns their next attack back on them), **5 epic** (Gear Fifth, Conqueror's Haki, Time Skip for an extra turn, Sunny Broadside, Doctor's Miracle) and **3 legendary** (**Phoenix Flames revives a fallen crewmate**, Will of the Pirate King triples damage, Buster Call hits their whole crew for 55). Draw odds are 58 / 28 / 11 / **3%**. Rarity drives colour, glow, confetti and sound together, so a Legendary is recognisable before a word of it is read.
- **🎲 The Davy Back Dice — the comeback rule.** When **one more knockout would finish you**, a free roll appears, once a match. It unlocks on the opponent's knockout count, not on cards remaining — with a 4-card deck and 3 knockouts to win, "down to your last card" is a position that never exists, because the match ends on the knockout that gets you there. **No face is bad, and no face can be wasted**: every one carries at least one effect that cannot be a no-op (a boost, a free swap, a shield, a stun, Iron Body, a damage multiplier), because heals, energy and draws all quietly do nothing on the wrong board — full HP, energy at the cap, a full hand — and a once-a-match comeback roll that visibly does nothing is worse than not having one. The die **tumbles through faces before it lands**: a result that simply appears reads as "nothing happened".
- **⛈️ The Grand Line storm.** From **turn 24** every hit does **double damage**, for both sides. It is the hard guarantee that no duel outlasts a kid's patience, and it turns the late game into a shootout where any treasure card can steal it. The arena counts it down from 6 turns out, so it never arrives as a surprise.

**Every play reports what it ACTUALLY did, not what the card claims.** The engine records the real outcome of each treasure and dice roll (`gains` on the log entry — "+40 HP", "+2 ⚡", "drew 2 treasure", "Ben is stunned 💫") and the reveal shows them as chips. Crucially it also reports the *nothing*: a heal at full HP says **"already at full HP"** in grey rather than resolving in silence, because silence is indistinguishable from a bug to whoever just spent the card. A simulation asserts that no free play can ever resolve without a report, and that the dice specifically can never resolve to nothing at all.

**Secrecy is by convention, not by cryptography**: a live duel's whole state lives in one shared document, so the opponent's device physically holds your hand — the UI simply never renders it, and shows only how many cards you're holding. That is the right trade for a two-person family app; a real hidden-information game would need the state split server-side.

- **Live duel vs the other crewmate** (shared `app/cardDuels` doc, live-synced): challenge → the other phone gets a **📞 transponder-snail ring, a topbar banner, a home-screen badge and a notification** → they accept with their own crew and **move first**. Each device writes only the position it is legally allowed to reach (its own move), so last-write-wins is safe by construction: there is no window where both sides hold the move. One duel on the board at a time. **Winner takes 25 🪙**; both devices bank their own W/L off the same board, guarded by `duel.settled` locally and `paidAt` on the shared doc so nothing is counted twice.
- **Training hall (solo)**: three crews dealt from power bands of the whole catalog — 🎯 **Training Dummy** · ⚓ **Marine Squad** · 👑 **Yonko Crew**. A Marine-strength deck beats them ~68% / ~54% / ~38% of the time, so the ladder is real at both ends. Pays **8 🪙 for the first 3 wins each day** — practice, not a Berry printer. **The hall opens a limited number of times a day: 2 by default, per crewmate, set by the captain in the Parent app (⏳ Limits, §16).** A match is counted the moment it **starts** — win, lose or quit — so backing out of a losing board is not a free retry, and the counter resets at local midnight (`duel.soloPlays` + `duel.soloDay`, cap in `settings.soloDuelLimit`). Set to 0 the hall is shut. **Live duels between the two crewmates are never capped** — those are the social ones, and they already cost the other person's time. The AI takes any knockout on offer, retreats a nearly-dead card, and holds a turn when the finisher is clearly worth waiting for; it deliberately does **not** plan further ahead, read the bench, or play around the weakness ring on defence.
- **The arena** animates off the board's own log, so a blow looks the same whether it was played here or arrived from the other phone: the attacker lunges, the defender flashes and shakes, the damage number leaps off the card (bigger and gold on a **WEAKNESS ×2**), and a knocked-out card spins away — the engine records `koId` precisely so the card that *fell* animates rather than the one that replaced it. - **Sound follows the card, never the app.** Two layers, so no pirate is ever heard shouting someone else's move: the **quick attack plays the card's element** (steel for ⚔️ Blade, a whoosh for 🔥 Flame, a thunderclap for ⚡ Storm, a splash for 🌊 Tide, a roar for 🐗 Beast, a wail for 👻 Spirit) — never a voice, so it can't be misattributed; the **finisher plays that character's own clip** when the card has one (`card.voice`), falling back to its element otherwise. **40 of the 87 cards are voiced by name** across 20 characters (all Luffy forms share Luffy's, Sogeking shares Usopp's, the Raid Suit shares Sanji's); the other 47 speak in their element. Clips are real One Piece audio in `public/duel/voices/`, trimmed to ≤2.4s and encoded to mono 22 kHz AAC (~450 KB for the whole pack, precached for offline).
- **⏱️ The move clock** (see §15e). **20 seconds a turn by default.** Treasures and the dice are free plays, so each one **buys a fresh clock** — spending one never costs you the turn you were thinking about. The clock is held while a blow is animating and while the chest ceremony is open, because the board doesn't take input then either. Time out and a **random turn-ending move** is played: an attack, a swap or Focus — never a treasure or the dice, which would hand the turn straight back to a clock that has already run out.
- **Crew tab**: pick and order your 4, **Auto-pick** builds the strongest legal team, and holding any card reads its full face. A deck that references a card traded away since is repaired automatically, so there is always a legal team.
- **Tapping a card never costs you a move.** One rule, everywhere: a tap on any card — yours, theirs, front line or bench — opens the **crew sheet** focused on that card. Swapping is an explicit *🔄 Send … out* button inside it, so a tap meant as "what does this one do?" can never spend your turn. A 60px thumbnail cannot answer "should I switch?", so the sheet lays out both crews with HP, element, weakness, archetype and both attacks — and prints what each attack would do **against the defender currently facing you** rather than its raw stat, because that is the comparison the decision actually turns on. Their attacks are shown too (card faces are public in a TCG), scored against *your* front-liner. Tapping the artwork opens the full card face. The bench's gold `SWAP ⚡⚡` strip reports the cost; it isn't a button.

## 15d. Chess & Checkers (the ♟️ and 🔴 apps, inside the 🎮 Games folder)

Two **real** board games, played **head-to-head only** — there is no AI opponent and there is not meant to be one. The point is Diogo and Ben playing each other.

**The rules are the official ones, no house edits.** They live in [src/logic/chess.ts](src/logic/chess.ts) and [src/logic/checkers.ts](src/logic/checkers.ts) as pure JSON-only functions with no React and no Firestore — the same contract `cardGame.ts` follows, and the reason one engine can drive both a pass-and-play match in React state and a live one through a shared document.

- **Chess** — full FIDE: castling (including "not out of, through, or into check"), en passant, under-promotion, and every draw the rules name — stalemate, the fifty-move rule, threefold repetition and insufficient material. Moves are recorded in real **SAN** (`Qxf7#`, `O-O`, `exd5`) with disambiguation, *alongside* a plain-English line a nine-year-old can read.
- **Checkers** — **Brazilian Draughts** (Jogo de Damas Brasileiro), FMJD-recognised International Draughts rules on an 8×8 board. **Capturing is compulsory, and only the biggest capture is legal** — if one piece can take 3 and another can only take 1, the 3-capture is the only legal move. **Jumps chain** and the turn doesn't pass until the chain is out. Men move forward only but **capture in any of the four diagonal directions**, including backwards. **Kings fly** — any distance along an empty diagonal, landing anywhere past a captured piece. **Crowning ends the turn** even if more jumps were on offer. A player with no legal move **loses** — being blocked is a real way to lose. Forty moves each with no capture is a draw.
- Both engines are covered by a self-play harness: 300 random games each, asserting every generated move is legal, no King ever vanishes, no side is ever left in check, and no non-finished position is ever moveless.

**One Piece paint, never in place of the game.** The glyph is always the real chess glyph and the name is always the real name — **King, Queen, Rook, Bishop, Knight, Pawn** — because a kid learning this has to be learning *the* game. The character rides alongside as flavour: 👒 Luffy is the King, ⚔️ Zoro the Queen, 🚢 the Thousand Sunny is the Rook, 🧭 Nami the Bishop, 🦌 Chopper the Knight (the piece that jumps), against the **Marines** — 🌋 Akainu, ⭐ Kizaru, ⛴️ a warship, 🕊️ Tsuru, 💨 Smoker. The **Pieces tab** is a straight lesson: each piece's real name, what it's worth, how it moves, and who it is.

**🧑‍🏫 The Helper — the whole reason a kid can play this unaided.** On by default; one chip turns it off.

- **Every square the tapped piece may legally go to is marked** — a dot for a quiet move, a ring for a capture. This part is always on, helper or not: it *is* the interaction.
- **⚠️ on a landing square the other side attacks**, so "if I go there it gets taken" is visible before the move, not after it.
- **A dashed red ring on every one of your pieces currently under attack**, and a **flashing red square on a King in check**.
- **Each piece's letter (K/Q/R/B/N/P) printed on it**, which is the answer to "which one is the Queen again?".
- With nothing selected, **every piece that has somewhere to go glows** — so a kid staring at a board never has "I don't know where to start".
- **Tapping any piece — yours or theirs — says what it is and how it moves, and never costs a turn.** The same rule the card duel follows, for the same reason.

**Sound is synthesized, not sampled** ([src/audio.ts](src/audio.ts) `boardSfx`): you hear four of these a minute, and a clip arriving 80ms late reads as lag. Each is shaped so you can tell what happened without looking — a plain move is a dry wooden knock, a capture cracks, castling knocks twice because two pieces moved, **check is an alarm unlike anything else in the set**, promotion and crowning are rising fanfares. Sounds fire off the **move's own log line**, which is what makes them work for a move that arrived from the other phone: the receiving device never sees the move, only the position that followed it.

**Two ways to play:**

- **Live vs the other crewmate** (shared `app/boardGames` doc, live-synced) — challenge → the other phone gets a topbar banner, a home-screen badge and a notification → they accept and the board is dealt. The **challenger plays the light pieces**, which in chess is also who moves first. One live match **per game** (a chess and a checkers board can both be running). Each device writes only the position it is legally allowed to reach, so last-write-wins is safe by construction. **Winner takes 25 🪙**; both devices bank their own W/L off the same board, guarded by `games.settled` locally and `paidAt` on the shared doc. Unlike the card duel these games can **draw**, so the record has a third column and `winnerId` is genuinely absent rather than always set.
- **Pass & play on one phone** — the board flips to whoever is about to move so nobody plays upside down, with a manual 🔄 Flip. Pays nothing and records nothing; it's for sitting on the couch together.

**⏱️ The move clock** (see §15e). **10 seconds a move by default.** Neither game lets you pass, so running out has to resolve to something: the board plays a **random legal move** for you, buzzes, and says so out loud — *"⏰ Out of time — the clock played a random move."* Deliberately not a clever move: anything that avoided hanging a piece or took the free capture would quietly play better than the kid does, and turn the clock into a reward. A checkers chain and a compulsory maximum capture are respected, because the random pick comes from the engine's own legal-move list. The clock is **held while the promotion picker is open** — the move is already chosen, and rolling a random one instead would throw away a decision that was made in time.

### 15e. The move clock (all four games)

One clock, one rule, shared by Chess, Checkers, Sea Battle and the card game ([src/components/MoveTimer.tsx](src/components/MoveTimer.tsx)): **how long one player gets to make one move.**

- **The captain sets it**, in the Parent app (⏳ Limits, §16): one dial for the board games and Sea Battle (default **10s**), one for the card game (default **20s**) — a card turn is a real read (energy, two attacks, the bench, a hand of treasure), a board move mostly isn't. **0 turns the clock off.**
- **Set for both crewmates at once**, not per person: a clock only means anything if both sides of the same board are playing to it.
- **A live match is stamped with the clock it was dealt** (`moveSeconds` on the shared doc, from the challenger's settings). Moving the dial never changes a game already in progress, and the two phones can never disagree about the time even mid-duel.
- **The clock belongs to whoever is holding the phone**: it only runs on your turn, on your device — which is also the only device allowed to write that move. No server keeps time, and nothing has to be reconciled. A clock that expired while the app was closed expires the moment the app is looked at again, which is what a clock means.
- **It is loud before it is fatal**: the bar drains green → gold at halfway → red, and the last five seconds tick audibly with the number pulsing.

## 15f. Sea Battle (the 🚢 app, inside the 🎮 Games folder)

**Official Battleship** — the Milton Bradley box, not a playground variant — fought as a cannon duel on the Grand Line. Rules live in [src/logic/seaBattle.ts](src/logic/seaBattle.ts) as pure JSON-only functions with no React and no Firestore, the same contract the other games follow, which is why one engine drives a match against the AI held in React state and a live one through a shared document.

- **10 × 10 sea, five ships: 5, 4, 3, 3 and 2 squares.** They lie across or down, never diagonally, never off the edge, never overlapping. **Touching is allowed** — that is the real game.
- **One shot per turn, and the turn passes whether you hit or miss.** "Hit and go again" is the playground rule; it turns the game into a runaway and it is not in the box.
- **You are told hit or miss and nothing more** — until a ship's last square goes, and then you are told *which ship* sank, by name. Sink all five to win.
- **Two taps to fire**: the first takes aim 🎯, the second shoots. On a 10 × 10 grid at phone size, a one-tap shot is a wasted turn waiting to happen.
- Covered by a self-play harness: 2 000 scattered fleets (fleet, art and three non-overlapping buried cards) asserted legal (straight, in bounds, non-overlapping, 17 squares), 800 full AI-vs-AI games asserting every shot is legal and no game ends with a ship still afloat, plus the refusals — the same square twice, a square off the board, any shot after the end — and the rule that a hit passes the turn.

**One Piece paint, never in place of the game.** The sizes are the box's sizes; only the nameplates change. 🐋 **Moby Dick** (5, Whitebeard's flagship) · ☀️ **Thousand Sunny** (4) · ⛵ **Red Force** (3, Shanks') · 🐑 **Going Merry** (3) · 🍳 **Baratie** (2, the sea restaurant). Both captains sail the identical fleet, so nobody starts ahead, and the **Fleet tab** is a straight lesson: each ship's real length and who it is.

**Setup runs in two acts: hide the fleet, then bury three cards.** Act one opens with a **legal fleet already scattered**, so there is no empty grid to stare at and Ready is never a trap. Moving a ship is **two taps, both of them on the board**, with no mode to set first:

1. **Tap the ship** — anywhere along it, or its chip in the strip. **↔️ Across / ↕️ Down pop up right beside it**, with the way it is currently lying already marked, and the ship itself outlined so "this one" is said on the board rather than in a label.
2. **Tap one of them.** The popover closes and **every square that ship could legally start on lights up** — the board answers "where does this fit?" rather than making a nine-year-old find out by failing. The next tap drops it there.

The orientation toggle used to be a pair of chips parked in the toolbar. That reads as a *setting* rather than as a *step*, so you turn it and nothing happens; anchoring it to the ship makes the turn part of moving the ship. Tapping open water puts the popover away, ✕ Never mind drops the ship back where it was, and 🎲 re-hides the whole fleet.

**Your ships are cards you actually own.** A ship square is not a brown block — it is a **transparent sticker out of the Grand Line album** (§14), so a 4-square ship is four different pirates lined up in the hull. The art is drawn from **the cards this profile owns** (`ownedIds`), falling back to the whole catalog for a brand-new album so nobody ever gets an unpainted fleet. Faces are dealt **per ship, not per square** (`dealFleetArt` → `paintFleet`), so dragging a ship around setup carries its crew with it instead of reshuffling under your thumb. It is **decoration and only decoration**: every rule in the engine reads `ships`, never `cards`, and a match saved before the art existed still plays.

### The three buried cards — the one house rule

Once the fleet is hidden, each captain is **dealt three special cards** (`logic/seaCards.ts`, fifteen of them, one effect each) and **buries each one on a square of their own sea**. You do not choose the hand, which is what makes burying a real decision rather than an optimisation. Nothing happens until **the enemy fires at that exact square**; then it springs, **both captains are shown the card** until they dismiss it, and the board changes.

- **💀 cards hurt the captain who buried them** — 🕰️ Ope Ope Room (lose your next turn) · 💣 Buster Call (a square of a random ship of yours is blown apart) · 👁️ Observation Haki *(rare)* (they see one of your squares for 2s) · 🔥 Marine Raid (one of your other buried cards is destroyed) · 🩺 Rumble Ball *(rare)* (they raise one of their own sunk ships) · 🌀 Coup de Burst (one of their untouched ships leaps elsewhere) · 🔫 Gum-Gum Gatling *(rare)* (they fire two more shots now) · 🧭 Log Pose (they are told which row hides most of your fleet).
- **🛡️ cards backfire on the captain who found them** — 💥 Nose Fancy Cannon (they lose their next turn) · 🌫️ Smoke Screen (their next shot lands wherever it likes) · 🍖 Doctor's Orders *(rare)* (you raise one of your own sunk ships) · 💰 Nami's Thievery (one of THEIR buried cards is destroyed) · 🐑 Merry's Escape (one of your untouched ships slips away) · ⚔️ Conqueror's Haki *(rare)* (you see one of their squares for 2s) · 🍱 Sanji's Bento (nothing happens).
- **At most one rare per hand**, so nobody opens with three board-flipping cards.
- A card may sit **on a ship square or on open water**, and **two cards never share a square** — one shot would spring both and the banner can only show one.
- **The card resolves after the shot**, so a Buster Call can finish the ship the shot just wounded. The win check runs **after everything is settled**, because a card can sink the last ship *and* a card can raise one back up.
- **"You lose a turn" and "I shoot again" are the same sentence read from opposite ends of the table**, so one counter (`owed`) does both directions and the turn rule stays a single `if`.
- A relocated ship must land clear of **every** shot, not just of other ships — otherwise it would hide under a square already crossed off and simply vanish.
- **A hand is DEALT, one card at a time.** Entering the burying screen opens the three cards **one after another**, each sitting there until it is read (`1 / 3`, `Next card →`). You cannot bury a card sensibly before you know what it does, and three cards appearing at once in a tray is not something a nine-year-old reads — it is something they skip.
- **The card face leads with the effect and nothing else.** The effect line is the biggest type on the card because it is the only line that changes what you do next; the name, the 💀/🛡️ and the One Piece flavour are colour around it. The small cards in the tray carry the same short line and no more.
- **A card on screen stops the clock on both phones.** Each side is reading the same banner, and neither should lose a turn to it (§15e). The Marines hold fire for the same reason.
- **A sprung card is OPENED, not shown.** The sealed foil rattles and catches the light for ~1 second before it tears — that beat is where *"what is it?"* lives, and taking it out would make the card a dialog box. Then the card bursts out at 1.12× and settles. A **rare** is a bigger event on purpose: the room flashes white, spinning golden rays come up behind the card, a ★ RARE ★ pulses over it, and the two-note common sting is replaced by a five-note rising fanfare that **outlasts the animation** (`seaSfx.rip` / `common` / `rare`). The 2-second reveal that follows gets its own prying sonar ping.
- **A ship going down takes the whole board with it.** It is the loudest thing that happens in Battleship and it used to be one grey line in the log; now the screen **shakes**, a green (theirs) or red (yours) banner says which ship by name, and `seaSfx.sink` runs four beats — the hull cracks, the magazine goes up, the timber groans over, and it slides under. Read off the position's own log, so a ship sunk on the other phone lands here too, and so **a ship finished off by a buried card counts exactly the same** as one finished off by a shot. The shake deliberately does **not** wrap the card modal: a transform on an ancestor turns `position: fixed` into `position: absolute` and the modal would ride along with it.
- **Every ship carries its length as a number** — *Going Merry (3)* — on both fleet strips and the Fleet tab. "How many squares am I still looking for?" is the question asked most often, and counting pips at phone size is not an answer.
- **The board answers every shot without a word**: a hit flashes to 3× brightness and snaps back, a miss ripples outwards, a wreck keeps burning for the rest of the game, a ship tips and fades out of the strip as it goes down, a buried card drops in from above, and the end-of-battle 🏆/😤 spins in. These key off the class landing on a *different* square each shot, so each animation restarts by itself with nothing re-keyed in React.
- **`prefers-reduced-motion` switches all of it off** and costs nothing: every animation here is decoration over information that is already in the text.
- **The banner is state, not React** (`SeaState.flash`), for the same reason the log is: the other phone never sees the shot, only the position that followed it. It carries its own `seq`, so each device shows one card exactly once, and the **2-second reveal starts when the banner is dismissed** rather than while it is covering the board. A sprung card gets its own three-note rising sting (`seaSfx.card`), deliberately unlike any other sound in the game, plus a card that scales and rocks in.
- Buried cards are **visible on your own boards and never on theirs** until they go off — enforced in `<SeaGrid>` alongside the ship-secrecy rule, in the same one place.
- Covered by the self-play harness: **1 500 full AI-vs-AI games** in which every one of the fifteen cards fired at least once, asserting no game fails to terminate, no fleet is ever corrupted by a relocation or a resurrection, and every shot stays legal.

**This is the one game here with an AI, and that is a rule about the game, not a change of heart** (§15d still stands for Chess and Checkers). Battleship hides information, so a solo match against the phone is a *real* game of Battleship; pass-and-play on one phone is not, because both fleets are on the screen. Three captains, and each only ever knows what your answers told it — none of them reads your grid:

- 🐣 **Coby** — fires at random. ~93 shots to clear a fleet.
- 🚬 **Smoker** — searches on **every second square** (the smallest ship is 2 long, so it cannot hide from a checkerboard) and hunts along a ship once he finds one. ~52 shots.
- 🌋 **Akainu** — counts, for every square, **how many ways a still-afloat ship could still cover it**, weighting placements that would explain a hit nobody has sunk yet, and fires where the most of them fit. That one count does the hunting and the finishing. ~45 shots, and he beats Smoker ~75% of the time.

**Berries.** Head-to-head pays the same **25 🪙** as the other games. A win over the AI pays **8 🪙 for the first 3 wins each day** (`games.seaDay` / `games.seaWins`) — practice, not a Berry printer. There is no daily play cap: unlike the card game's training hall, a Sea Battle costs nothing to deal.

**Live vs the other crewmate** (shared `app/seaBattles` doc, live-synced) — challenge → topbar banner, home-screen badge and a notification on the other phone → they accept and the shooting starts. The challenger fires first. One live battle at a time. **The setup phase is the one thing this game has that the board games don't**, and it is solved by never letting two devices hold the pen: **the challenger's fleet is written by the same tap that sends the challenge, and the accepter's by the same tap that accepts.** From then on only the side whose turn it is writes, so last-write-wins is safe by construction exactly as it is everywhere else. Both devices bank their own W/L off the same finished board, guarded by `games.seaSettled` locally and `paidAt` on the shared doc. Sea Battle **cannot draw**, so the record has two columns.

**Secrecy is by convention, not by cryptography** — the same trade the card duel makes with a player's hand (§15c). The shared document physically holds both fleets, because a wreck has to be drawable. The rule that a ship is never rendered until it has sunk lives in **one place** — `<SeaGrid mode="target">` — so no screen can leak a fleet by forgetting to check.

**Sound is synthesized** ([src/audio.ts](src/audio.ts) `seaSfx`) and carries the whole game without looking: the cannon fires, then either a short falling **splash**, a low **crack** of timber, or the long slide of a ship **going under**. Sounds fire off the position's own last log line, which is what makes them work for a shot that arrived from the other phone.

**⏱️ The shot clock** (see §15e), on the board-games dial. Run out and **the gunner fires blind** — a random square not yet tried. You cannot pass in Battleship, so a timeout has to resolve to something, and a blind shot is the version a nine-year-old can state before it happens.

## 15g. ONE PIECE Card Game (the 🏴‍☠️ app, inside the 🎮 Games folder)

**The real, printed card game** — not a house variant, and not the sticker album's Davy Back duel (§15c), which stays exactly as it is at `/duel`. Its own app, its own URL: `/optcg/play`, `/optcg/deck`, `/optcg/rules`.

- **Rules** live in [src/logic/optcg.ts](src/logic/optcg.ts), pure JSON-only functions with no React and no Firestore — the same contract the other games follow, which is why one engine drives a match against the AI held in React state and a live one against Ben through the shared `app/optcgMatches` doc.
- **What the engine enforces**: the turn (Refresh → Draw → DON!! → Main → End); 10 DON!!, two added a turn and one on the first player's first turn; resting DON!! to pay costs or *giving* one for +1000 power until end of turn; five Characters on the field with the sixth needing one trashed; one Stage; attacks only with an active card, never on the turn it was played unless it has **[Rush]**, and only against the Leader or a **rested** Character; **[Blocker]**, the Counter step, **[Double Attack]**, **[Banish]**; damage taking the top Life card into hand with its **[Trigger]** offered; decking out losing.
- **Deck legality**: a Leader plus **50 cards**, at most **4 copies** of a card, every card sharing a colour with the Leader, and nothing on the ban list.

**The card catalog is generated, and no art is ever stored here.** [scripts/optcg-scrape.mjs](scripts/optcg-scrape.mjs) harvests the publisher's own card list into `scripts/data/optcg-official.json` (category, Life, attribute, power, cost, counter, colours, types, effect); [scripts/optcg-catalog.mjs](scripts/optcg-catalog.mjs) merges it with the downloaded CSV dump (art variants, ban flags) into `src/logic/optcgCatalog.generated.ts` — **2 665 cards**. `npm run optcg:scrape` then `npm run optcg:cards` rebuilds it.

- **Images are hotlinked from public mirrors.** The publisher's own image host answers with `Cross-Origin-Resource-Policy: same-site`, so a browser refuses to paint its PNGs on our origin: an `<img>` pointed at it fails silently. Two mirrors send no such header, so every card carries a primary and a fallback and `<OptcgCardImg>` swaps on error, falling back to the printed name if both fail. **Nothing lands in `public/`** — this is the one place the image rule in CLAUDE.md is satisfied by not having an asset at all.
- **The catalog is ~1 MB and must never enter the main bundle.** `logic/optcg.ts` keeps an empty card index that [src/logic/optcgCards.ts](src/logic/optcgCards.ts) fills; only the card game screen imports that module, and the router loads the screen lazily. Anyone who never opens the game downloads none of it.

**Card text is scripted one card at a time.** The engine knows the keywords every card shares and nothing else; what a *particular* card does lives in [src/logic/optcgEffects.ts](src/logic/optcgEffects.ts), keyed by printed code. Today it covers the two starter decks in [src/logic/optcgDecks.ts](src/logic/optcgDecks.ts) — **ST-01 Straw Hat Crew (Red)** and **ST-02 Worst Generation (Green)** — and **this is meant to grow one deck at a time**: a new preset plus its entries is the whole job, with no engine or UI change. **Every other card is still buildable and playable**: the deckbuilder covers all 2 665, the board shows the card's text, and the players honour it — the way a table does with a card whose ruling nobody has memorised. A ⚙️ marks the cards the game plays for you.

**The AI** ([src/logic/optcgAi.ts](src/logic/optcgAi.ts)) is a heuristic player, not a search: this is a hidden-hand game and a shallow search over a hidden deck reads as random. It spends its DON!!, keeps the board wide, takes a free K.O. when one is on offer and swings at the Leader when it is not, blocks only when the blocker survives or the hit is lethal, and counters only to save something worth more than the counter. It plays every move through the engine's own public functions, so it can never do something a player could not.

**🎓 Learn to play (`/optcg/learn`)** — the tutorial is a **real game with a coach on top of it**, not a wall of text. Eleven steps ([src/logic/optcgTutorial.ts](src/logic/optcgTutorial.ts)), each naming **one tap**, over a **fixed deal** so "tap a card you can afford" is true the moment it is said. A step that teaches an action carries a `done(state)` test and **will not move on until the board satisfies it**; a step that is just being read advances on *Got it*. Because every step is tested against the position the engine produced, the tutorial can never teach a move the real game would refuse. The opponent answers a beat slower than the AI normally does — a move you didn't see happen is a move you didn't learn from.

**The board talks back.** A card game is quiet — nothing clatters, nothing falls over — so the beats are carried by sound and motion, and **every one of them is read off the POSITION, never off the tap that caused it**. Half the moves in a live game arrive from the other phone, and a reaction wired to a button would be silent for exactly the moves you most need to notice (same arrangement as §15f).

- **Sound** ([src/audio.ts](src/audio.ts) `optcgSfx`): a card landing, a DON!! going down like a coin, the rising slash of an attack, the dull stop of a **[Blocker]**, the bright parry of a Counter, the crack of a **K.O.**, and damage that gets **heavier as the Life runs out** — the last Life card lands like a drum. Plus a ship's bell when the turn comes back to you.
- **Motion**: the attacker **lunges** at what it declared on and the target **flashes white**; a hit that takes Life **shakes the board**; a power number that just changed **pops**, so a +1000 cannot be missed; a Leader on its **last Life beats like a heart**; playable cards in hand breathe green and legal targets pulse gold.
- **A banner drops in on the beats that matter** — damage taken, a K.O., your turn, the win — because the log line alone is not something anyone reads mid-game.
- **The battle is a bar, not two numbers.** Attacker and defender power sit either side of ⚔️ with a bar between them and one plain line underneath: *"This gets through — Ben loses a Life card"* or *"Held off as it stands."* Working out who wins a battle should not be arithmetic homework.
- **DON!! are chips, not a number**: gold is spendable, grey is already spent this turn, so the shape of the turn is visible at a glance. The turn bar says whose turn it is, how much is left to spend, and shouts **"One more hit wins it!"** or **"Your Leader is on the last Life"**.
- **The AI moves at 0.8s**, slow enough that its attack can be watched landing, and a finished solo game offers **🔁 Rematch** on the spot.
- **`prefers-reduced-motion` switches every animation off** and costs nothing: all of it decorates something already written in the turn bar, the clash line or the log.

**Berries.** Head-to-head pays the same **25 🪙** as the other games; a win over the AI pays **8 🪙 for the first 3 wins each day**.

**Live vs the other crewmate** (shared `app/optcgMatches` doc): challenge → they accept with their own deck → the game is dealt. Same single-writer safety as everywhere else — **the position names the side to act, and only that side writes**. One live game at a time, both devices bank their own W/L off the same finished position (`optcg.settled` locally, `paidAt` on the shared doc). **Secrecy is by convention, not by cryptography**, exactly as in §15c and §15f: the document holds both hands and both Life stacks, and the UI simply never renders the other side's.

## 16. Admin (Diogo) — the "Captain's desk" (🛠️ Captain app, Diogo only)

The Me screen is split into sub-tabs — **👤 Me** (streak, goal, freezes) · **🗺️ Voyage** (lifetime stats, map, habit log) · **⚙️ Settings** · **🛠️ Admin** (Diogo only, deliberately last: least-used feature). All management lives in the Admin tab (`src/components/AdminSection.tsx`):

- Manage BOTH academies (Ben's and his own): 🔒 lock/unlock any topic, **⚓ Mark conquered / ↩︎ Un-conquer** (stamps a topic passed by hand — a test sat off-app, or one the app failed to record; it also drops the topic off the wheel and opens the next one, exactly like a real pass, but hands out **no** 🍇 — use +1 🍇 for that. Un-conquering puts the topic back on the wheel), **+1 🍇** bonus grants, per-topic question manager (view every Q&A, remove — flagged `status: "removed"` in the DB row so AI regen won't recreate it — and restore), Ben's official final-test launcher (on the spot **or** 📡 allowed on his device with a code + note for a nearby grown-up, result reported back here), ⚔️ preview of Ben's training (records nothing).
- **⏳ Limits**: how many **training-hall card matches vs the AI** each crewmate may start per day (§13) — separate dials for Ben and Diogo, default **2**, 0 to shut the hall, 20 max, each row showing what has been played today and a one-tap reset to the default. Ben's dial is written into his world through the `kidData` subscription, so it only moves once his doc has arrived from the server. The same tab also holds **🌙 Night watch** — Ben's daily curfew (§23) — and **⏱️ Move clock** — seconds per move for the board games and for the card game (§15e), 5-second steps up to 60, 0 to switch the clock off, written into **both** worlds at once because a clock only works if both sides of the board are on it.
- **🧊 Free freezes for Ben** (top of the desk): answer his freeze asks or gift unprompted — count + custom message, revives a dead streak for free. See §6.
- **👁️ Apps** (`/admin/apps`): show or hide each app and each bottom-menu tab, per person — see §1e.
- Review queue: AI-regenerated questions arrive `status: "pending"` → approve/remove card at the top of the desk.
- Prize settlement: "Prizes to settle" list + topbar banners, and the **treasure shelves** themselves — add/edit/delete a prize and set its 30-day limit, per profile (see §15).
- **Scripts** (both talk to Firestore via the public web config + anonymous auth):
  - `npm run quiz:regen` (claude CLI, opus) — refills every live topic to its target after removals; new questions land `pending`.
  - `npm run gym:equipment` (claude CLI, **opus**, vision) — turns basement photos into gear rows; deletes the photos afterwards (§18k).
  - `npm run gym:seed` — replaces `app/gymCatalog` with the hand-written `scripts/data/gym-catalog.json` (§18k).
  - `npm run gym:audit` — validates the catalog. Writes nothing.
  - `npm run gym:demos` (ExerciseDB + claude CLI for ambiguous matches) — animation + still for each exercise (§18l).
  - `npm run gym:videos` (YouTube search + claude CLI for ambiguous picks) — one short demonstration video per exercise (§18n).
  - `npm run quiz:review` (claude CLI, **sonnet**) — weekly refresh of Diogo's fast-moving AI topics: UPDATES outdated questions in place and ADDS up to 5/topic; both get `freshAt` → ✨ **NEW badge** + training priority until seen once. Scheduled via launchd: `~/Library/LaunchAgents/com.wheelsofprocrastination.quiz-review.plist`, Mondays 09:00, log at `~/Library/Logs/wop-quiz-review.log`.
  - `npm run backup` — **the only backup this app has.** The free Spark plan keeps no Firestore backups and point-in-time recovery reaches back one hour, so Ben's July quiz passes (Science, Critical Thinking, Logic, Canada Geography) vanished from `profiles/ben` with nothing to restore them from; they were re-stamped by hand on 2026-10-30. Reads every doc in `profiles`, `app` and `auditLog` into one gzipped JSON at `~/Backups/wheels-of-procrastination/firestore-YYYY-MM-DD.json.gz`, keeps the last 12. Writes nothing to Firestore. Cron, Saturdays 08:00 (`scripts/firestore-backup-cron.sh`, log `scripts/.firestore-backup.log`). Restore by hand, one field at a time — never the whole snapshot over live data.

## 17. Question of the Day

One review question, per profile, resurfaced when the app opens — a light daily "keep it fresh" loop layered on top of the Academy (`src/components/QuestionOfTheDay.tsx`, state in `AppData.quiz.daily`, logic in `src/logic/quiz.ts`).

- **What it asks**: drawn ONLY from questions this profile has **already answered correctly at least once** (`stat.everCorrect`) in an unlocked, active topic — never brand-new material. A **passed/conquered topic still counts** (passing a final test doesn't lock the topic, so its questions keep resurfacing). Selection favours the **old + hard**: weight rises with days since last seen (up to ~×5 at ~2 months) and with a weak success rate. Chosen once per local day and frozen (`quiz.daily.qid`).
- **Same UI as the Academy, just one question** — reuses the `QuestionCard` renderer — wrapped in a big animated One-Piece-style "⭐ QUESTION OF THE DAY ⭐" hero (spinning golden rays).
- **Auto-opens** on app open while `state: 'unseen'`. Three choices:
  1. **Do it later** → `state: 'later'`; a gold card link appears on the Spin screen (below Today's quest) that reopens the modal.
  2. **Answer correct** → win the question's full `points` 🪙.
  3. **Answer wrong** → lose `qotdPenalty` = `ceil(points/2)` 🪙 (Berries floor at 0).
- **Ignored all day**: a question still `unseen`/`later` at midnight costs `qotdPenalty` 🪙 at the next rollover/open, shown as a 🕰️ penalty event, then a fresh question is picked.
- Answering also updates the training stat (it's a real review) but pays **no** training Berries — the win/lose Berries are the only economy effect. No Devil Fruits involved.
- **Only the fast question types.** The daily question is drawn from **multiple choice and short write-in only** (`QOTD_TYPES`). A tap-to-match or put-in-order question is a two-minute job on a screen you opened to be asked ONE thing; the honest answer to it is "later", which is exactly how it ends up being charged for.
- **It can be switched off** (`settings.qotdOff`, in Settings → Profile). Off clears anything parked rather than leaving a question sitting there to be fined for, and no new one is picked. Per profile: a daily interruption with a penalty attached is the wrong shape for some people and the right one for others.
- Only exists once the profile has answered at least one question correctly; until then there's no Question of the Day.

## 18. Gym — "Training Deck" (the 💪 Gym app)

An AI personal trainer **designed to make itself redundant**. Everything it decides is written down in a form the app can reproduce on its own, so the AI can be switched off later without losing the training.

Code: `src/logic/gym.ts` (the offline brain), `src/logic/gymBlock.ts` (the training block, §18m), `src/logic/gymSnack.ts` (exercise snacks, §18ab), `src/logic/gymBody.ts` (recovery, §18q), `src/logic/gymStats.ts` (aggregations), `src/logic/gymVideo.ts` (the YouTube link rules, §18n), `src/logic/wakeLock.ts`, `src/screens/GymScreen.tsx` + `src/components/gym/*`, scripts `scripts/gym-equipment.mjs`, `scripts/gym-seed.mjs`, `scripts/gym-demos.mjs`, `scripts/gym-videos.mjs`.

**Six tabs, six URLs** (§1c): `/gym/train` (§18c) · `/gym/snack` (§18ab) · `/gym/blocks` (§18m) · `/gym/body` (§18q) · `/gym/stats` (§18j) · `/gym/gear` (§18k, and 🧠 You — the brief and the session switches, §18g).

### 18a. The two-layer rule (the whole design)

- **Layer 1 — the offline planner** (`planSession`) always works: no network, no key, no credits. It reads the catalog, the profile brief and the per-exercise memory and produces a complete, ordered, time-budgeted session.
- **Layer 2 — the AI coach** (`coachPlan`) is optional. It gets the same inputs, answers in the **same shape**, and is validated against the same catalog. **Every** failure path — AI switched off, no key, no network, timeout, malformed JSON, invented exercise ids, too few usable exercises — falls through to layer 1, and the preview screen says so out loud (`gymFellBack`).
- The model is **never trusted** with an id, a rep count, a rest time or a rep-ladder rung. Unknown ids are dropped; out-of-range numbers are replaced with what layer 1 would have used; ladders own their own progression regardless of what the coach says.
- Coach → "Independence from the AI" shows a readiness % (sessions logged + share of exercises tried). Past ~70% the offline planner is genuinely good, and the AI toggle can go off for good.

### 18b. Data

| Where | What |
|---|---|
| `app/gymCatalog` (shared) | `equipment[]` + `exercises[]` — one basement, both crewmates. Written by the photo script and by the Gear tab. |
| `app/aiConfig` (shared, admin-writes) | OpenRouter `openrouterKey` + `model`. **Never in the repo or the bundle** so it rotates without a rebuild — same arrangement as the Smart Price project. Anyone who can sign into the Firebase project can read it, so it needs a spend cap on the OpenRouter dashboard. |
| `profiles/{id}.gym` (personal) | `brief`, `block` + `blockPos` (the training block and where you are in it, §18m), `ex` (per-exercise memory), `ladders`, `sessions` (capped at 220), `active`, `streak`, `totals`, and the `soundOn` / `keepAwake` switches. |

**`gym.ex[exerciseId]` is the memory that replaces the AI** — small, permanent, and exactly what a good trainer would remember: your rating, times done, last/suggested weight, whether you corrected the last suggestion up or down, the rest you *actually* take, best reps, best weight, your own note. The raw session log is capped; this is not.

**Built-in exercises.** ~20 gear-free moves ship in code (`STARTER_EXERCISES`), so the app is usable before a single photo is processed. A stored catalog entry with the same id overrides the built-in one — that is how editing or retiring a built-in move sticks.

### 18c. The session loop

1. **Set up** — for a **training block** (§18m, the normal case) there is nothing to set up: the Train tab shows the next session of the rotation and you press **▶️ Do session N**. Off-programme (or on a profile with no block) the old setup stands: how many minutes (5/10/15/20/25/30/45/60), how you feel (**🥱 lazy · 🙂 normal · 🔥 fired up**, default normal) and **what you want to use** (§18c-2), with mood changing set counts, rep targets and how hard the planner leans.
2. **Preview, before you commit** — the whole session, with who built it (🧠 AI trainer / ⚙️ offline plan), the estimated real length including rest (§18z — wall clock, corrected by your own finished sessions, with the middle-half range beside it and one line saying where the number came from), and the coach's reason per exercise. Per exercise: **🔄 Not this one** (asks the coach for a replacement in the same body area) or **⚡ Offline** (the same thing from the offline planner — instant, free, no network). **Neither ever leaves a hole**: you asked for 30 minutes, so the slot gets refilled from your own history with something that fits what the rest of the session is working, and the card says so ("swapped in offline for X"). It only empties when there is genuinely nothing left to offer. **↑ / ↓ reorder** the session in place — the planner's sequence is a suggestion, not the programme, and the order you actually train in is yours to set before you start (it works on block sessions too: the list is the same list, only the order moves). Also **🎲 Plan a different one** and **🗑 Cancel**.
3. **Train — three buttons, never more** (§18c-1).
4. **Rate a new exercise** — 🤢 Hate it · 😕 Don't like · 😐 OK · 🙂 Like it · 🤩 Great, asked only the first time you meet one. Editable forever in the Gear tab. **Hate is a hard filter** — it is never prescribed again.
5. **Finish** — 1–5 stars plus optional free text for the trainer, then Berries are paid and everything is folded into memory. Leaving early keeps whatever you logged (and pays for it); a session with nothing logged is thrown away rather than polluting the history.
6. **The report** (§18c-3) — what the session actually cost you against what it was supposed to, one letter grade, and the offer of **➕ more**.

The session in progress lives in `gym.active` and is synced, so a refresh — or a different device — picks the workout back up mid-set.

#### 18c-1. START → DONE → DONE → …

**One click for the whole exercise is the default, on a COUNTED set.** You tap **▶️ START** once, on the first set of the session. From there the session drives itself — rest ends by itself, the 15 s setup ends by itself, the next set is live — and the only button you ever *have* to press again is **✓ DONE**, because only you know when the reps are finished. **A clocked set is the exception and always waits for you** (§18c-1e).

| Button | What it does |
|---|---|
| **▶️ START** | Starts the very first set of the session and starts the clock. On a **clocked** set it starts the **5 s lead-in**, not the clock (§18c-1e). |
| **✓ DONE** | "I've finished this set." Logs it with the **measured** time, and the app drops straight into rest on its own. On a clocked set that measurement is **10 s shorter** than the clock read (§18c-1e). |
| **▶️ GO NOW** | Optional. During the 15 s setup countdown (or the 5 s lead-in), starts the set early instead of waiting. |

**Rest ends itself.** When the rest countdown reaches zero the app moves on with no tap: 15 s of setup (§18c-1), then the set is live — **unless the next set is clocked**, which lands on **▶️ START** and waits (§18c-1e). Two escapes, both honest:

- **⏭ Skip rest — start now** ends rest early, and the short rest is what gets learned.
- **⏸️ Pause** stops the auto-advance for as long as you need. **Paused time counts as rest** — it is added to the rest that gets logged and learned from (§18d), never pretended away — and the countdown resumes where it left off.

**The card says when it is the same exercise again.** A second set of the same movement is not a new exercise, but a clocked one waiting on START looks exactly like one — so under the name, at a size you can read from the mat, sits `↻ same exercise · set 2 of 2`. Without it the honest reading of that screen is "the app repeated itself", and the honest response is SKIP.

**A set is timed, not typed.** The wall clock runs from the moment the set goes live to DONE and that measurement is the only source for the pace grade. What you type is only ever the *result*:

- **Reps** — a stepper pre-filled with what was prescribed, exactly as before. You touch it only when reality differs, and that difference is the signal.
- **Weight** — the same, for `weight` exercises.
- **Holds and runs** (`timed` / `cardio`) — **nothing to type**. A big count-up clock replaces the stepper, beeps when it passes the target, and **keeps counting**. Asked for a 30 s plank and held it for a minute? DONE at 1:10 logs 60 seconds — the clock read is minus the 10 s it takes to stop it (§18c-1e) — and the next session is planned from that.
- **Loaded holds and carries** (`timed` / `cardio` **+ `loaded`**) — **both**. The weight stepper appears **before** the clock, on the card you are looking at while you set up, because once a farmer's carry is live your hands are full of dumbbells and the phone is on the floor. Then START, and it is the same count-up clock as any other hold. The set logs seconds **and** weight.

**Measured-in and loaded are two different questions (`loaded`).** `kind` says *how the set is counted* — reps, seconds or minutes. `loaded` says *whether there is iron in your hands*. A farmer's carry is both: measured by the clock, progressed by the dumbbells, and neither half is optional. So the flag is independent of the kind and every part of the app reads it rather than reading `kind === 'weight'`: the weight suggestion and the up/down-a-notch learning (§18d), the weights/bodyweight filter (§18c-2), the work score's load multiplier (§18c-3), and personal records — a loaded hold has **two** records and either one counts, heavier *or* longer, as long as the extra seconds weren't bought by dropping a notch. It is redundant on `kind: 'weight'`, which is loaded by definition, and the audit says so. Set by hand: Gym → Gear → tap the exercise → 🏋️, and on the ➕ new-exercise form. Carrying the flag today: **Farmer's Carry**, **Dumbbell Farmer's Hold**, **Suitcase Hold**, **Calf Raise** (bodyweight reps, a dumbbell in the hands).

**Where the load starts (`startLb`).** The weight suggestion is built from your own history, so a loaded exercise you have never logged had *no* weight to suggest — and a carry prescribed with no weight reads as "no weight": nothing shown on the card, nothing typed, nothing remembered, and the next session just as blind. So a loaded exercise can carry a **starting load in pounds**, used only until the first set is logged; after that your history decides and the number is never read again. It is snapped to a real rung of the dumbbell like any other suggestion, meaningless on a fixed load (§18x, the kettlebell is the kettlebell) and an audit error on an unloaded move. Set it in Gym → Gear → tap the exercise → **Starting load**. Today: **Farmer's Carry** and **Dumbbell Farmer's Hold** at 32 lb per hand.

**The setup countdown says the load out loud.** For a clocked *and* loaded set — a carry, a weighted hold — the 15s "get set up" card (§18e) spells out the whole instruction instead of the generic line: *32 lb in each hand, held for 45s. Pick it up now: the clock starts at zero.* Once that set is live your hands are full and the phone is on the floor, so everything you need to read has to be read before it starts.

**One movement, two dumbbells (`loadPerSide`).** A hip-thrust harness takes a dumbbell on *each* end; a farmer's carry is two handles. The number the app stores is then the **per-dumbbell** one, because that is the number you can actually set on the dial and the only one that lands on the rack's real notches (§18d) — and every screen that says a load says both halves: *32 lb each side (64 total)*, the stepper reads `weight per side`, and the brief spells it out before the first set. Flipping the flag on an exercise with history is a **migration, not a checkbox**: `node scripts/gym-load-per-side.mjs <exerciseId>` sets the flag and **halves every load already recorded** for it — finished sessions, the session in progress, and `lastWeight` / `suggestedWeight` / `bestWeight` in the per-exercise memory — so the past reads on the same scale as the future and the next suggestion doesn't come back at double. (`--off` reverses both halves.) Carrying the flag today: **Bench Hip Thrust**, migrated 2026-09-14 — before that date its loads were the single dumbbell laid across the hips, which was the whole load.

**One limb at a time gets said out loud (`perSide`).** For a single-arm row, a side plank or a side-lying rotation, the prescription is **per side**: "2 × 15" means fifteen left *and* fifteen right. The plan line reads `reps per side` and a ↔️ banner sits on the card while you work. For a **counted** per-side move you log the set **once, when both sides are done** — the app doubles it behind the scenes for session totals, body-part volume and lifetime reps. A **clocked** one gets its own button; see §18c-1a. `timed` / `cardio` are never doubled: the logged number is the two sides added together and `bestReps` for them is that pair, not one side. The flag is set by the AI when an exercise is generated, backfilled once over the existing catalog by `npm run gym:per-side`, and **overridable by hand** — Gym → Gear → tap the exercise → ↔️. Anything that alternates *within* the count ("alternating lunges", dead bug) is **not** per-side; there the number is already the total.

**The one button is at the bottom, and it is huge.** START / DONE / skip-rest is pinned above the app's bottom menu, 78 px tall and full width, wherever the card above it has been scrolled to — because mid-set the phone is on the floor and the button gets pressed **with a foot**. Everything else on the runner (skip, next exercise, undo, leave) stays small and out of the way.

**Asking for more rest is allowed, and it is never a fudge.** Three things move the rest you actually take away from the rest you were given — **⏭ Skip** (less), **⏸️ Pause** (more, open-ended), and **+30s to read** (more, one tap at a time, for when the brief for the next movement isn't finished yet). All three land in the same place: the number handed back is plain wall clock, so however you got there it is the real rest, and the real rest is what gets learned (§18d). Rest longer and the app plans longer rests; get back to work early and it packs more in. `+30s` moves the target and re-arms the 10 s warning, so the ring and the beeps stay truthful about the new zero.

**Rest is when you go and set the next thing up, so rest shows you what it is.** Beside the countdown ring, the rest screen plays the **animation of what comes next** — the same exercise if there are sets left, otherwise the next one — at 170 px, big enough to recognise the bench from across the room. Under it, the same thing in words with its full prescription, so it is never a blind tap.

**And rest is when you read the brief, not after it.** When the next thing up is a **new exercise**, the rest screen carries its whole brief — the ↔️ both-sides rule, the 🏁 max-test warning, the *how*, the 🎯 rep range and the *why* — the identical block that used to appear only once rest was over and the setup countdown was already running. Rest is the only stretch of a session where you have the hands and the attention to read it, so that is where it goes; it is left-aligned and scrolls inside its own box so the ring above it never leaves the screen. Not enough time? **+30s to read** buys more. It is *not* repeated when the next thing is another set of the exercise you have just been doing — you have already read that one, and it would push the clock off a phone screen.

#### 18c-1a. A per-side hold is two clocks, and you decide when the second one starts

A side plank is not one thirty-second set, it is thirty seconds *twice*, and the app used to run a single clock across both with the target doubled. That measured nothing useful: it could not tell forty and twenty from thirty and thirty, and it could not say what you can actually hold — which is a **per-side** number, set by the **weaker side**.

So a clocked per-side exercise runs **one clock per side**, and the foot button changes:

| Button | What it does |
|---|---|
| **↔️ OTHER SIDE** | Replaces DONE on the first side. Press it **the moment that side drops** — the seconds up to the press, **less the 10 s it takes to press it** (§18c-1e), are the first side's, and what follows is a **5-second roll-over countdown** (§18c-1c), not hold time. |
| **✓ DONE** | Ends the second side and logs the set. |

**The sides belong to one set.** A banked first side never survives the set it was banked in: leaving a clocked set — SKIP, **Next exercise →**, or simply logging it — clears it. It has to, now that a clocked set waits on START (§18c-1e) and can therefore be walked away from mid-exercise: a first side left lying around makes the *next* hold open on **✓ DONE** instead of **↔️ OTHER SIDE**, and logs a set built out of the previous exercise's clock.

**⏭ Skip this one never deletes work.** On an exercise with nothing logged it marks the exercise skipped, as it always has. On one you are **part way through** — set 1 done, set 2 on screen — it means *no more sets of this*, and the sets already logged keep their Berries, their records and their place in the report. Marking it skipped there would erase a set you actually did.

**The second side is asked to match the first, not the plan.** Prescribed 40 s, held it for 70? The second clock's target is **70**, and the line under it reads *match the first side — 1:10*. That is the point of a per-side hold: the two sides are supposed to be equal, so the number to beat is the one you just set, and a bar that only ever asks for 40 is teaching the strong side nothing. **And it counts down to it.** The first side is a count-up, because nobody knows how long a hold has left in it; the second side's number is already decided, so the digits run *down* to it and the bell rings at zero — the banked zero (§18c-1e), so the two sides are genuinely equal when it goes. Hold past it and the clock turns around and counts the overtime up (`+0:07`), which still gets logged: matching is the ask, not the ceiling.

**What gets stored.** `reps` on the set is still the **total** of both sides, so every total in the app — session volume, lifetime reps, the grade — reads exactly as it did before. The split rides alongside it on `LoggedSet.sides` (`[70, 68]`) and the set chip shows `70/68`. Old sets have no split; where a per-side number is needed they are read as half the total, which is what they always implied.

**And it progresses (§18d).** The per-side number that counts is the one you managed on **every set and on both sides** — the minimum, never the heroic first set — and it is compared against the top of the range. Hold the top on all of them and `suggestedHold` becomes what you actually held; the next prescription starts there.

#### 18c-1b. The session countdown

The session says what it will cost, so the app counts that down: a small `⏳ 12:34 left of 46 min` rides above the foot button for the whole workout and is never scrolled away. The number is `session.minutes`, which since §18z is the **corrected** estimate of the session that was actually built — not the budget you asked for and not the model's own optimism. **It does not stop at zero** — going over is allowed and expected; the clock just turns amber and counts `−2:10 over your 20 min`. It is information, not a buzzer: nothing about the session changes when it passes zero, and (since §18c-3) nothing about the grade does either. **⏭ Skip this one**, **Next exercise →**, **↩︎ Undo last set** and **🏁 Finish** are all still there; they are just out of the way of the loop.

#### 18c-1c. Five seconds to roll over

Pressing **↔️ OTHER SIDE** used to start the second clock instantly, which forced a choice between two lies: press it when the side actually dropped and the roll-over is counted as hold time on side two, or press it once you are already set up and side one is credited with seconds it did not hold. So the button now means what it says — *that side is done* — and the runner hands back **5 seconds** (`SIDE_SEC`) on the same countdown the between-sets setup uses (§18c-1), shorter because rolling onto the other forearm is not walking to the rack. The second clock starts at zero when it ends, or the second you tap **▶️ GO NOW**. One beep, at the end: five seconds is already inside the warning window, and two beeps in five seconds is noise.

#### 18c-1d. A hold with no number on it (`maxHold`)

Some holds have nothing to prescribe. The point of a side plank is *how long can you hold a side plank*, and a bar filling towards 30 s teaches you to stop at 30 s. An exercise flagged **`maxHold`** therefore runs the first side's clock **open** — no target, no bell, no bar to fill, and the line underneath says *no target — hold until you cannot, and the other side has to match it*.

**The first side sets the target for the second.** Exactly as in §18c-1a, but without the plan as a floor: if the first side failed at 20 s, the second is asked for **20**, not the catalog's 30. Asking the weaker side to beat the stronger one is how a max hold turns back into a prescription. Everything downstream is unchanged — the total is still stored on `reps`, the split on `sides`, and `suggestedHold` still climbs from what both sides actually held (§18d), so the ask grows on its own without ever being the thing you are aiming at. Set by hand: Gym → Gear → tap the exercise → ⏳. Carrying the flag today: **Side Plank**.

#### 18c-1e. A clock you start, and a clock that knows you have to stop it

The auto-advance (§18c-1) is right for a counted set and wrong for a clocked one. Rest ends, 15 seconds of setup run out, and the plank's clock is live — while you are still unrolling the mat. Every second of that is logged as a hold, and the number the next session is planned from is a number you never held. The mirror image happens at the other end: you drop out of the plank, unwind, find the phone, press **✓ DONE** — and the app credits the unwinding.

So a **clocked** exercise (`timed` / `cardio`) is bracketed by two fixed corrections, and neither one is optional:

| | |
|---|---|
| **Nothing starts itself.** | The runner lands on **▶️ START — 5s LEAD** and waits. Rest still ends on its own, the card is still there to read; the clock is not running. |
| **START buys 5 seconds** (`LEAD_SEC`). | The same countdown the between-sets setup and the roll-over use (§18c-1, §18c-1c) — shorter than 15 s, because you only tapped START standing over the mat. **▶️ GO NOW** skips it. |
| **Stopping costs 10 seconds** (`STOP_LAG_SEC`). | **✓ DONE** and **↔️ OTHER SIDE** both log the clock read **minus 10 s**, floored at 1 s. Every side of a per-side hold pays it, so the two sides stay on the same scale and "match the first side" still means what it says. |

**The bell moves with it, so the target stays true.** The big number on the clock is the wall clock — that is what a clock is — but the bar, the bell and the *past the target* state all measure **what is banked**, which is the clock read minus 10 s. Prescribed 30 s? The bell rings at **0:40**, and when it rings the 30 s is genuinely in the bank. The line under the clock says the banked number out loud the whole way (`target 0:30 · banks 0:12 (−10s when you stop)`), so the deduction is never something you discover in the log afterwards.

**Ten seconds is a deliberate over-payment, not a measurement.** It is not timed per press and it does not adapt. A fixed, visible, slightly generous number means every hold in the history is comparable to every other one, and a plank that the log says was 30 s was a plank of *at least* 30 s. §18d progresses from the banked seconds, so the whole ladder simply sits on the honest scale.

**Counted sets are untouched.** A weight or bodyweight set still auto-advances through the 15 s setup, and its measured duration — which is only ever the pace grade (§18c-3), never the result — is the raw wall clock. Nothing comes off it, because nothing about pressing DONE on ten reps is a lie about the reps.


#### 18c-2. Weights, bodyweight, or both

Asked on the setup screen and again on the report's "do more" card: **🔀 Mixed** (the default), **🏋️ Weights** or **🤸 Body only**. It filters the pool *before* the planner or the coach ever sees it, so it constrains both layers identically.

The split is by **load, not by gear** — the weights half is `kind === 'weight'` **plus anything flagged `loaded`**, and everything else is bodyweight. A pull-up on a bar is bodyweight; it is equipment you hang from, not weight you add. A farmer's carry is weights work even though the app measures it with a clock. If the filter leaves fewer than three usable exercises — asking for weights-only before a single item of gear has been catalogued — it **falls back to the full pool**, because a real session beats an empty one. The chosen mode is stored on the session and shown on the preview.

#### 18c-3. The report and the grade

**The grade is about the training, not the stopwatch.** It used to be one number — total time taken ÷ total time planned — and that punished the honest version of a good session: grinding a set slowly, going heavier than asked, squeezing out an extra rep all *take longer*. So the letter is now **three components worth 100 points**, and every one of them is shown with the sentence that earned it:

| | Out of | What moves it |
|---|---|---|
| 💪 **Work done** | 60 (+10) | Reps × load × how hard the movement is, **done ÷ asked for**. Doing the prescription is the full 60; beating it earns up to 10 more, so a big session can carry a long rest. |
| 🔥 **How hard it was** | 20 | The intensity of the moves themselves (light 1 → heavy 3), **plus** loading more than prescribed, **plus** 2 per completed 🏁 max test. A light day scores like a light day. |
| 😮‍💨 **Rest** | 20 | The only place the clock still counts. At or under the rest offered = full marks; **twice** the rest offered = zero. |

One set's worth of "work" = its reps (a hold counts ~6 s to the rep, a cardio minute ~8), doubled for a `perSide` move, × `1 + weight/40`, × `0.7 + intensity×0.3`. The exchange rates only need to be consistent, because every number in the grade is a ratio of *done ÷ asked*.

| Score | Grade |
|---|---|
| ≥ 92 | **A+** |
| ≥ 82 | **A** |
| ≥ 70 | **B** |
| ≥ 57 | **C** |
| ≥ 44 | **D** |
| below | **F** |

Time spent working is still measured and still shown ("time working: 8:20, planned 7:40") — as information, never as a score. **Slow, controlled reps are training, not dawdling.**

**An exercise you started is graded against its whole prescription; one you never touched isn't counted at all.** Stop at one set of three and that is a third of the work, and the letter says so — but walking out after two of six exercises grades those two properly instead of failing you for the four you never began. A short honest session is not a failed long one. A session with nothing logged gets no grade rather than a fake one.

Worked examples, same 3 × 10 @ 25 lb: doing it exactly, in the rest offered → **A** (91). Doing it exactly but with every rep twice as slow → **A** (91, *identical* — that is the whole point). Doing it exactly but resting double → **B** (71). 12 reps at 32 lb instead → **A+** (100). One set of the three → **D** (46).

Then: **➕ Do more exercises** for 5 / 10 / 15 / 20 more minutes, with the gear question asked again. The bonus block is **planned around the session that just ended** — its exercises are excluded outright, the muscles it hit are minutes old so recovery scoring buries them, and the coach is told in as many words that this is an extension of a workout already done, not a fresh one. It carries a **➕ Bonus block** chip on the preview.

### 18d. What it learns, and how

- **Rest** — `restLearned` is a rolling average (60/40) of the rest you actually took, not what was offered; the next offer is that blended 75/25 with the exercise's own default, clamped to 15–240 s. Take longer and the sessions get shorter and more honest; skip rest and it packs more work into the same minutes.
- **Weight** — read off the **reps**, not off the dumbbell you picked (2026-09-02). *"Loaded less than asked"* is not the same statement as *"that was too heavy"*: choose 48.5 over 52 and complete every set and 48.5 **was** the right weight, so it is kept — dropping below a weight you just finished is how a suggestion oscillates instead of settling. Three outcomes, and the sets say which:
  - **Didn't finish the exercise** → nothing is learned about the load. A session ends early for reasons that have nothing to do with the weight.
  - **Did the work** → that weight is right → it becomes the suggestion. And it is *light* — next suggestion goes up **one notch** — if you either loaded more than asked **or reached the top of the rep range on every working set**.
  - **Couldn't do the work** → too heavy → down **one notch** from what you lifted. Only when you fell **well** short, though: below **70 %** of the ask on a set. A rep or two down is a day, not a verdict, and the same weight comes back next time. (70 % is the same "that ask was wrong" line the rep and hold ladders use.)

  **Warm-up sets are not evidence.** A ramp's opening sets (§18e) are *prescribed* light and long, so they neither trigger the bump nor block it — only the sets at the working weight are read. **A loaded hold is excluded from the bump entirely**: it progresses on the clock, and a movement on two ladders at once has neither of them honest.

  The rep-range half of that rule is **the one place the app asks for something you have not already done**, and it is allowed to because a wrong guess is reversible in a single session. First time on a loaded exercise there is no suggestion; whatever you type becomes the baseline. This reads `loaded`, not `kind`, so a clocked carry learns its weight exactly like a press does — **and learns its seconds too**: a loaded hold progresses on both axes at once, because both are things you actually did.
- **How long you can hold it** — the exact twin of the weight rule, for `timed` and `cardio`. The number is **per side** (§18c-1a) and it is the **minimum across the session's sets**, because a prescription has to be something you can repeat. Meet or beat the top of the range on every set and `suggestedHold` becomes what you held, rounded to 5 s (whole minutes for a run); it only ever goes **up**, except when you fall below **70 %** of the ask, which pulls it back down to reality so a bad number can't sit there being unreachable. Every planner reads it: a free session asks for `max(catalog default, suggestedHold)`, and a **block slot's written range is a floor, not a ceiling** — the whole range slides up by the same amount, keeping its width, so `2 × 30–45 s` becomes `2 × 70–85 s` once you have held 70 on both sides of every set. The block still says *what the movement is*; your own history says *how long*.
- **How many reps you can do** — the third ladder, and the one the other two leave out: a **counted bodyweight** movement (pull-ups, push-ups, dips) has no weight to add and no clock to beat, so the reps themselves are the progression. `repPlan` stores a set count and a **total**; the shape is derived rather than written down — spare reps land on the **earliest** sets, so 14 over three sets is **5 · 5 · 4**. Hit the number on **every set** and the total goes up by **one rep** next session (5 5 4 → 5 5 5 → 6 5 5). Miss on any of them and the same ask comes back, unchanged, for as many sessions as it takes. Fall below **70 %** of the ask on a set you *did* do and it drops to what you can really manage — but a set you never got to says nothing at all, so stopping a session early never costs you six weeks of ladder. That is **phase 1, volume**, and it ends with every set at the top of the block's range: `3 × 4–8` pull-ups walk from **4 4 4 to 8 8 8**, thirteen sessions at one rep a time. Then **phase 2, density**: the same work spreads over **more sets at fewer reps each** — 3 × 8 becomes **5 × 5**, five sets being the ceiling — with rest held to a strict **120–180 s**, and the one-rep climb starts again from there. **It stops at `sets × (repHigh − 2)`** — 5 × 6 for pull-ups, reached about nineteen sessions in. Forty pull-ups in a session is not strength any more, so the ladder freezes there and the card says the honest next step out loud: **add load** (a vest, a belt, a dumbbell between the feet) **or move to a harder variation**. The Blocks tab marks the slot `ready for load`. Nothing **loaded** gets a rep ladder (a movement with two ladders has neither of them honest) and neither does a ⚡ quality slot. A **40-minute** session's extra set (§18m) is logged like any other but never inflates the ask: what was earned is reps **per set**, and how many sets there are is the block's to say.
- **The dumbbell has holes, not a dial.** The adjustable pair in the basement (TruLap, up to 90 lb) can only be set to `8.5 · 12 · 15.5 · 18.5 · 22 · 25 · 28.5 · 32 · 35.5 · 38.5 · 42 · 45.5 · 48.5 · 52 · 55.5 · 58.5 · 62 · 65 · 68.5 · 72 · 75 · 78.5 · 82 · 85.5 · 88.5 · 92` lb, so the app never asks for 20 lb. Every suggested weight — offline planner, AI coach, the 50%/75% warm-up ramp — is **snapped onto that ladder** (`DUMBBELL_LB`), and **+ / − in the runner walk it one notch at a time**. Typing a number by hand is still free-form, for a barbell or a machine, and a profile set to **kg** keeps the old free 2.5 steps.
- **The bands are a colour, not a number** (2026-09-03). Four loop bands hang in the basement — **yellow 20 lb · red 35 lb · black 65 lb · purple 85 lb** — and nothing is printed on any of them. The number on the packet is the vendor's *maximum* pull, and all four are 3 mm rather than the usual 4.5, so every one of them runs lighter than its label: "35 lb" is a fiction and "the red one" is the truth. So any exercise whose gear includes the bands (`eq-bands` — read off the equipment list, never a second field that could drift) gets a **four-rung ladder of colours** in place of the dumbbell's notches. The runner shows **four chips you tap** instead of a −/+ stepper, each with its colour and its pounds underneath for scale; the card reads **"Black band (65 lb)"**; the ask reads **"asked for the red one"**; a logged set's pill says **black**, not 65. Everything *underneath* is unchanged — the stored number is still the pounds, so §18d's up/down-a-notch learning, the records, the grade and the charts all read exactly what they read before, and "one notch up" simply means the next colour. Two consequences: **a band never ramps** (§18e — the ladder is four wide and its two lower rungs sit at 55 %, so a ramp there is a colour change and two identical rungs; prehab and anti-rotation work is not the cold heavy lift a ramp exists to protect, and the way to make a band harder mid-session is to stand further from the anchor), and **the bands have a ladder in kg too**, unlike the dumbbell — four of them is four of them in any unit.
- **Preference** — ratings score into the picker (`love` +45, `like` +25, `ok` 0, `dislike` −40, `hate` = excluded).
- **Recovery** — the planner reads the real timestamps of past sessions: chest/back/legs/glutes want ~48 h, shoulders/arms ~40 h, core ~24 h, cardio ~12 h. A part trained recently is heavily penalised, so the app spaces the body out on its own.
- **Variety** — days since last done adds up to +63; every repeat of a body part already in today's session costs −45; a small random jitter means no two sessions are identical.

### 18e. The natural warm-up

Diogo doesn't warm up, so there is **no warm-up block**. Instead the planner forces the first two moves to be light (intensity 1) and scales their prescribed weight to **50% then 75%** of the working suggestion. Order after that: hardest compound work while fresh, core and holds last. Toggle: Coach → "No warm-up block".

**Inside a block session the ramp is a set, not an exercise** (2026-09-02). The free planner's answer above — make the first two *moves* light — cannot work in a block, where the first move of the day is the main lift and lightening it would lighten the session. So the sets climb instead: the first loaded movement for a **body part that has not worked yet in this session** ramps to its working weight rather than opening on it. Each set before the top steps **one notch down the rack** (§18d — the dumbbell has holes, not a dial) and **one rep up**, so `50 lb, 3 × 8–12` is asked for as **42 × 10 · 45.5 × 9 · 48.5 × 8**, and nothing in the ramp ever drops below **55 %** of the working weight.

Three rules keep it from eating the programme:

- **Once per body part.** A part warmed by an earlier movement is not warmed again — in S2 the bench ramps (chest, cold) and so does the row (back, cold), while the pull-ups that follow it do not. It is the exercise's **primary** part that counts.
- **Three sets or more.** A two-set accessory keeps both of its working sets; ramping there would cost half the work it exists to do.
- **Loaded only.** No weight, nothing to ramp — bodyweight work climbs on reps instead (§18d), and a ⚡ quality slot is never ramped.

`plan.weights` carries the per-set load and `plan.weight` stays the **working** weight, so everything that reads one number — the grade, the records, the up/down-a-notch learning — keeps reading the number the session was really about. The runner arms each set with its own prescribed load rather than carrying the last one forward (that rule exists so a bump you make yourself sticks; on a ramp it would flatten the climb), and **walking away before the top set teaches nothing about the load** — an interrupted ramp leaves the working weight exactly where it was, instead of being read as "that was too heavy". A clocked carry ramps on the dumbbells only: 30 s and 31 s are the same hold.

**The one exception: the roman chair opens every session.** A back extension before anything else is a standing instruction — it wakes the lower back up before the session asks it for a favour, which is the whole point of §18g's lower-back rule. Coach → **"Roman chair first, always"**, **ON by default** (a profile saved before the setting existed still gets it — it is read as `!== false`).

It is enforced on **both layers**, because that is the §18a rule: the coach is told about it in as many words as a HARD RULE with the exact exercise id, and then the app checks the answer — if the opener isn't first it is moved there, and if it isn't in the answer at all it is planned offline and pushed onto the front. The offline planner pins it at index 0 and ordering only shuffles what comes after it. The bench is found by name (`roman chair` / `back extension` / `hyperextension`) in the shared catalog; with no such bench catalogued the setting says so and does nothing. A **➕ bonus block** never re-opens with it — it is a continuation of a session, not a new one.

**And it is offered again on the way out.** The report card carries a one-tap **"🐍 Do some back extension"** button beside ➕ Do more exercises: the same bench, prescribed on its own, with no minute picker and no gear question — the roman chair is the one move worth doing by itself, and burying it behind a bonus block is what made it stop happening. It builds a one-move session (`planSolo`) marked as a follow-up, so it neither re-opens with a warm-up nor advances the training block. The button is found by the same name match as the opener, ignores the "Roman chair first, always" setting (that setting is about *opening* a session), and is simply absent when no such bench is catalogued.

### 18f. Rep ladders

The motivating pattern from Diogo's old push-up app, for bodyweight staples (`ladder: true` — push-ups, pull-ups, dips, squats): five sets that creep up a rep at a time — `4 4 4 4 4` → `4 5 4 5 4` → `5 5 4 5 4` → … built from `round(max × 0.4)`. Every **6 cycles** the session prescribes a **🏁 max test** — one all-out set — and the whole ladder is rebuilt from that number. A ladder is seeded automatically from your first honest set of that exercise. The coach gets no vote on ladder reps.

**Only off-programme sessions feed it** (2026-09-02). A block session's pull-ups are done under the block's own prescription and its own rep ladder (§18d), so they neither read this state nor advance it — otherwise a free session months later would start from a rung that was never earned under these rules. Inside a block the ladder flags are stripped from the session entirely, so a 🏁 max-test banner can never appear over an ask for `5 · 5 · 4`.

### 18g. Body briefs

Lives on **Gear → 🧠 You** (`/gym/gear`) since the Plan tab went (§18m). Free text plus the hard rules the offline planner enforces, because it can't read prose:

- **Protect my lower back** — `backRisk` exercises are filtered out entirely: out of the planner's pool, out of **🔄 Swap for something similar**, out of the free session, and out of the exercise snacks (§18ab). Carrying the flag today: **Dumbbell Romanian Deadlift**, **Kettlebell Swing**, **One-Arm Dumbbell Row** (knee-on-bench, an asymmetric loaded row), and all three **Nordic Curl** rows. The last four were flagged on 2026-09-25 — they had already been swapped out of Block 1 by hand, but a row that is merely unused is one 🔄 Swap away from coming back, and two of them were rated 🙂/🤩, which made the planner actively *prefer* them. **The flag is the block's business, not the block's boss:** a block slot is the prescription and is taken as written (§18m), so it can still name a `backRisk` move — the flag governs everything the app *chooses* for you, and a snack routine counts as chosen because nobody edited it.
- **No warm-up block** — see §18e.
- **Roman chair first, always** — see §18e. Default ON.

Seeded per profile on first login (`seedBrief`) and then fully editable — **Diogo**: 43, pickleball is his cardio, core + lower back are the priority, wants a good chest, likes high-rep dynamic sets and rep ladders. **Ben**: 12, new to training, the goal is enjoying it and building the habit.

**Kid mode was removed** (2026-08-23). The `kidMode` brief flag and the `kidSafe` per-exercise boolean are gone from the types, the planner, the Gear editor and the generator prompts. It was a hard filter tuned for a second athlete who does not use the app, and it was quietly distorting judgements about the catalog — the semantic audit (since deleted, §18k) kept rejecting exercises as "questionable for the 12-year-old". Suitability for a particular person belongs in that person's brief, not in a shared catalog row.

### 18h. Berries

Per exercise: `3 + intensity×2 + sets` (nothing logged pays nothing), **+15** for a personal record, **+20** for completing a max test. Closing bonus: `(minutes/5)×2`, **+6** for finishing everything, **+2 per star**. Calibrated against §5 — one exercise is worth about half a low-effort quest, a full 30-minute session lands north of a high-effort one, and a workout can never out-earn a whole day of quests.

### 18i. Sound with the screen off

The rest timer is driven by **wall-clock time**, never a tick counter, so a throttled background tab can't make it drift. The alerts (10 s warning, rest-over tone) do **not** use the app's WebAudio `sfx` — the browser suspends WebAudio the moment the page is hidden, which is exactly when the beep matters. Instead `gymSfx` renders short WAVs to data URIs at runtime and plays them through an `<audio>` element, and `holdAudioSession` keeps a near-silent loop running for the length of the rest so a hidden page is still allowed to make noise. **Still no audio files in the build.** On top of that a **Screen Wake Lock** (`src/logic/wakeLock.ts`, re-acquired on every `visibilitychange`) keeps the screen on for the whole session. Honest limits: screen on → alerts are exact; screen off → they still fire, but a heavily throttled browser may run them a few seconds late.

### 18j. Stats

Tiles (streak · sessions · minutes · Berries), a 28-day activity strip, weekly volume bars, where the work went by body part, a per-exercise progression line, and personal records. A **body-part filter** drives the whole page.

**Volume** is reps × weight, and reps alone when there is no weight. A **loaded** hold or carry (§18c-1) is seconds × weight with the seconds first converted to rep-equivalents at the grade's own exchange rate — 6 s to the rep, a cardio minute worth 8 — otherwise a single 45 s carry at 50 lb would outweigh a whole upper-body session on the bars. An **unloaded** hold still counts a second as a unit, exactly as it always has.

Every chart is deliberately **single-series**: running the dataviz validator over the app's palette, gold↔orange separate by only ΔE 13.4 (below the 15 floor for normal vision) and bronze misses 3:1 contrast on the card surface — it is a brand palette, not a categorical one. So colour never carries identity here; the filter and direct labels do, and every value is also readable as text.

### 18k. Filling the catalog — the three steps

| Step | What | Where |
|---|---|---|
| **1. Equipment** | what you own, described well | app camera **or** `npm run gym:equipment` |
| **2. Exercises** | the library — **written by hand** | Gear → ➕ Add exercise, **or** `scripts/data/gym-catalog.json` + `npm run gym:seed` |
| **3. Demos** | animation + still per exercise | `npm run gym:demos` |

**The exercise library is not generated any more** (2026-08-24). It used to be: a model saw the whole inventory and proposed everything it could think of, which produced **199 rows nobody had ever read one by one** — a Pallof press with no anchor, a seal row on a bench too low for it, prehab work prescribed at a load 3× heavier than the movement wants. A second, model-driven audit pass then existed only to find those, and a review queue existed only to work through what the audit found. All of it is gone: `gym:exercises`, `gym:audit:semantic` and `gym-apply-review` are deleted, and so is the per-row audit metadata they wrote (`catalogStatus`, `movementPattern`, `primaryRole`, `laterality`, `progressionMode`, `riskProfiles`, `reviewFlags`) — the app never read a single one of those fields.

**The catalog is now 62 exercises chosen by hand**, and the file is the catalog: `scripts/data/gym-catalog.json` holds every row, `npm run gym:seed` REPLACES `app/gymCatalog` with it, and anything in the database that is not in the file is dropped. The seed refuses to write a file that fails `npm run gym:audit`, and it carries over the `demo` of any id that already has one, because animations cost a match run each. Day-to-day edits — a new exercise, a fixed how-to, retiring something — happen in **Gear**, which writes straight to Firestore; the seed is for resetting to the file. `--dry-run` prints the diff first.

**Eleven body parts, not nine.** `forearms` and `power` joined `chest / back / shoulders / arms / legs / glutes / core / fullBody / cardio` on 2026-08-24. Neither is a muscle in the way the others are — `power` is jumps, throws and swings, the pickleball block — but they are how the catalog is actually organised, and hiding grip work inside `arms` and plyometrics inside `legs` made both invisible to the stats filter and to recovery spacing (`forearms` recovers in 24 h, `power` wants 48).

**Resistance bands** were added as the ninth piece of gear at the same time. They anchor to the door **or the basement post at any height**, which is what finally makes lat pulldowns, face pulls, pushdowns and a real Pallof press possible, and they are the answer to the 8.5 lb dumbbell floor for cuff, scaption and wrist work. 16 of the 62 exercises are band moves.

`src/logic/gymStarters.json` stays what it always was — the built-in moves an app with no catalog still has — but it is now exactly the **gear-free subset of that same file** (12 rows), so a move deleted from the catalog can't quietly return through the back door.

#### Cataloguing the basement — `npm run gym:equipment`

There are two ways to get gear into the catalog, and they produce the same thing:

**In the app (phone, one item at a time).** Gear → **➕ Add equipment** → **📷 Take a photo**. The shot is shrunk *in the browser* first (canvas, `src/logic/photo.ts`) so the full-size original never leaves the phone — a 1024px copy goes to the vision model and is thrown away, and only a **96px square thumbnail** is stored (Firebase Storage, `gym/equipment/`). With an OpenRouter key set (the same one the coach uses) the model names the item, writes its notes and proposes the exercises it unlocks, each with a tick box; without a key the camera still works and you just get the picture plus fields you fill in yourself. **Nothing is written until you press Save** and every field stays editable — a vision model reading a dim basement will sometimes be wrong, and being wrong has to cost a tap, not a bad catalog entry. Anything already typed is never overwritten by the model, and the **notes field is sent as a hint** the model is told to trust over the picture. Code: `src/logic/gymVision.ts`.

**From the terminal (whole basement at once).** Photograph everything, drop the photos in `gym-photos/` (gitignored), run the script. It shrinks each photo to 1024px webp in `.gym-work/`, asks the **claude CLI (`--model opus --effort medium`)** to identify every distinct piece of equipment and **describe it thoroughly** — that description is all step 2 ever sees, so it carries the weight ranges, increments and adjustment limits — writes a **96px webp thumbnail** per item into `public/gym/`, and merges into `app/gymCatalog`. It writes no exercises.

The app's camera does still propose exercises for the item in front of it, as a fast path; step 2 dedups by name, so using both is safe.

**Your comments on the photos.** A photo can't tell you a dumbbell adjusts from 5 to 52 lb, so three ways to say so are read, and all of them are merged into what the model sees for that photo:

1. **The photo's own caption** — type it in the Photos app when you take the shot. Read straight from EXIF `ImageDescription`; nothing else to manage.
2. **`gym-photos/notes.txt`** — `dumbbells.jpg: adjustable, 5 to 52 lb in 2.5 lb steps`. The script writes a commented template here on the first run so the option is discoverable. Any line **without** a filename describes the **room** instead.
3. **A sidecar file** next to the photo (`dumbbells.jpg.txt`).

The model is told to trust your comment over what it thinks it sees, fold it into that item's `notes`, and let it constrain the exercise list. Room-level notes are stored on the catalog as `GymCatalog.notes` and read by the **AI trainer before every session** — "ceiling is low, no standing overhead work with a bar" should change what gets prescribed — and are editable any time in **Gear → About the room** without re-running the script. `notes.txt` and sidecars are never deleted.

**Nothing large survives the run.** A photo's whole job is to become a row in the database, so once the catalog is saved the script **deletes the originals in `gym-photos/` and the shrunk working copies**, reporting the space freed. The only image left anywhere — and the only one that ever reaches the host — is the 96px webp thumbnail (~4 KB), which is exactly 2× the 48px the Gear tab draws it at, per CLAUDE.md's image rule. `--keep-photos` opts out of the deletion; `--dry-run` writes nothing and deletes nothing.

Ids are slugs of the name, so **re-running is idempotent** — existing items are updated, never duplicated, and edits made in the Gear tab survive. No catalog entry is ever deleted by the script. Exercises referencing equipment that isn't in the catalog are skipped and reported. `--photos=` / `--model=` / `--effort=` override the defaults. Everything it produces is editable by hand in Gear, which also supports adding gear and exercises from scratch.

### 18l. Exercise demos — `npm run gym:demos`

Every exercise can carry a **still image and a looping animation of the movement**, sourced from **three places, tried in order**. We take only the handful that match exercises we actually own and re-host those ourselves, so the app never depends on someone else's CDN and we never mirror a library we don't use.

1. **[ExerciseDB's free open endpoint](https://oss.exercisedb.dev/api/v1)** — 1,500 exercises, **no API key and no account required**, a real GIF of the movement.
2. **[free-exercise-db](https://github.com/yuhonas/free-exercise-db)** — 873 exercises, public domain (Unlicense), one static JSON file on GitHub, no key and no rate limit. It has **no GIFs**: every entry is two photos, the **start and the end** of the movement, which the script turns into a **two-frame animation** (1 s a frame). Less pretty than a GIF, but it covers basics the free ExerciseDB tier simply does not have — `superman`, `dead bug`, `arm circles`, `plank`, `glute bridge` — and a two-photo demo of the right movement beats an emoji.

3. **The open web** — a **Giphy search**, for the moves neither library has. Giphy because its search page is plain server-rendered HTML: an image-search page is JavaScript and has nothing to fetch, and Giphy's own API answers `403 BANNED` to the old public demo key.

**Each source only sees what the one before it could not match**, so nothing already animated is downgraded to a flip or a stranger's GIF. Source 2's rows are reshaped into ExerciseDB's field names (muscles → body parts, `body only` → `body weight`) so the scoring, the shortlist and the AI tie-breaker below work on it unchanged. `--no-photos` and `--no-web` skip sources 2 and 3.

**Source 3's results are mostly garbage, and that is the interesting part.** A search for *"bird dog exercise"* returns, in order: a beagle on a treadmill, an Angry Birds cartoon, a band called BirdDog — and, **eighth**, an actual demonstration. Titles cannot separate those (*"dogs bird GIF"* vs *"Bird Dog Calisthenics GIF"*) and no text score ever will. **So the model looks at them**: three frames of each of the top 6 are written to disk and the claude CLI is asked to *read the images* and name the one that shows the movement with correct form — or answer none, which it is told is the more common right answer. That is the §18l rule applied to a worse source, so **`--no-ai` disables source 3 completely** rather than falling back to a text guess: nothing from the open web is ever taken unseen. What it finds is a stranger's GIF re-hosted for one family's app; the source URL is recorded on the demo and Gear removes a bad one in a tap.

**Hand-picked GIFs are thinned to fit the budget.** The libraries ship ~30-frame line-art loops; a real phone video from the web is 77 frames and 3.4 MB, which converts to ~150 KB — seven times the budget for something the eye cannot tell from a sixth of the frames. So any source with more than 14 frames keeps every Nth and gives each survivor the airtime of the frames it replaced, preserving the true speed. Bird dog: 3.4 MB → **23 KB, 13 frames**.

⚠️ **Overwriting a file in Firebase Storage rotates its download token**, so a demo URL changes when it is re-run. The catalog always holds the current one; don't bookmark them.

**Two files per exercise, and the split is the data budget.** Their GIFs are 180×180 / ~67 KB; we store a **~21 KB animated WebP** (the movement) plus a **~2 KB still** (one frame). A list of ten exercises renders only stills (~20 KB); the animation is fetched when you are actually looking at that one movement. The service worker then caches both **CacheFirst for a year** (`gym-demos` cache, see `vite.config.ts`), so a second view transfers nothing and works with no signal at all. ~120 exercises ≈ 2.7 MB total.

Media lands in **Firebase Storage** under `gym/moves/` (`storage.rules`: signed-in read/write on that path, everything else denied) so new demos appear without redeploying the app. `--to=public` writes to `public/gym/moves/` instead, for when Storage isn't provisioned.

**Matching is the hard part, not the download.** The whole library index is pulled **once** and cached on disk (`scripts/.exercisedb-index.json`, gitignored); every match after that is offline, instant and reproducible.

- **Pagination is `after=<meta.nextCursor>`.** `offset`, `page` and `cursor` are all silently ignored and return page 1 forever — misreading that is what made an earlier version fire ~10 narrowing queries per exercise instead of one crawl.
- **Their own ranking is not usable** (asking for `push-up` returns *"push-up inside leg kick"* first), so every row is scored locally: folded plurals and hyphens, token overlap, body-part and equipment agreement, minus a penalty for every word they add that we didn't ask for.
- **The free tier throttles** (Cloudflare 1015 after ~150 requests, clearing in ~30 s). Requests are spaced, a 429 is waited out rather than swallowed, and the crawl saves as it goes.

**A wrong animation is worse than none** — it teaches bad form. So scoring only *ranks*; it never accepts. Three outcomes:

| Outcome | Meaning |
|---|---|
| **exact** | Same name after folding plurals/hyphens/filler **and** the same equipment. Auto-accepted. |
| **ai** / **close** | Everything else goes to the claude CLI with the top candidates. It answers `same`, `close`, or **null**. A `close` demo gets an **≈ badge** and a caption naming what it actually is — the written instructions stay the authority on form. |
| *(nothing)* | No honest match — the exercise keeps its emoji. A normal state, see the coverage note below. |

Two bugs this design exists to prevent, both of which shipped in earlier drafts and were caught by running it:

- A numeric accept-threshold matched **"Wall sit" → *"march sit (wall)"*** and **"Pike push-ups" → *"side push-up"***. The scored auto-accept is gone.
- Treating `weighted` as a filler word matched **"Pull-ups" → *"weighted pull-up"*** and **"Bodyweight squats" → *"weighted squat"*** — loaded movements prescribed as bodyweight ones. `weighted` is now significant, and the exact-name shortcut also requires equipment agreement.

**Coverage is partial, and that is a data limit rather than a matching bug.** Verified against the downloaded indexes: the free 1,500-row ExerciseDB tier contains **no** plain `plank`, `squat`, `glute bridge`, `wall sit`, `bird dog`, `jumping jack`, `arm circle` or `hollow hold` — source 2 covers `plank`, `superman`, `dead bug`, `arm circles` and `glute bridge`, and **neither** has `bird dog`, `hollow hold`, `wall sit` or `jumping jacks`. Gear exercises do much better than either — standard names like "dumbbell bench press" and "dumbbell lateral raise" hit exactly.

#### If coverage still isn't good enough — the remaining options, and what they actually buy

Not decided; recorded so the research isn't repeated. **Do nothing until the real basement catalog exists** — gear exercises match well already, so the gap may not be worth acting on.

| Option | Exercises | Media | Cost / friction |
|---|---|---|---|
| **ExerciseDB free tier** (source 1) | 1,500 | 180p GIF | none — no key, no account |
| **free-exercise-db** (source 2) | 873 | 2 static JPGs (start/end) | none — public domain, no key, no rate limit |
| **ExerciseDB v1 paid** | ~2,000 | GIF to 1080p, extra metadata | RapidAPI subscription |
| **ExerciseDB v2 paid** | 11,000+ | images + **MP4, no GIFs** | separate subscription; free tier is watermarked |

- **The v1 key is already supported in code**: set `EXERCISEDB_KEY` (or `--key=`) and the script switches host, adds the `X-RapidAPI-Key`/`X-RapidAPI-Host` headers, drops the request spacing and caches to a separate index file — same pagination, same response shape, nothing else to change. **But it is only ~500 more exercises**, so it is unlikely to contain the missing basics. (An earlier draft of this document claimed that key was the 11,000-exercise tier. It is not — that is v2, a different subscription.)
- **v2 is the only tier with the full library**, but it serves MP4 rather than GIF, so adopting it means changing the media pipeline (§18l's animated-WebP conversion assumes a GIF input) and its free tier watermarks the assets.
- **free-exercise-db is already in** (source 2 above), which was the cheapest way to close the specific gaps, and **the web search (source 3) covers what it missed** — `bird dog`, `wall sit` and `hollow body rock` all have real animations now, found and vision-checked automatically. `hollow hold`, `jumping jacks` and `skater jumps` are still emoji: the model looked at what came back and honestly answered "none of these".
- **`--gif=<ourId>:<url>` is the hand-picked door**, and it is deliberately manual. Scraping an image search is not an option — those pages are JavaScript, so there is nothing to fetch — and picking a demo that shows *correct form* is a judgement call, which is the same reason scoring never auto-accepts. You copy the image address, the script does the rest: GIF, WebP, PNG, JPG or SVG, resized to 180px and converted into the identical `anim` + `poster` pair a library match produces, recorded as `manual` with the host as its attribution. Bird dog currently uses [Birddog_exercise.svg](https://commons.wikimedia.org/wiki/File:Birddog_exercise.svg) (Pk0001, CC BY-SA 4.0) this way — a still drawing, not an animation. Check anything you paste is licensed for use.

The floor under all of this: an exercise with no honest demo keeps its emoji, which is a supported state, not a defect.

The 20 built-in bodyweight moves are covered too: they live in **`src/logic/gymStarters.json`**, imported by both `src/logic/gym.ts` and the script, so there is one list and no drift. A built-in that finds a demo is written back to the catalog as an override row — the same mechanism the Gear tab uses to edit one.

Re-runnable and idempotent: exercises that already have a demo are skipped unless `--refresh`. Flags: `--dry-run`, `--refresh`, `--reindex`, `--only=<id>`, `--pin=<ourId>:<theirId>` (force a specific ExerciseDB id), `--to=storage|public`, `--no-ai`, `--no-photos`, `--no-web`, `--gif=<ourId>:<url>`, `--key=`. In the app, **Gear → an exercise** plays its demo, names the library and the entry it came from, and offers a one-tap **"Wrong movement — remove it"**. Attribution is shown wherever demos appear.


### 18m. The training block — what replaced "build me a session"

**The app no longer invents a workout** (2026-08-24). It used to: a planner scored the catalog every time and handed you something plausible. That is a *pleasant* app and a *bad* programme, and the reason is structural — you never meet the same exercise under the same conditions twice, so there is nothing to progress. The weight suggestion could learn (§18d), but nothing above it could.

**A block is a fixed, ordered rotation of sessions.** Block 1 is six of them:

| | Session | Focus |
|---|---|---|
| S1 | 🦵 Lower strength + core | Bulgarian split squat · hip thrust · side plank · calf raise |
| S2 | 🫸 Upper push + pull | DB bench · chest-supported row · pull-ups · lateral raise · band face pull |
| S3 | ⚡ Pickleball power + stability | split squat jump · lateral shuffle · **band pull-through** (power: 3 × 12–18 explosive) · Copenhagen plank · band Pallof |
| S4 | 🦿 Lower unilateral + posterior chain | reverse lunge · goblet squat · single-leg glute bridge · band leg curl · single-leg calf raise |
| S5 | 🧗 Upper pull + shoulder health | pull-ups · chest-supported row · DB shoulder press · band external rotation · wrist curls |
| S6 | 🏓 Full body + pickleball | step-up · incline DB press · band lat pulldown · band rotational press · farmer's carry · med-ball chest pass |

**You do the next one. That is the entire scheduling rule.** No Monday/Wednesday/Friday, because the number of sessions in a week is 2 to 5 and unpredictable, and every calendar programme silently breaks on that. Train twice this week → S1, S2. Next week starts at S3 and runs on. **The rotation is never restarted by the calendar**, only advanced by finishing a session — and only when something was actually logged, so an abandoned session leaves you where you were.

**Five exercises are not a target.** S1 is four movements and about 18 minutes, and that is finished, not short: two demanding loaded hip hinges in the same session is a lower back you have to spend, and the hamstrings are covered by band leg curls (S4) and the swing (S3) at no spinal cost. The order inside a session is the priority order — main strength movement (3 sets), second major movement (3), the goal-specific one (2–3), then accessories and core (2) — and that order is what the length policy below cuts from.

**20 · 30 · 40 minutes — how much of the session, never which session.** The Train tab asks once, on the card:

| | What it does | Why |
|---|---|---|
| **20** | drops exercises off the **back** until it fits, never below three | a short session is a whole session minus its tail; the main lift is never the thing that goes |
| **30** | exactly as written | what the sessions are for |
| **40** | **one extra set on each of the first two movements** — and take the longer rests | more time buys more of what already matters. It never adds exercises, and it never touches a ⚡ quality slot, whose volume is capped by how it looks, not by the clock. On S3 (two quality slots up front) 40 minutes is therefore identical to 30, which is correct |

**And it shows you the bill before you sign it.** Tapping a length or a mood on the card does not change anything yet — it opens a modal that says, slot by slot, what that button does to *today's* session: what comes off the end, what gets an extra set, what the estimate moves to. The modal **never describes the policy**; it builds the session both ways and diffs the two (`diffBlockPlans`), so it cannot drift out of sync with `fitToLength` and a change to the rules shows up here for free. When the two builds come out identical it says so and says why — S3 at 40 minutes is the same session as 30 because both leading slots are ⚡ quality-capped, and **mood never changes a block session at all**: a block decides the work, and the mood is filed with the session as a diary entry, not fed to a planner. Saying that out loud in the one place you would expect it to matter is the point — a control that silently does nothing is worse than no control.

**Rep ranges, not rep counts.** A slot prescribes `3 × 8–12`. The **low end is what has to be there** for the set to count (it is what `plan.reps` holds, so the pace grade is honest), the **high end is what you chase**, and hitting the top on every set is the signal to add load next time. **On counted bodyweight work the low end itself climbs** (§18d): there is no load to add, so `3 × 4–8` pull-ups are asked for as **4 4 4** the first time, **5 4 4** the next and **8 8 8** three months later. The written range is the frame; the card carries today's ask, and the Train and Blocks tabs read `5 · 5 · 4 of 4–8` rather than a `3 × 4–8` that never changes. Timed slots are the same in seconds (`2 × 30–45s`). Power slots are **quality-terminated** (`quality: true`) — split squat jumps, lateral shuffles, med-ball throws stop the moment height, speed or landing goes, whatever the count says. Chasing a rep number on those trains exactly the wrong thing.

**What the app still decides: the loading, not the programme.** Every weight on the card comes from the same per-exercise memory as before (§18d), so the block is fixed and the numbers under it are learned. The Train tab therefore has **no minutes picker and no "build" button** — the session is already known, and the estimate comes out of your own measured set times **and your own finished sessions** (§18z).

**20 · 30 · 40 are shapes, and the buttons stopped printing them** (2026-09-25). They are the three ways to run *this* session — tail off, as written, a set more — and what each one costs in wall clock is a different question with a different answer per session and per month. So the button carries the answer (`~46 min` over a small `short`) and the shape is the caption. The number comes from building that exact session with `planBlockSession` and correcting it (§18z), which is the same call the ▶️ button makes: what the button promises is by construction what the countdown starts from. **A button that changes nothing says so on its face** — on S3 both leading slots are ⚡ quality-capped, so `+1 set` has nothing to add it and the caption reads **`no change`** instead. The modal still explains why when you tap it; it just no longer has to be tapped to find out that two buttons print the same minutes. **A block session grows.** Written for 30 minutes in August, Block 1 measured 41 · 62 · 38 · 62 · 54 · 78 real minutes on 2026-09-25 — the programme never changed, the loads did, and heavier sets take longer. The buttons say so now instead of all six claiming 30.

**A block slot is the prescription; the movement in it is not.** The free planner's coach-backed **"🔄 Not this one"** stays hidden — a block is not a place to shop for exercises — but every slot has **🔄 Swap for something similar**, the offline planner picking the closest thing in the same body area. **The slot keeps its sets**: a three-set slot is three sets whoever fills it, so a swap can never quietly hand you less work than the block asked for. It refuses rather than empties — with nothing to offer, the exercise stays put and the app buzzes. A slot you haven't got time for at all is still **✕ Skip this one today**, and that one just closes. **↑ / ↓ still reorder it** — running order is not the programme. (This is a deliberate loosening of the original rule: a rack in use or a shoulder that doesn't like today's angle is a real reason, and losing the slot entirely was costing more than substituting ever did.) Substituting something similar is precisely what the block exists to stop. **↔️ Do a different one** picks another session of the rotation instead, and moves the cursor there (the next one is then the one after it).

**Blocks expire on sessions FINISHED, not weeks owned.** `reviewSessions: 24` (four full trips round a six-session rotation), `retireSessions: 42`. This ran on the calendar first and that was wrong: at two sessions a week "eight weeks" is sixteen sessions — barely three rotations, nowhere near enough exposure to have finished progressing on anything — while at five a week it is forty. The calendar measures how long you have owned the programme; the counter measures how much of it you have done, so a fortnight off now costs the block nothing. Both numbers are editable per block on the Blocks tab; weeks are still displayed, as information.

**And it is a suggestion, not a deadline.** The warning says so in as many words: *"if it is still progressing, keep going"*. A block that is still adding weight is worth keeping past `retireSessions`.

**The swing came out of S3** (2026-09-25, `SEED_VERSION` 4). It was the hip-drive slot and it is `backRisk` for a reason: 46 lb hanging off the spine at the bottom of a ballistic hinge is the exact thing the brief means by *nothing that loads the spine heavily*. The **Band Pull-Through** is the same hip snap with the load pulling from **behind** you instead of hanging in front — still ⚡ quality-terminated, still the power slot, 3 × 12–18 because a band is not 46 lb. The block was edited in place on the profile that had already trained against it; the seed carries the change for anyone starting fresh.

**Block 2 changes 2–4 movements and nothing else.** Split squat → reverse lunge, flat press → incline, chest-supported row → one-arm, split squat jump → another lateral or vertical power move. The patterns stay: you want **progressive exposure, not novelty**, and a programme that reshuffles itself every block is the exercise generator this replaced, wearing a different hat. Block 1 establishes the baseline, Block 2 is a small variation, Block 3 is a small variation. The warning can also be answered with **🔄 carry on with these**, which copies the rotation into a new block with the counter back at zero — a real answer, not a snooze.

**There is no Plan tab any more.** It was the AI trainer's page — a brief for a model to read, and a readiness meter counting down to switching that model off — and the model is gone (§18a). What was still live on it moved to where it belongs: the block you are on, and the warning listing any slot whose exercise has left the catalog, are on the **Blocks** tab; the brief, the four hard rules, the ratings summary and the two session switches are on **Gear → 🧠 You** (§18g). The URL it left behind is now `/gym/snack` (§18ab).

**The 🧱 Blocks tab (`/gym/blocks`) is the library, and the only editor.** It lists every block this profile has — the one being followed (🎯), the ones that came before it, anything drafted for later — and opens each one down to the exercise: block name, goal, **review/retire session counts** and start date (display only — the counter is what expires a block); per session, its name and emoji, reorder ↑↓, delete; per slot, sets, min/max reps (labelled *seconds* on a timed exercise), the **⚡ stop-on-quality** switch, the note that shows on the card, reorder and remove; and **➕ Add an exercise**, which searches the shared catalog by name or body part. Also **➕ New empty block**, **📋 Copy** (the honest way to write Block 2 — take the rotation and swap the movements), **▶️ Follow this block**, **🗑 Delete block** and **🎲 Stop following a block**.

Every edit **saves as you type it** — no Save button. A half-typed rotation nobody pressed Save on is worse than one with a typo in it. Edits apply to the next session you *start*, never to one already built or running, and shortening a rotation you are standing in pulls the cursor back into range instead of pointing past the end.

**Editing lives on its own tab on purpose.** A block is a promise you made yourself eight weeks ago; editing it from inside the Train tab is how a programme quietly becomes "whatever I felt like", which is the thing §18m replaced. It costs a deliberate trip to another tab.

**Data.** `profiles/{id}.gym.blocks` (a `TrainingBlock[]` — the whole library, nothing is deleted by finishing it), `gym.activeBlockId` (which one Train walks through; `null` = off-programme) and `gym.blockPos` (index of the next session in it). Switching blocks starts the new one at its own session 1. **🔄 Carry on with these** copies the rotation into a *new* block rather than mutating the old one, so the sessions logged against the old id stay attributable. Block 1 is seeded on first login from `src/logic/gymBlock.ts` — **only for Diogo**. The seed carries a `seedVersion`: when the code's copy changes, a seeded block **with no sessions logged against it** is replaced on the next login (keeping its start date), and one you have actually trained against is never touched again — that is the programme you did, not ours to rewrite. a profile with no block falls back to the free planner, unchanged and still reachable behind **🎲 Off-programme session**, which never moves the rotation. A library that already has a block is never touched by the code's copy.


### 18n. Exercise videos — `npm run gym:videos`

Every exercise can also carry **one short YouTube demonstration**, and the **▶ button sits on every row that names an exercise** — the Gear list, the plan before you start, the card you are working from, the rest screen's "up next", the block editor's slots and the snack menu's move list. The moment you need to be shown a movement is the moment you are standing in front of the machine, not the moment you happen to be in a settings tab.

**It is the one piece of gym media the app does not own.** The animation (§18l) is 21 KB we re-host and cache forever; this is an **embed**, played from `youtube-nocookie.com`, and the player is created only when you tap. A list of exercises therefore costs nothing, and a video needs a signal — the right trade for the one thing that can *talk*: an animation shows the shape of a movement and cannot say "elbows tucked".

**Short is the whole specification.** Only clips at or under **90 seconds** are accepted (`--max`), and the score prefers shorter still — a 25-second clip that is merely good beats a two-minute one that is perfect, because you are holding a phone between sets.

**How one is chosen.** No API key: YouTube's search page is server-rendered, so one request per exercise returns ten results (title, channel, length, views) from inside its own **"under 4 minutes"** filter. Their ranking optimises for watch time, which is the opposite of what is wanted here — the top hit for "push up" is a 40-million-view essay on the perfect push-up. So the titles are scored here: word overlap with the movement (de-pluralised on both sides, so *Push-ups* matches *Push-Up*), a bonus for *how to / proper / form / technique*, a heavy penalty for *challenge / every day / mistakes / workout*, and a bonus for being short. **Only a clear winner is taken automatically**; anything close goes to the claude CLI with a shortlist of six, and **"none" is a perfectly good answer** — a wrong video teaches bad form, and an exercise without one still has its animation and its written steps. `--no-ai` skips the model and keeps only the unambiguous picks.

**Embeddability is verified before anything is written.** An uploader can forbid embedding and the app cannot tell — the player just shows a black box the size of a phone. So every pick is confirmed against the watch page (`playableInEmbed`, which is also where the exact length comes from) and a video that fails hands over to the runner-up. The sheet still shows **"open on YouTube ↗"** at all times, because that is the only way out of an embed that breaks later.

**Your pick always wins, and it wins for the whole crew.** Paste a link — `youtu.be/…`, a `/shorts/…`, a full watch URL with a `t=` offset, or a bare id — into the sheet from wherever you found the video wrong, and it is stored as `source: "manual"` on the **shared catalog row**, exactly like an animation. The script **never overwrites a manual pick**, not even with `--refresh`; only naming it with `--only` or `--pin` does. 🚫 removes a bad one in a tap, and an exercise with no video yet shows a **hollow ▶** that opens the same sheet — pasting a link is how the first video gets there, so the feature works before the script has ever run.

**🤖 Find a better one — the button, not the laptop.** The script cannot run from a phone, and the browser cannot scrape YouTube's search page (no CORS header on it). So the sheet has an AI button that uses the **OpenRouter key the app already holds** (`app/aiConfig`, §18b/§21) with a **web-search model** — `perplexity/sonar`, falling back to `deepseek/deepseek-v4-flash:online` — and asks for short demonstrations of that exact movement, given **our own description of it** so it can't drift to a neighbouring exercise. Press it again and the ids you have already turned down are named in the prompt *and* filtered out of the answer, so "another one" is really another one.

**A model asked for a YouTube id will invent eleven plausible characters**, so every suggestion is checked before it is stored: YouTube's **oEmbed endpoint is the one YouTube service that sends CORS headers**, and it answers 200 with the real title and channel for a video that exists and can be embedded. An invented, private or embedding-blocked id fails there and the next candidate is tried; the title kept is oEmbed's, never the model's. Length is the one thing oEmbed does not report, so an **AI pick is stored with no duration rather than a made-up one** — the prompt asks for under 60 s, and what you can verify is what gets shown.

**A new exercise fetches its own video.** Adding one in Gear → ➕ kicks off that same hunt the moment it is saved ("📺 Finding a short video for …"), because an exercise added on a phone in a basement would otherwise wait for someone to sit down at a laptop. Failure is quiet and honest: the row simply has no video, and the reason is printed under the list. `npm run gym:equipment` and `npm run gym:seed` still add exercises in bulk from a laptop — they end by telling you to run `npm run gym:videos`.

**Data.** `ExerciseDef.video` — `{ id, title?, channel?, sec?, start?, source: 'search' | 'ai' | 'manual' }` (`search` = the script, `ai` = the button, `manual` = your paste; only `manual` is safe from `--refresh`). Only the id and the start offset decide what plays; the title, channel and length are there so you can tell at a glance what a pick actually is. The sheet also shows **our own written description of the movement above the player**, so a video that is quietly demonstrating something else is caught in one screen.

**Flags:** `--dry-run`, `--refresh`, `--only=<exerciseId>`, `--pin=<exerciseId>:<url>`, `--max=<seconds>`, `--no-ai`, `--verbose` (prints the whole scored shortlist).


### 18o. The load changes before you walk over, not after

Rest and the 15 s setup are **when you load the bar**, so that is where the app says what to load. Any time another set of the SAME exercise is coming and it is a loaded movement, a band sits under the rest clock and inside the setup card:

- **⬆️ HEAVIER NEXT SET · ~~18.5 lb~~ → 25 lb** — gold, and unmissable. A ramp (§18e) climbs on purpose and used to do it silently: you found out set 3 wanted more only once the set was already live and your hands were full.
- **⬇️ Lighter next set** — the same band in blue.
- **⚖️ Same load next set — 25 lb** — muted, and it is shown anyway. "Did it change?" is a question that deserves an answer even when the answer is no.

The number shown is the one the app will actually arm the stepper with: a ramp's per-set weight, and otherwise **what you really lifted last set**, not what was prescribed. Band exercises say the colour. A *new* exercise gets no band — its load is already in "Up next" and in the brief.

### 18p. Records are celebrated the second they happen

`isPersonalRecord` grades a whole exercise at the end of a session and pays the Berry bonus. **That is too late to be motivating.** So every set is also checked the instant you tap DONE, against every set that exercise has ever done — the permanent memory for the all-time bests, the session log for "how many reps at that exact load", and the sets already done today, so beating your own first set of the session counts.

Three records, and the third is the one other apps miss:

| | When | What it says |
|---|---|---|
| **🏋️ HEAVIEST EVER** | a loaded set above your best load | *25 lb — your old best was 18.5 lb.* (bands say **TOUGHEST BAND EVER** and name the colour) |
| **🏅 MOST EVER / ⏱️ LONGEST EVER** | a bodyweight or unloaded set above your best reps/seconds | *9 reps — your old best was 8 reps.* |
| **🏅 SAME LOAD, MORE WORK** | the **same** top weight, for **more reps** | *10 reps at 25 lb — you had never done more than 9 at that load.* |

That last one is why the reason is always printed. The bar didn't move, so without the sentence a party looks like a bug — and "same weight, more reps" is exactly what progress looks like on the weeks the dumbbells don't change.

Gold medal, confetti, `gymSfx.win()`, and it **clears itself after 3.4 s** or on a tap: rest is already running underneath it. A first-ever set is never a record — there is nothing to beat yet.

### 18r. Every exercise shows the muscles it works

Wherever the app explains a movement, the **same two figures from the Body tab** (§18q) sit next to the words with that exercise's muscles lit up: 🟡 gold for the **target**, 🟠 orange for the muscles that **help out**, everything else left as body. Three places, all of them the moment you actually want it:

- **the card you are working from**, and the "up next" brief during rest — the words say how to do it, the figure says where you should feel it;
- **the video sheet** (§18n), directly under our own description, so a video quietly demonstrating a different movement is caught in one glance;
- **the Gear list**, under each exercise's description.

It is the same drawing on purpose: a muscle you learned on the recovery map is in the same place here, so the two screens teach each other.

**Order in the catalog is meaning.** `ExerciseDef.parts` is written most-important-first — the same order the block planner trusts to decide what a movement is "for" — so the first entry takes the gold. **Except when it isn't a muscle**: `fullBody`, `power` and `cardio` are efforts, so they spread over the places they actually reach and hand the gold to the first real muscle in the list. A farmer's carry is `fullBody · forearms`, and the forearms are what you are training.

### 18q. The Body tab (`/gym/body`) — what is still recovering

The planner has always scored recovery; this is the same number with a face on it. **Two figures, front and back, with every muscle group tinted by how rested it is.**

The drawing is **SVG, drawn in the app** (`src/components/gym/BodyMap.tsx`), not a photograph. A photo of a body cannot be tinted per muscle, and colouring one muscle differently from the next is the entire feature. It also costs nothing to store — see the image rule in CLAUDE.md — and reads at any size. It is a map, not an anatomy plate: the only job is finding a body part in half a second.

**The colours** (`src/logic/gymBody.ts`), by how far through its recovery window a part is:

| | % recovered | Meaning |
|---|---|---|
| 🔴 red | under 40 % | Just worked |
| 🟠 orange | 40–75 % | Still recovering |
| 🟡 yellow | 75–99 % | Nearly there |
| 🟢 green | 100 % | Ready to train |

**The model is hours AND dose, and the page says so out loud.** Hours since a part was last worked, against `RECOVERY_HOURS` for that part (chest/back/legs/glutes 48, shoulders/arms/full-body/power 40, forearms/core 24, cardio 12) — **scaled by how much work that part actually got** (§18t). It was hours alone until 2026-09-10, which meant one set of curls and ten were the same hit and a push-up put the core in the red for a day; the dose is what fixed that. It is exactly what the planner scores on, so the map and your next session can never disagree; a different, better model would have to change both, and when this one changed, both changed.

**A session still in progress counts from right now**, not from when you press Finish — the map goes red while you are still on the bench. A part never trained comes back fully rested and green, which is also how new gear talks the planner into using it.

Under the figures: a legend, a tap-any-muscle detail card ("last worked 14h ago, wants 48h, yours again in 34h"), and every area as a bar sorted worst-first. **Full body, power and cardio have no place on a drawing** — they are efforts, not muscles — so they are listed separately underneath. The page re-renders every minute, so leaving it open really does show the bars moving.

### 18t. Effort — how much of a set actually landed on each muscle

**`ExerciseDef.parts` says WHICH muscles a movement uses. It has never said HOW MUCH, and the app read it as if it did.** A push-up was `chest · arms · core`, the first part scored at full and the rest at half, so thirty push-ups made the core look as trained as thirty planks. The Body map went red on a muscle that had barely been asked for anything, "where the work went" answered *core* when the honest answer was *chest*, and the planner steered away from exercises it had no reason to avoid. Fixed 2026-09-10.

**Every exercise now carries a MIX**: a share of its work per body part, summing to 1, written by hand in `src/logic/gymEffort.ts`.

| | Mix |
|---|---|
| Plank | `core 0.88 · shoulders 0.12` |
| Push-up | `chest 0.55 · arms 0.30 · core 0.15` |
| Side plank | `core 1.00` |
| Pull-up | `back 0.60 · arms 0.28 · forearms 0.12` |

Same three parts on the push-up as before; **a fifth of the core credit**. A mix may also name a part the catalog's `parts` list doesn't — a pull-up is graded on the forearms it quietly destroys — because `parts` is about what the movement is *for* and the mix is about where the work *goes*. They are different questions and the app now stores both.

**Effort units.** One exercise in one session is worth `sets × repCost × intensity × overload`, which comes out to roughly "hard working sets": three normal sets of ten is about 3. `repCost` is deliberately flat (`√(reps/10)`, clamped to 0.65–1.5) — a set of twenty is more work than a set of five and nowhere near four times more, and treating it linearly is how a rep-ladder session drowns out a heavy one. Holds and cardio convert to rep-equivalents at the same rate the session grade uses (6 s ≈ a rep, a cardio minute ≈ 8). Those units are then split by the mix.

**Overload — lifting more than your own normal counts for more.** Your normal is **the heaviest top set of your last three sessions** on that exercise. Go above it and the effort is scaled by how far above, capped at **×1.5**. Do it again and that weight *is* the normal, so the bonus is gone:

| Session | Top set | Your normal | Effort |
|---|---|---|---|
| 1 | 30 lb | — (first time) | ×1.00 |
| 2 | 30 lb | 30 | ×1.00 |
| 3 | **40 lb** | 30 | **×1.33** |
| 4 | 40 lb | 40 | ×1.00 |

That is the honest reading: the second time at 40 lb is not the achievement the first time was. **Bodyweight work gets the same treatment on reps** rather than pounds — there are no dumbbells to add, so the rep ladder (§18d) is the axis, and the top set is the number compared. A first-ever attempt is never an overload; it is a baseline.

**Recovery is time AND dose, not time alone.** Each session hands every part a dose in effort units, and that dose sets **two** things: how long the hole takes to fill (`RECOVERY_HOURS × dose/3`) and **how deep it is**. Doses land per *session*, not per exercise, so a split squat and a side plank in the same workout add up to one real dose on the core rather than two light ones. A part is as tired as whichever outstanding hit leaves it **most tired right now** — not the most recent one, so a heavy session three days ago can still outrank a brush this morning, and should.

**Depth is the half that decides the colour, and the first version didn't have it.** Scaling only the window meant a 0.3-unit brush still drove a part to 0 % the instant you finished — the same red a real session earns, just for fewer hours. So a session of pull-ups, rows and shoulder press painted the core red on the strength of one-arm-row's 0.07 share. Now a hit can only push a part as far down as the work put it: `fatigue = doseFactor × (1 − hours/need)`. **Red means you genuinely trained it**, which is the only thing the colour was ever meant to say. Fixed 2026-09-11.

**And below `IGNORE_DOSE` (0.25 units) there is no hit at all** — that is arithmetic, not training, and it opens no window. The panel still says you touched it and when, because that is true; it just doesn't pretend it cost you anything.

| Core, after… | Dose | 3 h later |
|---|---|---|
| S5 (pull-ups · row · press · band ER · wrist curls) | 0.30 | 🟢 ready — under the floor |
| 3 sets of push-ups | 0.55 | 🟡 |
| S6 (band rotational press 45 % core + farmer's carry 35 %) | 3.19 | 🔴 — and correctly so |
| 3 sets of plank | 2.85 | 🔴 |

**One model, three consumers.** The Body map (§18q), the planner's candidate scoring and the Stats split all read the same `effortRows`, so they cannot disagree — which was already the rule for the hours-based model and is still the rule. The planner also weights fatigue **by the mix of the exercise it is considering**: a fried core barely discourages a push-up (15 % core) and rules out a side plank (100 %).

**"Where the work went" is ranked by effort, not sets** (`partSplit`), and the set count survives as a caption — *"12 sets touched it"* is a true and useful sentence, it just isn't the ranking. The Stats body-part filter reads the mix too, with a **0.1 floor**: a movement is "chest work" when at least a tenth of it lands there.

**A new exercise gets its mix from Claude — `npm run gym:effort`.** Exercises get added from Claude Code or the Gear tab, and one without a written mix falls back to a positional guess (`0.55 / 0.25 / 0.12 / …` down the `parts` list) — the exact thing this replaces. So the script reads the live catalog, finds every id the map has never heard of, asks the claude CLI for a ratio, **validates it** (real part names, at most five, each share in 0–1, and the total within 0.02 of 1 — a mix that doesn't add up is rejected rather than quietly normalised, because a model that returns 0.8 has not answered the question) and writes the accepted entries into `src/logic/gymEffort.ts`. The result is a code change you review and commit: ratios are part of the app, not per-profile data. `--dry-run`, `--all` (re-ask for everything) and `--only=id,id` are there. **Nothing is ever deleted** — an id that has left the catalog keeps its ratio so old sessions in the log still score correctly. `npm run gym:audit` warns about any live exercise still missing one.

### 18s. 🏓 Why you are doing this — the pickleball card on the rest screen

**Every exercise in the catalog carries two sentences about pickleball, and they are shown while you rest.** The brief (§18g) says the whole goal in one line — *pickleball is my cardio, and I want a core and a lower back that let me play it for decades* — but standing in a basement holding a dumbbell, the connection between a wrist curl and a third game is not obvious. Rest is ninety seconds with nothing to do and every reason to want a reason, so that is where the app says it: a bronze card under the countdown, with a **pickleball paddle drawn next to it** (inline SVG, like all the app's art — §14 — so it costs no storage and recolours with the theme).

**Two answers, never one**, because they are different questions that pull in different directions:

| | Answers | Example |
|---|---|---|
| 🏓 **Your game** | what it does for the pickleball you play *this month* | *"The punch volley at the kitchen line is a short, stiff press. This is where that stiffness comes from."* |
| 🛡 **Your next twenty years** | what it does for the pickleball you are still playing *at sixty* | *"Pressing strength is what lets the shoulder stop relying on the rotator cuff alone."* |

A lateral raise is a weak answer to the first and a strong one to the second; a squat jump is the reverse. Collapsing them into "it's good for you" would throw away the only information worth having.

**It shows on every rest**, including between two sets of the same exercise — unlike the "how to do it" brief, which is suppressed on a repeat because reading it twice is noise. *Why* you are doing something is worth re-reading precisely on the set where you would otherwise quit. The card is always about the movement you are walking back to, so on the last rest of a session it is the one you have just finished.

**Where the words come from** (`src/logic/gymPickleball.ts`). Every exercise in the seeded catalog is **written by hand** — a real reason beats a generated one every time, and these name the actual mechanism (the split step, the adductor lunge, the extensor tendon), not a generic benefit. Anything the written map has never heard of — **an exercise you add in the Gear tab**, or one that joins the catalog later — is **derived from what the app already knows about it**: its primary body part, whether it is held or counted, whether it is one side at a time. So a new exercise has both answers **the moment it exists**, offline, with no key and no waiting, and the ➕ Add an exercise form shows you what it will say as soon as you have picked a main body part.

### 18u. The optional band warm-up

**The first heavy set of a movement is the one you are least ready for**, and the ramp (§18e) only fixes it where a ramp fits — three sets or more, a cold body part, a dumbbell to climb. The presses want something before that: the same movement, a **band**, and about **double the reps**, done at nothing like effort.

So a **loaded, counted** exercise (`kind: 'weight'`, not itself a band movement) opens with the question, once, before its first set: **🔥 Warm-up set first?** The card names the band you used last time, the foot button becomes **🔥 WARM-UP SET**, and **Skip it** is one tap and is recorded — an answer, not a silence, so a refresh mid-exercise never asks twice. Saying yes runs the ordinary START → DONE loop with a band picker in place of the weight stepper, and is followed by **ordinary rest** before set 1, because a warm-up you go straight from is not a warm-up.

**The band is remembered, not configured** (`ExerciseMemory.warmupBand`). It is written the moment you arm the set, so every session after that the offer arrives pre-answered — a warm-up you have to set up is a warm-up you skip.

**The stepper goes back to the plan afterwards.** The band set asks for about double the reps and the stepper is pre-filled with them; the moment it is logged, the reps and the weight re-arm to what set 1 was actually prescribed. Nothing else does it — no set was logged, so the usual re-arm never fires — and a stepper still holding `20` against the working weight is how twenty reps of the warm-up get logged as the first heavy set.

**It is not a set, and nothing downstream pretends it is.** It lives on `SessionExercise.warmup` and never joins `sets`: it earns no Berries, breaks no records (§18p), moves no weight suggestion (§18d), counts as no volume on the Body map (§18t), and is invisible to the pace grade (§18c-3). A rubber band held for twenty reps is not evidence about anything except that you are warm. The session's chip row shows it as a 🔥 chip with the band's colour, so the history still says it happened.

**It makes the session longer, on purpose.** Two or three minutes an exercise, and the session countdown (§18c-1b) counts them like any other minute — going over the budget is allowed and always was.

**The fifth band.** A **GREEN 230 lb** powerlifting band joined the four loops on 2026-09-15 — the four were prehab tools under the dumbbell's 8.5 lb floor, and none of them was heavy enough to warm up a press. It is on the same ladder as the others (`BANDS`), so it is pickable anywhere a band is.

### 18v. The next set's load, at a size you can read from standing

The weight for the set in front of you used to be a clause inside a 12px grey line that also carried the reps, the range, the ramp and the rest: `3 × 12–10 · 25 → 32 lb · rest 86s`. On the floor of a basement, with the phone by your foot and the plan already in your hands, the only thing you actually need out of that is **what to set the dumbbell to**.

So a loaded exercise puts it in **its own card, at 46px**, above the set chips: the load for the **next** set, what set it is (`set 2 of 3`), and the reps asked for. A per-side load (§18d) says both halves — **32** big, *on EACH side · 64 lb total* underneath. A band says the **colour**, with a dot in it, because the colour is what you pick up.

**And the line underneath stops repeating it.** The grey plan line on the runner card drops the weight entirely when the big card is showing — including the ramp's `25 → 32`, which is a range where a single instruction belongs. The Plan and preview screens keep the full line: there you are reading the shape of the session, not lifting.

### 18w. What angle the bench goes to

`ExerciseDef.benchAngle` — degrees, `0` flat, negative decline, `90` upright — and the runner says it in words on the card and on the rest screen before you walk over: **🪑 Bench: incline 30°**. The adjustable bench has a dozen holes and 30° is a different exercise from 45°, which made it exactly the kind of thing that was buried mid-sentence in `how` and read on precisely none of the sessions where it mattered. Set it in Gym → Gear → tap the exercise → **Backrest angle**; tapping the angle already set clears it, because a step-up uses the bench as a box and has no angle worth saying.

### 18x. Gear that weighs what it weighs

A kettlebell is not a ladder. The app had only two kinds of load — the dumbbell's notches and the bands' four colours (§18d) — so a 37.5 lb kettlebell was snapped onto the nearest dumbbell rung and **three sessions of swings were logged at 35.5 lb**, a weight that does not exist in this basement.

So a piece of equipment can carry its own weight: `Equipment.weightLb`. When an exercise uses **exactly one** piece of gear that has it, that number **is** the load — `fixedLoad()` — and three things stop happening:

- **no suggestion.** The per-exercise memory (§18d) isn't consulted; there is nothing to progress towards and nothing to nudge up or down. What changes the load is buying plates, and that is a Gear edit.
- **no ramp-in.** Neither the first-two-moves de-load (§18e) nor a block's within-exercise ramp: the kettlebell is the kettlebell on set one and on set three.
- **no stepper.** The runner shows the number locked — *🏋 46 lb · the gear weighs what it weighs* — instead of ± walking notches the thing does not have.

Two pieces of weighted gear in one movement is ambiguous, so it declines to answer and the normal suggestion takes over. Set it in Gym → Gear → the **weighs __ lb** box on the equipment row; blank means adjustable, which is what the dumbbells and the bands stay.

**The kettlebell went 37.5 → 46 lb on 2026-09-16** (plates added). Old sessions keep the numbers they were logged with — that is what was lifted, wrong rounding and all.

### 18y. Focus mode — two numbers, and a switch for everything else

The runner had grown into an essay. On the set screen: the animation, the name, the plan line, the per-side banner, the bench angle, the max-hold banner, the `how` paragraph, the muscle figure, the rep-range aim, the ramp, the `why`, the demo credit, the set pills, the load card. On the rest screen: the clock, the animation, a paragraph explaining where the rest number came from, the up-next line, the load change, the whole brief for the next movement, and the pickleball card. All of it true, none of it readable standing over a rack without glasses.

**Four things are always on screen, in both screens, at a size you can read from standing:**

- the **name** of the exercise,
- the **▶️ video button** (§18n),
- the **weight** for the current or next set,
- the **reps** it wants.

The weight and the reps share one gold card — two cells, a hairline between them, **52px** each (§18v used to give the weight a card of its own and leave the reps at 12px in its header). It is on the set screen for every exercise, loaded or not: bodyweight work drops the weight cell and the reps get the card. It is on the **rest** screen too, showing what NEXT starts — another set of this one, or the first set of the movement you should be walking to. A band still says its **colour** with a dot; a per-side load still says *on EACH side · 64 lb total*; a max hold (§18t) says **MAX** where the number would be.

**👁 More / 🙈 Less** sits in the runner header next to 🏁 Finish. Focus mode is **ON by default** and stored on the profile (`gym.focusMode`, read as `!== false`, so a profile saved before it existed is focused). Off, every card comes back exactly as it was.

**What focus mode hides:** the animation, the grey plan line, the whole brief (`how`, the muscle figure, the aim line, the ramp line, the `why`), the demo caption, the set pills, the warm-up explainer, and on the rest screen the up-next line, the source-of-the-number paragraph, the next movement's brief and the pickleball card (§18s).

**What it never hides, because these are instructions and not prose:** the load change (§18v — *⬆️ HEAVIER NEXT SET*), and a one-line chip row of the facts that change what your hands do — **🪑 incline 30°** (§18w), **↔️ one side at a time** / **both sides**, **⚖️ that weight EACH side**, **⏳ max hold — no target**, **🏁 max test**. Every button is untouched: nothing you can press moved or disappeared.

### 18z. How long it really takes — the honest estimate

**The estimate was a third short, every time, and the reason was never the exercises.** The planner could always add up a session: learned seconds per set (§18d), the rest it prescribes, twenty seconds to walk over. Across the 19 block sessions Diogo had *finished* by 2026-09-25 it predicted an average **1.37× short** — 18 of the 19 ran over, and the last one built said 35 minutes and took 57. Picking "30 min" and finishing at 45 is not a session that went badly; it is a number that was never true.

**Three things go missing, and only one of them is about exercises:**

| | What the model says | What the clock says |
|---|---|---|
| the **work** | learned seconds per set | ~1.26× that — the pace lags a heavy day, and the formula behind it (`reps × 3.5 s`) is half the measured 6.6 s/rep |
| the **rest** | what `restFor` *offers* you | ~1.31× that — you take the rest you need, not the rest on the card |
| **everything else** | 20 s per exercise | **61 s** per exercise (median), 140 s on the recent long sessions — changing the dumbbell, reading the card, watching the demo, setting the bench |

The third is the biggest and it is not an exercise at all, which is why no amount of cleverness in the planner was ever going to find it.

**So it is measured, not modelled.** `paceCalibration` (`src/logic/gymPace.ts`) divides each finished session's **wall clock** by what the model predicted for it, and takes the **median of the last 10**. That is the factor, and it multiplies every time estimate in the app. On this profile it is **1.39**, and it cuts the mean error on the same history from **35 % to 14 %**.

- **Completed sessions only.** Every planned set logged, nothing skipped, at least two exercises, a plan worth at least five model-minutes, a wall clock between one minute and four hours. A session you walked out of halfway ran short for reasons that have nothing to do with how long the work takes, and letting it in would teach the app that its estimates are generous.
- **Median, not mean.** One session with a phone call in the middle of it should drift the number, not rewrite it — and there is one of those in every ten.
- **A window, not all of history.** The block gets heavier and so does the correction. Ten sessions is what it looks at.
- **One number, not three.** Tempting to learn a work multiplier, a rest multiplier and a per-exercise overhead separately, and wrong: twenty noisy sessions cannot support three parameters, and fitting them is fitting the noise. A scalar is what that much evidence buys.
- **Silent until it knows.** Under **3** usable sessions the factor is exactly 1, the raw model is shown, and the card says it has no history to correct itself with yet. It is clamped to **0.75–2.5** — a sanity band, not a thumb on the scale.

**Where it lands.** Everywhere a length is claimed, so no two screens can disagree: the ⏱ chip on the preview, `session.minutes` (hence the `⏳ left of N min` countdown, §18c-1), the three length buttons on the Train card (§18m), the plan-change modal's before → after, and **the budget the off-programme planner fills** — asking for 30 minutes now deflates the budget by the factor and picks 4 movements instead of 5, so "30 minutes" buys thirty minutes instead of forty-one.

**And it shows its working.** The preview card says the factor, how many sessions it came from, and what it covers, plus the **middle half** of those sessions as a range (`usually 44–56`). A median promises that half the time you go over; saying so out loud is cheaper than being wrong twice and never being believed again. An estimate you cannot audit is a number you stop reading.

**The report's "planned" line was the same lie, smaller.** *time working: 32:36, planned 7:32* compared the clock against `reps × 3.5 s` — a formula the session was not planned from and never had been. It now reads the same learned pace the estimate uses (`plannedSetSeconds`), so the two can never disagree. It remains **information, never a score** (§18c-3): the grade's only clock is rest.

### 18aa. The watch (`android/wear`) — a second pair of hands, not a second brain

**The phone is for starting a session, reordering it and watching the demo videos. Everything from the first set to the last one happens on the wrist.** A Pixel Watch 3 runs the workout: what is next, what goes on the bar, how many, what angle the bench is at, **✓ DONE**, **⏭ skip rest**, **▶ START** on a hold, ± on the two numbers reality argues with — and **the end of the session**.

**It is a client, not a remote control.** The watch reads and writes `profiles/diogo` itself, exactly as a second browser tab already could — no command channel, no phone app relaying anything, **no requirement that the phone be awake**. Put the phone in your pocket with a podcast on; the watch does not care. Put the watch on the charger flat; the phone picks the session up mid-set, which it has always been able to do.

**That works because "where am I?" was never state — it was always derivable.** `src/logic/gymLive.ts` (`livePosition`) says it once: the first exercise still owing sets, the set number from how many are logged, the weight from what you last actually lifted, falling back to what was planned. The React runner used to hold these in `useState` and recompute them after a refresh; they are written down now so the Kotlin has something to **mirror** (`Session.kt`) rather than something to reinvent. The one exception is rest — *"resting until 14:32:05"* cannot be derived from the sets — so the session carries `restUntil`, a **wall-clock instant** rather than a countdown: a device arriving mid-rest computes the same number as the one that started it.

**One driver at a time, and this part is not a nicety.** `commit` writes the WHOLE `gym` object on any change, so two writers is last-write-wins over every session, every block and every exercise memory — a phone waking with a stale copy would silently eat the sets logged on the wrist. So a running session names its `driver`: device, a per-install id, and a heartbeat.

- **30 s heartbeat, 90 s staleness.** A flat watch battery hands the session back on its own; nothing locks you out of your own workout.
- **The guard is in the store, not on the buttons** — `gymLogSet`, `gymUndoSet`, `gymLogRest`, `gymSkip` and the warm-up all refuse when another device holds it. "The phone won't log anything" has to be true of every path in, not just of the controls someone remembered to disable.
- **Both sides can take over**, in one tap, and the watch will not re-claim a session the phone is actively holding — otherwise the phone's button would look broken rather than merely outvoted.
- The phone shows *"⌚ Your watch has this one"* and stays live and readable throughout. It is not an error screen.

**And the phone goes quiet.** While the watch holds the session, the phone's gym alerts are muted (`setGymHandedOff`) — two devices beeping is one device interrupting a podcast. It is deliberately a separate flag from the app-wide sound setting, which is the user's and not something a watch gets to rewrite. The watch buzzes *and* beeps for the same events the phone would: a set logged, ten seconds of rest left, rest over, a hold passing its target.

**Reads are typed; writes are not.** A snapshot is parsed into a read-only view for drawing, but every write starts from the raw map that came off the wire, changes the two or three keys it means to, and puts it back. Deserialising into Kotlin classes and writing *those* back would drop every field the watch does not model — `how`, `why`, `ladder`, `warmup`, the demo, the block ids — and the phone would never know what it lost.

**The last set does not get a rest.** Rest is the gap *between* two pieces of work, and there is no gap after the final set of the final exercise. The website has always known that (`moreHere || !isLast`); the watch started a countdown anyway, so the end of a workout was a screen asking you to wait sixty seconds for nothing. `logSet` now only arms `restUntil` when something is still owed.

**One number at a time, on a screen of its own.** The reps and the weight were always tappable, which on a 45 mm watch nobody can see — so before a set starts there is a **✎ reps** button (and **✎ weight** on a loaded move) that says so out loud, and it opens a **full screen**: what it belongs to, the number, and − / + big enough to press with a thumb under a dumbbell. **✕ cancel puts back what was prescribed**, because on a wrist an edit you did not mean is one bump away. Both buttons disappear once the clock is running: mid-set is not when you re-plan the set. A hold steps in **fives** — nobody has ever wanted a 31-second plank.

**🏁 Finishing is the watch's job now, and it still isn't a second brain.** When nothing is owed, the watch writes the one fact it honestly knows — `status: 'done'`, the instant, and `finishedBy: 'watch'` — and hands the driver back. It does **not** compute Berries, the grade, the records, the rep and hold ladders or the block rotation: that is `gymFinish`, the most carefully-argued three hundred lines in the app, and a second implementation of it in Kotlin would be wrong within a month.

So the website banks it the first time you open the Gym afterwards — no stars asked, no button pressed, the report simply sitting there with a line saying where it came from. In the meantime the Body map is already correct, because a session carrying `finishedAt` stops counting as work happening right now (§18t); and `gymFinish` **keeps that timestamp** rather than stamping its own, or an hour in a pocket would be logged as an hour of training.

**Then it closes itself.** Standing in the basement with a finished workout, the right amount of watch UI is none. The done screen counts **ten seconds** out loud and calls `finishAndRemoveTask()` — long enough to read the line, long enough to press **Stay open**, which cancels the countdown for good rather than deferring it. The session is banked on arrival, not at zero: a watch that dies in those ten seconds has still ended the workout.

**The phone follows, and the phone notices when it is over.** Two bugs, one cause: `idx` — which exercise the runner is looking at — is local state, because normally this device is the one advancing it. Hand the session to the wrist and *nothing* advances it. The watch logged three sets of Hollow Hold and the phone sat on the same card counting them up, reading **“set 4 of 3”**; and the "last set logged → finish card" path is in the phone's own log handler, so a workout finished on the wrist left the phone in the runner for ever. So while another device is driving, the runner **mirrors `livePosition`** instead of remembering, and the test for *the session is over* is the derived one — nothing left owing — which is true whichever device did the work. That is deliberately a **second route** to the finish: `status: 'done'` arriving is the normal one, and this one still fires if a flat battery means that write never lands.

**What stays on the phone.** Building and starting a session, reordering, swapping and skipping exercises, the videos, and reading the report. The watch is everything from ▶ to 🏁.

Build and install: `android/README-wear.md`. The watch has no USB data port, so it pairs over Wi-Fi (`adb pair` / `adb connect`).

### 18ab. 🍿 Exercise snacks — ten minutes at lunch (`/gym/snack`)

The idea is Huberman's *exercise snacks*: a short, hard, self-contained bout of **one thing**, taken between other things, rather than a workout you had to clear an hour for. Lunch is forty minutes and a training session is not going to fit in it; ten minutes of abs is, and ten minutes done four times a week beats an hour nobody scheduled.

**It is not a second engine, and there must never be one.** A snack builds an ordinary `GymSession` in the ordinary `gym.active` slot and runs through the ordinary runner — so it gets the animation, the ▶ YouTube link (§18n), the rest clock, the 15 s setup, the records (§18p), the grade (§18c-3), the Berries and the streak for free, and the watch drives it without knowing what a snack is. Only the **picking** is different, and the picking is `src/logic/gymSnack.ts`.

**Three routines**, each one theme done three or four ways:

| | | |
|---|---|---|
| 🧱 **Abs** | dead bug · reverse crunch · hollow hold · side plank | the core, two that move and two that don't |
| 🫸 **Push-ups** | push-up · wide · diamond · push-up hold | one movement moved around the chest |
| 🐍 **Roman chair** | back extension · back extension hold · glute bridge · bird dog | the lower back and glutes that keep you on court |

Adding a fourth is **one entry in `SNACKS`** — the tab, the recommendation, the planner and the report all read that list.

**The rules the routines live by.**

1. **Bodyweight only**, for now. So progression is **reps** (§18d): `repPlanFor` climbs the ask one rep at a time inside the written range and then spreads it over more sets, the identical ladder a block slot uses. A hold climbs in **seconds** the same way. Ten push-up snacks in a row walk `8 8 8` to `11 11 11` on their own.
2. **The list is fixed**, like a block's. Drop a slot for today, reorder it, or 🔄 swap it for something that does the same job — never "here is a different exercise". A push-up snack that hands you a lateral raise is not a push-up snack, so `isFixedSession()` covers both.
3. **The lower-back rule is not a preference.** A block slot bypasses `avoidBackLoad` by design (§18g); a snack routine ships in code and still filters `backRisk`, because a routine nobody edited is not a decision anybody made.
4. **Fifteen minutes is the ceiling.** Rest is capped at **45 s** whatever your history says — a snack is meant to be dense — and if the routine grows past the cap the **tail** comes off (`fitToSnack`), never the movement the snack is named for. Never below two movements.

**It feeds the Body map, and the Body map feeds it back.** A finished snack is a logged session, so its effort splits across the muscles (§18t) exactly like any other work and tonight's session already knows about it. Running the other way, the tab ranks the three routines on the **same `partRecovery` rows the Body tab draws** — weighted by where each routine's work actually goes, so a fried core does not bury the push-up snack — plus how long since you last did that one, capped at ten days so novelty can't outrank a rested muscle forever.

**⭐ Recommended is a label, not a gate.** The top-ranked routine wears it and every card says *why* in one sentence, naming the part that is actually holding it up rather than the part it mostly trains — those are different questions, and "your core is 4 % back, but it is a small part of this one" is the useful answer on a push-up day. Every routine stays tappable, in any order, whatever the map says. The app's job is to have an opinion and show its working, not to lock a door at 12:40 on a Tuesday.

**It never moves the training block.** No `blockId`, so the rotation cursor does not advance and S*n* is still waiting for you. It does pay Berries, does extend the streak, and does count towards your totals — it is real training.

**Starting it is the phone's job.** The watch (a client on `gym.active`, not a remote control) shows *"start it on your phone"* until there is a session, then drives it set by set — which is exactly the snack loop: pick the routine at your desk, put the phone down, do the ten minutes off your wrist.

**Six movements were added to the catalog for this**: Wide Push-ups, Diamond Push-ups, Push-up Hold, Hollow Hold, Reverse Crunch, Back Extension Hold. All six have a YouTube demonstration; five have an animation (the free libraries have no hollow hold — it keeps its 🌙 and its video).

## 19. Essays — "the red pen" (the ✍️ Essays app)

Ben writes essays; Diogo runs the desk. The AI does the reading and the marking, but it **never writes for him** and it **never has the last word** — every note is Diogo's to keep, reword or bin, and the grade only happens once Diogo says everything is fixed.

Code: `src/logic/essay.ts` (rules, grades, mark-up), `src/logic/essayAi.ts` (the four AI calls), `src/logic/openrouter.ts` (shared with the Gym coach), `src/screens/EssayScreen.tsx` + `src/components/essay/*` (the red pen is `FocusReview.tsx`), push in `functions/index.js` (`onEssaysWrite`).

### 19a. Who is writing

Born 2014, TCDSB (Toronto Catholic District School Board), Ontario. Every prompt carries that: the school grade is **derived from today's date** (it rolls over each September, so it is right next year without an edit), topics have to fit the Ontario curriculum and be fine for a Catholic school, and spelling is **Canadian English** (colour, favourite, centre).

### 19b. Data

| Where | What |
|---|---|
| `app/essays` (shared) | `topics[]` (the curated list), `essays[]` (every essay, capped at 40), `words[]` (the word bank, capped at 300) and `wordTests[]` (the last 40 sittings). Both crewmates read it live: an enabled topic appears on Ben's list, a submission appears on Diogo's desk. Each essay also carries `lastCheckAt`, which is what the five-minute resend cooldown is measured from. |
| `app/aiConfig` (shared) | The same OpenRouter key and model as the Gym coach (§18b). One key, one spend cap. |
| `profiles/{id}.economy` | Where the Berries land when an essay is graded. |

Last-write-wins on one doc is safe here for the same reason it is on the duel board: at any moment exactly one side is holding the essay.

### 19c. Topics — offered, judged, never repeated

1. Diogo taps **🤖 Ask for 6 ideas** (optionally steering it: "something about hockey").
2. Every idea he sees is judged: **✓ Keep** or **✕ Never again**. Both answers are stored, and **both lists are sent to the AI as "never offer these again"** — that is the whole reason batch ten is still worth reading.
3. A kept topic has a **switch**: Ben only ever sees the enabled ones. Dropping a topic hides it *and* records it as a rejection, so it can't come back through the front door.
4. Diogo can write topics by hand, and set each topic's **word target** (default 150).
5. **A topic is written once, then it's spent.** The moment an essay is graded the topic drops off Ben's list for good — being offered "✍️ Write this one" under the essay he just got a grade for reads as the app not having noticed he did it. The topic itself carries who has written it (`writtenBy`), not just the essay list, because that list is capped at 40 and a topic must not come back from the dead when his history rolls over. Deleting an unfinished draft *does* put the topic back; that is the one case where he hasn't written it. On Diogo's Topics tab a spent topic stays visible with a **✅ written** chip instead of its switch, and stops counting towards *"N open"* — a topic that vanishes with no explanation is worse than one that says what happened.

#### 19c-1. Ben suggests a topic — Diogo approves it

A topic he picked himself is the one he'll actually want to write, so the road in exists — it just goes past Dad.

1. Ben has his own **💡 Ideas** tab (its own tab, not a corner of the Write screen, so it's still reachable while an essay is in flight — which is exactly when the next idea turns up). Title, optionally why he wants it and a subject, then **📨 Send it to Dad**. Plain keyboard: a topic title is never marked or graded, so §19d's no-autocorrect rule doesn't apply to it.
2. The ask lands in the same `topics[]` list as everything else with status **`suggested`**, `source: 'kid'`, and who asked. Two consequences, both deliberate: the AI is told never to offer that title (it's already on the list), and **nothing appears on Ben's Write list** — `suggested` is inert until it's answered.
3. **Three asks may be waiting at once.** Not a punishment: a queue of thirty is how a good idea turns into something nobody answers. A duplicate title is refused on the spot.
4. Diogo's **Topics** tab shows his asks **first**, above everything else — they're the only thing on that screen someone is waiting on. **✓ Approve** → the topic becomes `kept` + enabled and **joins the normal flow exactly as if Diogo had written it** (same word target, same switch, same everything, with a chip saying whose idea it was). **✕ Turn down** → `rejected`, which also means the AI is told never to offer it.
5. **The answer always comes back.** Ben gets a push and a home-screen banner either way, and the Ideas tab keeps every ask he ever sent with what happened to it. An ask nobody answers is worse than no ask at all.

### 19d. Writing — our own keyboard

Every field in the editor is `inputMode="none"` with spellcheck, autocorrect and autocapitalise off, so **the Android keyboard never opens** and `<PenKeyboard>` is what he types on. This is not decoration: a keyboard that silently fixes "definately" means he never finds out he can't spell it, and an essay is exactly where that is supposed to be found out. The layout is the **standard US phone layout** key for key (letters / `?123` / `#+=`, shift with a double-tap caps lock), so nothing learned here has to be unlearned on a real keyboard. There are no word suggestions.

The editor gives him a **title** and one box per paragraph, plus **➕ Add paragraph** — a new paragraph is a deliberate button press, never an accidental Enter. A live word counter runs against the topic's target. The draft autosaves about a second behind his typing, so closing the app costs a sentence, never the essay. One essay at a time.

### 19e. The loop

1. **Hand it in — and the app checks its own rules before anyone else sees it** (§19e-4). Capitals, spacing, "I", stray articles: if any of those are open, the essay does not move. It comes straight back to Ben, instantly and for free, saying in as many words that *nobody has read it yet*. Only once the rules are clean does Diogo get a push and a banner.
2. **The same rules keep running** (§19e-2) — on every hand-in and every time the desk opens the essay. The AI never has to be asked about them.
3. **🤖 Mark it up — mechanics only.** The AI proofreads for exactly three things: **spelling**, **punctuation**, and **capital letters** (a lowercase "i", a sentence starting small, a name without its capital). It is told explicitly to say nothing about ideas, structure or clarity. Each note carries the **exact quote** to mark — quotes, not offsets, so a note survives him editing the sentence around it. A quote that doesn't match anything is simply not marked; the note still shows. "It found nothing" is a real answer and is said out loud, so it can't be mistaken for "it never ran".
4. **Everything about the writing itself is Diogo's, by hand** (§19e-1). Judging whether a 12-year-old's argument holds up is not a job for a cheap model, and pretending otherwise produces confident nonsense.
5. **Diogo has the last word on the machine's notes too**: ✏️ **Edit** (reword it — Ben reads exactly what Diogo wrote) or ✕ **Disagree** (it disappears; Ben never sees it).
6. **📬 Send the notes back** → **Phase 2** on Ben's side: a push, then his own text with the problems **marked where they are**. There is one view and it is the marked-up essay: he taps a circle and fixes that bit in a sheet (§19e-5). He fixes them himself.
7. **He sends it again — and the app closes what he fixed, by itself** (§19e-2). No button, no AI call: the app looks for the flagged text and, when it is gone, the note is done. **Diogo never reviews spelling.** For the leftovers, **🔁 Check his fixes** asks the AI for a verdict per note with a one-line reason.
8. **Round again, or grade.** The loop repeats until no note is open.

**🔎 Go to it.** Every note that still has something to point at carries a button that scrolls the essay back into view and pulses the mark for three seconds. A note naming a word is useless if finding that word across four paragraphs is the reader's problem.

**Two lists, not one.** The desk separates **🤖 the machine's marks** (spelling, punctuation, capitals — found by the AI, closed by the app, there only to be read or binned) from **✍️ my notes** (Diogo's own, with the full keep/reword/close controls). Sorted marks collapse behind a "show the N he already sorted" toggle, so the list is never a pile of things already dealt with. Writing a note of his own is one button away — 🖍️ **Mark it by hand**, which is the Red pen tab (§19e-1).

**It never hands him the answer.** A note is a *tip*, not a correction: point at the part of the word that's wrong, name the rule ("this one follows i-before-e"), or tell him what to do ("say it out loud slowly — one sound isn't written"). The prompt bans the corrected word four different ways, including spelling it out letter by letter, and **the app checks the output anyway**: any note containing the correct spelling is thrown away and replaced with a generic tip. One leak undoes the exercise — he only has to be handed a word once to stop working it out — and a blander note is a far smaller loss than a free answer. The same scrub runs on the fix-check verdicts. Canadian spellings are explicitly correct and never flagged.

#### 19e-1. Marking by hand — the 🖍️ Red pen (its own tab)

A hand-written note used to mean retyping his sentence into a text box character for character — and a quote that doesn't match exactly never gets marked, so the fiddliest part of reviewing was also the part most likely to fail silently. Instead: **tap the first word, then tap the last word**. The same word twice is a one-word note. A 📌 button takes the whole paragraph. The quote is sliced straight out of his text, so it always matches.

**It is a mode, not a corner of the desk** — `/essay/pen`, its own tab next to Desk. Reviewing by hand is the one thing on that screen that wants the whole screen, and it is built to be fast:

- **The text never leaves.** Nothing here navigates anywhere. The note form arrives as a **sheet from the bottom**, over his essay rather than instead of it; writing the note and closing it leaves you looking at the same paragraph with the new mark on it, ready for the next one.
- **Every mark already on the essay is visible while marking** — the AI's, the app's rules', and Diogo's own, in their issue colour. That is the whole point: knowing what has already been said is what stops the same thing being said twice.
- **Tapping an existing mark opens it** instead of starting a selection: what it says, who raised it, and the usual last word — ✏️ reword it, ✕ disagree, ✓ he fixed it, 🔎 find it. A tap anywhere else starts a new note, so one gesture does both jobs without a mode switch.
- **…and that popup can hand the words back**: ✍️ **New note here** closes it and makes the word he tapped the start of a fresh selection. One set of words can have two things wrong with it, and a mark he has already sorted must not lock those words up for good — otherwise the second problem in the same sentence is unmarkable.
- **A selection that lands on words that are already marked says so**, right in the form, above the box.
- The kind of problem is a **row of chips**, one tap, not a dropdown.
- **The written note is optional.** A circled word tagged 🔤 Spelling has already said what is wrong; making Diogo type "spelling" underneath it is a toll on the marks that need no words, and a toll paid often enough gets marks skipped. Leave the box empty and the note reads as the chip's own standard sentence ("Spelling — fix this word."), so Ben still gets a sentence to read on the fix sheet. Typing something replaces it.
- **The desk and the red pen hold the same essay.** Opening one on the Desk and stepping across to the pen keeps it; the pen's own list is only there for a cold start (a bookmark straight to `/essay/pen`).

**The marking is proportional.** A single word gets the teacher's red circle. A phrase gets a **quiet tinted underline** instead — ringing half a sentence reads as "all of this is wrong", which is both untrue and crushing.

#### 19e-1a. Rounds — what he changed, and what it looked like before

Round five reads exactly like round four: three hundred identical words, two of them different. Re-reading the whole essay to find the two is how reviewing stops happening — so the app finds them.

- **Every hand-in is snapshotted** (`essay.versions`, one per round, taken at submit). This already existed for the AI fix-check; the red pen now reads it too.
- **What he changed since the last hand-in is painted red** in the red pen, on by default, with a count — *🔴 4 words changed* — and a 🔎 that jumps to the first one. The diff is **word-level** (longest common subsequence over words) and compares the exact word, punctuation included: `again` → `again.` is precisely the fix that is otherwise invisible. Deletions are not painted — the reviewer is reading the text that exists, and a marker where a word used to be helps nobody.
- **Paragraphs are matched by position.** He rewrites in place and adds at the end, so this is right nearly always, and wrong in the safe direction when it isn't: a whole paragraph shown as new.
- **Earlier rounds can be read back** — ◀ / ▶ across the rounds, each one showing that draft with **the notes it got on that round**, and its own changes painted against the round before it. An old round is **read-only**: no tapping, no new marks, no 📌. History is not a place to leave notes.
- **Approval bins the history.** On 🏅 grade, `versions` is emptied: the snapshots existed to answer "what did he change?" while the loop was running, the loop has stopped, and every old draft is dead weight in a doc both crewmates sync live. The final essay is what's kept.

#### 19e-2. The rules that need no AI (`src/logic/proofreader.ts`)

"A sentence starts with a capital letter" and "the word I is always a capital" are not judgement calls. Waiting on a language model to notice them costs money, takes a minute, and sometimes just misses one — so the app decides them itself: instantly, offline, every time, free. These notes appear the moment he hands in, and again whenever the desk opens the essay; they carry a **📏 rule** chip so it's clear they're a rule, not an opinion.

| Rule | Catches |
|---|---|
| `lone-i` · `lone-i-contraction` | `i` and `i'm` / `i've` / `i'll` as lowercase |
| `sentence-capital` | a paragraph or a sentence starting lowercase (abbreviations like "Mr." excluded) |
| `space-after-punct` · `space-before-punct` | `inside.Everytime`, `also,make`, `roblox .` |
| `double-punct` | `!!`, `,,` |
| `end-stop` | a paragraph that never finishes its last sentence |
| `a-an` · `double-article` | "a app"; "a another" (which needs a word *deleted*, so it gets its own advice) |
| `repeated-word` | "the the" |
| `apostrophe` | `dont`, `didnt`, `thats`, `im`… — squashed contractions with no other meaning |

**Two spaces between words is deliberately not a rule.** It is invisible on the page, a phone keyboard puts one there by itself, and circling it spends Ben's attention on something no reader will ever notice.

**One note per rule per paragraph**, carrying the count ("there are 4 in this paragraph"), because a note is only useful while it still has something to point at — the mark simply moves to the next one as he fixes them. Rules must be **near-certain**: anything ambiguous ("a" before a `u`, a lowercase word after a comma) is deliberately left out rather than guessed at, since a false positive costs the reviewer a tap.

**The rules own their notes, and one pass keeps all three ends true** (`syncRuleNotes`): a rule that no longer fires **closes its note**, a rule that still fires **has its note's quote refreshed** so the mark moves on to the next offender, and a rule firing with no open note **gets one**. Closing on "does the rule still fire?" rather than "is the quoted text still there?" matters: fixing the one lowercase sentence-start a note pointed at used to leave that note open if any other paragraph happened to contain the same word — and with §19e-4 a note stuck open like that would be a locked door. Wording Diogo rewrote by hand is never overwritten: the rule owns the mark, the human owns the words.

**Disagreeing with a rule note settles it for good** (`dismissed`) rather than deleting it — the rules re-run on every open, so a deleted one would be back within the second. It is also the escape hatch from §19e-4: a rule that is somehow wrong about his text is one tap from being out of his way.

`scripts/essay-proofread.mts` runs the same rules over Firestore for essays written before the rules existed (`--write` to save; dry run by default). It imports `src/logic/proofreader.ts` directly, so there is no second copy to drift.

#### 19e-3. Closing a note without asking anyone

**The app settles the machine's notes itself, for free.** The test is deliberately literal: the flagged text is *gone from the paragraph it was flagged in* (whole-word — "realy" is not found inside "really"), and where the right spelling is known, it is *now present*.

**Scoped to that paragraph, because the marking is.** Checking the whole essay instead left a note open because the same slip appeared somewhere the note wasn't about — so the reviewer saw two notes and one circle. The invariant is: **an open machine note always has a visible mark**, and a note with nothing left to point at is done. A word he changed into a **different** wrong spelling therefore stays open, which is correct — he hasn't fixed it. Only the AI's own mechanical notes are eligible; a note Diogo wrote by hand is Diogo's to close. This runs when he sends, and again whenever Diogo opens the essay, so a stale list heals itself on sight.

**Whole-word matching is not a nicety.** A note quoting the single letter "i" once matched the **i inside "life"**, so the app drew a red circle around a perfectly good word and told a 12-year-old to fix it. Quotes only match where their own edges are letters butting against non-letters.

**An apostrophe counts as part of a word only when it sits between two letters.** Inside "that's" it is word glue; at either edge ("'s", "friends'") it isn't. Both halves of that rule are paid for. Treating an apostrophe as *never* part of a word let a quote start in the middle of one: the AI flagged the missing apostrophe in "thats roblox" with the quote `s roblox`, and once he fixed it to "that's roblox" that quote **still matched** — "s" looked like a word of its own. The note could never close, so a problem he had already fixed stayed circled forever and the essay could never be graded. Treating it as *always* part of a word breaks the other end, where a quote legitimately begins or ends against one.

**Then, and only then, the spelling gate.** If words are *still* misspelled after the free pass, his send button spends an AI call to check, and refuses to pass the essay on while any spelling note stands. He is told how many are wrong and pointed back at the marks — never told what the words should be. That call **locks the button for five minutes**: it costs real money, and "send" is otherwise a free spellchecker to mash. The button counts the wait down and says why. Most rounds never reach this point, and cost nothing. Diogo's own check button has no limit.

#### 19e-4. The rules gate — the app reads it before anybody else does

**Nothing leaves Ben's hands while the app's own rules have something open.** His send button — the very first hand-in included — runs §19e-2 before it runs anything else, and if the rules find something, the essay does not move: no push to Diogo, no AI call, no round number. It comes straight back to him.

The reasoning is the same as the rules' own: a missing capital has a right answer, so paying a model to find it and making a person carry it to the desk is absurd — and hearing about it two days later teaches nothing. It is also cheaper on the one resource that actually runs out, which is Diogo's evenings.

- **He is told plainly that this is not the review.** "Nobody has read your essay yet. This is just the app checking the rules that always have the same answer — capital letters, spaces, full stops. Fix these, send it again, and *then* it gets read properly." The word "review" is kept for the thing a person does.
- **The list is live, off the text in front of him** — not the saved copy. It shrinks as he types, and turns into "✅ All tidy — send it now" when it empties. That makes it feel like a spellchecker rather than a rejection.
- **Each item also sits under the box it belongs to**, so "paragraph 3" never has to be worked out.
- **Free, instant, offline, and unlimited.** There is no cooldown on it, because there is nothing to spend.
- **The escape hatch is Diogo's** — a rule note he disagrees with is `dismissed` and never blocks again (§19e-2).
- **In phase 2 the gate is a flash, not a wall.** When a send is turned back by the rules on the marked-up essay, the circles the app raised **pulse for five seconds**, and the first of them is scrolled into view — a mark pulsing below the fold is the same as no mark at all. That is the whole announcement. Then the page goes quiet and the circles speak for themselves. A banner that stayed up for the rest of the round only added noise to a page already covered in notes.

Because rule notes are raised before anyone has read the essay, **they don't count as "it has been marked"**: an essay carrying nothing but rule notes cannot be sent back or graded, and the desk says so.

#### 19e-5. Fixing it — one mark at a time (the writer's sheet)

**There is no "edit the whole essay" view in phase 2.** There was — a 📝 Fix it tab holding the full editor with the notes listed under each paragraph — and it was the worst screen in the app: four paragraphs, a pile of notes, and finding the words each note was about was *his* problem. That is exactly the step a 12-year-old abandons.

What replaces it: **his marked-up essay is the screen**, and every fix starts by tapping the thing that is circled.

- **The sheet opens over his text**, the same way the red pen's does, and it holds one note: what was said, the words it points at, a **Before** panel, and the box he types in. The box *is* the after — a third panel echoing his own typing back at him is a copy of the thing he is already looking at.
- **How much he gets to edit depends on what is wrong** (`editWindow`). A **spelling** or a **missing capital** opens **the word alone** — those have one right answer inside one word, and handing him the sentence invites him to rewrite around the problem instead of solving it. Everything else (clarity, punctuation, an idea that needs work) opens **the sentence the mark sits in**, capped at ten words either side: "hard to follow" on three words is almost never fixable inside those three words, and the words on either side usually have to move too.
- **Only the marked slice is spliced back in.** The rest of the paragraph cannot be touched from here, so a round of fixes can't quietly become a rewrite.
- **It is the same no-autocorrect keyboard** as the editor (§19d). A sheet that let Android's keyboard fix his spelling would undo the entire exercise.
- **Saving is immediate**, not the one-second autosave: he pressed a button that says save, and the marks that redraw underneath have to be about text that is actually written down. The app then re-reads it for free — a machine note whose problem has gone closes itself (§19e-3) and the built-in rules re-run over the new sentence.
- **A note a person wrote is closed by the save**, because nothing can check "is it clearer now?" by itself, and Diogo sees the change next round anyway.
- **A note with nothing left to circle gets a card of its own** under the essay, with a ✓ *I've sorted this*. Otherwise a note whose words he had already rewritten would vanish off the screen while still counting against him.
- **A sorted mark leaves the page.** Only what is still to do stays circled on his copy (⭐ praise stays too). A settled note used to hang around as a dashed circle it was pointless to tap, and by round three the essay was more old circles than new ones — the one thing left to fix was impossible to spot. It also cost the §19e-4 flash: where two notes' quotes overlap, the mark goes to whichever comes first in the list, so a settled note could quietly steal the circle off an open one. The count and the progress bar still remember them; Diogo's red pen still shows them all.
- **⭐ praise does not reopen on tap.** It is there to be read.
- **A progress bar counts what's sorted**, and the send button says what it is for: *🤖 Check my fixes (3 still circled)* while anything is open, *📬 Send it back to Dad* once nothing is. It is never disabled by the count — a spelling he has re-broken would otherwise be a locked door, and the spelling gate (§19e-3) is the thing that decides whether it moves.

### 19f. The word bank — "My Words" (the 🔤 tab)

**Every word he misspells is kept forever.** A word he got wrong once is a word he will get wrong again, and a spelling list made entirely of *his* mistakes beats any list off the internet.

When the proofreader flags a misspelling it also returns, in fields **he never sees**, the correct spelling and six plausible wrong ones — a doubled letter, two letters swapped, a missing vowel, ie/ei reversed. (If it returns too few, the app generates the near-misses itself with the same rules, so a lazy answer still makes a real question.) That becomes one multiple-choice question: **"Which one is spelled right?"**

- **Both pens fill the bank.** A misspelling the AI proofreader catches goes in with its correction attached. A word **Diogo circles by hand** as a spelling note goes in too: the note itself only carries the wrong word, so the app makes one small AI call in the background to fetch the right spelling and the near-misses. That call is silent and never blocks the marking — if there is no key, or the model doesn't answer, the note still stands and only the bank entry is missed.
- **The list never closes.** New words join it after every review; nothing is ever retired.
- **A repeat is counted, not ignored.** Misspelling a word that is already in the bank raises its **miss count** instead of adding a duplicate — and it stops being "nailed", so it can pay again. The count is what weights the practice draw: a word missed 4× is drawn 4× as often as one missed once (capped at 5×, so one word can't swallow every round). Diogo's side shows "missed 4×" on the word.
- **🎯 Quick practice** — 5 words, shaky ones first, drawn by miss count, no Berries, no record.
- **🏁 Final test** — every word in his bank, **retakable as often as he likes**.
- **A word pays 🪙 5 the FIRST time he gets it right in a final test, and never again.** That is what makes unlimited retakes safe: the second correct answer for a word is worth zero, so a retake is practice, not a Berry tap.
- **"🆕 4 new words since your last test"** sits on the card — the line that makes the test worth reopening.
- His side shows the word **as he wrote it** (working out the right spelling is the exercise). Diogo's side shows the correct spelling, what he actually typed, and per-word hit rate, and can delete a word.
- Each word belongs to whoever wrote the essay, so the two crewmates never share a list.

### 19g. The grade and the Berries

Once nothing is open, **🏅 Grade it**: a letter from **C- to A+**, plus two sentences written straight to him — what he genuinely did well, and the *one* thing to work on next time. Nothing below C- exists: he only reaches this point after fixing everything he was asked to fix, so the grade measures the writing, not his obedience.

| Grade | A+ | A | A- | B+ | B | B- | C+ | C | C- |
|---|---|---|---|---|---|---|---|---|---|
| 🪙 Berries | 200 | 170 | 150 | 130 | 110 | 95 | 80 | 65 | 50 |

**The table is shown to him before he starts**, on the topic-picking screen — the reward for trying harder has to be visible while he is deciding how hard to try. Calibrated against the rest of the economy (a hard quest pays 35, a Streak Freeze costs 150): an essay is days of work and a review loop, so even the bottom of the scale beats a quest.

**📚 Marked** keeps every graded essay: the letter, the Berries, the feedback, and the whole marked-up copy one tap away.

### 19h. When the model doesn't answer

Somebody is sitting there holding a phone, so the essay desk does **not** use the Gym coach's three-minute patience (§18):

- **60 seconds per model.** A model that hasn't answered in a minute is stuck, not thinking.
- **Then the next model in the queue** (`ESSAY_MODELS` in `src/logic/essayAi.ts`), automatically: **`qwen/qwen3.7-flash` → `z-ai/glm-4.7-flash` → `deepseek/deepseek-v4-flash`**. All cheap Chinese open-weight models on OpenRouter, and all of the "flash" tier on purpose: the job is "read 300 words and answer in small JSON", so what matters is answering fast and cheaply, not leaderboard position — a frontier model would cost 20× for no better marking. A timeout, a dead model id, a rate limit and a garbled reply all mean the same thing — move on.
- **A retired model id is the ordinary case, not an exception.** These ids get withdrawn from OpenRouter without notice, so the queue must survive one going dead — and the 60 seconds is a hard wall on the clock, not a request abort, because a half-read reply that never lands would otherwise hang the whole queue with a spinner that never moves.
- **The desk picks its own models**, deliberately ignoring `aiConfig.model` (which is the Gym coach's choice). Same key, same spend cap; different job, different size, and one having a slow day must not stall the other.
- **The wait is shown, not hidden**: which model is being asked, *model 2 of 3*, and a live countdown of its 60 seconds. A blank minute is indistinguishable from a hang, and the recovery is invisible unless it's said out loud. When the queue moves on, the card also says **why the last one was dropped** — a swap with no reason reads as the app losing interest.
- If the whole queue fails, the error names every model tried — and **nothing is invented**: a review that didn't happen never looks like one that found nothing wrong.

### 19i. Notifications

`onEssaysWrite` pushes to a closed app: Ben when the notes come back, Ben when the grade lands, Ben once (never once per topic) when new topics go up, and Ben when a topic he suggested is answered either way (§19c-1). Diogo is not pushed about essays (§10) — a hand-in or a suggested topic shows on his Essays desk and badge instead. Diffed by id + status, so the autosaving draft — which writes that doc every second while he types — stays silent.

## 20. Roblox bank (the 🎮 Roblox app)

Roblox time is a currency Ben **banks** and then **pays back honestly**. The app holds one number — minutes owed to him — and an append-only log of every movement behind it. Rules live in [src/logic/roblox.ts](src/logic/roblox.ts); the state is `data.roblox` on his own profile, so Dad writes it through `commitFor(KID_ID, …)` like every other grant.

- **Everything is minutes, never "about an hour".** Paying back partially is the entire point: he banks 3h, plays 45 minutes, owes 45 minutes. The balance is shown as `2h 45m`, never as a decimal.
- **Ben's tabs**: **⏳ Bank** (the balance and how to earn more — the app never launches Roblox itself), **🎮 Play** (the pay-back slider), **🧾 Log**. **Dad's tabs**: **🎁 Give time** and the same **🧾 Log** — read against Ben's world, not his own.

### 20a. Time in — three ways, one log

1. **Bought in the shop.** A treasure with `minutes` set (§15) banks that time the moment it's bought, and is marked **paid on the spot** — there is nothing for Dad to hand over, so it never joins the "to settle" list. He may buy **as many as he can afford** and sit on them: seeded as *Roblox 1 hour*, 2 🍇, **no monthly limit**. The minutes field is editable per treasure from the Admin desk → Prizes.
2. **Dad grants it**, with a reason typed in full. The reason is shown to Ben **verbatim** — a grant with no explanation teaches nothing.
3. **An official Roblox top-up** (the real thing, bought through Roblox itself) is logged the same way, tagged 🔗 so the log stays honest about where the time came from.

### 20b. Time out — the slider

One way only: he says how long he played. The **Play** tab is a slider from 0 to his whole balance in **5-minute steps**, with 15/30/45/60/All shortcuts and a confirm step, because a mis-drag must not cost him an hour. Paying back more than he has is refused rather than pushed negative — **the balance never goes below zero**.

### 20c. He hears about it

A grant arrives from Dad's phone, so Ben's app finds it by looking: any unseen `grant`/`official` row raises the celebration modal once, then marks itself seen. `onRobloxBankWrite` covers the closed app, diffing `roblox.entries` **by id** and pushing only rows Dad put there — a purchase Ben made himself, or time he paid back, is never a notification.

## 21. FC Lock (the ⚽ FC Lock app)

The football schedule for this house: the games worth watching, **in Toronto time**, and how many days until the ones we care about. Fixtures, results and badges come from [TheSportsDB](https://www.thesportsdb.com)'s free API (no key, CORS-open) via [src/logic/fclock.ts](src/logic/fclock.ts).

**It is personal, not shared.** Leagues, clubs, watchlist and cached news all live on the logged-in crewmate's own profile (`AppData.fcLock`), written through `commit` like every other profile field. Diogo follows his clubs, Ben follows his, and neither one's ⭐ turns up on the other's phone.

Eight tabs, eight URLs (§1c): **📅 Games** (`/fclock/games`), **▶️ Watch** (`/fclock/watch`), **⏳ Days** (`/fclock/countdown` — the watchlist and the big finals, both counted in days), **📰 News** (`/fclock/news` — stories and transfers, two halves of one desk), **📕 Album** (`/fclock/album`), **🎁 Packs** (`/fclock/packs`), **🤝 Trade** (`/fclock/trade`), **⚽ Teams** (`/fclock/teams`).

The 3v3 game you *play* is **not** here: it moved out to its own app, **⚽ Rivals** in the Games folder (§21j). FC Lock is about real football on television; Rivals is a video game, and they belong on different tiles.

### 21a. Toronto time, always

Kick-offs arrive as UTC and are **only ever displayed in `America/Toronto`**, labelled `ET`. Days are grouped by the Toronto calendar date, and every countdown counts **whole calendar days** — 0 = today, 1 = tomorrow — so a game tonight never reads the same as one tomorrow morning.

### 21b. What we follow

- **Leagues.** A hand-kept roster of competitions (`LEAGUES`), each with its TheSportsDB id. The ones CazéTV usually shows in Brazil carry a **📺 badge** — Champions League, Europa League, Conference League, Brasileirão Série A. CazéTV's rights move season to season and nobody publishes them as data, so **the badge is a hint, never a promise**, and every league can be followed either way.
- **Clubs.** The Teams tab lists **forty clubs, greatest first** (`CLUB_RANKING`) — a hand-kept order read off European Cups, recent titles and the size of the club, each with a one-line reason and a 🥇🥈🥉 for the top three. Tap one to follow it; the badge and id are looked up by name once and remembered, one request at a time so the free API isn't hammered. Anything not on the list is still searchable by name. A followed club brings its fixtures in whatever competition it plays, so a cup run shows up without following the cup.

The **Games** tab merges both, dedupes by match id, sorts by kick-off and groups by day. One request per followed thing, in parallel; a competition that is out of season answers with nothing and must never take the whole schedule down. Everything is cached in `localStorage` for **30 minutes** — the free tier is rate-limited and a schedule that changed a minute ago is not news.

### 21c. The watchlist, and the warning

Tapping ☆ on any game puts it on **your own** watchlist, stored as a **snapshot** (teams, league, kick-off, badges) so the list renders with no network at all. Each entry shows a **countdown in days**.

**A watched game that has already been played raises a warning at the top of the Games tab, with the score.** A game counts as played ~2½ hours after kick-off; the score is then looked up once per game and written back onto the entry. If the result isn't published yet the warning says so rather than inventing one. **Got it** marks the results seen and the warning stands down.

### 21d. News

There is no free football-news API worth wiring up — the good ones cost money, the RSS ones are blocked by CORS in the browser. So the news desk reuses the OpenRouter key the app already holds (`app/aiConfig`, §18/§19) with a **web-search model**, and asks it to go and read today's press for the clubs we follow: **transfers first**, then club news. Every item carries its **source and link**, the model is told never to invent a transfer, fee, quote or date, and the batch is cached on your profile. No key, no news — the tab says so plainly.

**One search a day, and it is a hard cap rather than a cache rule.** A web-search request is the most expensive thing the app does, and 🔄 Get news used to bypass the cache entirely — so the real spend was however many times the button got tapped. It is now disabled once a fetch has succeeded, keyed on the **Toronto calendar date**, so it resets at local midnight rather than 24 hours after you last looked. The button says **✅ Read today** and the line above it says *next one tomorrow*. Deliberately **not** tied to the cache key: changing which clubs you follow still invalidates the cached batch, but it does not buy another search — otherwise the cap is one team-toggle away from meaningless.

### 21e. Cups

Countdowns **in days** to the big European finals and the next national-team tournaments (`TOURNAMENTS`), soonest first, with the three nearest starred games above them. Dates that are announced are exact; a competition whose window is known but whose day isn't is marked `approx` and shown with a **≈** rather than a date we made up.

### 21f. Transfers — the summer window, graded

The **💸 Transfers** tab is the **2026 summer window**: who moved, for how much, and what [ESPN](https://www.espn.com/soccer/story/_/id/48990955/summer-transfer-window-grading-big-signings-mens-soccer) gave each club for the deal.

- **It is a hand-copied dataset, not a feed** ([src/logic/transfers2026.ts](src/logic/transfers2026.ts)). Every row is a move that actually happened, with **the fee exactly as ESPN reported it** (`€125M`, `£75M`, `Free`, `Loan`, `Undisclosed`) and **both letter grades** — the selling club's and the buying club's. A generated transfer would be worse than no tab at all, so nothing here is generated. When the window moves on, the file gets edited and `SOURCE_READ` bumped; the tab links back to the article.
- **Only the very good teams.** Every row has an elite side (`ELITE`) — no third-division business.
- **Your clubs first.** Any move touching a club you follow floats into its own ⭐ section; everything else follows, newest first, twelve at a time behind a **Show all**.
- **Faces.** Each row carries the player's photo, looked up by name from TheSportsDB and cached forever (a face doesn't change); a 👕 stands in for anyone they've never heard of.
- **Tap a row for the player.** A sheet opens with the picture at **190 px**, then **age** (worked out from the birthday, so it's right next year too), position, shirt number, nationality, height, weight, preferred foot, birthday, where they were born, the club they're on the books at, and the write-up. Two calls behind one cache entry — the search finds them, the full record carries the height and the biography — and a player the database has never heard of says so plainly rather than showing an empty card.
- Loans 🔁 and frees 🆓 are marked rather than dressed up as fees, and grades are coloured: A green, B neutral, C/D red.

### 21g. The album (📕), the packs (🎁) and the swaps (🤝)

A Premier League sticker album, built like the real one: **a page per club**, a **shiny foil badge** at the top of it, then the squad. Swipe the page sideways — it slides under the finger and turns when you let go — or use the arrows and the twenty dots. Three URLs: `/fclock/album`, `/fclock/packs`, `/fclock/trade`.

**Every sticker is a real footballer.** The Topps 2026 checklist runs to 561 stickers; we can't name 450 of those players from a source we trust, and a made-up sticker would make the whole album worthless. So the collection is **20 clubs × (1 badge + 10 players) = 220**, each one a real player pulled from TheSportsDB with their real photo, position and shirt number — the free tier's cap of ten players per club is exactly what sets the page size. The checklist is **frozen in localStorage** once fetched, so a sticker you own never turns into a different player behind your back.

**It is the third `CollectionKit` (§15b-2), not a second implementation.** Packs, the forced duplicates, the daily free pack, the sealed pack won in a swap, the 1-foil-is-worth-2-players trade, the haggle, the pack ceremony and the head-to-head race all come out of [src/logic/collections.ts](src/logic/collections.ts) and the shared components. [src/logic/fcAlbum.ts](src/logic/fcAlbum.ts) is only this album's pile and its numbers — and the one thing it does differently from the other two is that **its pile is fetched**, so the kit is built at runtime over whatever of the checklist has landed. The stickers live in `AppData.fcAlbum` (they used to sit inside `fcLock`; an old save is folded across on load).

- **Packs are five stickers** for **20 🫐**, plus **one free pack a day**, plus any **sealed pack won in a swap**. **40% of every pack is deliberately a double** — trading is the point of an album, so both crewmates need spares early rather than only once the album is nearly full — and a **foil crest** rolls at 6%.
- **Opening is a ceremony, not a list** (§21h).
- **The race is to all 220**, run against the other crewmate on the album page with the same 🏁 lanes, crown and victory party the other two collections use (§15b) — and it is always run to the full album, never to however much of the checklist has loaded.
- **Duplicates count.** A spare shows as a red **+n** on the slot, and **🔁 My spares** lists every double on one page with a 🎯 on the ones the other crewmate is still missing.
- **The album knows what the other album holds.** A slot you're missing that they can spare wears a 🤝; the player sheet says so in words. There is also a **missing-only** filter, and a page with every sticker in it reads **★ COMPLETE**.
- **Tap a sticker** and the same player sheet as the transfer list opens (§21f): the big picture, age, position, nationality, height, weight, foot, birthplace — plus its sticker number, how many spares you're sitting on, and the swap signal.
- **Swaps are the full haggle** (§15b), in their own shared doc `app/fcTrades`: spares for spares (a foil counts as two players), or **Berries and today's unopened free pack** on top when neither of you holds what the other needs — offer → **💰 ask more** → shake on it or walk away, every round printed on the offer card, each bounce firing its own push. A pack won this way lands **sealed** on the Packs tab. `GEMS_PER_POINT` is **12** here rather than the album's 25: a pack is 20 🫐 for five stickers, so a named sticker you actually need is worth about a dozen.
- The album is **per profile**, like everything else in FC Lock: Diogo's stickers are not Ben's.

### 21h. Opening a pack

Opening takes over the whole screen, black, one thing at a time — the way the football games do it. It is the **shared ceremony** (`<PackOpening>`), handed FC Lock's own packet art (⚽ `FC LOCK PACK`) and its own club beat, so every collection's pack opens the same way and improving one improves all three.

1. **The sealed pack.** A foil packet floating under a moving shine, `Tap to tear it open!`.
2. **The club.** For each sticker in turn, the crest lights up the tunnel with the club's name under it — the beat before you know who it is. It moves on by itself after 1.4 s, or on a tap.
3. **The card.** The sticker rises face-down and **wobbles with suspense** — longer and brighter for a foil crest, with a rising *something rare is coming…* aura — then flips. A brand-new foil gets the gold blast from both corners and **★ LEGENDARY! ★**; an ordinary new one a pop and *New for the album!*; a double reads *Repeat — trade bait 🤝*. An impatient tap skips the wait but still pays off the reveal.
4. **The new ones, together.** Everything brand new, big, all on one screen. Skipped when the pack was all doubles.
5. **The haul.** Walked one full-size sticker at a time with **← Prev / Next →** and a dot pager — club, sticker number, shirt and position printed underneath — then the new/to-trade tally and *Into the album →*.

### 21i. Watch (▶️) — highlights and the live stream

Where to see it, when you missed it.

- **CazéTV plays in the page.** Two embeds at the top of the tab, switched with 🔴 **Live** / 🎬 **Latest**: the channel's current broadcast, and their uploads playlist newest first. Neither needs an API key or a server of ours — YouTube's `live_stream?channel=…` and the uploads playlist (`UC…` → `UU…`) do it on the channel id alone. Off air, the player says so in YouTube's own words rather than ours, and the channel is still one tap away underneath.
- **Watch it back.** The finished games from the leagues and clubs you follow, newest first, each with its score, a **▶️ Highlights** button that opens the search that lands on *that* game's highlights, and a link to the competition's own video desk.
- **The video desks** are listed in full: the [Premier League](https://www.premierleague.com/en/video), [LaLiga](https://www.laliga.com/en-GB/videos?page=1), [Serie A](https://matchhighlights.live/league/serie-a/), [Ligue 1](https://ligue1.com/en/videos) and [Brasileirão on FOX](https://www.foxsports.com/soccer/brazil-serie-a/highlights).

**Why the rest link out.** CazéTV embeds because YouTube lets it. None of the other sites publish a video list a browser is allowed to read — no CORS headers, no free API, and YouTube's channel feed is the same story. Rather than guess at what's on, or scrape something that will break next week, the tab does the one honest thing: it puts you one tap from the real page, and builds the exact search for the game you just watched a score for.

### 21j. Rivals (⚽) — the 3v3 game, its own app

A top-down **3v3 arcade football game**, built to feel like **Blue Lock Rivals** (Roblox). It is **its own app**, in the **Games** folder next to Chess and Sea Battle — not a tab of FC Lock. Engine in [src/logic/opsoccer.ts](src/logic/opsoccer.ts) (pure state + a fixed step, no game logic in React), drawn on a canvas by [src/components/SoccerMatch.tsx](src/components/SoccerMatch.tsx), with the desk around it in [src/screens/RivalsScreen.tsx](src/screens/RivalsScreen.tsx).

Four tabs, four URLs (§1c): **⚽ Play** (`/rivals/play` — the format, the opponent picker, the fixtures and the match itself), **👕 Squad** (`/rivals/squad` — your club, position and Style), **🏆 Table** (`/rivals/table` — the standings and your results), **📜 How to** (`/rivals/rules`).

**Pick the format: 2v2, 3v3, 4v4 or 5v5.** Chosen on **Play**, before each match — it isn't saved with your club, so you can play a quick 3v3 and then a 5v5 with the same squad. There is **no bench and no substitutions** in any of them. Thirteen clubs — Straw's FC, The Monsters, The Knights, The Champs, The Warriors, The Knifes, The Bucks, The Bears, Tiger FC, Crow FC, The Monks, Man FC, New Castles.

| Format | Shirts | Pitch | Goal | First to | Feel |
|---|---|---|---|---|---|
| **2v2** | GK · FW | 58 × 38 | 12 | 3 | you and a keeper, pure end to end |
| **3v3** | GK · MF · FW | 72 × 44 | 14 | 4 | quick and end-to-end |
| **4v4** | GK · DF · MF · FW | 84 × 50 | 16 | 5 | a defender to beat |
| **5v5** | GK · DF · MF · WG · FW | 96 × 56 | 18 | 5 | wingers, and room to run |

The pitch, the goal, the penalty boxes and the score limit all grow with the format — five a side on the 3v3 arena is a scrum, three a side on the 5v5 one is a hike. You play **one shirt**; the rest of your side are bots.

**Your shirt folds onto the format.** You pick a position once, on **Squad**, out of all five. A format that hasn't got it folds it onto the nearest one it has: **no winger in a 3v3 or 4v4** (you play striker), **no dedicated defender in a 3v3** (you play midfielder), and a **2v2 is a keeper and a striker** — every outfield shirt plays striker there. The Play tab says so when it happens. Legacy six-a-side saves fold first: CB→DF, CM→MF, CF→FW, LW/RW→WG.

**One period, and a score limit.** 180 seconds in every format. **Reach the format's score limit and it ends there and then**, otherwise whoever leads when the clock runs out. Kick-off goes to the side that conceded; a ball out of play returns to the other team where it left.

**The pace is Rivals' pace — fast.** Flat out, a player crosses the whole pitch in about **three and a half seconds**, a sprint arrives about a quarter of a second after the stick moves, and a struck ball **cracks** across the grass rather than rolling over. Legs still **accelerate** rather than snapping to full speed, so turning has weight and a dash is a real commitment — but the top end is arcade, not Sunday league. A full charge takes 0.7s. Because the ball can outrun a stride between frames, a foot is tested against the **line the ball travelled**, not where it landed, so nothing tunnels through anybody. Every bot decision is a chance **per second**, not per frame, so a 120 Hz phone plays exactly the game a 60 Hz one does.

**Everything that happens, hits.** The engine reports each moment worth reacting to — a pass, a strike, a landed tackle, a slide at thin air, a dash, a signature move, Flow, a keeper's catch, a goal — and the screen turns it into **screen shake, sparks, dust, shockwave rings, confetti and a synthesised noise** (nothing is downloaded; the sounds are oscillators). A goal whites the screen out, washes the scorer's colour behind their net, bulges the net and slams **GOAL** across the pitch in gold.

**The camera is alive.** It leans toward the ball, leads it slightly, and **pushes in when the moment is dangerous** — a fast ball, or a ball near either net — easing back out when it calms down. The push is capped by the stand padding, so at maximum zoom the stands are gone and **the whole pitch is still on screen**: nobody ever loses their player off the edge.

**Styles.** Before your first match you pick a **Style** — who you are on the pitch. A Style sets your speed, your shot power and how hard you are to rob, and gives you one signature move on the ABILITY button:

| Style | Move | What it does |
|---|---|---|
| ⚡ **Striker** | DIRECT | Direct Shot — a full-power strike with no wind-up at all |
| 💨 **Speedster** | BLAST | Accelerate — a long dash straight through anyone in the way |
| 🧲 **Trapper** | TRAP | Trap — drags any loose ball nearby onto your foot, first touch perfect |
| 👑 **Emperor** | IMPACT | Impact — a rocket that scores from anywhere on the pitch |
| 👁️ **Vision** | META | Metavision — six seconds where every pass finds a runner and your legs never tire |

**The ego meter and Flow State.** Passing, shooting on target, beating a tackle and scoring all fill an **EGO** bar. Full, and the FLOW button lights up: **Flow State** is ten seconds of +30% speed, +35% shot power, legs that don't tire and a signature move that cools twice as fast. Bots have an ego meter too and spend it near your goal.

**The controls.** A thumbstick circle for running, and six buttons:

| Button | What it does |
|---|---|
| **SHOOT** | **held, not tapped** — the longer it's down the harder the shot, and it goes on release |
| **PASS** | picks a runner: furthest forward, least marked, and led onto where they're going |
| **TACKLE** | a slide you have to aim. Land it and the ball is yours; miss it and you're on the floor for a second and a half |
| **DASH** | a burst of speed during which **you cannot be tackled** |
| **ABILITY** | your Style's signature move, on a cooldown |
| **FLOW** | Flow State, once the ego bar is full |

**On a keyboard.** The whole game plays without touching the screen, and **every key is printed in the corner of the button it presses** so nobody has to be told twice. Keys are matched on the *physical* key, so a French or Portuguese layout gets the same ones.

| | Run | Shoot · Pass · Tackle | Dash · Move · Flow |
|---|---|---|---|
| **You** | `W A S D` (and the arrow keys, when you're playing the bots) | `U` `I` `O` | `J` `K` `L` |
| **Diogo** | arrow keys | Numpad `7` `8` `9` | Numpad `4` `5` `6` |

Both action blocks are laid out in the same 3×2 shape as the buttons on screen. **SHOOT is held on the keyboard too** — hold it to charge, let go to strike. The on-screen stick's knob moves with the keys, so the pad still shows what's being asked for.

**Possession only changes on a tackle.** A loose ball goes to whoever reaches it first, and the player a pass is aimed at gets a generous first touch. But a ball someone is *carrying* can only be taken by a slide tackle that lands — nobody is robbed just by standing next to them. That single rule, plus three a side instead of six, is what stopped the game being a scrum.

**The bots think, one at a time.** Only the **closest** outfielder on each side goes for the ball, whether that side is three strong or five; the others hold the shape, screen the goal, or make runs into space — **each role has its own lane**, so a five-a-side team spreads out instead of queueing. On the ball they shoot when the goal is close, pass when pressed, dash out of trouble, and fire their move near the box. Keepers stay on their line and punt it back out after a second. Each club has a **strength**, multiplied by the difficulty you chose.

**Two ways to play.** Before kick-off you choose:

- **🤖 vs AI** — the other three are bots, at **Rookie**, **Rival** or **Blue Lock** difficulty.
- **👨 vs Diogo** — **two players on one phone**. Diogo takes a position *and a Style* on the other team and gets their own stick and buttons on the far side. (Real-time online football between two phones needs a game server, which this app doesn't have — a shared Firestore doc can't carry sixty frames a second.)

**Legs still go.** Stamina drains as you run and faster while dashing, and a tired player is up to 40% slower. It refills when you stand still, and freezes entirely during Flow State and Metavision. With no bench, pacing yourself *is* the substitution.

**The league.** Twelve fixtures, one against each of the other clubs, and the table has all thirteen in it — the other twelve play each other in the background, seeded off their strength so the standings are the same every time the screen redraws. Your club, position, Style and results live on **your own profile**, so Diogo and Ben run separate seasons. (The save still sits at `AppData.fcLock.soccer`, where it was written when this was an FC Lock tab — moving the tile is not a reason to migrate a season out from under a save.) Changing your club, position or Style on **Squad** keeps the season; only **Start a new season** on Table clears the results.

**The match takes the whole screen.** Kick off and the pitch becomes the page: a fixed, full-bleed canvas with **nothing around it** — no app chrome, no scroll. It asks the browser for true fullscreen and a **landscape lock** on the way in and releases both on the way out; where that is refused (iOS) the full-bleed overlay stands on its own. The canvas takes whatever size the screen gives it and the drawing **works out its own scale**, so the arena is centred with at least three and a half units of stand on its tightest axis and a 2v2 on a phone looks like a 5v5 on a tablet.

**The controls float on the pitch, the way Blue Lock Rivals does it.** Everything is translucent and blurred over the game rather than sitting in a strip below it:

- the **stick** under the left thumb — a glass ring with a white knob;
- the **six buttons fanned under the right thumb**, biggest and nearest the corner first: **SHOOT** in the corner, **TACKLE** above it, **PASS** inboard of it, then **DASH**, **ABILITY** and **FLOW** further out. Charge fills the SHOOT button itself, from the middle out;
- the **EGO and LEGS meters** between the two thumbs, along the bottom;
- the **scoreboard** hanging off the top edge over a fade, with a **✕** in the corner to leave;
- printed keyboard caps on every button — **hidden on a touch screen**, where they are noise.

Two on one phone puts the second player's whole deck along the **top edge**.

**The look is drawn, not downloaded.** Blue Lock Rivals' art belongs to somebody else and the repo keeps `public/` tight (see CLAUDE.md), so **the entire scene is canvas- and CSS-drawn** — nothing is fetched and no image ships. What it draws is that game's look:

- a **night arena**: navy stands, a still crowd of ~900 dots with a few phone-lights twinkling, and four floodlights washing in from the corners;
- a **mown pitch** in twelve stripes, with the full set of markings — halfway line, centre circle and spot, penalty and six-yard boxes, penalty spots, corner arcs — and **goals with nets** drawn as a hatch behind lit posts;
- **blocky Roblox-ish figures** drawn at roughly 2.6× life size — a correctly-scaled player would be six pixels across on a phone — seen from above: shoulders, two swinging arms, **legs that pump through a stride cycle driven by how fast they are actually travelling**, a shirt in the club's colours with the trim as a stripe, and a head of **dyed hair whose colour comes from your Style**. They lean into a run, bob with each stride, turn smoothly toward wherever they're running, **smear into afterimages at a sprint**, and go flat on the floor mid-slide;
- a **ball that reads as fast**: it spins as it rolls, stretches along its flight, drags a comet trail, glows when it has been smashed, and its shadow drops away underneath it;
- state announced in light — a **pulsing gold glow with rising chevrons** in Flow State, a dashed cyan ring while untouchable, colour streaks and manga speed-lines behind a dash, a ring under whoever is on the ball, a **closing ring and an aim line while a shot charges**, and a bobbing chevron over the player each human is driving;
- a **slanted-capitals scoreboard** with kit chips, a glowing score and a mm:ss clock, EGO and LEGS bars, and chunky pressed-in buttons.

## 22. Shangri-La Frontier (the 🐦 Frontier app, inside the 🎮 Games folder)

**A single-player action RPG boss rush**, in the spirit of the show. Its own app, its own four URLs (§1c): `/frontier/hunt`, `/frontier/gear`, `/frontier/codex`, `/frontier/rules`. The rules live in [src/logic/frontier.ts](src/logic/frontier.ts) as pure state plus a fixed step — no React, no Firestore — the same contract every other game here follows, which is what lets the whole thing be exercised headlessly.

### The one pillar

**Spacing and reflexes beat numbers.** Every design decision below follows from that sentence, and any change that makes a stat sheet more important than a read is wrong.

- **No lock-on.** The sword goes where the stick was pointing. A swing thrown at nothing is a swing thrown at nothing, and this is deliberate: it is the show's whole combat identity.
- **Every attack is painted on the floor before it lands**, and the shape *fills up over exactly the length of the wind-up*. Solid white means it is already happening. A death in this game is a telegraph the player did not read, never a number they did not have.
- **Stamina on everything.** Swings and rolls both spend it, it only comes back once you have stopped spending it, and **emptying the bar leaves you standing there gasping for a second** — more runs end here than to any single attack.
- **The perfect dodge is the point.** Roll so that a hitbox catches you while the roll's invincibility is still up and the world drops into slow motion, your stamina comes back, and you get **Overclock**: three seconds of more damage, faster swings and quicker legs. Running away is survival; rolling *through* it is how you win. Post-hit invulnerability is tracked **separately** (`Hero.hurt` vs `Hero.iframes`) precisely so that eating hit one of a combo cannot dress hit two up as a read.
- **They adapt.** Land the same *kind* of attack over and over and its damage falls away; it recovers when you stop, so mixing the two attacks is worth about a third more damage than leaning on one. The show's monsters do not lose to the same trick twice.
- **Hidden parameters are hidden.** 🍀 **Luck** (crit rate and rare drops — it goes *up* as your armour comes off), 🩸 **Curse resistance** (bought with armour, and nothing else) and 👁️ **Aggro** (live: high and the monster comes at *you*, low and it starts throwing the arena around instead) run the fight and are never printed until the **Codex works them out by playing**. Luck after a few hunts; curse resistance the first time something scars you; aggro after your first big kill.

### The build — armour is a tax

Four body parts and five weapons, and the whole gear screen is one trade said out loud: **a piece of armour buys a few points of damage reduction and sells you the thing this game is actually about**, which is being somewhere else. Weight slows your legs and makes the roll cost more. **Fighting in nothing is a real build** — it is the fastest, it has the most luck, and it is the one that gets permanently scarred. The 🔪 **Twin Fangs** are that build in one object: almost no reach, almost no damage, twice the swings and a crit rate nothing else touches.

**Weapons break.** Durability comes down when the blade actually bites something, it is **carried in and out of every hunt on the save** (a blade with five swings left snaps five swings in), and at zero you hit for a third of what you did **for the rest of the fight**. One 🦷 Hound Fang repairs it on the Gear page; nothing else does. A **reforge** (+1 → +3, paid in boss materials) is +14% damage and +30% life in the blade each step, and it comes back whole.

### The three hunts, in order

They unlock in sequence, because each one teaches the next.

1. 🐕 **The Rabbit-Eaters** (C-list field boss, Rabituza) — five of them, and **they learn**. Every one you kill with the blade makes the survivors faster and measurably harder to cut, and it does not wear off. The **ley-vents** in the floor erupt on a cycle, kill a hound outright, and **teach the pack nothing at all**. That is not a hint; it is the solution, and it is the introductory fight precisely because the arena is the answer.
2. 🐺 **Lycaon the Nightslayer** (unique monster) — three phases. Below two thirds it **pulls the night in**, so you can only see as far as it lets you, and it calls two shadow pups. Below a quarter comes the **Night-Slaying Fang**: a long, named, purple telegraph that **scars whatever it lands on**. A scarred part **never wears armour again**, on that save, and **no screen anywhere in this app undoes it** — a screen that offered to would make the fight meaningless. Its pelt forges the best blade before the Tombguard.
3. 🗿 **Wezaemon the Tombguard** (unique monster) — an ancient machine samurai on a **countdown**. Sheathed it draws faster than the telegraph looks; drawn it starts marking the floor; **broken**, below a third, the plate comes off and the exposed core takes **2.3×** — and the clock starts running at **double speed**. Run it out and Wezaemon performs the **Grave Seal**, which is not an attack: it ends the run there and then, mid-fight, with health to spare.

### The failure states, and they are named

A player who cannot tell two mistakes apart cannot fix either, so the end card says which one happened by name: **You died** · **Grave Seal** (the countdown) · **It slips away / They melt away** (the other two clocks) · **Out of breath** (mid-fight) · **Your weapon breaks** (mid-fight) · **Scarred** (permanent). **The end card has one button and it always files the result** — a "leave without saving" there would be a way to lose a fight and keep the blade.

### Difficulty, and Casual means casual

Three grades, and the knob that matters is **`tell`**: Casual is not a monster that hits softer, it is a monster that **gives you time to read it**, which is the skill the game is teaching. 🎚️ **Casual** · **Frontier** (the game as shipped) · **Unique Scenario**. Covered by a headless harness that plays every boss at every grade with a bare starter build, a bare crit build and the endgame build, asserting that **no fight ever fails to terminate**, that both clock failures actually fire, and that the ladder still reads as a ladder.

### The people

🐦 **Sunraku** is you — the trash-game expert in a bird mask and almost nothing else, who does not out-stat anything and simply does not get hit. 🐰 **Emul** follows you in, calls the phase changes and shouts the thing you needed half a second before you needed it, keyed to what actually just happened rather than to a script. 🛡️ **Psyger-0** is the top-ranked player; put the Tombguard down and you have done what they have done, and they will answer **one call for covering fire per hunt**.

**Berries.** A boss's bounty (**18 / 40 / 60**) is paid **once**, the first time it goes down. After that a clear pays **6**, **3 a day**, exactly like the other games' solo modes — a boss rush you can farm is a Berry printer and not a game.

**Drawn, not downloaded.** The show's art belongs to somebody else and the repo keeps `public/` tight (CLAUDE.md), so the arena, the monsters, the telegraphs and the bird mask are all canvas primitives, and every sound is synthesized ([src/audio.ts](src/audio.ts) `slfSfx`). The hunt reuses the football game's control chrome (`.ops-full` / `.ops-stick` / `.ops-btn` / `.ops-bar`) on purpose: one set of thumb controls, learned once.


## 23. Night watch — the daily curfew (🌙, set from the Parent app)

Most of the app goes to sleep on a schedule, and **the schedule is visible**: the whole point is that a locked island never reads as a bug.

- **The window.** One per day, **19:00 → 07:00 by default**, set by Diogo in the Parent app → **⏳ Limits** → **🌙 Night watch**, in 30-minute steps on either end. It may wrap past midnight (19:00 → 07:00) or not (13:00 → 15:00); both shapes work. The clock is the device's own — one family, one timezone.
- **Whose watch.** Ben's. It is stored on **his** settings (`settings.curfew`, written through `setSettingsFor` like the card-game cap, so the dial only moves once his doc has arrived from the server). **Diogo is never on watch** — he is the one who sets it.
- **What stays open.** A tick-list of islands, grouped Work / 🎮 Games. **Default: 📋 Tasks · 🏦 Bank · 🎓 Quiz · ✍️ Essays**, plus **♟️ Chess · 🔴 Checkers · 🚢 Sea Battle**. **⚙️ Settings, the 👨‍👦 Parent app and 🏫 St. Eugene 7 are never closable** and never appear on the list — the desk is where the watch is switched off, so locking it would lock the key inside the room, and St. Eugene 7 is homework (§24): the watch is there to stop him *playing* at 21:00, never to stop him studying.
- **What a sleeping island looks like.** It **keeps its home-screen slot**, dimmed and wearing a 🌙 badge (a folder only sleeps when every app inside it does). The home screen and the top of every page carry a banner naming the watch, the time it lifts, and how long is left.
- **Its URL still works** (§1c): `/gym/train` during the watch renders the **night-watch card** instead of the Gym — "*{App} is asleep*", the exact window, a live countdown to the minute it lifts, and one-tap buttons to the islands that *are* open. There is **no dismiss and no "continue anyway"**: a curfew with a back door isn't one.
- **Off is off.** Turning the watch off restores the app exactly as it was.

Code: `src/logic/curfew.ts` (pure rules), `src/hooks/useCurfew.ts` (the live clock, re-read every 30s and on refocus), `src/components/NightWatch.tsx` (the blocked screen), `NightWatchDesk` in `src/components/AdminSection.tsx` (the dials).


## 24. St. Eugene 7 — his real school year (the 🏫 St. Eugene 7 app)

**Not the Academy.** §14 is a game Dad runs with prizes in it. This is grade 7 at St. Eugene Catholic School, Toronto: the curriculum his teacher is actually walking, in her order. It pays **nothing** — no Berries, no Devil Fruits, no stamps. The only rewards are the animation, the sound and the fact that he gets it.

It is a **web app in this repo**, not a second native project. His tablet already runs the whole site as an installed package (§1d), which is what Family Link schedules; a separate app would duplicate the profiles, the push, the sounds and the parent desk to buy nothing. The two things that genuinely needed native are two small additions to the existing shell: §24c and §24g.

### 24a. The map of the year

`src/logic/steugene.ts` holds the curriculum, in teaching order: **Term 1 — History** (Strand A: New France and British North America 1713–1800 · Strand B: Canada 1800–1850), then the **all-year subjects** (Language, Mathematics, Science), then **Term 2 — Geography** (Strand A: Physical Patterns · Strand B: Natural Resources) at the bottom, where it stays until February.

Three levels: **subject → strand → subtopic**. A subtopic is the unit of everything — a lesson, a report row, a Finder card. `CURRENT_SUBTOPIC` marks where the class actually is (October 2025: `math-rational`); it wears a **📍 you are here** pin and the Subjects tab opens on its subject.

**A subtopic is added when a way of being wrong is added, not when a page is.** `math-frac-word` (Chapter 3 Practice 5, "real-world problems: fractions") is not a third fraction chapter — he already multiplies and adds them. It is there because those questions take the second fraction **of what is left**, and of nothing else, and a boy who reads "3/4 of the remaining" as "3/4 of it" gets every sum in the question right and the question wrong. That is its own mistake, so it is its own row in the report.

Each subtopic carries a `sample` — one line as it looks on the board (`|−20| = 20`, `1 043 221 → 1.0 million`) — and a `plain` one-liner. Those two, not the formal title, are what he is ever shown first. See §24e.

### 24b. What a lesson is made of

Five block kinds, and nothing else (`src/steugene/types.ts`): **explain** (short lines + a drawing), **choice** (three options), **build** (he assembles the answer from tiles), **video**, **game**. Every block is data, so a hand-written block and an AI-written one (§24h) are indistinguishable to the player.

Drawings are a closed set of inline renderers (`SeArtwork.tsx`, with the newer ones in `src/components/steugene/art/`), each one line to author — which is the only reason nearly every card has a picture. No files in `public/`; the Minecraft blocks and items are drawn from pixel maps in code.

- **Numbers:** number line (with hops for a walk-through), fraction bar, fraction circle, integer counters, balance scale, comparison bars.
- **His world:** a Minecraft Y-level column, a thermometer, hearts (with half-hearts breaking), a Fortnite health/shield bar, the storm circle, real pizzas, inventory slots, countable items (diamonds, emeralds, TNT, V-Bucks, Robux, Poké Balls…).
- **Space:** a top-down block floor, isometric prisms and cylinders (they can fill with water), the coordinate plane (it doubles as the F3 screen), angles (split and crossing), any polygon with labelled sides and angles, tick marks, right-angle boxes and dashed heights.
- **Data, money and code:** a table, bar and line charts (a chart may start above 0, only to show how a graph lies), a circle graph, a spinner, dice, shop cards, a till receipt, and code — Scratch-coloured blocks or Roblox Lua with an Output window.

Every drawing animates in when its card appears (slices slide out, blocks drop, the storm pulses, lines draw themselves) and stays still under reduced motion. **A drawing on a question shows the situation, never the result**: number-line hops, which literally draw the answer, are only allowed on explanations and walk-throughs, and the audit enforces it (§24l).

Games come in three modes: **order** (tap them in order — smallest first, or a step order with its own `hint`, like crafting a torch), **pair** (match left to right) and **line** (tap the spot on a number line). **The first wrong tap ends the game** (§24f).

A pack (`src/steugene/packs/`) is `core` (the spine, in order) plus `extra` (the bench). The bench is deliberately bigger than the spine: see §24d.

**A block id is never renamed once he has played it.** His sealed mistakes point at block ids, and a miss whose card has left the pack can never be redone, so "mistakes to fix" ticks it off unanswered. (The Oct 2026 hand-written year renamed `rn-*` to `rat-*`; his seven sealed misses were re-pointed by hand.)

**Every subtopic in the year has one.** All 43 Mathematics subtopics — including Coding and Financial Literacy — are hand-written and live in `src/steugene/packs/written/` (§24n). The other 63 (History, Geography, Language, Science) are seeded by `npm run se:seed` (§24k) and sit in `src/steugene/packs/generated/`. Hand-written always wins over generated for the same id, so correcting a generated pack is writing it by hand into `written/` and deleting its generated twin.

### 24k. Seeding the year — `npm run se:seed`

Writing 106 packs by hand is not a plan, so the rest of the year is generated, **once, at build time, into committed TypeScript**. Not rows in a database: a lesson has to be reviewable in a diff, correctable by hand, and shipped in the bundle so his tablet has it offline. A model wrote it; the repo owns it.

- Six calls per subtopic, in parallel, each with a different angle — *teach · basics · applied · build · deeper · games* — because a model asked for fifty cards in one breath writes the last twenty carelessly, and one bad call then costs a sixth of a subtopic instead of all of it.
- Plus one YouTube pass (§24g) and one call that writes two questions per video.
- Everything goes through the **same validator** as the in-app generator (`scripts/lib/se-generate.mjs`), and anything that does not survive it is dropped.
- A **maths** subtopic also gets the world brief (§24m) bolted onto the system prompt, so a re-seed never undoes it.
- **Resumable**: a subtopic with a file is skipped, so a dropped connection costs nothing. `--force` rewrites, but a subtopic with a pack in `packs/written/` is never seeded — the script reads that directory, so writing a pack by hand is all it takes to take it out of the generator's hands.
- Seeded with `anthropic/claude-haiku-5.5` — chosen on price per quality (~US$0.02 a subtopic, about $2 for the year). The in-app "generate more" button (§24h) keeps using whatever model is set in `app/aiConfig`.
- Packs **load on demand**. 106 of them is ~4 MB of lesson content; bundling it would quadruple everyone's download and push one asset past the service worker's 2 MiB per-file precache limit, costing the tablet its offline mode. Each pack is its own chunk instead (`import.meta.glob`), fetched the first time he opens that subtopic. `hasPack` answers "is there one" without fetching; `ensurePack` fetches.

### 24l. Checking the marking — `npm run se:audit` and `npm run se:verify`

Two passes, because "well formed" and "right" are different questions and only the first one is a schema.

**`se:audit`** is structural: three options, an answer index in range, no two options reading the same, tiles that can actually spell the answer, a walk-through on every question, a real YouTube id, no `order` game whose values tie. Structural failures fail the run. A bench shorter than a 60-minute lesson is a *warning* — a content backlog, not a bug, and the estimates are "already knows it" time while his real pace runs ~1.4× (§18z).

**Hand-written packs (§24n) get a stricter audit on top.** The right answer is never the strictly longest option. Every question has a `why` and at least two steps, and no step is a placeholder ("TODO", "fixed below"). The `why` must state the keyed answer's numbers — the check that caught a card keyed 100° whose own explanation worked out 80°. A `build` answer is typed with ASCII "-" and no commas, so the tiles can spell it. No question carries number-line hops (they draw the answer). No two pair or order cards read the same. And every drawing's numbers are in range.

**`se:verify`** is semantic, and it is not optional. A generator produces mis-keyed answers at a real rate — the first pack sampled had **4 wrong keys in 36 questions**, including one whose `why` sentence described a different option than the one marked correct. That is not a cosmetic bug here: §24f means he cannot re-answer, so a wrong key records his *correct* answer as a mistake, seals the question away, and puts it in front of me as something he needs help with. One bad key costs all three.

So every question goes to the model a second time, cold, with an adversarial brief: is the marked answer factually right, is exactly one option defensibly correct, does `why` agree with the key, is the question coherent, does a `build` answer exactly answer its prompt. A sound question with the wrong key is **corrected**; anything ambiguous, incoherent or unconvincing is **deleted**. A batch the checker will not answer is split and retried down to single questions, and anything still unanswered is reported rather than quietly passed — "we could not look" must never become "it is fine". There are 5000 questions; losing the doubtful ones costs nothing and makes every survivor trustworthy.

### 24m. The maths happens somewhere he lives — `npm run se:world`

He can divide 4 by 2 and be certain he is right, and still read **2/4** as "4 ÷ 2". Told it is one pizza cut for four people, he gets it instantly and never gets it wrong again. The number was never the problem; the number had nowhere to stand. A correct, generic maths question is how you train a boy to push symbols around without picturing anything — which is exactly what he was doing.

So **every maths card has a setting**, and the setting is one of the places he actually spends his attention: Fortnite, Minecraft, Roblox, Pokémon, football (the console one and the real one), food, and the manga he reads. The brief lives in `src/steugene/world.ts` — in `src/`, not in a script, because the in-app generator (§24h) writes cards too and must not hand back the textbook questions this pass took away.

Three things make it teaching rather than decoration:

- **The setting has to make the operation obvious.** "Cut one pizza between 4 people" explains 1/4. "Luffy has 24 apples, divide by 4" is the same bare sum with a name glued on, and that is explicitly forbidden in the brief.
- **The pairings are decided by hand, per subtopic, in `SUB_WORLDS`** — fractions open on pizza, negative numbers on the Minecraft F3 screen (diamonds at Y = −59, sea level 62), circles on the Fortnite storm circle, ratios on K/D, probability on pack odds and shiny rates, unit price on which V-Bucks bundle is actually cheaper per V-Buck. A model working one card at a time does not find those; they are the whole point.
- **The maths does not get easier.** Same skill, same size of number, same number of steps. And about one card in five stays plain, because a test will be plain.

`npm run se:world` rewrites the 42 maths subtopics in place. The block **id never changes**, so his history and his report still point at something; a rewrite that fails the validator is discarded and the original kept; video blocks are skipped, since their questions are about the video. The keys move, so **`se:verify` (§24l) must be re-run over everything it touched** — that is printed at the end of the run, not left to memory.

`se:world` was the first pass, and it was not enough: the maths year has since been rewritten by hand (§24n). The brief stays in `world.ts`, because the in-app generator (§24h) still uses it — tightened with what the hand-written year taught: **the situation must be possible** (no negative scores, no match "wiped from the record") and **facts about the games must be true** (if unsure, give the number in the question).

### 24n. The maths year, written by hand

What `se:world` produced beat plain textbook questions and was still not good enough. He noticed the nonsense before the maths: a football score of −2, goal difference as the model of a negative number, pirates handing out "integer chips", a match "wiped from the record" to show subtracting a negative. A setting that cannot happen teaches him that the setting does not matter.

So all 42 maths subtopics — Number Sense, Algebra, Measurement, Data, Geometry, Coding and Financial Literacy — are written by hand in `src/steugene/packs/written/`, one file each, 30–50 blocks, with their generated twins deleted. CLAUDE.md is explicit that this is how content gets made: written in the session, by hand, never by spending the app's own OpenRouter key.

The rules they follow:

- **Only situations that can happen.** Negative numbers come from places that really go below zero: Minecraft Y levels and F3 coordinates west or north of spawn, Toronto winter mornings, metres below sea level, money owed. Never a score, a goal or a number of players.
- **Real numbers from his games, checked.** A stack is 64 and a chunk 16; diamonds sit near Y = −59; a furnace takes 10 s an item and one coal smelts 8; fall damage is blocks fallen − 3; XP to the next level is 2L + 7; the Nether is 1 : 8. Fortnite mats cap at 500 and a build piece costs 10. Roblox's default WalkSpeed is 16 and a creator keeps 70%. Pokédex weights, Charmander evolving at 16, shiny odds 1 in 4,096. Ontario HST is 13% (5% + 8%) and is not charged on buying a gift card. Prices that change — a V-Bucks bundle, a pizza — are given in the question, never claimed as today's price.
- **Code is real code.** Roblox Lua that would run (lists count from 1, `~=` is not-equal, `for i = 0, 10` runs 11 times) and Scratch blocks in Scratch's own colours.
- **A picture wherever one helps** (§24b), animated, and never one that gives the answer away.
- **Videos stay only when they are on topic.** The generated packs had English-grammar "conditionals" under coding and an operations-management lecture under debugging; those are gone. What replaced them was picked with `npm run se:videos` and **every id in every pack is checked against the oEmbed endpoint** — the one real test of "will this play inside an iframe" (§24g). Three were swapped for being the right subject in the wrong language: a maths function-tables video under *Sequence* (it moved to *Patterns*, where it belongs), a Python loops video in an otherwise all-Lua loops pack, and a maths-variables video under *Variables in code*. **Every written pack now has at least two.**
- **Enough for an hour.** Every written pack has about 40 estimated minutes or more on its bench, which at his real pace covers a 60-minute lesson without repeating a card. A video's estimate is its length plus 40 s a check, never less.

### 24o. The calculator

A calculator sits on every **maths** lesson, and only a maths lesson — nothing in History is helped by a keypad, and a second thing on the screen is a cost wherever it is not a help.

- **Always there, never in the way.** It floats over the card, fixed to the viewport so it cannot scroll off mid-sum. `▁` folds it down to a 🧮 button; `⇄` sends it to the other side when it is sitting on top of the answers. Both choices are remembered in `localStorage`, so he sets it up once and never thinks about it again.
- **Why it is allowed at all:** in grade 7 the thing being taught is almost never the arithmetic. Making him hand-divide 161 ÷ 7 to answer a question about ratios tests the wrong skill and costs him the question (§24f, no second go).
- **It shows the fraction too.** `1 ÷ 4` reads `= 0.25` and `= 1/4` side by side. Converting between the two forms is half of this term's number sense, so he gets that lesson free every time he divides.
- **No `eval`.** `src/logic/seCalc.ts` parses the expression by hand — `+ − × ÷ ( )`, precedence, unary minus — so the calculator can never become a way to run something, and a half-typed `5 ×` fails quietly instead of throwing. Dividing by zero shows nothing rather than `Infinity`. The parser is split from the component precisely so it can be tested without a browser.
- Its taps count as activity on the lesson clock (§24d), because working a sum out is working.

### 24p. "I don't get it yet" — asking is a legal move

Until this existed, a question he did not understand left him exactly **one** legal move: guess. A wrong guess is final (§24f), gets sealed, and lands on Dad's desk labelled *mistake* — when the truth was that he never had a way in. Worse, it trained the one habit this whole app exists to break: when you do not understand, pick something and move on.

So every `choice` and `build` question carries a quiet ghost button — **🤔 I don't get it yet** — and pressing it opens the walk-through the card already has, one step at a time.

- **It cannot hand him the answer.** The walk-through is worked on *different numbers* (§24f), so he can read every step of it and still has to make the move himself. It gives him the method and leaves him the question.
- **The answer afterwards counts for real.** Right is right. The verdict says "✅ Yes — you asked, then you got it", and the result card says it again: *you asked for a nudge N times instead of guessing. That is the right move.* Asking is never shown as an asterisk on the win.
- **It is recorded, not punished.** `SeAnswer.helped` and `SeStat.helped`. Nothing is sealed, no lock is written — but the Report can now tell **"he has this"** from **"he has this once someone starts him off"**, which are two different conversations. A topic with 4+ attempts, no accuracy flag and nudges on 40% or more of them is marked **"gets there with a nudge"** in yellow, beside the orange "needs a hand".
- **The ask is deliberately plain** — ghost button, no colour, no badge — so it never reads as the easy way out. The help it opens is warm, because the point is that asking worked.

### 24q. The warm-up — three he already got right

`sePlanLesson` deals unseen cards first and a card in `stats[id].seen` effectively never comes back. That is correct for *new work* and wrong for *remembering*: before this, nothing he learned was ever met again on purpose. He saw each idea once and the engine moved on.

So **every lesson opens with up to three questions he got right at least three days ago**, coldest first, behind a ⚡ **Warm-up** title card.

- **Three days, because the point is retrieval.** Asking the same thing an hour later measures nothing. Asking it after it has gone cold is what makes it stick.
- **Only his LATEST answer counts.** Right in September and wrong last week is not warm, it is broken, and it belongs in "mistakes to fix" (§24f), not here.
- **It comes out of the main plan**, so a question is never asked twice in one lesson, and it eats into the lesson's minutes on purpose — remembering last week *is* the work. A **15-minute** lesson gets **two**, not three: fifteen minutes is barely four questions, and three of them being last week's would turn the whole thing into revision.
- **The warm-up does not deal `lead` cards.** A lead is the picture that teaches a question (§24d), and these are questions he already got right — teaching them again is the opposite of retrieval. If he has genuinely lost one, §24p is the way back in.
- **A miss in the warm-up seals like any other** (§24f). That is the honest outcome: it means he had lost it.
- The title card exists because §24d promises the first thing he meets is never a question he might get wrong, and because three questions with no framing read as an exam. Framed, they read as a win already in the bank. `SE_WARM_INTRO` belongs to no pack, so it is resolved in the player and never in the bench — a top-up must not hand him the warm-up sign twice.

### 24r. "What I can do now" (💪)

The app pays **nothing** on purpose (§24), so the only reward it has to give is the fact that he gets it — and that fact was nowhere on screen. The ⛵ shows progress through one lesson and resets. The Report is percentages, which is Dad's language.

So the Subjects tab opens with a green card listing, in **his own voice**, what he can now do: *"I can say how far a number is from zero without caring which side."* Every one of the 106 subtopics carries a `can` line (`src/logic/steugene.ts`), authored as an **ability**, not the topic reworded — "Wrapping paper, basically" is a topic; "I can unfold a box in my head and add up the faces" is a win.

- **Earned at 4+ attempts and 75% right.** One lucky guess is not a skill, and the claim has to be true.
- **Four lines, newest first**, with the rest behind a "+N more". Twenty lines is a wall; the ones that carry any charge are the ones from this week.
- **It only ever grows, and it never lists what is missing.** A list of what he has not got is a list of failures.
- It sits above the year because the screen he opens to pick today's work should open with what he has already won, not with the fifteen topics he has not touched.

### 24s. "Spot the mistake"

A card format with no new code behind it: a `choice` block whose drawing is a three-row table of somebody *else's* working, one row of which is wrong, and whose three options are **Step 1 / Step 2 / Step 3**.

It earns its place for two reasons. **Judging is easier than generating**, so he can engage with a topic he cannot yet execute — and he is reading maths instead of producing it, which is the half of this he is better at. And it tests whether he holds the **concept** rather than whether he can run the procedure, which is the exact complaint that started all of this: *"I feel right now he is just doing in a mechanical way."*

The wrong row is never highlighted. Twelve of them are written across the maths spine, one per subtopic, each one built on the real mistake for that topic — adding denominators, dividing a rate the wrong way up, keeping the minus on an absolute value, adding a discount instead of taking it off.

### 24c. It reads to him

He can do the thinking; reading is what stops him. So **read-aloud is ON by default**, every card speaks itself when it appears, and every card has a 🔊 to hear it again. **It costs nothing** — the device's own voice, never a model.

Two engines (`src/lib/speak.ts`): Android's native `TextToSpeech` through the shell bridge when we are in the shell, otherwise the browser's `speechSynthesis`. The shell is preferred because Android's WebView exposes a `speechSynthesis` object that reports no voices and silently says nothing — a lying API is worse than a missing one. Maths is rewritten before it is spoken (`−` → "minus", `3/4` → "three over four", `|−20|` → "the absolute value of −20", `5²` → "5 squared", `2½` → "2 and a half", `3 : 5` → "3 to 5", `≈` → "about").

### 24d. 15 to 60 minutes, honestly measured

He picks 15, 30, 40 or 60 (40 is the default). **15 is there because 30 was a wall**: his first 30-minute lesson ran past an hour of real time, with a 38-minute break in the middle, and was never finished. A finish line he reaches beats one he does not. The engine deals a run it believes is about that long, then **measures the real thing**: one second is banked only while the tab is visible **and** something has happened in the last 60 seconds. Walk away and the minutes do not accrue.

**The real length is logged, for good.** Every finished lesson writes one row to `steugene.sessions` (`SeSessionLog`: subtopic, kind, the length he picked, `activeSeconds`, `wallSeconds`, cards, right; capped at 400). Dad reads it on **St. Eugene → Desk → ⏱️ Study time**: per picked length, how many lessons, the average real minutes and how many reached the full length, then the last 12 lessons. That table is how to check whether 15 / 30 / 40 / 60 are the right menu. A playing video counts as active (the video block fires `se-activity` every half second while it plays), so watching is never lost to the 60-second idle rule.

**There is no visible clock, ever.** A timer on screen turns the lesson into something to outlast. The only progress he sees is a ⛵ sailing along the top, and it moves **per card**, so sitting still gains nothing.

Working faster than the plan tops the queue up from the bench (`seTopUp`), two cards of lookahead ahead of him. Running out of content before the time is up is the one failure that matters, which is why packs carry far more `extra` than `core`.

**Repeating a subtopic deals different cards.** Every block he has been served is remembered in `stats[id].seen`, and the planner takes unseen ones first.

**Leaving keeps his place.** ✕ takes him out of the lesson and **nothing is thrown away**: the run stays on his profile. Closing the app is the same thing. Wherever he meets the open lesson he gets the same two buttons, **▶️ Resume** and **🔄 Start over**: on a ⏸ card at the top of *My year*, on that topic's own sheet, and on the 📘 Lesson tab when he lands there with a lesson he has not walked into since the app opened (the app was closed mid-lesson, or he came in by the tab). Walking in through any button skips that question, so ▶️ Resume never asks twice. The clock does not run while he is away, because it only runs while the lesson is on screen. A card he answered but did not ▶️ Next past is **behind him** when he comes back, never shown again (§24f). Only two things end a lesson: the clock at the end of a card, or **starting another lesson**, which *finishes* the open one exactly as the clock would (misses sealed, cards marked seen), so starting over is never a way round §24f. (Until Oct 2026 ✕ deleted the lesson outright with nothing banked and nothing sealed. That cost Ben an 18-question rational-numbers lesson with no way back in.)

### 24e. "What are you learning right now?" (`/steugene7/finder`)

Ask him if he is on rational numbers and he does not know. Show him `|−20|` and he does. The Finder is that: pick the class, then slide one card at a time — big `sample`, plain-English line, 🔊 — until one looks like today's board. Tapping **"That is the one"** builds the lesson.

### 24f. A wrong answer is final, and then it is taught

- **No fixing it in the moment.** The instant he answers, the options go dead. There is no second go, so there is nothing to brute-force.
- **The explanation uses a different number.** Every question carries `steps`, a 3–4 step walk-through on *other* numbers, revealed one tap at a time. Showing him the answer he just missed teaches him to copy; showing him the move on a fresh number teaches him the move.
- **The answer is shown once, on the first miss — never again.** A question that already sits in a lock from before this run (`seAnswerShown`) has had its answer shown. Missed again — in "mistakes to fix", a review, anywhere — the card says ❌ and *"You have seen this one before, so the answer stays hidden this time. Ask Dad to go through it with you."* Nothing else gives it away: no right option lit green, no `why`, no game board filled in, and the result card reads `given → ask Dad` instead of the expected answer. The walk-through stays, because it is worked on different numbers and teaches the move, not the answer. A redo that hands the answer over again is copying, not fixing.
- **The misses are sealed.** At the end of a lesson every wrong question is written into a `SeFixLock` on his profile, and those block ids are **taken out of the deck** for that subtopic. He sees them on the result card, under "Show Dad these".
- **Only Dad unseals them** — St. Eugene 7 → **Desk** → *Allow Ben to fix these*. That is the whole point of the mechanism: it puts a conversation between the mistake and the retry, every day.
- **The picture comes first.** A question can name a `lead`: an explain card from the same pack that the planner deals **right before it**, once per lesson (a later question with the same lead does not repeat it). Top-ups and "mistakes to fix" deal the lead too. Without it, reads and questions are dealt independently, and the card that explains a question could land twenty minutes after it. `se:audit` checks that every lead is an explain card in the same pack. The first leads target what his first lesson got wrong: negatives, both which is smaller and how far apart (`rat-l1` count the shaft, `rat-l2` deeper means smaller), and what the digit after the dot means (`rat-l3`: 0.3 is three tenths, not 1/3, the same bug as reading `2/4` as 4 ÷ 2).
- **Unsealed misses are their own group, not back in the deck.** Unlocking turns them into a row at the top of *My year*: **🔧 ‹topic› — mistakes to fix**, with how many are left. Tapping it deals **exactly those questions**, oldest miss first, and nothing else. There is no clock and no top-up, so it ends when the misses do. A video question comes back as just that question, not the whole video. Until a miss is redone it stays out of the normal deck, so it is never dealt by chance in an ordinary lesson.
- **Fixed means right on a later day.** In "mistakes to fix", a miss answered right **on a later day than the miss** is ticked off (`fixed` on the lock, and the lock gets `clearedAt` once all its misses are done). Right on the **same** day (Dad unlocked it the evening he missed it) is the explanation he heard an hour ago, not a fix: it goes into `rightOn`, rests until tomorrow, and needs one more right answer then. The row reads *"✅ Right today. One more go tomorrow makes it stick."* when everything left is resting, and the result card says so too. Wrong, and it is ticked off here **and sealed again** in a new lock, back on Dad's desk. A wrong answer is still final.
- **A redone choice shuffles its options.** He has seen the card and its right answer once already, and "it was the bottom one" is not knowing it. The numeric ones are not here at all — a maths question with a number for an answer is asked with tiles from the start (§24y) — so what gets re-ordered is the questions that genuinely pick from their own options ("which sits between −2 and −1?"). **The order is fixed for the whole run.** It is seeded on the card and the run, never on chance, because the player re-derives the card it is drawing whenever his data syncs, and until Oct 2026 that re-shuffled the three buttons *under his finger*, about once a minute, mid-question. He spotted it before anyone else did: "after some time, the options changed". Leaving a fix run half-done keeps the rest in the row, and ▶️ Resume / 🔄 Start over work as in §24d.
- **Sealing no longer blocks a retry** — 🔁 Review (§24v) offers every outstanding miss whenever he wants it. What sealing still does is what it was for: record the miss, put it in front of Dad, and get it explained. The 🔧 row is Dad's per-topic shortcut into the same questions.
- **Choice questions show three options** (§14b's rule, same reasoning), and the right one must never be the longest.
- **Build questions** hand him the answer in pieces: every character of it, shuffled, plus decoys (`seTiles`). He is being asked whether he knows the answer, not whether he can type.
- **A game is a question too.** The first wrong tap ends it: the board freezes on the right answer (the whole order filled in, the pairs lined up, the spot on the line lit green), the miss is recorded with what he tapped, and the same ✅ / ❌ verdict and **Next →** follow as on any other card. Until Oct 2026 a wrong tap only shook and he could keep tapping until the game gave in — the one place left in the player where a miss came with a second go.

### 24g. Videos he cannot walk out of

A video only earns its place because questions follow it, and that only works if it is the video we chose. YouTube's own chrome is a corridor out: the title links away, the end screen offers six more, the avatar is a door.

So none of it is reachable. `youtube-nocookie.com` through the IFrame API with `controls=0`, a **transparent shield over the whole frame** so no click lands inside it, and every control he gets is ours (play/pause, ⏪10s, replay) driving the player through the API. The end screen never appears because the moment the video ends we cover it. It **fails open**: a video that will not load says so and lets him move on.

**One thing to listen for.** A video block may carry a `watchFor` line, pinned above the frame *before* he presses play and still there while it runs: *"Listen for: why he doubles after adding only three faces."* Two held minutes with no job in them is two minutes of looking at a screen; a question in advance turns watching into hunting. All 108 videos in the Mathematics packs have one, and none of them gives its own answer away.

**Two minutes, then he is free.** The skip button is held for the first 120 seconds and reads `⏭ Skip in 1:12`; after that it reads `⏭ Skip to the questions` and ends the video. Two minutes is long enough that the video has made its point and short enough that a ten-minute upload cannot eat a third of his hour — and a lesson he is allowed to leave is a lesson he does not spend fighting.

The hold counts **playing seconds only**, so pausing it and walking away buys him nothing; rewinding still counts, because rewinding is watching. Skipping goes to the **questions**, not past them, and the button says so — the questions are the entire reason a video is here, and discovering them after pressing skip would read as a trick.

**⛶ Fullscreen is ours, not YouTube's.** A ⛶ button sits with the other controls (lesson and shelf, §24z). What goes fullscreen is the **whole block** — frame, shield, our controls, the skip and the *Listen for* line — so the shield still covers everything; YouTube's own fullscreen stays off (`fs: 0`). It asks for the Fullscreen API and a landscape lock (the Android shell already hosts element fullscreen through `onShowCustomView`), and pins itself over the viewport with CSS either way, because iOS refuses both. ✕, back or Esc leaves it, and so does the video ending, breaking or being skipped — the questions are below the block and he has to see them.

The Android shell closes the last gap — `isYouTube()` lets YouTube's frames load inside the WebView but swallows any **main-frame** navigation to them, so the watch page is unreachable even if something slips.

Videos are hand-picked with `npm run se:videos "<search>"`, which reads YouTube's search page and checks each candidate against the oEmbed endpoint — the single best test of "will this actually play in an iframe". No API key.

### 24h. "Generate more" — he asks, Dad decides

Any subtopic offers **➕ More questions** and **💡 Explain it differently**. Pressing one writes a row to the shared `app/steugene` doc and pushes Dad. **Nothing is generated.**

Dad answers from **Desk**. *Allow* runs the generation **on his device with his OpenRouter key** (`src/logic/steugeneAi.ts`, same key as Essays and the Gym), appends the blocks to that subtopic's bench, and pushes Ben back. *Deny* costs nothing. An unlimited "more" button wired to a paid API is a bill, not a study tool.

The model may only write the three **text** kinds. Videos are hand-picked and minigames are hand-built; neither is something a model should invent unsupervised. Everything it returns is validated structurally and anything malformed is dropped — a broken question is worse than one fewer, because he cannot tell a broken one from a hard one.

**One open ask per subtopic per kind** — the button is not a doorbell.

### 24i. The report (`/steugene7/report`)

The page Dad actually opens. Not a leaderboard: **worst first**, so the ten minutes he has with Ben go on the right thing. Per subtopic — accuracy, attempts, real minutes, last seen — and anything **under 60% with 4+ attempts is flagged "needs a hand"**. Under it, the latest misses with what he said and what it should have been. Ben sees his own; Dad sees Ben's through `kidData`.

### 24t. 🤝 "Helping him" — the answer key, for the person explaining (`/steugene7/helping`)

Dad sits down next to him. Ben is on his tablet, stuck. Dad opens **🤝 Helping** on his own phone and sees **the exact card on Ben's screen** — the prompt, the drawing, the three options — and underneath it, openly:

- ✅ **the answer**, as text,
- 💡 **the `why`**, the one sentence the card would say either way,
- 🪜 **the whole walk-through**, every step, with its pictures.

That is the only screen in the app that shows an answer key, and it exists for two reasons. The first is that explaining is a different job from answering, and you cannot do it from behind the same blindfold. The second is honest: **a grade-7 parent does not always know the method either.** The walk-through is written to teach the move, so reading it is how Dad learns it thirty seconds before Ben does.

- **It is parent-only**, by URL and by render. It is not on Ben's bottom menu and `pathToRoute` will not open it for him (§1c).
- **It needs no new data.** Ben's device already writes `steugene.run` on every answer and every card (§24d), and the parent session already live-syncs his whole world. The page is a pure read — nothing on it can mark an answer, end a lesson, or unseal a miss. Those stay on the Desk (§24f).
- **The walk-through it shows is worked on different numbers** (§24f). That is exactly what makes it safe to read out loud while the question is still on his screen: it hands over the method, not the answer.
- **"He has not answered yet" is a warning, not a status.** Once he taps, it is final (§24f) — so the page says so. The window for explaining closes at the tap.
- **A card he has already answered** shows what he put, right or wrong, and whether he asked for a nudge first (§24p).
- **A video card** shows what he was told to listen for (§24g) and all of its follow-up questions with their answers, so Dad can read ahead while it plays.
- **Choice options are NOT re-shuffled here**, unlike a fix run (§24f) — and nothing on the page ever names a position. The answer is always given as text, so Dad reading "the 150 one" can never be wrong about which button that is on Ben's screen.
- **A run left open since Tuesday is not a lesson in flight.** The page says how long nothing has moved, and the Desk's live line (a green pulsing dot, one tap through) only appears while something has happened in the last **45 minutes**.
- Dad's phone has usually never loaded that subtopic's pack — nothing on his side started the lesson — so the chunk is fetched on open (§24k).

### 24u. Where he is NOW, not everywhere he has been

**A wrong answer with no route back does not count.** Ben's rational-numbers topic read **89%** while he had **nothing sealed**, which looked impossible — and was the clue. Seven of his answers were to block ids beginning `rn-…`, recorded on 16 Oct before the maths year was rewritten by hand (§24n). Every id in that pack is `rat-…` now, so **those seven questions do not exist any more**; they were also in no lock, so no 🔧 row would ever offer them. Seven wrong answers to questions nobody can ask him, holding the topic down for ever, with nothing he or anyone else able to touch them. (§24n is why a pack must never rename an id he has played. It got renamed anyway, and nothing noticed.)

`seRetired` takes them out of the score. It is defined on the **locks**, not on the packs: a miss leaves a lock by exactly two honest routes — redone right on a later day (latest answer right, so not retired) or redone wrong (a fresh lock opens, so not retired) — which makes "wrong and in no open lock" precisely "there is no way for him to put this right". That needs no pack loaded, which matters because the Report draws 106 lazily-loaded subtopics, and it cannot hide a real miss, because a real miss has an open lock until he has actually fixed it. They are counted in **neither** `asked` nor `right` — not credited as correct, just not evidence of anything — and reported on the topic sheet as `🗑️ 7 older questions are not in this lesson any more`, so the arithmetic still adds up on screen. `locks` is a required argument to `seNowBySubtopic` for this reason: a caller that omitted them would see no open locks, forgive every wrong answer on record, and report 100% for everything.

With that, the topic reads **100% (54 of 54)**, with 18 misses repaired and resting until tomorrow — which is what actually happened.

**A percentage has to be able to explain itself.** "Why is it 89% if he fixed all the questions?" is a fair question, and the page could not answer it: a percentage says how many are wrong and nothing about *why they are still wrong* — and in this app the usual reason is that they are **sealed and waiting on Dad** (§24f), which is not about him at all. Tapping a topic now shows the arithmetic (`seStuck`): the big number, `n of m questions right on your latest go`, and under it a line per bucket — `🔧 n missed then fixed` (counted right), `⏳ n got right today, one more go tomorrow`, `🔧 n ready to fix now`, and `🔒 n still sealed — Dad has to unlock them, that is what is holding this number down`. A question that is wrong and in **no** bucket is reported as such, because that should not be possible and a silent one would be invisible.

**"Mistakes to fix" means mistakes he can fix.** §24f has always split a fix group in two — `ready` is what he may redo today, and the rest are misses he already got right *today*, which rest until tomorrow because getting it right ten minutes after being told the answer is not evidence of anything. The page drew both as the same orange **🔧 … — mistakes to fix** row, disabled, with the full count still on it. So an evening spent repairing every single miss in a chapter ended with the page still showing a list of mistakes to fix, which is the one thing it was not. A group with nothing ready is now a green **✅ … — fixed today** row, not a button, counting what comes back tomorrow; the orange row only appears when there is something he can actually do, and its badge counts only that. On Dad's copy both are read-only — Ben's misses are his to redo.


Two numbers on this app were liars, and they lied in the same direction: they both said he had not moved.

**The 📍 pin was a constant.** `CURRENT_SUBTOPIC` was set by hand and described where the class was the day somebody last edited it. He finished the rational-numbers chapter, redid every sealed miss in it, and the pin was still on rational numbers — because a constant cannot know. The pin is now **the furthest subtopic he has reached in each subject**, read off his own record (`seReached`), in the year's own teaching order. Furthest *reached*, not most *recent*, on purpose: "mistakes to fix" (§24f) and the warm-up (§24q) both send him back to older work, and a pin that followed his last answer would walk backwards every time he did either. Subjects he has not opened get no pin. `CURRENT_SUBTOPIC` survives only as the seed for which card the page opens on before he has done anything.

**The percentage could not be repaired.** It was lifetime accuracy — every attempt he had ever made, over every attempt he had ever made. So the four misses he had just spent an evening fixing stayed in the denominator for ever, the row still read 67%, and the Report flagged a chapter he had finished as one that *needs a hand*. That is the number that decides where my ten minutes with him go, and it was pointing at the one place they were no longer needed.

Every score in the app is now **one answer per question, the most recent one** (`seNowBySubtopic`):

- `asked` — distinct questions he has any answer on record for; `right` — how many his latest answer gets right.
- `repaired` — of those, how many he had got **wrong** at some point before. This keeps the honest half of the old number: that it took him two goes. It is shown as `🔧 n fixed`, on his row and on mine.
- `broken` — how many his latest answer **still** gets wrong. This is the only count that should ever pull my attention.
- **`✅` and "nothing left wrong"** when `broken` is 0 over at least 4 questions. The Report has to be able to say a chapter is finished, and a percentage alone cannot tell "never missed one" from "fixed them all".
- **"needs a hand" now means he still gets them wrong**, not that he once did.
- **"Latest misses" became "Still getting these wrong"** — a miss he has since redone correctly is not something to sit down with him about, and listing it was the Report telling me he could not do what he had just proved he could.
- `seCanDo` (§24r) is measured the same way, because getting it right on the second go is exactly what learning it looks like, and a 💪 line he can never earn by repairing is a line that punishes repair.
- **Fallback:** the history is capped at `SE_HISTORY_CAP` (600 answers), so a subtopic from early in the year can roll out of it entirely. Where there is no history left to measure, the cached lifetime ratio is used — stale is better than showing a chapter he has done as untouched.

**And the reason a count can be stuck at all is named on the page.** Misses are sealed and only Dad can unseal them (§24f). A row that says `❌ 4 still wrong` with no explanation reads as his failure, when what stands between him and fixing them is a button on my desk — so the row also says `🔒 4 sealed, waiting for you`, and the Report opens with a card telling me how many are waiting and where the button is.

**Dad's copy of "The year" reads Ben's world.** It used to read Dad's own, so the one tab that shows the pins and the ✅s showed an empty map to the only person who wanted the overview. What *starts* something still belongs to whoever is logged in: Ben's sealed misses are his to redo.

### 24v. 🔁 Review — his own mistakes, by chapter, with no door on it (`/steugene7/review`)

**The rule this replaced.** A miss he got right on the *same day* he made it did not count: it stayed on its lock and needed one more right answer on a later day. The reasoning was sound — repeating an answer you were told an hour ago proves little. In practice Ben spent an evening repairing every outstanding miss in a chapter, got all eighteen right, and the page still said **"Rational numbers — mistakes to fix · 18"** with no way to act on it. A gate he cannot open, in front of work he has already done, is worth less than the spacing it buys. It is gone: a right answer settles the miss, same day or not.

**What is there instead.** One card per **strand** — the chapter his class names, "Number Sense and Numeration", not "Comparing rational numbers" — carrying every question in it whose **latest answer is wrong**, with the count as the headline. Tap it and he gets a lesson built from them.

- **By strand, not by subtopic**, because that is the unit he thinks in, and because a review drawn from one subtopic is four questions while a review drawn from the strand is a lesson. It is the only run that spans subtopics: `SeRun.subs` maps each dealt block to the pack it came from, every answer is filed against its own subtopic, and the minutes are split between the subtopics he actually answered in.
- **No permission needed.** Sealed or not, every outstanding miss is on the pile. §24f still records every miss and still puts it on Dad's desk to explain — that is what sealing is *for* — but it no longer stands between him and a second attempt. The 🔧 "mistakes to fix" row remains as Dad's per-topic shortcut; Review is the open door.
- **Coldest first:** the one he has gone longest without putting right.
- **Each question comes with its `lead` card** — the picture that teaches it (§24d), once. A review that only re-asks is a test; this is another go at understanding it, so the explanation comes first.
- **A choice re-shuffles its options** (§24f): he has seen the card and its right answer once already, and "it was the bottom one" is not knowing it.
- **It fills the length he picked and stops**, and the length chips are on the page. Twenty mistakes in one sitting is not a review, it is a punishment; the rest keep. The budget is **the real target divided by `SE_REAL_PACE` (1.4)**, not multiplied by `SE_PLAN_HEADROOM` like a lesson's: a lesson's queue is a buffer that the clock ends and the bench tops up, while a review's queue *is* its length and there is no bench behind it. That lands a 15-minute review on about ten questions — the eight or so a 15-minute lesson gets through.
- **Get one right and it is off the pile for good**, said back to him on the result card. Get it wrong and it is sealed afresh and back on the pile, which is the same thing happening again rather than a punishment for trying.
- **Retired questions are not on it** (§24u): a question that no longer exists cannot be reviewed.
- **Every finish settles, not just a fix run.** Getting a sealed question right in a review used to leave its lock open, because only a "mistakes to fix" run called the settler. Any route counts now.
- **`seHealLocks`** runs once per login and clears what the old rule left behind — any lock miss with a right answer on record. Ben's eighteen go to zero the first time he opens the app.

### 24w. 🎛️ Build your own review

The second half of the Review tab, and a different thing from the first. 🔁 Review (§24v) is **what he is getting wrong**, decided for him. This is **what he wants to go over**, decided by him.

- **He picks chapters**, as many as he likes — strands, never subtopics. "Number Sense and Numeration" is a thing he and his class have a name for; "Comparing rational numbers" is a page of it, and nobody revises a page.
- **The pool is only what he has already answered.** A review of material he has never been taught is a lesson with the explanations taken out, so the questions come from his history — which means a subtopic he has never opened cannot appear, and a chapter he has barely started offers only the handful he has actually met. That is what "topics, not subtopics, and nothing new" means.
- **He picks the length**, from the same `SE_LENGTHS` chips as a lesson, and one set of chips on the page sets it for both kinds of review.
- **Mistakes first, coldest first, each with the card that teaches it** (§24d). Then everything he got right, **shuffled**, with no lead cards: he does not need teaching on those and the seconds buy another question instead. Two custom reviews of the same chapters are never the same lesson.
- **The counts are true.** Both lists are filtered by whether the question's card is still in a pack: 11 of Ben's 54 answered rational-numbers questions are `rn-…` ids he got *right* before the year was rewritten (§24u) — not retired, because retirement is about what counts *against* him, but not askable either. The page fetches the packs he has worked in before drawing any number, and offers the 43 it can actually deal. `seStartCustomReview` filters again with the real deck in hand, because a screen's filter is advisory and the queue must not contain a card that does not exist.
- It is **not** scored as clearing a pile — most of it is work he already had right — so the result card does not claim mistakes came off. Any genuine miss in it is sealed like any other (§24f) and lands back on the 🔁 pile.

### 24x. 📊 The report, for him (`/steugene7/report`)

One URL, two pages. §24i wrote this tab for Dad and said so in its own comment — *"the page I actually open"* — and then showed Ben the same thing: his chapters sorted **worst first**, a percentage, his wrong answers printed back at him, and no button. For planning ten minutes with him that is right. For him it is a verdict he cannot act on, and it opened with "1 topic started · 47 min", which reads like he has done nothing when he has answered 81 questions.

**His copy now opens on what he did.** Four tiles: 🔥 days in a row, ✅ questions answered, 🔧 missed-then-fixed, ⏱️ minutes of real work. Schoolwork pays no coins on purpose (§24), so these numbers are the only currency this page has, and none of them were on it. 🔧 is the one that matters — "you fixed 18 questions" is a sentence about learning, which a percentage is not.

**💪 Strongest, then 🎯 worth another look** — three each, best first, four tries minimum to have an opinion either way (§24r). The full worst-first list stays on Dad's copy.

**His wrong answers are not printed on his copy.** Re-reading a mistake teaches nobody anything; redoing it does, and 🔁 Review (§24v) exists for exactly that. He gets the count. Dad keeps the list, because that is what the ten minutes is planned from.

**One button, at the bottom, always.** Mistakes outstanding → 🔁 go and fix them. None → ▶️ start the next chapter. The page used to end in prose, which left the next move to him, and that is the step where an evening dies.

#### The year map and the pace (`src/logic/steugenePace.ts`)

The percentages answered *how well*. Nothing answered **how far**, which is the question a twelve-year-old actually asks — and the question behind "should we leave maths alone for a fortnight and do History?"

- **🗺️ A dot per chapter**, per subject, in the order his class walks it: 🟢 done, 🟡 started, ⚪ not yet — plus a blue bar at the point the calendar says he should have reached. 106 dots, the whole year, on one screen.
- **"Done" is the §24r bar**, not "opened": four questions asked and three in four right on his latest answers. A chapter he has started badly is yellow, not green.
- **The calendar is derived, not typed in.** The year is the Tuesday after the first Monday in September to the last Friday in June; History's window shuts on 31 January and Geography's opens on 1 February, because that is how the curriculum arrived (§24). Weeks are **school** weeks — the Christmas fortnight and March break come out, since counting them as working time quietly makes every target too easy. Dates step with `setDate`, not `+= 86_400_000`, so a clock change cannot skip a day and break a streak.
- **A window closes as well as opening.** In June, History is not "behind", it is **over** — so it is never the thing to pick up tonight, and the card says so separately: still worth doing, no longer on the clock. Geography before February is `not-yet`, never behind, and an empty row there is not a problem.
- **`due` spreads a subject evenly across its own window.** That is not how a class teaches, but it is how you tell in October whether June is reachable. It is a percentage of the *year*, never of him.
- **One number in minutes a week.** "We are a bit behind" and "two and a half hours a week" are not the same instruction. `minutesEach` is his **measured throughput** — every second on the clock (§24d) divided by the chapters actually finished — for the same reason the gym stopped quoting plan time (§18z): a pace he cannot hold is a plan that runs out of year in May. Before anything is finished it says so and uses a 45-minute guess.
- **A shutting window outranks a worse one.** In October maths needs more chapters a week than History does, but History has to be finished by the end of January and maths has until June, so the answer to "what tonight?" is History. Ranking by "furthest behind" alone would say maths right up to the week History became impossible.
- **Under a week left, it stops quoting a rate.** A hundred chapters over the last two days is a true number and useless advice, so it says what is left and when the year ends.

Dad's copy keeps everything it had and gains the map and the pace line, because the stop-maths-do-Geography call is his to make.

As of 18 October 2026 that reads: 104 chapters left, 47 min each at his own measured pace, **2 h 31 m a week** to finish by 25 June — and ⚠️ History, 15 chapters in 13 weeks, shutting on 31 January.

### 24y. A number is built, never picked

Three buttons with a number on each is a **one-in-three guess**, and on a question he cannot do, guessing is free. So in **Mathematics** (which here includes Coding and Financial Literacy — the whole 🔢 subject), a question whose answer is a number is asked with **tiles**, never with options. There is no list to choose from, so the only way to put `-15` in the slot is to have worked out that it is −15 — and the hand still contains every character of the answer, because reading is his difficulty and a blank keypad would test that instead (§24f).

- **It is a conversion, not a rewrite.** Every numeric maths question already written keeps its id, its prompt, its picture, its `why` and its walk-through, and is dealt as a build (`seAsBuild`). 377 of the 896 written maths questions convert today; the authored builds are untouched. Nothing in a pack has to be re-authored, and anything the AI generates (§24h) goes the same way.
- **The wrong options become the decoy tiles.** Their digits are better decoys than anything generated, because they are the mistakes somebody expected him to make.
- **It happens at the one door** every route into a lesson reads a pack through (`seAvailable`), so the planner sizes the queue with build seconds, the player draws tiles, and 🤝 Helping him (§24t) shows Dad the same card Ben has.
- **The unit is printed beside the slot, not built**: `$` in front, `%`, `°C`, ` m` after. The tiles are for the number, which is the thing being asked — assembling `°` and `C` out of the hand tests nothing, and a `$` tile on the money questions gives the game away. It is still recorded and shown with its unit, so the report reads `$41`.
- **Two kinds of question stay on three buttons.** Anything that **picks from its own options** — "Which of these is a perfect square? 48 / 49 / 50" has no answer to build, the options *are* the question — and anything whose answer is not a short plain number: a 3,000,000,000 Berry bounty, a mixed number, `line 2`, a word. Thirteen taps to spell an answer is a reading test again.
- **"7.5" answers "7.50".** Handed the tiles for `7.50` he builds `7.5`, which is the same number and the same understanding; marking it wrong would teach him to count zeroes. Fractions are compared as text on purpose — `4/8` is not an answer to a question that asked for lowest terms.

### 24z. 🎬 The shelf — every video in the year, by chapter (`/steugene7/videos`)

The videos were always in there. They were only reachable **by luck**: a video lives inside a lesson queue, so getting back to the one that finally explained circumference meant starting the circles lesson again and hoping the planner dealt it. For a boy who learns by watching — the Gym learned the same thing about exercise demos (§18l) — that is backwards. The film is the part he gets most out of, and it was the one part of the app he could not point at.

So **every video in the year is on one page**, laid out in the shape of his year: **subject → chapter → page → the films on it**, in the curriculum's own teaching order (§24a). 304 videos, 27 hours, across all 106 subtopics. A subtopic with no video simply is not on the shelf.

- **It is a shelf, not a lesson.** Nothing is asked afterwards, nothing is recorded, nothing is paid. The video block inside a lesson is held for two minutes and leads to questions because that is the only reason it earned its place there (§24g); a video *he went looking for* needs neither, and a hold on it would just teach him to avoid the shelf.
- **The shield stays on.** Same locked player, same `youtube-nocookie` through the IFrame API, same transparent shield over the frame, same credit line that is never a link. The shield was never about the hold — YouTube's chrome is a corridor out whatever brought him to the frame (§24g).
- **The `watchFor` line stays too**, pinned above the frame. On a re-watch it is the whole value: it is what turns "play it again" into "play it again *for this*".
- **Thumbnails, not a list of titles.** YouTube's own still, 320 × 180, is the biggest thing on each row. He reads slowly and recognises pictures instantly, so a wall of titles is a wall and a wall of stills is a shelf he can scan. They cost the repo no storage (CLAUDE.md), `ytimg.com` is already allowed through the Android shell (§24g), and the service worker caches them `CacheFirst` — so the shelf costs its pictures once and scrolls free afterwards, tablet included.
- **✅ means "you have met this one in a lesson"**, read off `stat.seen` — the list of block ids a subtopic has already dealt him, which exists anyway so a repeat deals different cards. The shelf writes **nothing** of its own: a watch counter would be a new field in his save, and the honest sentence was available for free.
- **Search matches the chapter, not just the title.** He does not remember what a video was called; he remembers that it was the circle one. So the box reads the title, the channel, the `watchFor`, the page and the chapter, and anything with no hits left in it drops out of the list entirely rather than leaving him scrolling past twenty empty chapters.
- **📘 Do this lesson** sits under the player: the shelf is the one place in the app that names a chapter without being a way into it, and a boy who just watched the circle video is as ready as he will ever be. Dad's copy of the page does not offer it — starting a lesson in Ben's name is not Dad's to do (§24f).

**The catalogue is generated, and checked.** The shelf cannot read the packs: there are 106 of them, one lazy chunk each, ~4 MB in all (§24k), and printing 304 titles is not worth the whole download. So `npm run se:video-index` copies the labels out into `src/steugene/videoIndex.ts` (~60 kB, its own chunk with the page, so nobody who never opens the tab pays for it). The pack stays the only place a video is **authored** — and `npm run se:audit` **fails** when the copy has drifted, because a stale shelf is either a video he cannot find or a row that plays nothing. It spends nothing and asks no API anything.

### 24ab. 🧭 Tips — how to start, when the question is a wall of words (`/steugene7/tips`)

**He can do the maths.** Ask him 3/4 of 64 and he has it before you finish the sentence. Put the same sum inside four lines of English and he stops — not at the arithmetic, at the paragraph. Word problems are the thing in grade 7 that actually defeats him, and "read it again" is not a method.

So the first move is written down, and it is the same first move every time:

1. **Read it twice.** The first time, ignore every number.
2. **Find the question.** Nearly always the last sentence. Say it out loud.
3. **Circle each number** and write what it counts.
4. **Draw one bar.** Cut it with the first fraction.
5. **Answer the question from move 2** — then add the pieces back up and see if they make the whole.

Plus, per plan, a **stuck list** (try it with an easy number; cross out the words that are not maths; read only as far as the first full stop) and a **clue table** (*of* → ×, *the remaining* → start again from what is left, *each* → ÷). The plans live as data in `src/steugene/tips.ts`, which is what lets the same five words appear in three places instead of three versions of them appearing in three places.

**The page is a ladder of worked examples, not a page of advice.** A page of advice was the first attempt and it was the wrong shape: he does not need to be told the method, he needs to watch it happen on a real question, over and over, until it is familiar. So `/steugene7/tips` is **ten problems solved in front of him**, one move per tap, easy to hard — two with one cut, three with two cuts, then his own worksheet (Victoria's flour, Clayton's drums), then the four that run backwards (Julia's holiday, Ramon's pay, the V-Bucks).

**One bar does the explaining** (`SeBarModel`). Not a drawing per step: the same bar, whose boxes keep their identity across the moves, so spending part of it is a width transition — the spent boxes shrink to nothing and what is left stretches out to fill the bar. That single movement is the whole design. "The remaining becomes the new whole" is a sentence he can read ten times and still not use; a bar that does it in front of him is the same idea with nothing left to misread. Five states and no more: **plain** (untouched), **gone** (spent — it is what leaves the bar), **left** (what the next sentence works on), **take** (what this move is taking), **answer**.

**The repeated beat is drawn identically every time**, because the point is never this question:

- ⭐ *the leftover becomes the whole bar* — in 8 of the 10, always at the same point in the story.
- 🔑 *one part is worth the number they told you* — in the four backwards ones, and then the bar **comes back** to full size and gets multiplied up.

He taps. No autoplay by default — a picture that moves on before he has finished reading teaches him he is too slow — with ▶️ there for when he wants it to run itself, the question sentence marked in yellow on every example (finding it is the move he skips), and a 🔊 that reads the problem. **Nothing is marked, scored or recorded**: it is a demonstration, and the moment it enters the report it becomes a test. The only state is a ✓ per way in `localStorage`, so the ladder shows him how far he has got.

**Every one of the ten can be drawn a second way** — as crates on a deck (§24ac). Same moves, same words, same ⭐. One method, two pictures.

- **The plan in words** is still there, collapsed at the bottom of the page, with a drawing on every move and his own pixel sprites bobbing across the card. It is what the bar above has been doing. It is on Dad's menu too — helping him at the kitchen table in different words to the ones the app used is how a boy ends up carrying two methods and trusting neither.
- **The 🧭 button on the question** is where it is used. It carries the current move's drawing too, re-mounted (and so re-animated) each time he steps on, because the motion is half of what the move is saying. It sits above "🤔 I don't get it yet" on every maths question made of sentences (12 words or more — `seTipFor`; "Work it out: 2/5 × 3" gets nothing, because a button that is not a help is clutter). Opened once, it stays open for the rest of the lesson: re-deciding to ask on every card is the friction it exists to remove.
- **It is not a nudge, and it is not recorded.** §24p's "I don't get it yet" works the same question on different numbers and marks the answer `helped`, because that is the answer moving towards him. The plan is the same four lines on every question in the year and moves nothing — so it costs him nothing, shows up nowhere, and he never has to weigh "will Dad see that I looked". The nudge is yellow and dashed; the plan is blue and solid. Two different offers must not look like one.

**The strategy is taught in the pack as well as offered on the page.** `math-frac-word` (§24a) opens on the five moves rather than on a fraction, and its bench carries **reading cards with no arithmetic in them at all** — "what is this question asking for?", "the 2/3 is two thirds of WHAT?", "which words tell you to start again from the leftover?" — because the move he misses is the one worth practising on its own. Four of its eight videos are about method, not fractions: the 3 Reads strategy on a one-step and a two-step problem, bar models, and turning English into a sum.

### 24ac. 🏴‍☠️ The same explanation, drawn a second way (`/steugene7/tips`)

**There is one method in this app and §24ab is it.** Two methods is the worst thing to hand a boy who already stalls at the paragraph — he would spend his attention choosing. What he can change is the **picture**:

- **▦ bars** — one bar, cut into equal parts. The spent parts collapse and the leftover stretches out to fill the bar. An **area** model: the whole is a length.
- **🏴‍☠️ crates** — the same parts as counted crates on the deck of a ship. The spent ones fall in the sea; the survivors renumber from 1. A **set** model: the whole is a pile of things.

That is the pair a textbook would use, and it is the only axis on which they differ. `SeCrates` reads **the very same `SeWorkStage` data** as `SeBarModel` — so the moves, the words, the arithmetic, the ⭐ and 🔑 and the answer cannot drift apart, because there is only one copy of them. Some days a length makes it obvious; some days counting objects does.

**The ⭐ lands harder on the deck, if anything.** When the leftover becomes the new whole, the doomed crates tip over the side and the survivors **renumber from 1** — the six crates that were 5…10 are now 1…6. "The remaining becomes the new whole" stops being a sentence to remember and becomes a thing he just watched happen to six boxes. The four backwards ones run it in reverse: the crates come back **out** of the water as the whole deck is restocked and multiplied up.

Three distinctions the deck draws that a bar cannot:

- **Spent is not the same as repacked.** A crate that was marked `gone` and then leaves goes in the sea. A crate that leaves without ever being spent was *re-cut* — Victoria's three fifths become ten tenths — and it simply is not on deck any more. Dropping those in the sea would say she threw away the flour she is about to bake with.
- **What sank stays visible.** The bar's spent parts collapse to nothing; the sea keeps them, faint and tilted, so he can still count what was used.
- **The bracket becomes a box.** The bar's brace is a dashed box drawn round the crates it names, with the same label.

Switching picture **keeps the move he is on**, because it is the same move: "draw me *this* bit the other way" is the entire reason for the second picture. The ladder counts **ten**, not twenty — a problem is ✓ when he reaches the end of it in whichever picture he watched, with a ▦ and a 🏴‍☠️ pill showing which. Sound reuses the duel's One Piece clips (§13) and adds no files: the chest cracks when the crates hit the water, the legendary lands on the last move.

Checked out of band: every move of every example rendered to static markup, the deck always numbered 1…n, every brace carrying its label, and every ⭐ move proved to take crates off the deck and put them in the sea.

### 24ad. 📝 Tests — the real papers, and only what he lost on them (`/steugene7/tests`)

He sits tests at school and they come home marked. Until this existed the marks went nowhere: the red circles were read once at the kitchen table and the paper went in a drawer, and the one thing in his whole week that says exactly what he cannot do yet was the one thing the app could not see.

**A test is its own section, not a chapter.** One card per paper, newest first, carrying **only the questions he got wrong or left blank**. The fourteen he got right are not on it — re-asking them teaches nothing and turns the page into a punishment for having sat a test. Tapping it deals exactly those questions, in **paper order**, each with the explain card that teaches it (§24d), no clock and no top-up.

- **In paper order, not coldest-first like a review** (§24v), because the thread through a paper is written to be walked that way: Math test 2 teaches *break a whole into slices* once at question 18 and then wants it again at 19, 20, 28, 30 and 31b.
- **Right once and it is off the paper for good**, said back to him on the result card — the same rule as 🔁 Review. The card counts *n of 10 put right* and the button deals only what is left. When nothing is left it becomes **🔄 Sit the whole paper again**, which is the only way a cleared paper is ever dealt a second time.
- **The explanation is on different numbers** (§24f). Every question carries its walk-through worked on a *different* sum or a *similar* word problem — 4 1/6 − 1 1/3 is taught with 5 1/4 − 2 1/2, Kalim's juice with Mia's bottles. Showing him the answer he just missed teaches him to copy.
- **A miss is sealed like any other** (§24f) and lands on 🔁 Review and on Dad's desk. Nothing about a test is a special case once he has answered: it is a maths question, so the numbers come as tiles (§24y) and the 🧭 plan offers itself on the word problems (§24ab).
- **It is not on the year's map.** `SE_SUBJECTS` never hears about it, so a test cannot appear in Subjects, the Finder, the 📍 pin or `seNext`. It *is* findable by id (`seFind`), which is what gives it a title on the lesson header, on 🤝 Helping, on the Desk's lock rows and as its own row on the Report, and its own card on 🔁 Review when he gets one wrong. A test is a thing that happened, not a thing the class is walking.

**Dad's copy is the same list opened out** (`adminTabs`, and parent-only by render as well as by menu, §24t). Per question: which number it was on the paper, **what he actually wrote**, one sentence on what went wrong, and then the full answer key — ✅ the answer, 💡 the `why`, 🪜 the whole walk-through — drawn by the *same* `HelpCard` the live 🤝 Helping page uses, so the two can never drift apart. Under it, **🗣️ What to say**: two or three lines of script.

The script is written down rather than left to me for the reason §24ab already gives: **helping him at the kitchen table in different words to the ones the app used is how a boy ends up carrying two methods and trusting neither.** It is also honest about the other half — a grade-7 parent does not always know the method either, and "do not start at the arithmetic, start at *you have 1 slice and 2 are leaving*" is the sentence I would not have thought of on my own.

**Math test 2 · 3 Nov 2026** (Online Workbook 7A, Chapter 3 Review/Test — 16/20, then page 2 and the bonus). Ten questions. **Six of them are one mistake**: 4 1/6 − 1 1/3, 5 2/9 − 3 1/3, 7 5/12 − 2 7/8, 1 5/7 − 2/5 − 3/5, Kalim's juice and the melon all needed a whole broken into slices, and all six came back as a **negative fraction** — `3 −1/6`, `−1/9`, `5 −11/24`, `−2/9`. His teacher wrote it across question 30 in red: *No negative integers in a fraction. All proper fractions are under a whole.* The other four are each their own thing: the word for the shared bottom number (he answered "reciprocal"), **finishing a "Solve" question with a sentence** — he had 8/9 right and lost the mark for stopping at the number — and the 3-mark bonus he did not attempt, which is one division he can already do.

**Adding the next paper is a file and one line.** `src/steugene/tests/math-test-3.ts` (the misses only, each with its `lead` and a walk-through on different numbers), then the top of `SE_TESTS` in `src/steugene/tests/index.ts`. Nothing on the page knows anything about Math test 2. `npm run se:audit` holds a test pack to the **hand-written bar** (§24n): three options, the right one never the longest, a `why` that agrees with its own key, tiles that can spell the answer, a walk-through on every question, every `lead` an explain card in the same pack — plus that every question on the paper points at a block that exists and has something for Dad to say about it. **Block ids are permanent** (§24b): `t2-…` for Math test 2, `t3-…` for the next one.

### 24ae. 🔤 Language "build the word" is multiple choice (`/steugene7/lesson`)

All 129 Language `build` blocks (`lang-*`) are dealt as **3-option choice cards**, not letter tiles — the Language questions are about the word, not about assembling it. The block, its id, answer and history are unchanged ([src/steugene/langChoices.ts](src/steugene/langChoices.ts) maps each id to two hand-written wrong options and one alternate wording); only the card changes.

- **The options always rotate.** New order every time the card is dealt, and the right answer never lands in the same slot twice running.
- **The question sometimes changes, the answer never does.** Half the time the card asks the same thing another way (`alt`).
- **Wrong options are real things of the same kind** (other words from the chapter, a real homonym, or the classic misspelling on the spelling cards) — never random letters.
- Blocks without an entry (e.g. ones Ben's ✨ button generates later) stay as tiles.

### 24j. URLs (§1c)

`/steugene7/subjects` · `/steugene7/finder` · `/steugene7/videos` · `/steugene7/tips` · `/steugene7/tests` · `/steugene7/lesson` · `/steugene7/review` · `/steugene7/report`, and for Diogo `/steugene7/desk` and `/steugene7/helping` (plus the same `/steugene7/videos`, `/steugene7/tips` and `/steugene7/tests`).

Code: `src/logic/steugene.ts` (the year), `src/steugene/` (types + packs + `videoIndex.ts`, the shelf's catalogue + `tips.ts`, the plans, §24ab + `worked.ts`, the ten worked examples and their moves, §24ab/§24ac + `tests/`, the real papers and what he lost on them, §24ad), `src/logic/steugeneLesson.ts` (the planner and the tiles), `src/logic/steugeneVideos.ts` (the shelf, §24z), `src/logic/steugeneAi.ts` (§24h), `src/lib/speak.ts` (§24c), `src/components/steugene/` (the player, the drawings, the locked video, the shelf, the answer key), `src/logic/steugenePace.ts` (the school calendar and the pace, §24x), `src/screens/StEugeneScreen.tsx` (the nine pages), `onStEugeneWrite` in `functions/index.js` (the pushes).


## 25. The Sunday email — Ben's week, in my inbox (`npm run email:weekly`)

Two of this app's best pages are pages **I have to remember to open**. The Banker's desk knows Ben has been sitting on three unallocated paydays; the Report knows four of his mistakes are sealed behind a button only I can press (§24f). Neither of them can say so unless I go and look, and the weeks I do not look are exactly the weeks it matters.

So once a week it comes to me instead. Sunday 08:30, by email, read-only.

- **It opens with what I have to do**, never with the numbers. 🎯 *Do this week* is at most **five items, ranked** — sealed mistakes first (they are the only thing in the app that is stuck on me), then an allowance he has not placed, a payback waiting on "Got it", an undecided Shock Test, a failing market feed, and the subject whose window is shutting. No actions outstanding and it says so in one green line. A list of nine is a list nobody acts on.
- **🏦 The money** (§8b) — total treasure and its week's move, every chest with its balance, what he put in, what it earned and its lifetime return, Dad's RESP, his Berries, and **every transaction of the week** in plain words. A week figure is the **balance** moving, so a $6 transfer out of the Rocket Ship reads −83% and has nothing to do with the Nasdaq; the email says that under the section rather than quietly passing it off as a return.
- **🏫 St. Eugene 7** (§24) — the pace line (chapters left · his own measured minutes each · hours a week to finish by June), a row per subject with done/total, what the calendar says is due, the weeks left in its window and the state (§24x), the four show-up numbers (§24x), what he actually did **this week** (questions, how many right, days at it, chapters touched), the chapters still under 60%, and the questions his **latest** answer still gets wrong (§24u) as he saw them.
- **Silence is a finding.** Seven days with no lesson is its own action item, because that is the week it is easiest not to notice.

### How it is built

- **It computes nothing of its own.** `scripts/weekly-email.entry.ts` is TypeScript so it can call the app's own `simulateBank`, `seNowBySubtopic`, `sePaceBySubject`, `sePlanOfYear` and `seShowUp`. A second implementation of "how far behind is History" would drift from the screen within a month, and then the email and the app would disagree about his year.
- **It never writes.** The bank is caught up to today on a `structuredClone`, so the email quotes today's balance without a cron job mutating Ben's save at half past eight on a Sunday. Both documents it touches (`profiles/ben`, `app/marketData`) are read-only to it.
- **It spends no AI.** Every sentence in it is assembled from his own data (CLAUDE.md — the OpenRouter key is the app's, not a tool).
- **Gmail SMTP via nodemailer**, the same shape as the CheckSites page-watch digest. The App Password is read from the **macOS Keychain** at send time (`wheels-gmail`, falling back to the `ryfc-watch-gmail` entry for the same address) so it is never on disk and never in this repo.
- **Cron, not launchd**: `scripts/weekly-email-cron.sh` at `30 8 * * 0`, beside the existing `bank:market` job at 08:13 — so the balances it quotes come from that morning's market series, not yesterday's.
- `npm run email:weekly -- --dry-run` prints it and sends nothing; `--out file.html` writes the HTML to open in a browser.

It has no URL, because it has no page: it is a cron job like `bank:market`, not a sub-app (§1c).

Code: `scripts/weekly-email.mjs` (read + send), `scripts/weekly-email.entry.ts` (the report), `scripts/weekly-email-cron.sh` (the schedule).


## 26. Usage — what we actually use (the 📈 Usage app, Diogo only)

This app has grown to twenty-odd sub-apps and a hundred-odd pages, and **nobody knows which of them anybody opens**. A feature that Ben used twice in July is indistinguishable, from the inside, from the one he opens every evening — so nothing can safely be deleted, and every new idea is piled on top of a floor that may be rotten.

So the app measures itself. For a week, then a month, it writes down everything that happens in it, and `/usage/unused` answers the only question that matters for cleanup: **which pages did nobody open?**

### 26a. What is logged

Four kinds of event, and none of them needs a line of code in the feature being measured:

- **`view:<app>-<tab>`** — every page open. `App.tsx` logs the router, not the screens, so a page added next month is measured the day it ships and cannot be forgotten.
- **`act:<action>`** — every store action that ran. `useStore`'s whole returned object is wrapped once (`instrumentActions`), so *using* a feature is distinguishable from merely *opening* it: `/bank/grow` opened eleven times with no `bankAllocate` means he looks at the chart and never allocates.
- **`tap:<label>`** — every tap anywhere, named by what it says on it ("✓ Got it", "Spin", "Start session"). One capturing click listener on the document, no instrumented buttons.
- **`ses:open` / `ses:login`** — the app being opened, and someone getting past the PIN.

…plus **page time** (`seconds` per `app-tab`) and **the hour it happened in** (`hours`). Page time is counted, not measured: a beat every 15 seconds adds itself to the open page while the screen is visible **and** somebody has touched it in the last ten minutes. A phone left face-up on the table stops counting; a video playing with a tap a minute ago keeps counting.

**What is never logged**: the value of any input, and anything a `data-usage-off` ancestor covers. A `data-usage` attribute on a container relabels every tap inside it — that is how the PIN pad and the final-test code pad report `pin key` / `code key` rather than the digits, in order (`src/components/PinLock.tsx`, `src/components/FinalTest.tsx`).

**What is deliberately NOT logged**: selectors the UI calls while rendering, timers (`rollover`, `seTick`), and "I have seen it" writes that a banner appearing causes rather than a finger. They are listed in `SILENT` in `src/lib/usage.ts`; counting them would bury everything that is actually a person doing something. Nested calls count once — an action calling another action through `get()` is one thing happening, not two.

### 26b. Where it goes

`usage/{profileId}__{date}__{deviceId}` — **one document per person per day per device**.

- Per **device** because a device then owns its document outright: it rewrites it whole on every flush, needs no merge logic, and can never clobber what the tablet wrote. The report just sums them; everything in the document is additive.
- Per **day** because that is the unit the sweep deletes and every query filters on.
- It is **one document, not one per event**: a day of heavy use is ~2 writes a minute at worst, not a thousand documents. `counts` is uncapped (bar a 600-key ceiling, past which free-text labels fold into `tap:other`); `events` is a 500-entry trail, at most 20 per key, so a day of tapping `pin key` cannot become the whole trail. Anything not in the trail is still in the counts.
- Reloading the app mid-day folds in what the server already holds for that device-day before the first write, so a refresh never throws the morning away.
- Writes are debounced 30s, forced when the page is hidden, and swept every 5 minutes for page time. Every failure is swallowed: **a logger that can break the app it watches is worse than no logger** (same rule as `src/lib/errorLog.ts`).

### 26c. The pages

- **`/usage/apps`** — time on screen, page opens, everything logged, unused pages; then every app ranked by opens, each expanding into its own pages with time, opens and who.
- **`/usage/unused`** — **the cleanup list**: every route `registry.ts` can reach that nobody opened in the window, whole-cold apps first. Underneath, the opposite direction: pages that *were* opened and no longer exist in the registry, which is how a stale bookmark or a half-removed feature shows up.
- **`/usage/actions`** — actions and taps, ranked, with a filter box. The answer to "is this feature used, or just visited?".
- **`/usage/people`** — Ben and me side by side: days, logins, page opens, actions, taps, devices, our top apps, and a 24-bar histogram of the hours we each use it. Events before the PIN are their own person ("Before the PIN"), so an app opened fourteen times and never unlocked is visible.
- **`/usage/log`** — the raw trail, newest first, filterable by person and by text, plus the housekeeping panel and 🧹 **Start the week over** (two taps, deletes every day file).

### 26d. It forgets

**Nothing older than 30 days survives.** Once a day, the first device to open the app deletes every `usage` document whose `date` is older than the cutoff. Thirty days is the whole retention policy: it is long enough to tell a real habit from a quiet week, and short enough that the collection stays a handful of small documents on the free plan.

### 26e. Reading it a week later

`npm run usage` prints the same report in the terminal (`-- 7` for a week, `-- 7 json` for the raw documents). It shares `src/logic/usageReport.ts` with the screen on purpose: the terminal and `/usage/apps` can never disagree about what got used.

It costs nothing and spends no AI (CLAUDE.md — the OpenRouter key is the app's, not a tool).

Code: `src/lib/usage.ts` (the collector, the writer, the sweep), `src/logic/usageReport.ts` (the arithmetic, shared), `src/screens/UsageScreen.tsx` (the five pages), `instrumentActions` in `src/store/useStore.ts` (one line), `trackView` in `src/App.tsx` (one effect), `scripts/usage-report.mjs` + `scripts/usage-report.entry.ts` (`npm run usage`).


## 27. 🎒 Test Prep — one real test, reviewed in under an hour (`/testprep/<test>`, `/testprep/<test>-quiz`)

He brings home the list of what a test covers. This app turns that list into **one lesson he can finish in under an hour, then a 20-question quiz**. It is not St. Eugene (§24): nothing is sealed, paced, planned or paid. Each test is a **pack** with **two pages of its own**: the lesson at `/testprep/<test>` and the quiz at `/testprep/<test>-quiz` (§1c — two tests never share a URL). The newest test is the first tab, and `/testprep` opens on it. A finished test's two tabs get hidden at `/admin/apps` (§1e).

| Test | Lesson | Quiz | Pack |
|---|---|---|---|
| 🏭 Science — Human Activity (from the sheets of 2026-12-16) | `/testprep/humans` | `/testprep/humans-quiz` | `ha` · `src/testprep/humanactivity.ts` |
| 🏰 History — Daily Life in Early Canada (test 2026-12-16) | `/testprep/history` | `/testprep/history-quiz` | `nf` · `src/testprep/newfrance.ts` |
| 🌿 Science — Ecosystems | `/testprep/science` | `/testprep/science-quiz` | `eco` · `src/testprep/ecosystems.ts` |

The pack id (`ha`, `nf`, `eco`) is the storage key for his progress and his quiz attempts; the tab is only the address. (Until 2026-12-15 the science pages were `/testprep/lesson` and `/testprep/quiz`; an old link now lands on the first tab.)

**First pack: Grade 7 Science — Ecosystems** (Ontario, *Interactions in the Environment*), from his sheet of 2026-12-14: what an ecosystem is, the 8 examples (tropical rainforest, temperate forest, grassland, desert, tundra, rivers and streams, coral reefs, mountains), biotic and abiotic elements, limits and sustainability, carrying capacity, biodiversity and the cycling of matter.

**Second pack: Grade 7 History — Daily Life in Early Canada, 1713–1800** (Ontario, *New France and British North America*), from his two worksheet pages of 2026-12-15 (*Complete Canadian Curriculum*, pp. 234–235), test the next day. **13 stops, about 28 minutes**:
- *The seigneurial system* — New France; who owned the land (king, then seigneurs, then habitants); why the strips were long, thin and on the river; the seigneur's jobs (church, flour mill for the grain, settling disputes); the habitants' duties (taxes, unpaid labour, part of the harvest); a tap-to-flip sort of the six worksheet words.
- *Habitants and Haudenosaunee* — who the Haudenosaunee are, then the sheet's chart one row per stop (gender roles, shelter, food, education, beliefs), each with a **side-by-side box** (`vs` in the pack: the two columns of that chart row, read aloud as one), then **Same and different**: the full chart, a Venn diagram, and the two sentence starters for the written answer ("Both the habitants and the Haudenosaunee…" / "The habitants…, but the Haudenosaunee…").
- The Haudenosaunee are a living people (Six Nations of the Grand River is in Ontario): no costume clichés, and in the quiz no crewmate *plays* one — the Straw Hats visit and watch.
- 25 Wikimedia Commons pictures, 482 KB (a 1709 map of the strips, Krieghoff's habitant paintings, a Seneca bark longhouse, the Hiawatha Belt); portraits and drawings are shown whole (`whole`), never cropped. 5 videos, 1:10 to 4:35, 12 minutes in all (Super Simple Sheets ×2, Fenimore Art Museum, New York State Museum, Wisconsin DPI).

**Third pack: Grade 7 Science — Human Activity** (Ontario, *Interactions in the Environment*), from his two worksheet pages of 2026-12-16 (*Complete Canadian Curriculum*, pp. 296–297). **11 stops, about 35 minutes**:
- *The 8 problems* — an opening stop with the sheet's eight problems as a tappable A–H grid (each card jumps to its stop), then **one stop per problem, always in the same order**: what people do, what it harms, then **the worksheet's own solution for it, by its number** (A acid rain from factories and cars · B sediment from construction and logging · C groundwater overuse · D fertilizer leaching into lakes · E dams flooding land · F invasive species · G industrial waste · H food transported far). Each has a **cause-and-effect row** of cards ending in a green "✅ Fix #n" line; groundwater also gets a drawing of the ground cut open (soil, water table, aquifer, a well).
- *Solutions* — **Match the fixes**: the eight worksheet solutions as tap-to-flip cards (guess the letter, tap: letter, problem and why). The key is 1B 2D 3H 4G 5E 6C 7A 8F; the stop names the two that are easy to swap (5 is power for a city, so the dam, E; 7 is walking to work, so fewer cars, A — not H), and two quiz questions aim at them. Then **Reduce, and even reverse**: Sudbury (pollution cut, limestone and millions of trees, the land green again) and the sheet's Science Fact on land conservation.
- Ontario examples where they exist: Lake Erie's algae bloom, zebra mussels, purple loosestrife, the emerald ash borer, a Dryden landfill, Sudbury, Killarney and Algonquin.
- 29 Wikimedia Commons pictures, 624 KB. 6 videos, 1:54 to 3:32, 16 minutes in all (National Geographic ×2, MooMooMath and Science, FuseSchool, California Department of Fish and Wildlife, Planet Pals Learning).

### 27a. The lesson (`/testprep/<test>`) — the science pack: 16 stops, about 55 minutes

- **One stop on screen at a time** (the ADHD rule: one thing, then the next). The map lists every stop with its own **minutes estimate** and a total "about N min left", computed from the words on the stop and the video's real length — never "a bit of work".
- **The teaching order is not the sheet's order**: biotic and abiotic come before the eight ecosystems, because every ecosystem is described by its abiotic factors. A 🗺️ **side by side** stop after the eight puts them in one grid (temperature + water), and each card jumps to its stop.
- **Every stop**: a title, a big real photo, 3–5 short lines (one idea each), more photos, an 🪪 **ID card** on the 8 ecosystems (the same five rows every time — temperature, water, plants, animals, where — so they compare), drawings, one short video, and a ⭐ **Remember for the test** line.
- **Everything is read aloud** (the §24c engine, the device's own voice). A stop reads itself when it opens (🔊 Auto, on by default, one switch for the lesson and the quiz) and the line being read lights up, so he follows it with his eyes. Every line, caption, ID card, drawing and the Remember line has its own 🔊. Touching the video cuts the voice.
- **Photos are real**: 42 Wikimedia Commons photos, shrunk to ≤600 px webp at q50 (**1.3 MB for the whole pack**, CLAUDE.md), credited under each one (tap to enlarge). Canadian wherever there was a choice: Algonquin Park, Grasslands National Park, Banff, the Thelon River caribou, Newfoundland cod. They are **not precached** — `vite.config.ts` ignores `/lessons/**` and caches each photo the first time its stop opens (`test-prep-photos`, CacheFirst).
- **Drawings are code** (`src/components/testprep/TpDiagram.tsx`, no files): living ⇄ non-living, the food chain, a tap-to-flip biotic/abiotic sort (with the dead-leaf and old-bone traps), the four rainforest layers, a mountain's zones with the tree line, the carrying-capacity curve with the reindeer overshoot, the matter cycle and the water cycle.
- **Videos: 13, 1:46 to 3:52 each, ~34 minutes in all** — National Geographic, the Natural History Museum, Crash Course Kids, MooMooMath, Science with Mr. J — in the locked St. Eugene player (§24g, `free`: no two-minute hold, he chose to be here). Each has a *Listen for* line written from the video's own description, never a claim about something we could not check (§24g, YouTube transcripts are gated).
- **Done** = he pressed ▶ Next on it. A video counts as **watched** only when it played to the end.

### 27b. The quiz (`/testprep/<test>-quiz`) — 20 questions

- **§14b's school brief**: a scene from his world (the Straw Hats, from the album's own stickers — the picture is the crewmate, never the answer, §24b), asking him to **use** the idea rather than recite it, **three options**, and the right answer is **never the longest**.
- Questions and options are shuffled every attempt; the right answer **never sits in the same slot twice running** (§24ae). Question and options read themselves; an answer is final, and the reason is shown (and read) at once, with the photo of the stop that teaches it.
- The score screen lists **the stops to study** (one tap opens the stop) and every miss with its answer and reason; 🔁 takes it again. Confetti at 80% and up.
- **No Berries.** It is school study like St. Eugene; the reward is being ready.

### 27c. What Dad sees

One shared doc, **`app/testPrep`** (not the profile — a pack lives two weeks; a field in AppData lives forever): `progress.<profile>.<pack>` (stops done, videos watched, when) and `attempts[]` (score, misses, time). On Diogo's side both pages open with **👀 Ben so far**: stops done, videos watched to the end, and his last five quiz scores with the topics he missed. Progress is also kept on the device and merged both ways, so a second device carries on where the first stopped.

### 27d. The next test

A new pack is a file — `src/testprep/<name>.ts` (a `TpPack` with its `tab`: stops + 20 questions + photos in `public/lessons/<id>/`, shrunk the same way) — one line at the front of `PACKS` in `src/screens/TestPrepScreen.tsx`, and its two tabs (`<tab>`, `<tab>-quiz`) at the front of the Test Prep entry in `registry.ts`. Written by hand in the session, never by a script that spends the OpenRouter key (CLAUDE.md). The old pack's photos can be deleted once its test is over.

Code: `src/testprep/` (types, `ecosystems.ts`, `newfrance.ts`, `humanactivity.ts`, `crew.ts`, `diagramSay.ts`, `cloud.ts`), `src/components/testprep/TpDiagram.tsx`, `src/screens/TestPrepScreen.tsx` (lazy-loaded: only a device that opens it downloads it), `public/lessons/eco/`, `public/lessons/nf/`, `public/lessons/ha/`.


> Keep this document in sync with any rule change — it is the canonical spec for the app's game rules.
