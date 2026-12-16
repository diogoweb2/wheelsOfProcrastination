// The app roster. The Dashboard is a home screen of icons; each entry here is
// one "app" the user can open, and each app owns its own bottom menu.
//
// Adding a new app = one entry here + one branch in <AppRouter>. Everything else
// (home icon, drag ordering, bottom menu, back-to-main chrome) comes for free.
import { PARENT_ID } from '../store/storage'

/** §2b — which daily loop a crewmate is on. Mirrors `Settings['dailyMode']`. */
export type DailyMode = 'today' | 'wheel'

export interface AppTabDef {
  id: string
  label: string
  icon: string // emoji — the bottom menu renders it directly
  /**
   * Off the bottom menu by default, but still routable at its own URL. The
   * parent can turn it back on per person at /admin/apps (§1e).
   */
  hidden?: boolean
}

export interface AppDef {
  id: string
  name: string // shown under the home icon and in the app header
  icon: string // emoji fallback / badge
  img?: string // artwork in public/, preferred over the emoji when present
  /** Two CSS colors — the icon tile's gradient. */
  tint: [string, string]
  tabs: AppTabDef[]
  /** Parent-only bottom menu; the same app looks different from the parent's side. */
  adminTabs?: AppTabDef[]
  /**
   * §2b — the bottom menu for a crewmate in "today" mode. Unlike `adminTabs`
   * this keys off a *preference* rather than who you are, because whether the
   * daily loop suits you is not a question about your rank.
   */
  todayTabs?: AppTabDef[]
  adminOnly?: boolean
  /** Only on the home screen while this gate is open (see `Gates`). */
  gate?: keyof Gates
  /**
   * Home-screen folder this app lives in (see `FOLDERS`). The app still opens
   * and behaves exactly as it would on the top level — the folder is purely how
   * the Dashboard groups the icons, the way a phone does.
   */
  folder?: string
  /**
   * Off the home screen, but still routable at its own URL. The feature stays
   * built and reachable; it just isn't shown. See §1c.
   */
  hidden?: boolean
  /**
   * Take this (usually hidden) app's saved home-screen slot when the user's
   * order has never heard of us — how a replacement lands where the app it
   * replaced used to sit.
   */
  inheritSlotFrom?: string
}

/** A home-screen folder: one tile that opens onto the apps inside it. */
export interface FolderDef {
  id: string
  name: string
  icon: string
  tint: [string, string]
}

export const FOLDERS: FolderDef[] = [
  { id: 'games', name: 'Games', icon: '🎮', tint: ['#af6528', '#3a0000'] },
]

/** Conditions that make a situational app appear. */
export interface Gates {
  /** Trip mode / the Brazil money converter is switched on. */
  converter: boolean
}

export const APPS: AppDef[] = [
  {
    id: 'wheel',
    name: 'Tasks',
    icon: '📋',
    img: '/app-wheel.webp',
    tint: ['#d70000', '#8c0000'],
    // the voyage pages (streak, map, record) live here: they're all about the
    // wheel's daily loop, so they belong in the same app
    tabs: [
      { id: 'spin', label: 'Spin', icon: '🎡' },
      { id: 'quests', label: 'Quests', icon: '📋' },
      { id: 'streak', label: 'Streak', icon: '🔥' },
      { id: 'map', label: 'Map', icon: '🗺️' },
      { id: 'record', label: 'Record', icon: '🏅' },
    ],
    // §2b — the Today menu. Whoever has `settings.dailyMode: 'today'` gets this
    // instead of the list above: one task, chosen for them, and a day that ends.
    // The wheel stays reachable at /wheel/spin, it just isn't in the menu.
    todayTabs: [
      { id: 'today', label: 'Today', icon: '📌' },
      { id: 'week', label: 'Week', icon: '🗓️' },
      { id: 'quests', label: 'Quests', icon: '📋' },
      { id: 'streak', label: 'Streak', icon: '🔥' },
      { id: 'record', label: 'Record', icon: '🏅' },
    ],
  },
  {
    id: 'academy',
    name: 'Quiz',
    icon: '🎓',
    img: '/app-academy.webp',
    tint: ['#2e63a4', '#12315a'],
    tabs: [
      { id: 'topics', label: 'Topics', icon: '🎓' },
      // §14f — the Where Is This? quizzes: a map with no names, tap the place.
      // Its own URL (/academy/maps), and off the Topics list, like Subjects.
      { id: 'maps', label: 'Maps', icon: '🗺️' },
      // §14d — one quiz per chapter of his school year, grouped by subject and
      // in the order his class teaches it. Its own URL (/academy/subjects):
      // sixty-odd quizzes are a shelf of their own, not a section of Topics.
      { id: 'subjects', label: 'Subjects', icon: '📚' },
      // §14g — the questions he gets wrong most, with the right answers on
      // them. It took the School tab's slot: homework quizzes come and go (the
      // tab sat on its empty state most of the year) and now ride at the
      // bottom of /academy/topics, while this page is useful every day.
      { id: 'mistakes', label: 'Mistakes', icon: '🎯' },
      // §14c/§14h — Review: an always-open pseudo-topic over every conquered
      // sea, with training AND the mock warm-up (it replaced the Warm-up tab).
      // Its own URL (/academy/review): it belongs to no single topic.
      { id: 'review', label: 'Review', icon: '🔁' },
      { id: 'study', label: 'Study', icon: '📖' },
      { id: 'progress', label: 'Progress', icon: '📊' },
    ],
  },
  {
    id: 'bank',
    name: 'Bank',
    icon: '🏦',
    img: '/app-bank.webp',
    tint: ['#ffce00', '#c9820c'],
    tabs: [
      { id: 'chests', label: 'Chests', icon: '💰' },
      // §8c — his own standing orders to Dad. Its own URL (/bank/bills): a bill
      // that pays itself every month is not a corner of the chests page.
      // §1e — in the first usage week he opened Chests and nothing else, so
      // the other four are off his menu by default. Still at their URLs.
      { id: 'bills', label: 'Bills', icon: '📨', hidden: true },
      { id: 'grow', label: 'Grow', icon: '📈', hidden: true },
      { id: 'tools', label: 'Tools', icon: '🧮', hidden: true },
      { id: 'log', label: 'Log', icon: '🧾', hidden: true },
    ],
    adminTabs: [
      { id: 'vault', label: 'Vault', icon: '💰' },
      // §8c — the same page from the other side: what he signed himself up for,
      // what is coming out next, and anything that bounced.
      { id: 'bills', label: 'Bills', icon: '📨' },
      { id: 'shock', label: 'Shock', icon: '📉' },
      { id: 'rules', label: 'Rules', icon: '⚙️' },
      { id: 'ledger', label: 'Ledger', icon: '🧾' },
    ],
  },
  {
    id: 'store',
    name: 'Shop',
    icon: '🛒',
    img: '/app-store.webp',
    tint: ['#af6528', '#6b3a12'],
    tabs: [
      { id: 'walls', label: 'Wallpapers', icon: '🖼️' },
      { id: 'treasures', label: 'Treasures', icon: '🍇' },
      { id: 'orders', label: 'Orders', icon: '🧾' },
    ],
  },
  {
    // The One Piece Album: the same collecting game as the sticker album (§14),
    // over every card printed for the One Piece TCG. Its own app rather than a
    // tab on `album`, so each collection keeps its own progress and its own
    // swap table.
    id: 'binder',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'One Piece Album',
    inheritSlotFrom: 'album',
    icon: '🎴',
    tint: ['#c9302c', '#3a1a00'],
    tabs: [
      { id: 'binder', label: 'Binder', icon: '🎴' },
      { id: 'packs', label: 'Packs', icon: '🎁' },
      { id: 'trade', label: 'Trade', icon: '🤝' },
    ],
  },
  {
    // hidden for now: the One Piece Album took its place on the home screen.
    // The feature is untouched and still lives at /album/*.
    hidden: true,
    id: 'album',
    name: 'Stickers',
    icon: '🖼️',
    img: '/app-album.webp',
    tint: ['#60bff5', '#1d4f80'],
    tabs: [
      { id: 'album', label: 'Album', icon: '🖼️' },
      { id: 'packs', label: 'Packs', icon: '🎁' },
      { id: 'trade', label: 'Trade', icon: '🤝' },
    ],
  },
  {
    // the sticker album's cards, played as a TCG
    id: 'duel',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Card Game',
    icon: '🃏',
    img: '/app-duel.webp',
    tint: ['#d70000', '#3a0000'],
    folder: 'games',
    tabs: [
      { id: 'fight', label: 'Play', icon: '⚔️' },
      { id: 'deck', label: 'Deck', icon: '🃏' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // the REAL One Piece Card Game: the printed cards, the printed rules. Its
    // own app rather than a tab on `duel`, which is the sticker album's own
    // made-up TCG and stays exactly as it is.
    id: 'optcg',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'One Piece TCG',
    icon: '🏴‍☠️',
    tint: ['#c9302c', '#2b0b0b'],
    folder: 'games',
    tabs: [
      { id: 'play', label: 'Play', icon: '⚔️' },
      { id: 'learn', label: 'Learn', icon: '🎓' },
      { id: 'deck', label: 'Decks', icon: '🃏' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // official chess, One Piece paint. Straw Hats vs Marines, head-to-head only.
    id: 'chess',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Chess',
    icon: '♟️',
    tint: ['#8fb4dc', '#123252'],
    folder: 'games',
    tabs: [
      { id: 'play', label: 'Play', icon: '♟️' },
      { id: 'pieces', label: 'Pieces', icon: '👑' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // Battleship, played on the Grand Line. The only game here with an AI —
    // hiding a fleet works on one phone in a way a chess board never does.
    id: 'seabattle',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Sea Battle',
    icon: '🚢',
    tint: ['#2e63a4', '#0c2338'],
    folder: 'games',
    tabs: [
      { id: 'play', label: 'Play', icon: '🎯' },
      { id: 'fleet', label: 'Fleet', icon: '⛵' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // ⚽ Rivals League (§21j): top-down 3v3 football in the spirit of Blue Lock
    // Rivals. It used to be a tab inside FC Lock — wrong home. FC Lock is about
    // real football on TV; this is a game you play, so it sits with the games.
    id: 'rivals',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Rivals',
    icon: '⚽',
    tint: ['#2f6bff', '#0a1226'],
    folder: 'games',
    tabs: [
      { id: 'play', label: 'Play', icon: '⚽' },
      { id: 'squad', label: 'Squad', icon: '👕' },
      { id: 'table', label: 'Table', icon: '🏆' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // 🐦 Shangri-La Frontier (§22): a single-player boss rush in the spirit of
    // the show — read the telegraph, roll through it, and hope the wolf doesn't
    // leave a mark. Its own app in the Games folder, its own four URLs.
    id: 'frontier',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Frontier',
    icon: '🐦',
    tint: ['#7b2ff7', '#0a0a1a'],
    folder: 'games',
    tabs: [
      { id: 'hunt', label: 'Hunt', icon: '⚔️' },
      { id: 'gear', label: 'Gear', icon: '🎒' },
      { id: 'codex', label: 'Codex', icon: '📖' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // official 8×8 English draughts — the checkers board everyone in Canada owns
    id: 'checkers',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Checkers',
    icon: '🔴',
    tint: ['#ff9600', '#8c3d00'],
    folder: 'games',
    tabs: [
      { id: 'play', label: 'Play', icon: '🔴' },
      { id: 'pieces', label: 'Pieces', icon: '👑' },
      { id: 'rules', label: 'How to', icon: '📜' },
    ],
  },
  {
    // write an essay, get it marked up, fix it, get graded — the parent holds
    // the red pen and the AI does the reading
    id: 'essay',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Essays',
    icon: '✍️',
    tint: ['#60bff5', '#123252'],
    tabs: [
      { id: 'write', label: 'Write', icon: '✍️' },
      // his own topic ideas: a tab of its own so it's reachable while an essay
      // is already in flight, which is exactly when the next idea turns up
      { id: 'ideas', label: 'Ideas', icon: '💡' },
      { id: 'words', label: 'Words', icon: '🔤' },
      { id: 'marked', label: 'Marked', icon: '📚' },
    ],
    adminTabs: [
      { id: 'desk', label: 'Desk', icon: '🖊️' },
      // marking by hand is a mode, not a corner of the desk: the text fills the
      // screen and every tap either writes a note or opens one
      { id: 'pen', label: 'Red pen', icon: '🖍️' },
      { id: 'topics', label: 'Topics', icon: '💡' },
      { id: 'words', label: 'Words', icon: '🔤' },
      { id: 'marked', label: 'Marked', icon: '📚' },
    ],
  },
  {
    // 🎮 Roblox bank (§20): the screen time Ben is owed, and paying it back
    // honestly when he plays. Ben banks and spends; Dad grants and audits.
    id: 'roblox',
    name: 'Roblox',
    icon: '🎮',
    img: '/app-roblox.webp',
    tint: ['#d70000', '#2b2b2b'],
    tabs: [
      { id: 'bank', label: 'Bank', icon: '⏳' },
      { id: 'play', label: 'Play', icon: '🎮' },
      { id: 'log', label: 'Log', icon: '🧾' },
    ],
    adminTabs: [
      { id: 'grant', label: 'Give time', icon: '🎁' },
      { id: 'log', label: 'Log', icon: '🧾' },
    ],
  },
  {
    // ⚽ FC Lock (§21): what CazéTV shows, when it starts in Toronto, and how
    // many days until the games and the finals we care about.
    id: 'fclock',
    name: 'FC Lock',
    icon: '⚽',
    tint: ['#0a7d3c', '#052d17'],
    tabs: [
      { id: 'games', label: 'Games', icon: '📅' },
      // the watchlist and the big finals are the same question — how many days? —
      // so they share a tab rather than eating two slots in the bottom menu
      { id: 'countdown', label: 'Days', icon: '⏳' },
      { id: 'news', label: 'News', icon: '📰' },
      { id: 'watch', label: 'Watch', icon: '▶️' },
      { id: 'album', label: 'Album', icon: '📕' },
      { id: 'packs', label: 'Packs', icon: '🎁' },
      // the swap table is its own URL, like both other collections' (§1c)
      { id: 'trade', label: 'Trade', icon: '🤝' },
      { id: 'teams', label: 'Teams', icon: '⚽' },
    ],
  },
  {
    // 🏫 St. Eugene 7 (§24): his real grade-7 curriculum — lessons that fill
    // half an hour to an hour, a report I read, and nothing he can unlock by
    // himself. Its own app rather than a tab on the Quiz: the Academy is a game
    // I run, and this is school.
    id: 'steugene7',
    name: 'St. Eugene 7',
    icon: '🏫',
    tint: ['#ffce00', '#8c3d00'],
    tabs: [
      { id: 'subjects', label: 'My year', icon: '📚' },
      { id: 'finder', label: 'Find it', icon: '🔍' },
      // §24z — the shelf. Every video in the year, by chapter and page. He
      // learns by watching, and until this existed a video was only reachable
      // by starting the right lesson and hoping the planner dealt it.
      { id: 'videos', label: 'Videos', icon: '🎬' },
      // §24ab — how to start, when the question is a wall of words. Its own
      // URL because it is not part of a lesson: it is the page he opens
      // BEFORE one, and the page Dad opens to use the same five words.
      { id: 'tips', label: 'How to', icon: '🧭' },
      { id: 'lesson', label: 'Lesson', icon: '📘' },
      // §24ad — the real test papers, and the questions on them he got wrong
      // or left blank. Its own URL because a test is not a chapter of the
      // year and does not belong anywhere in the year's map.
      { id: 'tests', label: 'Tests', icon: '📝' },
      // §24v — his own mistakes, by chapter, on demand. His, not Dad's: it is
      // the one retry route he does not have to be let through.
      { id: 'review', label: 'Review', icon: '🔁' },
      { id: 'report', label: 'Report', icon: '📊' },
    ],
    adminTabs: [
      { id: 'desk', label: 'Desk', icon: '🖊️' },
      // §24t — the card he is on this second, answer and all. Its own URL, and
      // parent-only: it is the one page in the app that shows the answer key.
      { id: 'helping', label: 'Helping', icon: '🤝' },
      { id: 'report', label: 'Report', icon: '📊' },
      // §24ad — the same papers, with the answer key and what to say about
      // each miss at the kitchen table. Parent-only by render.
      { id: 'tests', label: 'Tests', icon: '📝' },
      { id: 'subjects', label: 'The year', icon: '📚' },
      // §24ab — the same plan on Dad's side. Helping him with different words
      // to the ones the app taught him is how a boy ends up with two methods.
      { id: 'tips', label: 'Tips', icon: '🧭' },
      // §24z — the same shelf. Dad's copy is for checking what is on it, so
      // it never offers to start a lesson in Ben's name.
      { id: 'videos', label: 'Videos', icon: '🎬' },
    ],
  },
  {
    // 🎒 Test Prep (§27): one real school test, reviewed in under an hour —
    // a lesson of short stops (real photos, every line read aloud, short
    // videos) and a 20-question quiz. Its own app, not a St. Eugene tab: it
    // lives for one test, then gets hidden at /admin/apps until the next one.
    id: 'testprep',
    name: 'Test Prep',
    icon: '🎒',
    tint: ['#af6528', '#2e63a4'],
    // One lesson tab and one quiz tab per test, newest test first (§27).
    tabs: [
      { id: 'humans', label: 'Humans', icon: '🏭' },
      { id: 'humans-quiz', label: 'Hum quiz', icon: '♻️' },
      { id: 'history', label: 'History', icon: '🏰' },
      { id: 'history-quiz', label: 'Hist quiz', icon: '✅' },
      { id: 'science', label: 'Science', icon: '🌿' },
      { id: 'science-quiz', label: 'Sci quiz', icon: '🧪' },
    ],
  },
  {
    id: 'gym',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Gym',
    icon: '💪',
    tint: ['#ff9600', '#8c3d00'],
    tabs: [
      { id: 'train', label: 'Train', icon: '💪' },
      // 🍿 Exercise snacks (§18ab): ten minutes at lunch, its own URL. It took
      // the Plan tab's slot — Plan was the AI trainer's page, and the AI
      // trainer is gone; what was still live on it moved to Gear → You.
      { id: 'snack', label: 'Snack', icon: '🍿' },
      { id: 'blocks', label: 'Blocks', icon: '🧱' },
      { id: 'body', label: 'Body', icon: '🩹' },
      { id: 'stats', label: 'Stats', icon: '📊' },
      { id: 'gear', label: 'Gear', icon: '🏋️' },
    ],
  },
  {
    id: 'ideas',
    hidden: true, // §1e — nobody opened it in the first usage week
    name: 'Ideas',
    icon: '💡',
    tint: ['#ffce00', '#af6528'],
    tabs: [
      { id: 'open', label: 'Open', icon: '💡' },
      { id: 'done', label: 'Done', icon: '✅' },
      { id: 'new', label: 'New', icon: '➕' },
    ],
  },
  {
    // travel-only: it appears while trip mode (the Brazil money converter) is on
    id: 'logpose',
    name: 'Clocks',
    icon: '🕐',
    tint: ['#60bff5', '#2e63a4'],
    gate: 'converter',
    tabs: [{ id: 'clocks', label: 'Clocks', icon: '🕐' }],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: '⚙️',
    tint: ['#2e63a4', '#0c2338'],
    tabs: [
      { id: 'profile', label: 'Profile', icon: '👤' },
      { id: 'alerts', label: 'Alerts', icon: '🔔' },
      { id: 'sound', label: 'Sound', icon: '🔊' },
      { id: 'about', label: 'About', icon: 'ℹ️' },
    ],
  },
  {
    // §14e — Ben's quizzes from Dad's side: the one running now, every answer
    // afterwards, and what he misses most. Its own app rather than three more
    // tabs on Parent, whose menu is already full.
    id: 'watch',
    name: 'Quiz Watch',
    icon: '👀',
    tint: ['#2e63a4', '#5c0000'],
    adminOnly: true,
    tabs: [
      { id: 'live', label: 'Live', icon: '🔴' },
      { id: 'answers', label: 'Answers', icon: '📝' },
      { id: 'mistakes', label: 'Mistakes', icon: '🎯' },
    ],
  },
  {
    // §26 — 📈 Usage: what Ben and I actually open, tap and do, so a feature
    // nobody has touched in a month can be found and taken out. Parent-only,
    // and the only app whose whole subject is the app itself.
    id: 'usage',
    name: 'Usage',
    icon: '📈',
    tint: ['#0a7d3c', '#0c2338'],
    adminOnly: true,
    tabs: [
      { id: 'apps', label: 'Apps', icon: '📈' },
      // the cleanup list gets its own URL: it is the page I act on
      { id: 'unused', label: 'Unused', icon: '🪦' },
      { id: 'actions', label: 'Actions', icon: '👆' },
      { id: 'people', label: 'People', icon: '👥' },
      { id: 'log', label: 'Log', icon: '🧾' },
    ],
  },
  {
    id: 'admin',
    name: 'Parent',
    icon: '👨‍👦',
    img: '/app-admin.webp',
    tint: ['#d70000', '#5c0000'],
    adminOnly: true,
    tabs: [
      { id: 'freezes', label: 'Freezes', icon: '🧊' },
      { id: 'limits', label: 'Limits', icon: '⏳' },
      { id: 'academies', label: 'Quizzes', icon: '🎓' },
      { id: 'prizes', label: 'Prizes', icon: '🎁' },
      { id: 'audit', label: 'Audit', icon: '📜' },
      // §1e — what each of us sees on the home screen and in each bottom menu
      { id: 'apps', label: 'Apps', icon: '👁️' },
    ],
  },
]

export function appById(id: string): AppDef | undefined {
  return APPS.find((a) => a.id === id)
}

/**
 * §1e — the parent's per-person overrides of what is shown, stored in that
 * person's `settings.appVisibility`. Keys are an app id (`chess`) or an app
 * and tab (`bank/grow`); `true` = shown, `false` = hidden. A missing key means
 * the roster's default (`hidden` on the app or the tab).
 */
export type AppVisibility = Record<string, boolean>

/** Never hideable: the page that does the hiding, and the app it lives in. */
export const VISIBILITY_LOCKED = ['admin', 'admin/apps']

export function appShown(app: AppDef, vis?: AppVisibility): boolean {
  if (VISIBILITY_LOCKED.includes(app.id)) return true
  return vis?.[app.id] ?? !app.hidden
}

export function tabShown(app: AppDef, tab: AppTabDef, vis?: AppVisibility): boolean {
  const key = `${app.id}/${tab.id}`
  if (VISIBILITY_LOCKED.includes(key)) return true
  return vis?.[key] ?? !tab.hidden
}

/**
 * The bottom menu actually drawn: [tabsFor] minus the hidden tabs. A hidden
 * tab is still a page (§1c), so when it is the one open — a bookmark, a link
 * from a widget — it stays on the menu while you are on it. Never empty.
 */
export function menuTabs(
  app: AppDef,
  profileId: string | null,
  dailyMode: DailyMode | undefined,
  vis: AppVisibility | undefined,
  current?: string,
): AppTabDef[] {
  const all = tabsFor(app, profileId, dailyMode)
  const shown = all.filter((t) => t.id === current || tabShown(app, t, vis))
  return shown.length ? shown : all.slice(0, 1)
}

/** The bottom menu this profile sees for an app (the parent gets their own version). */
export function tabsFor(app: AppDef, profileId: string | null, dailyMode?: DailyMode): AppTabDef[] {
  if (dailyMode === 'today' && app.todayTabs) return app.todayTabs
  return profileId === PARENT_ID && app.adminTabs ? app.adminTabs : app.tabs
}

/** Apps this profile may open right now, in the user's saved home-screen order. */
export function appsFor(
  profileId: string | null,
  order: string[] | undefined,
  gates: Gates,
  vis?: AppVisibility,
): AppDef[] {
  const allowed = APPS.filter(
    (a) => appShown(a, vis) && (!a.adminOnly || profileId === PARENT_ID) && (!a.gate || gates[a.gate]),
  )
  if (!order?.length) return allowed
  const rank = new Map(order.map((id, i) => [id, i]))
  // apps the saved order never heard of (newly shipped) land at the end, in
  // registry order — unless they inherit the slot of the app they replaced
  const rankOf = (a: AppDef) =>
    rank.get(a.id) ?? (a.inheritSlotFrom ? rank.get(a.inheritSlotFrom) : undefined) ?? 1000 + APPS.indexOf(a)
  return [...allowed].sort((a, b) => rankOf(a) - rankOf(b))
}

/**
 * One icon on the Dashboard: either an app, or a folder standing in for the
 * apps inside it. Folders exist because three games in a row of nine icons is
 * three games' worth of noise; grouping them is what a phone would do.
 */
export interface HomeTile {
  /** App id, or `folder:<id>` — this is what the saved home order stores. */
  id: string
  name: string
  icon: string
  img?: string
  tint: [string, string]
  /** Present only on a folder tile: the apps it opens onto, in registry order. */
  apps?: AppDef[]
}

/**
 * The Dashboard's icons for this profile, in their saved order.
 *
 * The saved order ([settings.homeOrder]) holds tile ids, which may be app ids
 * OR `folder:<id>`. A folder that has never been dragged has no entry of its
 * own, so it inherits the best slot any of its members had — which is what
 * keeps the Games folder sitting where the Davy Back icon used to sit for
 * everyone who already had a layout.
 */
export function homeTiles(
  profileId: string | null,
  order: string[] | undefined,
  gates: Gates,
  vis?: AppVisibility,
): HomeTile[] {
  const apps = appsFor(profileId, order, gates, vis)
  const rank = new Map((order ?? []).map((id, i) => [id, i]))
  const tiles: HomeTile[] = []
  const placed = new Set<string>()

  for (const app of apps) {
    const folder = app.folder ? FOLDERS.find((f) => f.id === app.folder) : undefined
    if (!folder) {
      tiles.push({ id: app.id, name: app.name, icon: app.icon, img: app.img, tint: app.tint })
      continue
    }
    if (placed.has(folder.id)) continue
    placed.add(folder.id)
    tiles.push({
      id: `folder:${folder.id}`,
      name: folder.name,
      icon: folder.icon,
      tint: folder.tint,
      apps: apps.filter((a) => a.folder === folder.id),
    })
  }

  if (!order?.length) return tiles
  // one rank scale for everything: a tile's own saved slot, else the earliest
  // slot any app inside it holds, else the end (a newly shipped tile)
  const rankOf = (t: HomeTile, i: number) => {
    const own = rank.get(t.id)
    if (own !== undefined) return own
    const inner = (t.apps ?? []).map((a) => rank.get(a.id)).filter((n): n is number => n !== undefined)
    return inner.length ? Math.min(...inner) : 1000 + i
  }
  return tiles.map((t, i) => ({ t, r: rankOf(t, i), i })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.t)
}
