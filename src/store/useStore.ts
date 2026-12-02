import { create } from 'zustand'
import type {
  AiConfig,
  AlbumState,
  AppData,
  BankAccountId,
  BankConfig,
  BankConverterState,
  Completion,
  DayScope,
  Effort,
  EffortFilter,
  Essay,
  EssayComment,
  EssayTopic,
  EssayWord,
  EssayWordTest,
  ExerciseDef,
  ExerciseRating,
  ExerciseVideo,
  FinalTestAuth,
  FreezeGift,
  FreezeRequest,
  FrontierState,
  GearMode,
  GymCatalog,
  GymSession,
  Idea,
  FcWatchItem,
  LoggedSet,
  MarketData,
  Mood,
  Priority,
  Profile,
  QuizQuestion,
  QuizTestRecord,
  CardDuel,
  BoardMatch,
  SeaMatch,
  OptcgMatch,
  StickerTrade,
  Task,
  SessionDriver,
  SeAnswer,
} from '../types'
import {
  KID_ID,
  PARENT_ID,
  defaultData,
  getActiveProfileId,
  hashPin,
  seedProfiles,
  setActiveProfileId,
} from './storage'
import type { SeDesk, SeBlock } from '../steugene/types'
import { packFor } from '../steugene/packs'
import { SE_WARM_INTRO, seAvailable, seCustomOrder, seFixGroups, seLockLeft, sePlanLesson, seReviewPlan, seTopUp, seWarmCount, seWarmUp, seWithChecks } from '../logic/steugeneLesson'
import { seAnsweredGroups, seFind, seReviewGroups, seTestLeft } from '../logic/steugene'
import { seTestById } from '../steugene/tests'
import { generateSeBlocks } from '../logic/steugeneAi'
import { SE_HISTORY_CAP, SE_SESSIONS_CAP } from './storage'
import {
  loadQuizBank,
  loadRoster,
  logAudit,
  pruneExpiredAudit,
  subscribeAudit,
  fireAndForget,
  saveDataFields,
  saveField,
  setWriteErrorHandler,
  saveAiConfig,
  saveGymCatalog,
  loadPrizeCatalog,
  savePrizeCatalog,
  saveIdeas,
  saveQuizBank,
  saveRoster,
  saveStickerTrades,
  saveCardDuels,
  saveBoardGames,
  saveSeaBattles,
  saveFreezeDesk,
  saveFinalTests,
  saveEssays,
  subscribeEssays,
  subscribeStEugene,
  saveStEugene,
  type EssayDesk,
  subscribeAiConfig,
  subscribeData,
  subscribeGymCatalog,
  subscribeIdeas,
  subscribeStickerTrades,
  subscribeCardTrades,
  saveCardTrades,
  subscribeFcTrades,
  saveFcTrades,
  subscribeCardDuels,
  subscribeBoardGames,
  subscribeSeaBattles,
  subscribeOptcgMatches,
  saveOptcgMatches,
  subscribeFreezeDesk,
  subscribeFinalTests,
  subscribeMarketData,
  subscribeQuizBank,
  subscribePrizeCatalog,
  subscribeRoster,
} from './cloud'
import type { AuditCategory, AuditEntry, Season, TrainingBlock } from '../types'
import type { SessionLength } from '../logic/gymBlock'
import { addDays, dayKey } from '../logic/dates'
import { instrumentActions } from '../lib/usage'
import { BACKGROUND_CATALOG } from '../logic/backgrounds'
import {
  PACK_COST,
  awaitsAnswer,
  freePackReady,
  isBalanced,
  packCredits,
  rollPack,
  spareCount,
  tradeGems,
  tradeRound,
} from '../logic/album'
import { isBalancedIn, type CollectRarity } from '../logic/collections'
import { CARD_SPECIAL_SET } from '../logic/cardBinderIndex.generated'
import { isBalancedFc } from '../logic/fcAlbum'

/** Which of the three collections (§14, §14b, §21g) an album action is about. */
export type CollectionSlice = 'album' | 'cards' | 'fcAlbum'

const cardRarity = (id: string): CollectRarity => (CARD_SPECIAL_SET.has(id) ? 'special' : 'common')
const isBalancedCards = (give: string[], want: string[]) => isBalancedIn(cardRarity, give, want)
import {
  DECK_SIZE,
  DUEL_MOVE_SECONDS,
  DUEL_REWARD,
  SOLO_PLAY_LIMIT_DEFAULT,
  SOLO_REWARD,
  SOLO_REWARD_LIMIT,
  applyMove,
  startDuel,
  type DuelMove,
  type DuelState,
} from '../logic/cardGame'
import {
  BOARD_MOVE_SECONDS,
  BOARD_REWARD,
  kitFor,
  type BoardKind,
  type BoardMove,
  type BoardState,
} from '../logic/boardGames'
import {
  SEA_REWARD,
  SEA_SOLO_REWARD,
  SEA_SOLO_REWARD_LIMIT,
  fire as fireSea,
  newSea,
  resignSea,
  emptySide,
  type SeaSide,
  type SeaState,
} from '../logic/seaBattle'
import {
  ARMOUR,
  MAX_PLUS,
  REPAIR_COST,
  SLF_SOLO_LIMIT,
  SLF_SOLO_REWARD,
  WEAPONS,
  bossById,
  canPay,
  nextUpgrade,
  plusDurability,
  weaponById,
  type FightResult,
} from '../logic/frontier'
import {
  OPTCG_REWARD,
  OPTCG_SOLO_LIMIT,
  OPTCG_SOLO_REWARD,
  newMatch as newOptcgMatch,
  resign as resignOptcg,
  toAct as optcgToAct,
  type OptcgDeck,
  type OptcgState,
} from '../logic/optcg'
import {
  abandonPenalty,
  BACKGROUND_COST,
  FREEZE_COST,
  MAX_FREEZES,
  MAX_PENDING,
  isEffectivelyUrgent,
  respinCost,
  rewardFor,
  requiredPenalty,
  requiredReward,
  START_BONUS,
  streakGoalBonus,
  streakRepairCost,
} from '../logic/economy'
import { buildEntries, eligibleTasks, isAvailableOn, isRequiredOn, missedSince, pickWeighted, studyLockedIds } from '../logic/wheel'
import { MAX_PASSES, pickToday, weekOf } from '../logic/today'
import { newBadges } from '../logic/badges'
import { DEFAULT_PRIZES, PASS_PCT, REVIEW_PASS_PCT, WARMUP_KEEP, WARMUP_TOPIC_ID, reviewBreakdown, prizeAllowance, nextTopicToUnlock, pickDailyQuestion, prizesFor, qotdPenalty, qotdReward, syncQuizTasks, syncTopicUnlocks, trainingReward, updatedStat, type Prize, type PrizeCatalog } from '../logic/quiz'
import { flyBerries } from '../logic/fx'
import { ACCOUNT_IDS, BOUNCE_MULT, DEFAULT_CONVERTER, MAX_BILLS, MAX_BILL_DESC, applyCrash, bankBills, crashWorthwhile, fmt$, newBill, pickRecoverDay, pushTxn, round2, settleBills, simulateBank, type BankSimEvent } from '../logic/bank'
import { setMuted } from '../audio'
import { enablePush, inShell } from '../push'
import {
  GYM_LOG_CAP,
  STARTER_EXERCISES,
  bumpStreak,
  coinsForExercise,
  defaultLadder,
  exerciseById,
  isFixedSession,
  isPersonalRecord,
  learnFromExercise,
  loggedReps,
  pickReplacement,
  planSession,
  planSolo,
  plannedSetSeconds,
  seedBrief,
  sessionBonus,
  advanceLadder,
} from '../logic/gym'
import { paceCalibration } from '../logic/gymPace'
import { canDrive, deviceId } from '../logic/gymLive'
import { SEED_VERSION, copyBlock, planBlockSession, repairBlock, seedBlock } from '../logic/gymBlock'
import { planSnackSession } from '../logic/gymSnack'
import { findExerciseVideo } from '../logic/gymVideoAi'
import {
  applyEntry as applyRobloxEntry,
  formatMinutes,
  makeEntry as makeRobloxEntry,
} from '../logic/roblox'
import { logError } from '../lib/errorLog'
import {
  AUTO_CLOSE_ISSUES,
  DEFAULT_MIN_WORDS,
  autoResolve,
  canSuggestTopic,
  ESSAY_CAP,
  WORD_CAP,
  WORD_COIN,
  gradeCoins,
  titleTaken,
  newEssay,
  openComments,
  openRuleNotes,
  openSpelling,
  resendWaitMs,
  syncRuleNotes,
} from '../logic/essay'
import {
  checkFixes,
  essayAiError,
  essayAiReady,
  gradeEssay,
  reviewEssay,
  spellWord,
  suggestTopics,
  type DraftComment,
  type EssayAttempt,
  type TopicOffer,
} from '../logic/essayAi'

/** Rough device hint for the registered-devices list ("iPhone", "Mac", …). */
function deviceLabel(): string {
  if (inShell()) return 'Android app'
  const ua = navigator.userAgent
  for (const [re, name] of [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Macintosh/, 'Mac'], [/Windows/, 'Windows']] as const) {
    if (re.test(ua)) return name
  }
  return 'this device'
}

/**
 * Diff the audited slices of two AppData snapshots and append one audit-log row
 * per meaningful change: Berries/Devil Fruits/freezes, real bank money (per
 * account), the album (per sticker + packs), and the task roster. Called from
 * the write funnels, so EVERY path (user, admin, nightly rollover) is captured
 * without touching individual call sites. Fire-and-forget; never blocks the UI.
 */
function auditDiff(profileId: string, actor: string, before: AppData, after: AppData) {
  const emit = (
    category: AuditCategory,
    detail: string,
    extra?: { before?: number | string; after?: number | string; delta?: number },
  ) => logAudit({ profileId, actor, category, detail, ...extra })

  // --- non-real money: Berries (gems), Devil Fruits, streak freezes ---------
  const num: [AuditCategory, string, number, number][] = [
    ['gems', 'Berries', before.economy.gems, after.economy.gems],
    ['devilFruits', 'Devil Fruits', before.economy.devilFruits, after.economy.devilFruits],
    ['freezes', 'Streak freezes', before.economy.freezes, after.economy.freezes],
  ]
  for (const [category, label, b, a] of num) {
    if (a !== b) emit(category, `${label} ${b} → ${a}`, { before: b, after: a, delta: a - b })
  }

  // --- real money: each bank account's balance -------------------------------
  for (const id of ACCOUNT_IDS) {
    const b = round2(before.bank.accounts[id].balance)
    const a = round2(after.bank.accounts[id].balance)
    if (a !== b) emit('bank', `${id} balance ${fmt$(b)} → ${fmt$(a)}`, { before: b, after: a, delta: round2(a - b) })
  }

  // --- album: per-sticker counts + packs opened ------------------------------
  const ids = new Set([...Object.keys(before.album.counts), ...Object.keys(after.album.counts)])
  for (const sid of ids) {
    const b = before.album.counts[sid] ?? 0
    const a = after.album.counts[sid] ?? 0
    if (a !== b) emit('album', `sticker ${sid} ×${b} → ×${a}`, { before: b, after: a, delta: a - b })
  }
  if (after.album.packsOpened !== before.album.packsOpened) {
    emit('album', `packs opened ${before.album.packsOpened} → ${after.album.packsOpened}`, {
      before: before.album.packsOpened,
      after: after.album.packsOpened,
      delta: after.album.packsOpened - before.album.packsOpened,
    })
  }

  // --- tasks: creations & removals (by id) -----------------------------------
  const beforeTasks = new Map(before.tasks.map((t) => [t.id, t]))
  const afterTasks = new Map(after.tasks.map((t) => [t.id, t]))
  for (const [tid, t] of afterTasks) {
    if (!beforeTasks.has(tid)) {
      emit('tasks', `task created: "${t.name}" (${t.effort}${t.required ? ', required' : ''})`)
    }
  }
  for (const [tid, t] of beforeTasks) {
    if (!afterTasks.has(tid)) emit('tasks', `task deleted: "${t.name}"`)
  }
}

// TEMP (local testing only — do not commit as true): when set, spins are not
// registered: no pendingPicks entry, no pick counters, nothing saved to Firestore.
const TEST_DISABLE_SPIN_TRACKING = false
export interface AppEvent {
  type: 'badge' | 'goal' | 'streakDead' | 'frozen' | 'penalty'
  title: string
  emoji: string
  description: string
}

interface StoreState {
  data: AppData
  profiles: Profile[] // the crew roster (synced from Firestore)
  activeProfileId: string | null // who's logged in on this device
  ready: boolean // roster loaded from cloud
  dataLoaded: boolean // active profile's data has arrived at least once (guards writes)
  cloudError: string | null // set if Firestore/auth can't be reached (blocks the whole app)
  saveError: string | null // last failed background write — the change is in memory only and dies on refresh
  dismissSaveError: () => void
  events: AppEvent[]
  quizBank: QuizQuestion[] // shared question bank (app/quizBank), live-synced
  quizBankLoaded: boolean
  prizeCatalog: PrizeCatalog | null // every profile's treasure shelf (app/prizeCatalog), live-synced; null = still loading, use the seed
  kidData: AppData | null // Ben's world, live-synced while the PARENT is logged in (banner, official tests, grants)
  kidDataFresh: boolean // kidData has arrived from the SERVER (not just the local cache) — guards writes into Ben's world
  market: MarketData | null // shared XGRO/QQQ return series, live-synced; drives realistic daily moves
  ideas: Idea[] // shared wishlist (app/ideas), live-synced — both crewmates read and write it
  trades: StickerTrade[] // shared sticker swaps (app/stickerTrades), live-synced
  cardTrades: StickerTrade[] // shared One Piece Album swaps (app/cardTrades), live-synced
  fcTrades: StickerTrade[] // shared FC Lock album swaps (app/fcTrades), live-synced
  duels: CardDuel[] // shared card-duel board (app/cardDuels), live-synced — challenges and live matches
  boardGames: BoardMatch[] // shared Chess/Checkers board (app/boardGames), live-synced
  seaBattles: SeaMatch[] // shared Sea Battle table (app/seaBattles), live-synced
  optcgMatches: OptcgMatch[] // shared One Piece TCG table (app/optcgMatches), live-synced
  freezeRequests: FreezeRequest[] // the kid's "ask Dad for a freeze" queue (app/freezeRequests), live-synced
  freezeGifts: FreezeGift[] // freezes Dad handed out; the kid's app celebrates the unseen ones
  finalTests: FinalTestAuth[] // remote final-test authorisations + their results (app/finalTests), live-synced
  mateAlbum: AlbumState | null // the OTHER crewmate's album, live-synced — powers "cards they can spare for you"
  mateData: AppData | null // their whole world; kept so accepting a swap can write their album back intact
  mateDataFresh: boolean // mateData came from the SERVER — guards writing a swap into their doc
  audit: AuditEntry[] // recent audit-log rows (admin desk), live-synced; self-expiring after ~7d
  qotdOpen: boolean // is the Question-of-the-Day modal showing?
  gymCatalog: GymCatalog | null // the shared basement (app/gymCatalog), live-synced
  aiConfig: AiConfig | null // OpenRouter key + model for the Gym coach (app/aiConfig), live-synced
  essayTopics: EssayTopic[] // the curated topic list (app/essays), live-synced
  essays: Essay[] // every essay in flight or finished (app/essays), live-synced
  essayWords: EssayWord[] // the word bank: every word he has ever misspelled (app/essays)
  essayWordTests: EssayWordTest[] // word-test history, newest last
  essayBusy: string | null // what the essay AI is doing right now ('topics' | 'review' | 'fixes' | 'grade'), for the spinner
  /** Which model is being waited on, and since when — the desk counts the 60 seconds down out loud. */
  essayAttempt: (EssayAttempt & { startedAt: number }) | null
  essayError: string | null // the last AI failure, verbatim — the desk shows it instead of pretending
  /** The result of the writer's last self-check: did his fixes get past the spelling gate? */
  essayCheck: { ok: boolean; stillWrong: number } | null
  /**
   * Which essay the reviewer has open. It lives here rather than inside the Desk
   * screen because the red pen is its own tab: switching between the two must
   * not lose the essay you were holding.
   */
  essayDeskId: string | null
  /** 🏫 St. Eugene 7 (§24h): Ben's "generate more" asks and what came back. */
  seDesk: SeDesk
  /** Which request Dad's device is generating for right now, if any. */
  seBusy: string | null
  gymPlanning: boolean // the coach is thinking about today's session
  /** Why the last plan came from the offline planner instead of the coach; null when the coach built it. */

  activeProfile: () => Profile | null
  addIdea: (text: string) => void
  /** FC Lock: follow/unfollow a competition. */
  toggleFcLeague: (leagueId: string) => void
  /** FC Lock: follow/unfollow a club. */
  toggleFcTeam: (team: { id: string; name: string; badge?: string; leagueName?: string }) => void
  /** FC Lock: put a game on the watchlist (or take it off). */
  toggleFcWatch: (game: Omit<FcWatchItem, 'addedAt'>) => void
  /** FC Lock: store the score a watched game finished with. */
  setFcResult: (id: string, homeScore: number, awayScore: number) => void
  /** FC Lock: the played games' warnings have been read. */
  markFcResultsSeen: (ids: string[]) => void
  /** FC Lock: pick the club and the position you play in the soccer league. */
  setFcSquad: (teamId: string, role: string, style?: string) => void
  /** FC Lock: file a league result. */
  addFcResult: (opp: string, gf: number, ga: number) => void
  /** FC Lock: start the season over. */
  resetFcSeason: () => void
  /** FC Lock: cache a fetched batch of news. */
  setFcNews: (news: AppData['fcLock']['news']) => void

  /** 🐦 Frontier: equip a blade, or hang a piece of armour on a body part. */
  slfEquip: (weapon: string, worn: FrontierState['worn']) => void
  /** 🐦 Frontier: remember the difficulty. */
  slfGrade: (grade: string) => void
  /** 🐦 Frontier: a hunt has begun. Counts toward finding the hidden parameters. */
  slfStart: () => void
  /** 🐦 Frontier: file a finished hunt — drops, wear, scars, kills and Berries. Returns what it paid. */
  slfFinish: (r: FightResult) => number
  /** 🐦 Frontier: the smith takes the blade one step further. */
  slfUpgrade: () => boolean
  /** 🐦 Frontier: forge a weapon or a piece of armour out of what the bosses dropped. */
  slfForge: (id: string, kind: 'weapon' | 'armour') => boolean
  /** 🐦 Frontier: one Hound Fang, and the blade is whole again. */
  slfRepair: () => boolean

  // --- 🏫 St. Eugene 7 (§24) ------------------------------------------------
  /** Deal a lesson for a subtopic and make it the one in flight. An open lesson is finished first, not dropped. */
  seStart: (subtopicId: string) => void
  /** Deal his unlocked misses for a subtopic as their own lesson: "mistakes to fix" (§24f). */
  seStartFix: (subtopicId: string) => void
  /** §24v — a lesson built from his mistakes across one strand. */
  seStartReview: (strandId: string) => void
  /** §24w — a lesson he built himself from chapters he has already worked in. */
  seStartCustomReview: (strandIds: string[]) => void
  /** §24ad — the questions off one real test paper that he has not put right yet. */
  seStartTest: (testId: string) => void
  /** Picking a lesson back up: step past a card he already answered, so it is never a second go (§24f). */
  seResume: () => void
  /** Add active seconds to the lesson in flight (§24d). Called in batches, never per tick. */
  seTick: (seconds: number) => void
  /** File one answer. There is no un-filing it (§24f). */
  seRecord: (a: { id: string; right: boolean; prompt: string; given: string; expected: string; helped?: boolean }) => void
  /** Move to the next block, topping the queue up if he is ahead of the clock. */
  seAdvance: () => void
  /** End the lesson: bank the stats and seal the mistakes. */
  seFinish: () => void
  seSetMinutes: (minutes: number) => void
  seSetSpeak: (on: boolean, rate?: number) => void
  /** Ben asks Dad for more content on a subtopic (§24h). */
  seAskAi: (subtopicId: string, want: 'questions' | 'explain') => void
  /** Dad answers. `true` generates there and then, on his key. */
  seDecideAi: (id: string, allow: boolean) => Promise<void>
  /** Dad unseals a lesson's mistakes so Ben may try them again (§24f). */
  seAllowFix: (lockId: string) => boolean
  /** Ben has read the verdict on one of his asks. */
  seSeenVerdict: (id: string) => void
  toggleIdea: (id: string) => void
  deleteIdea: (id: string) => void
  login: (profileId: string, pin: string) => Promise<boolean>
  setupPin: (profileId: string, pin: string) => Promise<void>
  logout: () => void

  rollover: () => void
  popEvent: () => void
  pushEvent: (e: AppEvent) => void

  addTask: (t: {
    name: string
    repeats: boolean
    untilDone?: boolean
    effort: Effort
    priority: Priority
    dueDate?: string
    startDate?: string
    dayScope: DayScope
    weekDays?: number[]
    monthDays?: number[]
    required?: boolean
    /** Opt-in fine for leaving it undone; absent / 0 = no punishment at all. */
    penalty?: number
    onWheel?: boolean
    requiredFrom?: string
    requiredUntil?: string
    afterTaskId?: string
    cooldownDays?: number
    categories?: string[]
    seasons?: Season[]
    /** Auto-split: >1 creates that many chained parts instead of one quest. */
    parts?: number
  }) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  deleteTask: (id: string) => void
  /**
   * "I'm done earlier than planned": drops every part of an auto-split quest
   * that hasn't been completed yet. Returns how many parts were removed.
   */
  finishSeriesEarly: (seriesId: string) => number

  completedTodayIds: () => Set<string>
  /** Tick a required checklist item off for today (pays the reduced flat reward). */
  completeRequired: (taskId: string) => number
  /** Pull a dormant must-do onto today's checklist (or take it back off again). */
  setDoToday: (taskId: string, on: boolean) => void
  /** Last-day escape hatch: push a requirement's deadline out by `days`. */
  postponeRequired: (taskId: string, days: number) => void
  /** "Delay" decision: off the checklist (and unfined) until `days` from today. */
  delayRequired: (taskId: string, days: number) => void
  /** "Won't do it" decision: write off every occurrence up to today. Repeats still return. */
  skipRequired: (taskId: string) => void
  /** Last-day escape hatch: stop requiring this task forever (it stays as a normal quest). */
  dropRequired: (taskId: string) => void
  spin: (filter: EffortFilter) => Task | null | 'full'
  respin: (filter: EffortFilter, replaceTaskId: string) => Task | null | 'broke' | 'full'
  manualPick: (taskId: string) => 'ok' | 'broke' | 'full'
  dropPendingPick: (taskId: string) => void
  completeTask: (taskId: string) => number

  // --- the Today card (§2b) — one task, one day, no list, no fines ---
  /** Make sure today's card holds a task, picking one if it doesn't. Cheap to call on every render. */
  ensureToday: () => void
  /** ▶️ START: stamps the clock and pays the starting bonus (once a day). Returns the Berries paid. */
  startToday: () => number
  /** "not today": wave this one off and take the next candidate. Free, silent, at most MAX_PASSES a day. */
  passToday: () => void
  /** ＋ one more: reopen a closed day with a fresh pick. */
  oneMoreToday: () => void
  /** Put a specific task on today's card by hand (from the backlog). */
  setTodayTask: (taskId: string) => void
  /** §2c — save this week's shortlist (the Sunday pick). */
  setWeekPlan: (taskIds: string[]) => void

  // --- quiz (every action names the profile it touches; admin can target Ben from Diogo's session) ---
  /** Log a quiz answer to `targetId`'s stats. `rewarded` = training mode pays Berries. Returns Berries earned. */
  recordQuizAnswer: (targetId: string, qid: string, correct: boolean, timeMs: number, rewarded: boolean) => number
  /**
   * Store a finished final test for `targetId`. Official pass → topic checkmark
   * + one-time Devil Fruit + the next topic opens. `authId` ties it to a remote
   * authorisation (see finalTests), which is closed out with the result.
   */
  finishQuizTest: (targetId: string, topicId: string, official: boolean, results: { qid: string; correct: boolean }[], authId?: string, challenge?: { qid: string; correct: boolean }) => QuizTestRecord
  /**
   * Close the warm-up review round that gates an official test (70% to pass).
   * A fail ends the whole attempt: the new topic is never sat, and Dad's banner
   * carries the per-topic tally instead of a score.
   */
  finishReviewTest: (targetId: string, topicId: string, results: { qid: string; correct: boolean }[], authId?: string) => QuizTestRecord
  /**
   * §14c — a warm-up round he ran on his own, for practice. Filed like any
   * review (pass mark 70%) but `official: false` and under `WARMUP_TOPIC_ID`,
   * so it never counts for a Devil Fruit and never touches the exclusion list
   * of a real test's warm-up.
   */
  finishWarmupTest: (targetId: string, results: { qid: string; correct: boolean }[]) => QuizTestRecord

  // --- remote final tests: Dad authorises, another grown-up invigilates on Ben's device ---
  /** Admin: allow ONE official test on the target's device, guarded by a 4-digit code. */
  authorizeFinalTest: (targetId: string, topicId: string, pin: string, note: string) => void
  /** Admin: withdraw an authorisation he hasn't started yet. */
  cancelFinalTest: (authId: string) => void
  /** Kid: "later" — the popup becomes a nagging top banner. */
  postponeFinalTest: (authId: string) => void
  /** Kid: the code checked out. Burns the single attempt right away. */
  startFinalTest: (authId: string) => void
  /** Kid: walked out mid-test. The attempt is spent; Dad is told. */
  abandonFinalTest: (authId: string) => void
  /** Admin: dismiss a result banner. */
  ackFinalTest: (authId: string) => void
  // --- Question of the Day (own profile only) ---
  /** Make sure today's review question exists: penalize an ignored one from a past day, then pick a fresh one. */
  refreshDailyQuiz: () => void
  /** Open / close the Question-of-the-Day modal (shared so the Spin card can reopen a parked one). */
  openQotd: () => void
  closeQotd: () => void
  /** Answer the Question of the Day. Wins full points, or loses half on a miss. Returns the Berry delta (+/−). */
  answerDailyQuiz: (correct: boolean, timeMs: number) => number
  /** "Do it later" — park the question on the Spin screen until it's answered (or midnight bites). */
  postponeDailyQuiz: () => void
  setTopicUnlocked: (targetId: string, topicId: string, unlocked: boolean) => void // admin
  /** Admin: stamp a topic CONQUERED by hand (a pass taken off-app, or one the app missed), or take the stamp back. */
  setTopicPassed: (targetId: string, topicId: string, passed: boolean) => void
  grantDevilFruit: (targetId: string, topicId: string) => void // admin bonus 🍇
  revokeDevilFruit: (targetId: string, topicId: string) => void // admin: undo a bonus 🍇 (never below 0)
  removeQuizQuestion: (qid: string) => void // admin: flag removed (stays in db so AI won't regenerate it)
  approveQuizQuestion: (qid: string) => void // admin: pending → active (also restores removed)
  /**
   * §14i — the parent's 🚫 on a quiz question screen (after the security
   * question): flag it removed in the shared bank, so no quiz on any device
   * serves it again, and swap today's Question of the Day if it was this one.
   */
  removeQuestionTooHard: (qid: string) => void
  // --- prizes (each profile buys from its own catalog with its own 🍇) ---
  buyGiftCard: (itemId: string) => 'ok' | 'broke' | 'cooldown'
  markGiftCardPaid: (targetId: string, purchaseId: string) => void // admin settles a purchase
  savePrizeShelf: (ownerId: string, prizes: Prize[]) => void // admin: add/edit/delete one profile's treasures

  // --- Roblox bank (§20) ---
  /**
   * Dad (or an official top-up) puts screen time into a crewmate's bank.
   * FALSE when the write never happened — Ben's world hadn't arrived from the
   * server yet, so `commitFor` refused it. The caller must say so out loud.
   */
  grantRobloxTime: (targetId: string, minutes: number, note: string, kind?: 'grant' | 'official') => boolean
  /** "I played 45 minutes" — pays the time back off the balance. */
  logRobloxPlay: (minutes: number) => 'ok' | 'broke'
  /** The kid's app has shown the banner for one of Dad's grants. */
  markRobloxSeen: (entryId: string) => void

  // --- Grand Line Bank (the bank lives in BEN's world; admin edits reach it via kidData) ---
  /** Move real dollars between Ben's chests. Fully free — College deposits get Dad's match; College withdrawals burn it. */
  bankTransfer: (from: BankAccountId, to: BankAccountId, amount: number) => 'ok' | 'broke'
  /** Allocate the pending payday pool across the chests (must total the pool; chequing is a valid choice). */
  bankAllocate: (alloc: Partial<Record<BankAccountId, number>>) => 'ok' | 'bad'
  /** Interac-style payback to dad, from the Pocket Chest only. Dad sees it until he taps "Got it". */
  bankPayDad: (amount: number, note: string) => 'ok' | 'broke'
  ackBankPayback: (txnId: string) => void // admin: "Got it" on a payback or a bill charge
  // §8c — Ben's monthly standing orders to Dad. He writes them; they pay themselves.
  /** Set up a new bill: his words, the dollars, the day of the month. */
  addBankBill: (bill: { description: string; amount: number; dayOfMonth: number }) => 'ok' | 'bad' | 'full'
  /** Stop a bill coming out (or start it again) without losing what it has paid. */
  setBankBillPaused: (billId: string, paused: boolean) => void
  /** Cancel a bill for good. The charges it already made stay in the ledger. */
  removeBankBill: (billId: string) => void
  /** Clear an overdue bill by hand, right now, instead of waiting for the next catch-up. */
  payBankBillNow: (billId: string) => 'ok' | 'broke'
  setBankConfig: (patch: Partial<BankConfig>) => void // admin: rates, weekly amount, payday, RESP
  bankAdjust: (acct: BankAccountId, delta: number, note: string) => boolean // admin: manual correction / paper-money import; false = Ben's data wasn't loaded, nothing was written
  /** Admin: turn the trip money converter on/off, set the currency, rate and how many days it lives. */
  setBankConverter: (patch: Partial<BankConverterState> & { days?: number }) => void
  // Shock Test:
  /** Ben answers the crash alert: panic-sell everything at the bottom, or hold for the bounce. */
  resolveBankCrash: (choice: 'hold' | 'panic') => void
  /** Admin: manually fire a market correction (unlocked after the first auto-crash). */
  triggerBankCrash: () => boolean
  /** Ben's session: pop the one-shot "it bounced back!" celebration if a recovery landed. */
  celebrateBankBounce: () => void

  /** Buy back the just-died streak (freezes the missed days). Returns false if too broke. */
  repairStreak: () => boolean
  dismissStreakRepair: () => void // "let it sink"

  buyFreeze: () => boolean

  // --- free freezes from Dad ---
  /** Kid: ask Dad to cover a day he couldn't show up for. One open ask at a time. */
  askForFreeze: (reason?: string) => 'ok' | 'busy'
  /** Kid: withdraw my pending ask. */
  cancelFreezeRequest: () => void
  /**
   * Admin: gift `count` free freezes to the kid with a custom message. If his
   * streak is currently dead, it's revived and the missed days frozen — the
   * same repair `repairStreak` does, but free. `requestId` resolves his ask.
   */
  grantFreeze: (count: number, message: string, requestId?: string) => void
  /** Admin: turn down a pending ask. */
  declineFreezeRequest: (requestId: string) => void
  /** Kid: mark a gift's celebration as shown so it only fires once. */
  markFreezeGiftSeen: (giftId: string) => void
  /** Kid: mark a declined ask as read so the "Dad said no" modal only fires once. */
  markFreezeRequestSeen: (requestId: string) => void

  /** Register this device for web push so a CLOSED app still gets pinged. Returns an error message, or null on success. */
  registerPushDevice: () => Promise<string | null>
  /** Buy a random unowned background. Returns the won catalog id, or why it failed. */
  // --- sticker album ---
  /**
   * Open a pack. 'free' uses the daily free pack; 'buy' spends Berries;
   * 'credit' opens one won in a trade.
   *
   * `col` picks the collection (§14 stickers / §14b cards) and `roll` supplies
   * the draw: the binder's catalog is a megabyte and must stay out of the main
   * bundle, so the screen that already has it rolls the pack and the store only
   * checks the price and applies the result.
   */
  openPack: (
    kind: 'free' | 'buy' | 'credit',
    col?: CollectionSlice,
    roll?: (album: AlbumState) => string[],
    cost?: number,
  ) => string[] | 'broke' | 'used'
  /**
   * Offer a swap. Card-for-card must balance (1 red = 2 whites); adding Berries
   * or today's free pack drops the value gate and opens the haggle instead.
   */
  proposeTrade: (
    give: string[],
    want: string[],
    opts?: { gems?: number; pack?: boolean; note?: string; col?: CollectionSlice },
  ) => 'ok' | 'unbalanced' | 'busy' | 'empty' | 'broke' | 'nopack'
  /** Answer the swap sitting in my court. Accepting moves cards, Berries and the pack in BOTH worlds. */
  answerTrade: (tradeId: string, accept: boolean, col?: CollectionSlice) => void
  /** Counter the swap in my court with a different Berry amount, and hand the decision back. */
  counterTrade: (tradeId: string, gems: number, col?: CollectionSlice) => 'ok' | 'busy'
  /** Withdraw a swap I proposed and that hasn't been answered yet. */
  cancelTrade: (tradeId: string, col?: CollectionSlice) => void

  // --- Davy Back Duel (the card game) ---
  /** Throw down the gauntlet with this line-up. One live duel between the crewmates at a time. */
  challengeDuel: (deck: string[]) => 'ok' | 'busy' | 'deck'
  /** Answer a challenge aimed at me — accepting needs my own line-up and starts the match. */
  answerChallenge: (duelId: string, accept: boolean, deck?: string[]) => void
  /** Play one move in an online duel. Ignored unless the board says it's my move. */
  playDuelMove: (duelId: string, move: DuelMove) => void
  /** Give up: the other side takes the win (and the Berries). */
  resignDuel: (duelId: string) => void
  /** Withdraw a challenge I sent that hasn't been answered yet. */
  cancelDuel: (duelId: string) => void
  /** Remember a line-up as my default team. */
  saveDuelDeck: (deck: string[]) => void
  /** Bank the record + Berries for any finished duel of mine not yet counted. Safe to call repeatedly. */
  settleDuels: () => void
  /** Log a solo match against the training dummy. Returns the Berries it paid. */
  recordSoloResult: (won: boolean) => number
  /** Training-hall matches left today: the captain's daily cap minus the ones already started. */
  soloPlaysLeft: () => number
  /** Spend one training-hall play. False (and nothing spent) when today's cap is used up. */
  spendSoloPlay: () => boolean

  // --- Chess & Checkers (the 🎮 Games folder) ---
  /** Challenge the other crewmate to a board game. One live match per game at a time. */
  challengeBoardGame: (kind: BoardKind) => 'ok' | 'busy'
  /** Answer a board-game challenge aimed at me. Accepting deals the opening position. */
  answerBoardChallenge: (matchId: string, accept: boolean) => void
  /** Play one move. Ignored unless the shared board says it's my move and the move is legal. */
  playBoardMove: (matchId: string, move: BoardMove) => void
  /** Give up: the other side takes the win (and the Berries). */
  resignBoardGame: (matchId: string) => void
  /** Withdraw a challenge I sent that hasn't been answered yet. */
  cancelBoardGame: (matchId: string) => void
  /** Bank the record + Berries for any finished match of mine not yet counted. Safe to call repeatedly. */
  settleBoardGames: () => void
  /** Turn the coaching highlights (legal-move dots, danger rings, labels) on or off. */
  setBoardHints: (on: boolean) => void

  // --- Sea Battle (the 🚢 app) ---
  /** Challenge the other crewmate, with my fleet already hidden. One live battle at a time. */
  challengeSeaBattle: (side: SeaSide) => 'ok' | 'busy'
  /** Answer a challenge aimed at me: `ships` accepts and starts the fight, `null` declines. */
  answerSeaChallenge: (matchId: string, side: SeaSide | null) => void
  /** Fire one shot. Ignored unless the shared board says it's my turn and the square is open. */
  playSeaShot: (matchId: string, at: number) => void
  /** Strike the colours: the other side takes the win (and the Berries). */
  resignSeaBattle: (matchId: string) => void
  /** Withdraw a challenge I sent that hasn't been answered yet. */
  cancelSeaBattle: (matchId: string) => void
  /** Bank the record + Berries for any finished battle of mine not yet counted. Safe to call repeatedly. */
  settleSeaBattles: () => void
  /** Log a battle against the AI. Returns the Berries it paid (0 past the daily few). */
  recordSeaSolo: (won: boolean) => number

  // --- One Piece TCG (the 🏴‍☠️ app) ---
  /** Challenge the other crewmate with `deck`. One live game at a time. */
  challengeOptcg: (deck: OptcgDeck) => 'ok' | 'busy'
  /** Answer a challenge aimed at me: a deck accepts and deals the game, `null` declines. */
  answerOptcgChallenge: (matchId: string, deck: OptcgDeck | null) => void
  /** Write a position I produced. Ignored unless the shared state says I'm the one to act. */
  playOptcgMove: (matchId: string, state: OptcgState) => void
  /** Strike the colours: the other side takes the win (and the Berries). */
  resignOptcgMatch: (matchId: string) => void
  /** Withdraw a challenge I sent that hasn't been answered yet. */
  cancelOptcgMatch: (matchId: string) => void
  /** Bank the record + Berries for any finished game of mine not yet counted. */
  settleOptcgMatches: () => void
  /** Log a game against the AI. Returns the Berries it paid (0 past the daily few). */
  recordOptcgSolo: (won: boolean) => number
  /** Save a built deck (new or edited) into my world. */
  saveOptcgDeck: (deck: OptcgDeck) => void
  deleteOptcgDeck: (deckId: string) => void
  /** Which deck I take into the next game — a preset id or a built deck's id. */
  setOptcgDeck: (deckId: string) => void

  buyBackground: () => string | 'broke' | 'complete'
  /** Equip an owned background as the app background; null = default solid color. */
  equipBackground: (id: string | null) => void
  setStreakGoal: (goal: number) => void
  setSettings: (patch: Partial<AppData['settings']>) => void
  /** Admin: change a crewmate's settings (Ben's world included). */
  setSettingsFor: (targetId: string, patch: Partial<AppData['settings']>) => void

  // --- gym (the 💪 Training Deck) ---
  /**
   * Build today's session (coach if it's on and reachable, offline planner
   * otherwise) and park it on the preview. `followUp` is the session that just
   * ended when this is a "do more" block — it is never repeated.
   */
  gymPlan: (minutes: number, mood: Mood, opts?: { gearMode?: GearMode; followUp?: GymSession | null }) => Promise<void>
  /**
   * Park a ONE-MOVE session on the preview — the ➕ finisher you tap for on the
   * way out of a workout. Returns false when the catalog has no such exercise
   * (the gear was retired, the row was deleted), so the caller can hide the
   * button rather than offer a dead one.
   */
  gymPlanSolo: (exId: string, followUp?: GymSession | null) => boolean
  /**
   * Build the NEXT session of the training block (or the one at `pos`) and park
   * it on the preview. This is the normal way a workout starts now — `gymPlan`
   * is the free-session escape hatch. Returns false when there is no block.
   */
  gymPlanBlock: (opts?: { pos?: number; mood?: Mood; length?: SessionLength }) => boolean
  /** Move the rotation cursor by hand — "not that one today, give me S4". */
  /**
   * Build one of the exercise snacks (§18ab) and put it on the preview — the
   * ten-minute lunchtime twin of `gymPlanBlock`. False for an unknown id or a
   * routine the basement can't supply a single movement for.
   */
  gymPlanSnack: (snackId: string, mood?: Mood) => boolean
  gymSetBlockPos: (pos: number) => void
  /** Start a fresh block from the rotation you are on: same sessions, clock reset to today. */
  gymRestartBlock: (name?: string) => void
  /** Write an edited block back to the library (or add it if it is new). */
  gymSaveBlock: (block: TrainingBlock) => void
  /** Put a block in the library without touching which one is active. */
  gymAddBlock: (block: TrainingBlock) => void
  gymDeleteBlock: (id: string) => void
  /** Follow this block from its first session. `null` = train off-programme. */
  gymSetActiveBlock: (id: string | null) => void
  /** "Not that one today." Swaps one exercise on the preview for something else. */
  gymSwap: (exId: string) => Promise<'ok' | 'none'>
  /**
   * Take an exercise off the preview and put something sensible in its place,
   * instantly and offline — no coach call, no credits, no waiting. Returns
   * 'dropped' when there was nothing left to swap in and the slot just closed.
   */
  gymDrop: (exId: string) => 'swapped' | 'dropped'
  /** Move one previewed exercise up (-1) or down (+1) the running order. */
  gymReorder: (exId: string, dir: -1 | 1) => void
  /**
   * "Not this movement — give me an equivalent." Picks the closest thing the
   * offline planner can find (same body area first) and puts it in the slot.
   * Unlike `gymDrop` it NEVER leaves a hole: with nothing to offer it returns
   * 'none' and the exercise stays exactly where it was.
   */
  gymReplace: (exId: string) => 'swapped' | 'none'
  /** Kill an exercise for good: out of the shared catalog and never planned again. */
  gymDeleteExercise: (exId: string) => void
  /** Throw away the previewed session. */
  gymDiscard: () => void
  /** GO — the preview becomes a live workout. */
  gymStart: () => void
  /**
   * Log one set. `weight` is what you ACTUALLY loaded — corrections are the
   * training signal. `sec` is how long the set really took (GO/NEXT → DONE) and
   * feeds the end-of-session pace grade.
   */
  /**
   * Log one set. `sides` is the per-side split of a clocked per-side hold
   * (`[70, 68]`); `reps` is still the total, so nothing downstream changes.
   */
  gymLogSet: (exId: string, reps: number, weight?: number, sec?: number, sides?: number[]) => void
  gymUndoSet: (exId: string) => void
  /**
   * Arm the band warm-up for one exercise (§18u) and REMEMBER the band, so the
   * offer comes pre-answered next time. `band` is the stored load of the band.
   */
  gymArmWarmup: (exId: string, band: number, reps: number) => void
  /** Bank the band set that was just done, or mark the offer turned down. */
  gymLogWarmup: (exId: string, done: { reps: number; sec: number } | null) => void
  /** Record the rest you actually took after a set, and what was offered, in seconds. */
  gymLogRest: (exId: string, seconds: number, targetSec?: number) => void
  /**
   * Claim the running session for THIS device, or refresh the claim (§18aa).
   * Returns false when someone else is driving and still beating — the caller
   * shows "⌚ the watch has this" rather than fighting over the document.
   * `force` is the deliberate takeover behind that message.
   */
  /** True when this device is allowed to write to the running session (§18aa). */
  gymMayDrive: () => boolean
  gymClaimDrive: (force?: boolean) => boolean
  /** Put the session down, so the other device can pick it up without waiting out the heartbeat. */
  gymReleaseDrive: () => void
  /**
   * Publish when the current rest ends, as a wall-clock instant — the one part
   * of the runner's position that cannot be derived from the logged sets.
   * `null` clears it. Written by field path, not through the whole gym blob.
   */
  gymSetRestUntil: (until: string | null) => void
  /** Rate an exercise from inside the runner (asked the first time you meet one). */
  gymRateInSession: (exId: string, rating: ExerciseRating) => void
  gymSkip: (exId: string) => void
  /**
   * Finish: pay the Berries, fold everything into the permanent memory, file the
   * session. Hands the filed session back so the report screen can grade it.
   */
  gymFinish: (rating?: number, feedback?: string) => { coins: number; session: GymSession | null }
  /** Walk out. Anything logged is still kept and still pays; an untouched session is just thrown away. */
  gymAbandon: () => { coins: number; session: GymSession | null }
  gymSetBrief: (patch: Partial<AppData['gym']['brief']>) => void
  /** Change your mind about an exercise later (Gear tab). */
  gymRateExercise: (exId: string, rating: ExerciseRating | null) => void
  gymSetExerciseNote: (exId: string, note: string) => void
  /**
   * Pin (or clear) the YouTube demonstration for an exercise — §18n. Shared, not
   * personal: a better video is better for the whole crew, so it lands on the
   * catalog row exactly like the animation does, and a built-in move becomes a
   * stored override the same way editing one does.
   */
  gymSetExerciseVideo: (exId: string, video: ExerciseVideo | null) => void
  /**
   * Go and find a video for this exercise with the OpenRouter key (§18n), and
   * put it on the catalog row. `avoid` names the ids already rejected, which is
   * what makes "find another one" move on instead of offering the same clip.
   * Throws with a reason worth showing — the caller decides how loudly.
   */
  gymFindExerciseVideo: (exId: string, avoid?: string[]) => Promise<ExerciseVideo>
  gymSetOptions: (patch: Partial<Pick<AppData['gym'], 'soundOn' | 'keepAwake' | 'focusMode'>>) => void
  /** Add / edit / retire gear and exercises in the shared basement. */
  // --- essays (the ✍️ Essay app; every action writes the shared app/essays doc) ---
  /** Ask the AI for a fresh batch of ideas. Nothing is stored yet — the parent decides. */
  essaySuggestTopics: (count: number, steer: string) => Promise<TopicOffer[]>
  /** Keep an offer (goes on Ben's list, enabled) or bin it (never offered again). */
  essayJudgeTopic: (offer: TopicOffer, keep: boolean, source?: 'ai' | 'parent') => void
  /**
   * The writer's side: ask for a topic of his own. It lands `suggested` and does
   * nothing at all until the parent answers. Returns why it was refused, or ''.
   */
  essayAskTopic: (input: { title: string; blurb: string; subject: string }) => string
  /** The parent's answer to one of his asks: approved (goes live) or turned down. */
  essayDecideTopic: (topicId: string, approve: boolean) => void
  /** The asker has read the answer — stops the badge and the banner. */
  essayMarkTopicSeen: (topicId: string) => void
  essaySetTopicEnabled: (topicId: string, enabled: boolean) => void
  essaySetTopicWords: (topicId: string, minWords: number) => void
  essayDeleteTopic: (topicId: string) => void
  /** Start (or reopen) an essay on a topic. Returns its id. */
  essayStart: (topicId: string) => string | null
  essaySaveDraft: (essayId: string, patch: { title?: string; paragraphs?: string[] }) => void
  /** Hand it in — first time, or with this round's fixes. No checks, no questions. */
  essaySubmit: (essayId: string) => void
  /**
   * The writer's send button. From round 2 on, the AI checks his fixes first and
   * refuses to pass it on while words are still misspelled — and either way the
   * button is locked for five minutes afterwards, because each check is a real
   * AI call.
   */
  essaySubmitChecked: (essayId: string) => Promise<'sent' | 'rules' | 'spelling' | 'wait' | 'failed'>
  essayClearCheck: () => void
  /** Reviewer side: which essay the desk and the red pen are both holding. */
  essaySetDeskEssay: (essayId: string | null) => void
  /**
   * Close every machine note whose problem has visibly gone from the text. Free
   * and local — no AI, no credits. Safe to call on every open.
   */
  essayAutoResolve: (essayId: string) => void
  /**
   * Run the built-in rules (capitals, spacing, "I", …) and add whatever they
   * find. No model, no network, no waiting — these have right answers.
   */
  essayProofread: (essayId: string) => void
  /** Parent side: run the AI over the submission and add its notes. */
  essayAiReview: (essayId: string) => Promise<void>
  /** Parent side: ask the AI whether each open note was actually fixed. */
  essayAiCheckFixes: (essayId: string) => Promise<void>
  essayAddComment: (essayId: string, c: Omit<EssayComment, 'id' | 'round' | 'source' | 'status'>) => void
  essayEditComment: (essayId: string, commentId: string, text: string) => void
  /** "I disagree" — the note disappears and Ben never sees it. */
  essayDeleteComment: (essayId: string, commentId: string) => void
  /** "That's fixed" — settles one note without waiting for another round. */
  essayResolveComment: (essayId: string, commentId: string, fixed: boolean) => void
  /** Send the notes back to the writer. */
  essayReturn: (essayId: string) => void
  /** Close it out: the AI writes the grade, the writer gets the Berries. */
  essayGrade: (essayId: string) => Promise<void>
  essayMarkSeen: (essayId: string) => void
  /**
   * Bank one sitting of the word test and pay for it. Only a `final` test can
   * master a word, and a word only pays the first time — so the test can be
   * retaken forever without becoming a Berry tap. Returns the Berries paid.
   */
  essayFinishWordTest: (results: { wordId: string; right: boolean }[], final: boolean) => number
  essayDeleteWord: (wordId: string) => void
  essayDelete: (essayId: string) => void
  essayClearError: () => void

  gymSaveCatalog: (catalog: GymCatalog) => void
  /** Admin: the OpenRouter key + model the coach uses. */
  setAiConfig: (patch: Partial<AiConfig>) => void
}

function checkBadges(data: AppData, events: AppEvent[]): void {
  for (const b of newBadges(data)) {
    data.badges.push(b)
    events.push({ type: 'badge', title: b.title, emoji: b.emoji, description: b.description })
  }
}

/**
 * The top-level fields of an AppData blob that changed between two versions.
 * Compared by value (JSON), since every mutation path deep-clones the whole blob
 * and so changes identity even where nothing actually moved.
 */
function changedFields(prev: AppData, next: AppData): Partial<AppData> {
  const out: Partial<AppData> = {}
  for (const key of Object.keys(next) as (keyof AppData)[]) {
    if (JSON.stringify(prev[key]) !== JSON.stringify(next[key])) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (out as any)[key] = next[key]
    }
  }
  return out
}

export const useStore = create<StoreState>((set, get) => {
  // Unsubscribe from the currently-watched profile doc (swapped on login/logout).
  let unsubData: (() => void) | null = null
  // Parent-only second subscription: Ben's doc (gift-card banner, official tests, grants).
  let unsubKid: (() => void) | null = null
  // Parent-only audit-log subscription (Captain's desk).
  let unsubAudit: (() => void) | null = null
  // The other crewmate's doc — always watched, so sticker trading can read their
  // album and write the swap into it when it's accepted.
  let unsubMate: (() => void) | null = null

  /**
   * Live-sync a profile's world from Firestore. The first SERVER snapshot flips
   * dataLoaded and triggers a rollover; later snapshots are cross-device updates.
   * The parent additionally watches the kid's world.
   *
   * Cached snapshots update the UI but never unlock writing. The SDK replays the
   * local copy before reaching the network, and that copy can predate another
   * device's write — acting on it (rollover, topic unlock) would push a stale
   * blob back up and delete whatever the other device just added.
   */
  function watchProfile(id: string) {
    unsubData?.()
    let first = true
    unsubData = subscribeData(id, (data, fromCache) => {
      setMuted(!data.settings.soundOn)
      // Show cached data immediately, but hold `dataLoaded` (the write gate) until
      // the server copy lands.
      set(fromCache ? { data } : { data, dataLoaded: true })
      if (first && !fromCache) {
        first = false
        get().rollover()
        // On login: one-time unlock of this profile's own default topics, and
        // keep the wheel's quiz habits in step with the unlocked topics.
        // Only write if something actually changes (avoids a no-op save every login).
        const ensure = (d: AppData) => {
          d.quiz.selfInit = true // legacy flag; the ladder below supersedes it
          syncTopicUnlocks(d, id)
          syncQuizTasks(d, id)
          seHealLocks(d)
          // First login on this profile: drop in the trainer brief written for
          // them (age, goals, injuries). It's a starting point — every word of
          // it is editable in Gym → Plan, and we never overwrite an edit.
          if (!d.gym.brief.text.trim() && !d.gym.brief.updatedAt) d.gym.brief = seedBrief(id)
          // …and the training block they follow (§18m). Only ever seeded when
          // there is none: a block you edited, restarted or worked through for
          // six weeks is never quietly replaced by the code's copy.
          if (d.gym.blocks.length === 0) {
            const block = seedBlock(id)
            if (block) {
              d.gym.blocks = [block]
              d.gym.activeBlockId = block.id
              d.gym.blockPos = 0
            }
          } else {
            // A seeded block NOBODY HAS TRAINED AGAINST YET is still ours to
            // correct — the copy in code changed (an exercise dropped, a rep
            // range fixed) and there is no history to protect. The moment one
            // session is logged against it, it is the programme you actually
            // did and the code never touches it again.
            const fresh = seedBlock(id)
            // `source !== 'manual'` rather than `=== 'seed'` on purpose: blocks
            // written before that field existed have no source at all, and they
            // are ours too. The moment you EDIT a block it is stamped manual
            // (see gymSaveBlock) and this never looks at it again.
            const at = fresh ? d.gym.blocks.findIndex((b) => b.id === fresh.id && b.source !== 'manual') : -1
            const stale = at >= 0 && (d.gym.blocks[at].seedVersion ?? 1) < SEED_VERSION
            if (fresh && stale && !d.gym.sessions.some((x) => x.blockId === fresh.id)) {
              d.gym.blocks[at] = { ...fresh, startedAt: d.gym.blocks[at].startedAt }
              if (d.gym.activeBlockId === fresh.id) d.gym.blockPos = 0
            }
          }
        }
        const probe: AppData = JSON.parse(JSON.stringify(get().data))
        ensure(probe)
        if (JSON.stringify(probe) !== JSON.stringify(get().data)) commit(ensure)
        // …and heal any slot pointing at a move that has since left the basement.
        // No-op if the catalog has not arrived yet; the subscription below runs
        // the same repair the moment it does, so either order works.
        repairBlocks()
      }
    })
    unsubKid?.()
    unsubKid = null
    unsubAudit?.()
    unsubAudit = null
    if (id === PARENT_ID) {
      unsubKid = subscribeData(KID_ID, (data, fromCache) => set(fromCache ? { kidData: data } : { kidData: data, kidDataFresh: true }))
      // Audit trail lives on the Captain's desk only — one subscription, parent-side.
      // Prune expired rows on load (no Firestore TTL on the free plan), then live-sync.
      void pruneExpiredAudit()
      unsubAudit = subscribeAudit(200, (audit) => set({ audit }))
    }
    // The album is a two-player game: watch the other crewmate's world so we can
    // show what they can spare, and so accepting a swap can write to their album.
    unsubMate?.()
    const mateId = id === PARENT_ID ? KID_ID : PARENT_ID
    unsubMate = subscribeData(mateId, (data, fromCache) =>
      set(fromCache ? { mateAlbum: data.album, mateData: data } : { mateAlbum: data.album, mateData: data, mateDataFresh: true }),
    )
  }

  // A failed background write means the change is only in memory and will be lost
  // on refresh — never let that pass silently.
  // Not `cloudError` — that blanks the whole app, which is wrong for a single
  // failed write. A banner warns that the change is in memory only.
  setWriteErrorHandler((e) => {
    console.error('cloud write failed', e)
    set({ saveError: (e as Error)?.message ?? String(e) })
  })

  // Async bootstrap: sign in, load the roster, and (if someone's logged in here)
  // start syncing their data. Runs once at startup.
  void (async () => {
    try {
      const profiles = await loadRoster()
      set({ profiles, ready: true })
      subscribeRoster((p) => set({ profiles: p }))
      const id = getActiveProfileId()
      if (id && profiles.some((p) => p.id === id)) {
        set({ activeProfileId: id })
        watchProfile(id)
      }
      // shared question bank: seed if needed, then live-sync
      const questions = await loadQuizBank()
      set({ quizBank: questions, quizBankLoaded: true })
      subscribeQuizBank((qs) => set({ quizBank: qs, quizBankLoaded: true }))
      // shared treasure shelves: seed once, then live-sync (a repriced prize lands on both phones)
      set({ prizeCatalog: await loadPrizeCatalog() })
      subscribePrizeCatalog((c) => set({ prizeCatalog: c }))
      // shared market series (fetched monthly by the bank:market script)
      subscribeMarketData((m) => set({ market: m }))
      // shared idea list — no seeding needed, an empty doc is a valid empty list
      subscribeIdeas((ideas) => set({ ideas }))
      // shared sticker swap table (same deal — empty doc is a valid empty list)
      subscribeStickerTrades((trades) => set({ trades }))
      // the One Piece Album's own swap table — same game, its own pile of cards
      subscribeCardTrades((cardTrades) => set({ cardTrades }))
      // and FC Lock's album swap table — same game again, over footballers
      subscribeFcTrades((fcTrades) => set({ fcTrades }))
      // shared duel board: challenges, and every move the other phone plays
      subscribeCardDuels((duels) => set({ duels }))
      // shared Chess/Checkers board — same deal, one doc for both games
      subscribeBoardGames((boardGames) => set({ boardGames }))
      // shared Sea Battle table — its own doc: four 100-square grids per match
      subscribeSeaBattles((seaBattles) => set({ seaBattles }))
      // shared One Piece TCG table — its own doc: two 50-card decks per match
      subscribeOptcgMatches((optcgMatches) => set({ optcgMatches }))
      // the kid's freeze asks + Dad's gifts (empty doc is a valid empty desk)
      subscribeFreezeDesk(({ requests, gifts }) => set({ freezeRequests: requests, freezeGifts: gifts }))
      // remote final tests: Dad's authorisations and the results coming back
      subscribeFinalTests((tests) => set({ finalTests: tests }))
      // the essay desk: Dad's topic list and every essay in flight
      subscribeEssays(({ topics, essays, words, wordTests }) =>
        set({ essayTopics: topics, essays, essayWords: words, essayWordTests: wordTests }),
      )
      // the shared basement (gear + exercises) and the coach's OpenRouter config
      subscribeGymCatalog((c) => {
        set({ gymCatalog: c })
        repairBlocks()
      })
      subscribeAiConfig((c) => set({ aiConfig: c }))
      // 🏫 St. Eugene 7: Ben's asks for more content, and Dad's verdicts
      subscribeStEugene((seDesk) => set({ seDesk }))
    } catch (err) {
      console.error('Firebase bootstrap failed', err)
      set({ ready: true, cloudError: (err as Error)?.message ?? 'Could not reach Firebase.' })
    }
  })()

  /**
   * Every block that may be dealt for a subtopic: the written pack, plus
   * anything the AI added (§24h), minus the questions he got wrong and has
   * not redone yet (§24f) — sealed, or unlocked and waiting in "mistakes to
   * fix", which is the only place they are dealt from.
   *
   * That last subtraction is the no-second-go rule, and it lives here rather
   * than in the player so it holds for every route into a lesson.
   */
  function seBench(data: AppData, desk: SeDesk, subtopicId: string): SeBlock[] {
    const sealed = new Set(
      data.steugene.locks
        .filter((l) => l.subtopicId === subtopicId && !l.clearedAt)
        .flatMap((l) => seLockLeft(l).map((m) => m.id)),
    )
    return seAvailable(packFor(subtopicId), seGenerated(desk, subtopicId)).filter((b) => !sealed.has(b.id))
  }

  function seGenerated(desk: SeDesk, subtopicId: string): SeBlock[] {
    return desk.generated.filter((g) => g.subtopicId === subtopicId).flatMap((g) => g.blocks)
  }

  /**
   * Every block from several packs at once, remembering which pack each came
   * from — what a review is dealt from (§24v, §24w). The packs must already be
   * fetched; every route into a lesson reads them synchronously.
   */
  function seDeck(desk: SeDesk, subtopicIds: string[]) {
    const byId = new Map<string, SeBlock>()
    const subs: Record<string, string> = {}
    for (const subtopicId of subtopicIds) {
      for (const b of seWithChecks(seAvailable(packFor(subtopicId), seGenerated(desk, subtopicId)))) {
        if (byId.has(b.id)) continue
        byId.set(b.id, b)
        subs[b.id] = subtopicId
      }
    }
    return { byId, subs }
  }

  /**
   * Settle a finished run's answers against every lock it touched, and tick
   * off any `gone` misses outright. A lock with nothing left is cleared, which
   * drops its row from "mistakes to fix".
   *
   * Any answer settles its miss — right or wrong, sealed or not, whichever
   * route he came in by. A wrong one is ticked off here and sealed afresh by
   * `seFinish`, so it is back on the pile; a right one is fixed.
   *
   * Two rules used to live here and do not any more. The first was that only a
   * FIX run settled anything, so getting a sealed question right in a review
   * left the lock open. The second was that a right answer on the same day as
   * the miss did not count and had to rest until tomorrow (§24v) — defensible
   * in theory, and in practice an evening of repairing everything ended on a
   * page still headed "mistakes to fix" with nothing he could do about it.
   */
  function seSettleFixes(d: AppData, answers: SeAnswer[], gone: string[] = []) {
    const byId = new Map(answers.map((a) => [a.id, a]))
    for (const lock of d.steugene.locks) {
      if (lock.clearedAt) continue
      const fixed = new Set(lock.fixed ?? [])
      for (const miss of lock.mistakes) {
        if (fixed.has(miss.id)) continue
        if (gone.includes(miss.id) || byId.has(miss.id)) fixed.add(miss.id)
      }
      lock.fixed = [...fixed]
      if (!seLockLeft(lock).length) lock.clearedAt = Date.now()
    }
  }

  /**
   * One-time repair for locks left half-settled by the rule §24v removed.
   *
   * Under the old rule a miss he got right on the SAME day stayed on its lock,
   * waiting for a second right answer the next day. Ben finished an evening
   * having got all 18 of his outstanding misses right, and the page still
   * said "Rational numbers — mistakes to fix · 18" because none of them had
   * been ticked off. The rule is gone; this clears what it left behind.
   *
   * It applies the rule that replaced it — a right answer on record settles
   * the miss — so it can safely run on every login. It writes nothing when
   * there is nothing to settle (`ensure` only commits on a real change).
   */
  function seHealLocks(d: AppData) {
    const latestRight = new Set<string>()
    for (const a of d.steugene.history) {
      if (a.right) latestRight.add(a.id)
      else latestRight.delete(a.id)
    }
    for (const lock of d.steugene.locks) {
      if (lock.clearedAt) continue
      const fixed = new Set(lock.fixed ?? [])
      for (const miss of lock.mistakes) {
        if (latestRight.has(miss.id)) fixed.add(miss.id)
      }
      if (fixed.size === (lock.fixed ?? []).length) continue
      lock.fixed = [...fixed]
      if (!seLockLeft(lock).length) lock.clearedAt = Date.now()
    }
  }

  /** Clone-mutate-sync helper. Mutates a copy of the active profile's data and writes through to Firestore. */
  function commit(fn: (data: AppData, events: AppEvent[]) => void) {
    const id = get().activeProfileId
    if (!id || !get().dataLoaded) return // never write before the cloud copy has loaded
    const prev = get().data
    const before = prev.economy.gems
    const data: AppData = JSON.parse(JSON.stringify(prev))
    const events: AppEvent[] = []
    fn(data, events)
    set((s) => ({ data, events: [...s.events, ...events] }))
    // Write ONLY the fields this mutation touched. A full-document write would carry
    // our whole local blob up and overwrite areas another device changed in the
    // meantime. onSnapshot echoes it back; the local set keeps the UI instant.
    fireAndForget(saveDataFields(id, changedFields(prev, data)))
    auditDiff(id, id, prev, data) // append audit rows for any audited change (actor == the active login)
    // ANY Berry gain, wherever it came from (tasks, streak goals, quiz…), gets the same fly-to-topbar animation
    if (data.economy.gems > before) flyBerries(null, data.economy.gems - before)
  }

  /**
   * Swap any block slot whose exercise has been deleted from the shared basement
   * for the move that replaced it (`RETIRED_MOVES`). Runs on login and whenever
   * the catalog syncs; writes only when a slot actually changes, so it costs
   * nothing on every other launch.
   */
  function repairBlocks() {
    const catalog = get().gymCatalog
    if (!catalog || !get().dataLoaded) return
    if (!get().data.gym.blocks.some((b) => repairBlock(b, catalog))) return
    commit((d) => {
      d.gym.blocks = d.gym.blocks.map((b) => repairBlock(b, catalog) ?? b)
    })
  }

  /**
   * Mutate a specific profile's world: the active profile commits normally;
   * the admin (Diogo) can also write BEN's world through the kidData
   * subscription (official tests, grants, unlocks, "paid").
   */
  function commitFor(targetId: string, fn: (data: AppData, events: AppEvent[]) => void): boolean {
    if (get().activeProfileId === targetId) {
      commit(fn)
      return true
    }
    if (targetId !== KID_ID) return false // only Ben's world can be edited from another session
    const kid = get().kidData
    // Not loaded, or loaded only from the local cache — a cached copy can predate
    // Ben's own device's writes, and writing back from it would undo them.
    // Callers that confirm something to the user MUST check this `false` —
    // otherwise the UI cheers a write that never happened.
    if (!kid || !get().kidDataFresh) return false
    const data: AppData = JSON.parse(JSON.stringify(kid))
    const events: AppEvent[] = []
    fn(data, events)
    set((s) => ({ kidData: data, events: [...s.events, ...events] }))
    fireAndForget(saveDataFields(KID_ID, changedFields(kid, data)))
    auditDiff(targetId, get().activeProfileId ?? 'unknown', kid, data) // actor = the admin acting on Ben's world
    return true
  }

  /**
   * Which collection an action is about. The two albums play the identical
   * game (§14, §14b) over different piles, so every action below takes this and
   * nothing else changes: `album` is the Grand Line sticker album, `cards` is
   * the ONE PIECE TCG binder.
   */
  function tradesIn(col: CollectionSlice): StickerTrade[] {
    return col === 'cards' ? get().cardTrades : col === 'fcAlbum' ? get().fcTrades : get().trades
  }

  function saveTradeList(trades: StickerTrade[], col: CollectionSlice = 'album') {
    if (col === 'cards') {
      set({ cardTrades: trades })
      fireAndForget(saveCardTrades(trades))
      return
    }
    if (col === 'fcAlbum') {
      set({ fcTrades: trades })
      fireAndForget(saveFcTrades(trades))
      return
    }
    set({ trades })
    fireAndForget(saveStickerTrades(trades))
  }

  /**
   * A card's swap value depends on its rarity, and the binder's rarities live
   * in their own tiny generated list precisely so the store never has to import
   * the ~1 MB card catalog.
   */
  const balancedIn = (col: CollectionSlice, give: string[], want: string[]) =>
    col === 'cards'
      ? isBalancedCards(give, want)
      : col === 'fcAlbum'
        ? isBalancedFc(give, want)
        : isBalanced(give, want)

  /**
   * The duel fields that follow from a new position: the board itself, plus the
   * closing paperwork once it's over. Firestore rejects `undefined`, so the
   * winner/resolution keys are only added when they actually exist (a draw
   * finishes with no winner at all).
   */
  function settledFields(state: DuelState): Partial<CardDuel> {
    if (!state.over) return { state }
    const done: Partial<CardDuel> = { state, status: 'finished', resolvedAt: new Date().toISOString() }
    if (state.winnerId) done.winnerId = state.winnerId
    return done
  }

  /** Write-through for the duel board, trimmed to what the app ever shows. */
  function saveDuelList(duels: CardDuel[]) {
    const kept = duels.slice(-8)
    set({ duels: kept })
    fireAndForget(saveCardDuels(kept))
  }

  /**
   * Write-through for the Chess/Checkers board. Trimmed harder than the duels:
   * a chess position carries a 64-square array plus a move log, and the doc
   * holds both games at once.
   */
  function saveBoardList(matches: BoardMatch[]) {
    const kept = matches.slice(-6)
    set({ boardGames: kept })
    fireAndForget(saveBoardGames(kept))
  }

  /**
   * The match fields that follow from a new position: the board itself, plus the
   * closing paperwork once it's over. Firestore rejects `undefined`, so the
   * winner key is only added when someone actually won — a draw finishes with
   * `draw: true` and no winner at all.
   */
  function boardSettledFields(match: BoardMatch, state: BoardState): Partial<BoardMatch> {
    if (!state.over) return { state }
    const done: Partial<BoardMatch> = { state, status: 'finished', resolvedAt: new Date().toISOString() }
    if (state.winner) done.winnerId = state.winner === 'w' ? match.fromId : match.toId
    else done.draw = true
    return done
  }

  /**
   * Write-through for the Sea Battle table. Trimmed hardest of the lot: one
   * battle carries four 100-square grids, so three of them is already more
   * document than a chess history of six.
   */
  function saveSeaList(matches: SeaMatch[]) {
    const kept = matches.slice(-3)
    set({ seaBattles: kept })
    fireAndForget(saveSeaBattles(kept))
  }

  /** The match fields that follow from a new position. Sea Battle cannot draw. */
  function seaSettledFields(match: SeaMatch, state: SeaState): Partial<SeaMatch> {
    if (!state.over) return { state }
    return {
      state,
      status: 'finished',
      resolvedAt: new Date().toISOString(),
      winnerId: state.winner === 'w' ? match.fromId : match.toId,
    }
  }

  /**
   * Write-through for the One Piece TCG table. Trimmed hardest of all: one game
   * carries two decks, two hands, two Life stacks and a log, so a couple of
   * finished games is already a large document.
   */
  function saveOptcgList(matches: OptcgMatch[]) {
    const kept = matches.slice(-3)
    set({ optcgMatches: kept })
    fireAndForget(saveOptcgMatches(kept))
  }

  /** The match fields that follow from a new position. The card game cannot draw. */
  function optcgSettledFields(match: OptcgMatch, state: OptcgState): Partial<OptcgMatch> {
    if (!state.over) return { state }
    const done: Partial<OptcgMatch> = { state, status: 'finished', resolvedAt: new Date().toISOString() }
    if (state.winner) done.winnerId = state.winner === 'p1' ? match.fromId : match.toId
    return done
  }

  function saveFreezeDeskList(requests: FreezeRequest[], gifts: FreezeGift[]) {
    set({ freezeRequests: requests, freezeGifts: gifts })
    fireAndForget(saveFreezeDesk(requests, gifts))
  }

  function saveFinalTestList(tests: FinalTestAuth[]) {
    set({ finalTests: tests })
    fireAndForget(saveFinalTests(tests))
  }

  /** Patch one authorisation in the shared desk (local set + write-through). */
  function patchFinalTest(authId: string, patch: Partial<FinalTestAuth>) {
    saveFinalTestList(get().finalTests.map((t) => (t.id === authId ? { ...t, ...patch } : t)))
  }

  /**
   * Write-through for the essay desk. Capped like the other shared boards: only
   * the most recent essays stay in the doc, and a graded one has nothing left to
   * do but be read.
   */
  function saveEssayDesk(patch: Partial<EssayDesk>) {
    const now: EssayDesk = {
      topics: patch.topics ?? get().essayTopics,
      essays: (patch.essays ?? get().essays).slice(-ESSAY_CAP),
      words: (patch.words ?? get().essayWords).slice(-WORD_CAP),
      wordTests: (patch.wordTests ?? get().essayWordTests).slice(-40),
    }
    set({ essayTopics: now.topics, essays: now.essays, essayWords: now.words, essayWordTests: now.wordTests })
    fireAndForget(saveEssays(now))
  }

  /**
   * File misspelled words into the bank — the one door every source uses, the
   * AI proofreader and the parent's red pen alike.
   *
   * A word already in the bank is not skipped: its miss count goes up, and if it
   * had been nailed it stops being nailed. Getting "because" wrong again, weeks
   * after passing it in a test, is exactly the signal the practice round wants —
   * and it means the word can pay a second time, which it has earned.
   */
  function absorbWords(
    essayId: string,
    authorId: string,
    found: { typed: string; correct: string; options: string[] }[],
  ) {
    if (!found.length) return
    const now = new Date().toISOString()
    const words = [...get().essayWords]
    for (const f of found) {
      const key = f.correct.toLowerCase()
      const at = words.findIndex((w) => w.authorId === authorId && w.correct.toLowerCase() === key)
      if (at >= 0) {
        const w = words[at]
        words[at] = {
          ...w,
          misses: (w.misses ?? 1) + 1,
          lastMissedAt: now,
          typed: f.typed, // the freshest version of how he gets it wrong
          options: w.options.length ? w.options : f.options,
          masteredAt: undefined,
        }
        continue
      }
      words.push({
        id: crypto.randomUUID(),
        typed: f.typed,
        correct: f.correct,
        options: f.options,
        authorId,
        fromEssayId: essayId,
        addedAt: now,
        asked: 0,
        right: 0,
        misses: 1,
        lastMissedAt: now,
      })
    }
    saveEssayDesk({ words })
  }

  /**
   * A word the parent circled: ask the model what it should have been, then bank
   * it. Silent by design — this runs while the red pen is still moving, so a
   * missing key or a model timeout must never interrupt the marking.
   */
  async function bankMarkedWord(essayId: string, typed: string, para: number) {
    const essay = get().essays.find((e) => e.id === essayId)
    if (!essay || !essayAiReady(get().aiConfig)) return
    const sentence = para < 0 ? essay.title : (essay.paragraphs[para] ?? '')
    try {
      const found = await spellWord(essayCtx(), typed, sentence)
      // Nothing to bank if the model decides the word was spelled right all along.
      if (!found || found.correct.toLowerCase() === typed.trim().toLowerCase()) return
      absorbWords(essayId, essay.authorId, [{ typed: typed.trim(), correct: found.correct, options: found.options }])
    } catch {
      // the note still stands; only the bank entry is lost
    }
  }

  /**
   * The context every essay AI call takes: the key/model config, plus the hook
   * that publishes which model is being waited on. The desk turns that into a
   * live countdown — 60 seconds of silence with no explanation is how a feature
   * gets a reputation for being broken.
   */
  function essayCtx() {
    return {
      ai: get().aiConfig,
      onAttempt: (a: EssayAttempt) => set({ essayAttempt: { ...a, startedAt: Date.now() } }),
    }
  }

  /**
   * Ask the AI whether each open note was dealt with, and fold the verdicts in.
   * Used from both ends of the loop: the parent's "check his fixes" button and
   * the writer's own send button. Returns false if the AI never answered.
   */
  async function runFixCheck(essayId: string): Promise<boolean> {
    const essay = get().essays.find((e) => e.id === essayId)
    if (!essay) return false
    const open = openComments(essay)
    if (!open.length) return true
    set({ essayBusy: 'fixes', essayError: null })
    try {
      const verdicts = await checkFixes(essayCtx(), essay, open)
      patchEssay(essayId, (e) => {
        e.comments = e.comments.map((c) => {
          const v = verdicts.find((x) => x.id === c.id)
          if (!v) return c
          const next: EssayComment = { ...c, aiVerdict: v.verdict, aiNote: v.note }
          // Spelling and capital letters close themselves — both have a right
          // answer. Everything else waits for a human to agree.
          if (v.verdict === 'fixed' && AUTO_CLOSE_ISSUES.includes(c.issue)) {
            next.status = 'fixed'
            next.resolvedAt = new Date().toISOString()
          }
          return next
        })
        return e
      })
      return true
    } catch (e) {
      set({ essayError: essayAiError(e) })
      return false
    } finally {
      set({ essayBusy: null, essayAttempt: null })
    }
  }

  /** Patch one essay in the shared desk (local set + write-through). */
  function patchEssay(essayId: string, fn: (e: Essay) => Essay) {
    saveEssayDesk({
      essays: get().essays.map((e) =>
        e.id === essayId ? { ...fn(structuredClone(e)), updatedAt: new Date().toISOString() } : e,
      ),
    })
  }

  function saveIdeaList(ideas: Idea[]) {
    set({ ideas })
    fireAndForget(saveIdeas(ideas))
  }

  function saveBank(questions: QuizQuestion[]) {
    set({ quizBank: questions })
    fireAndForget(saveQuizBank(questions))
  }

  // 📈 §26 — every action below is wrapped so that calling it is logged. One
  // line here instead of a `track()` call in two hundred components, and a
  // feature shipped later cannot quietly go unmeasured. The wrapper skips
  // selectors, timers and "I have seen it" writes (SILENT in lib/usage.ts).
  return instrumentActions({
    data: defaultData(),
    profiles: seedProfiles(),
    activeProfileId: null,
    ready: false,
    dataLoaded: false,
    cloudError: null,
    saveError: null,
    dismissSaveError: () => set({ saveError: null }),
    events: [],
    quizBank: [],
    quizBankLoaded: false,
    prizeCatalog: null,
    kidData: null,
    kidDataFresh: false,
    market: null,
    ideas: [],
    trades: [],
    cardTrades: [],
    fcTrades: [],
    duels: [],
    boardGames: [],
    seaBattles: [],
    optcgMatches: [],
    freezeRequests: [],
    finalTests: [],
    freezeGifts: [],
    mateAlbum: null,
    mateData: null,
    mateDataFresh: false,
    audit: [],
    qotdOpen: false,
    gymCatalog: null,
    aiConfig: null,
    essayTopics: [],
    essays: [],
    essayWords: [],
    essayWordTests: [],
    essayBusy: null,
    essayAttempt: null,
    essayError: null,
    essayCheck: null,
    essayDeskId: null,
    seDesk: { requests: [], generated: [] },
    seBusy: null,
    gymPlanning: false,

    activeProfile() {
      const { profiles, activeProfileId } = get()
      return profiles.find((x) => x.id === activeProfileId) ?? null
    },

    // --- ideas (shared list; local set keeps the UI instant, onSnapshot echoes back) ---

    addIdea(text) {
      const body = text.trim()
      const me = get().activeProfile()
      if (!body || !me) return
      saveIdeaList([
        ...get().ideas,
        {
          id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          text: body,
          authorId: me.id,
          authorName: me.name,
          done: false,
          createdAt: new Date().toISOString(),
        },
      ])
    },

    toggleIdea(id) {
      // doneAt is dropped rather than set to undefined — Firestore rejects undefined values
      saveIdeaList(
        get().ideas.map((i) => {
          if (i.id !== id) return i
          if (i.done) {
            const { doneAt: _drop, ...rest } = i
            return { ...rest, done: false }
          }
          return { ...i, done: true, doneAt: new Date().toISOString() }
        }),
      )
    },

    deleteIdea(id) {
      saveIdeaList(get().ideas.filter((i) => i.id !== id))
    },

    // --- ⚽ FC Lock (§21) — one schedule per crewmate, on their own profile ---

    toggleFcLeague(leagueId) {
      commit((d) => {
        d.fcLock.leagues = d.fcLock.leagues.includes(leagueId)
          ? d.fcLock.leagues.filter((l) => l !== leagueId)
          : [...d.fcLock.leagues, leagueId]
      })
    },

    toggleFcTeam(team) {
      commit((d) => {
        if (d.fcLock.teams.some((t) => t.id === team.id)) {
          d.fcLock.teams = d.fcLock.teams.filter((t) => t.id !== team.id)
          return
        }
        // undefined fields are stripped: Firestore rejects them outright
        const clean = Object.fromEntries(Object.entries(team).filter(([, v]) => v !== undefined)) as typeof team
        d.fcLock.teams = [...d.fcLock.teams, clean]
      })
    },

    toggleFcWatch(game) {
      commit((d) => {
        if (d.fcLock.watch.some((w) => w.id === game.id)) {
          d.fcLock.watch = d.fcLock.watch.filter((w) => w.id !== game.id)
          return
        }
        const clean = Object.fromEntries(Object.entries(game).filter(([, v]) => v !== undefined)) as typeof game
        d.fcLock.watch = [...d.fcLock.watch, { ...clean, addedAt: new Date().toISOString() }]
      })
    },

    setFcResult(id, homeScore, awayScore) {
      const before = get().data.fcLock.watch.find((w) => w.id === id)
      // no write when the score is already the one we hold: this runs on render
      if (!before || (before.homeScore === homeScore && before.awayScore === awayScore)) return
      commit((d) => {
        d.fcLock.watch = d.fcLock.watch.map((w) => (w.id === id ? { ...w, homeScore, awayScore } : w))
      })
    },

    markFcResultsSeen(ids) {
      if (!ids.some((id) => get().data.fcLock.watch.some((w) => w.id === id && !w.seenResult))) return
      commit((d) => {
        d.fcLock.watch = d.fcLock.watch.map((w) => (ids.includes(w.id) ? { ...w, seenResult: true } : w))
      })
    },

    setFcSquad(teamId, role, style) {
      commit((d) => {
        d.fcLock.soccer = { teamId, role, style, results: d.fcLock.soccer?.results ?? [] }
      })
    },

    addFcResult(opp, gf, ga) {
      commit((d) => {
        const s = d.fcLock.soccer
        if (!s) return
        // one fixture against each club a season — replaying doesn't stack rows
        s.results = [...s.results.filter((r) => r.opp !== opp), { opp, gf, ga, at: new Date().toISOString() }]
      })
    },

    resetFcSeason() {
      commit((d) => {
        if (d.fcLock.soccer) d.fcLock.soccer.results = []
      })
    },

    setFcNews(news) {
      commit((d) => {
        d.fcLock.news = news
      })
    },

    async login(profileId, pin) {
      const prof = get().profiles.find((p) => p.id === profileId)
      if (!prof || !prof.pinHash) return false
      const hash = await hashPin(pin, prof.pinSalt)
      if (hash !== prof.pinHash) return false
      setActiveProfileId(profileId)
      set({ activeProfileId: profileId, dataLoaded: false, kidDataFresh: false, mateDataFresh: false, events: [] })
      watchProfile(profileId)
      return true
    },

    async setupPin(profileId, pin) {
      const profiles = get().profiles.map((p) => ({ ...p }))
      const prof = profiles.find((p) => p.id === profileId)
      if (!prof) return
      prof.pinHash = await hashPin(pin, prof.pinSalt)
      await saveRoster(profiles)
      setActiveProfileId(profileId)
      set({ profiles, activeProfileId: profileId, dataLoaded: false, kidDataFresh: false, mateDataFresh: false, events: [] })
      watchProfile(profileId)
    },

    logout() {
      unsubData?.()
      unsubData = null
      unsubKid?.()
      unsubKid = null
      unsubAudit?.()
      unsubAudit = null
      setActiveProfileId(null)
      unsubMate?.()
      unsubMate = null
      set({
        activeProfileId: null, dataLoaded: false, data: defaultData(), events: [],
        kidData: null, kidDataFresh: false, mateData: null, mateAlbum: null, mateDataFresh: false, audit: [],
      })
    },

    popEvent: () => set((s) => ({ events: s.events.slice(1) })),
    pushEvent: (e) => set((s) => ({ events: [...s.events, e] })),

    /** Process every day that ended since we last looked: freezes burn, streaks die. */
    rollover() {
      const today = dayKey()
      const { data, activeProfileId, dataLoaded } = get()
      if (!activeProfileId || !dataLoaded) return
      // The banker keeps Ben's bank ticking even when Ben hasn't opened the app:
      // deterministic day-based sim, so whichever device catches up writes the same numbers.
      if (activeProfileId === PARENT_ID && get().kidDataFresh && get().kidData && get().kidData!.bank.lastDay < today) {
        commitFor(KID_ID, (d, events) => simulateBank(d.bank, today, (e: BankSimEvent) => events.push({ type: 'goal', ...e }), get().market))
      }
      const bankBehind = activeProfileId === KID_ID && data.bank.lastDay < today
      if (data.streak.lastRolloverDay === today && data.daily.day === today && !bankBehind) return
      commit((d, events) => {
        if (activeProfileId === KID_ID) simulateBank(d.bank, today, (e: BankSimEvent) => events.push({ type: 'goal', ...e }), get().market)
        const completedDays = new Set(d.completions.map((c) => c.day))
        const frozen = new Set(d.frozenDays.map((f) => f.day))
        // "task X was done on day Y" — required items are judged per task, per day
        const donePerDay = new Set(d.completions.map((c) => `${c.day}|${c.taskId}`))
        // §2b — the Today card promises no fines, ever. Not for a must-do day
        // that passed, not for a card left unstarted. A quest that picks up a
        // penalty later must not start charging for the days before it did.
        const noFines = d.settings.dailyMode === 'today'
        let missedRequired = 0
        const missedNames: string[] = []
        let cur = d.streak.lastRolloverDay ?? today
        while (cur < today) {
          // Every requirement that was live that day and never ticked off costs Berries.
          for (const t of noFines ? [] : d.tasks) {
            // a day the user volunteered for is never a miss — it was a bonus, not a duty
            if (t.doTodayDay === cur) continue
            if (!isRequiredOn(t, cur, d.completions, d.tasks) || donePerDay.has(`${cur}|${t.id}`)) continue
            const fine = requiredPenalty(t)
            if (fine === 0) continue // no opt-in punishment on this quest — missing it is free
            missedRequired += fine
            if (!missedNames.includes(t.name)) missedNames.push(t.name)
          }
          const dayDone = completedDays.has(cur) || frozen.has(cur)
          if (!dayDone && d.streak.current > 0) {
            if (d.economy.freezes > 0) {
              d.economy.freezes -= 1
              d.frozenDays.push({ day: cur })
              events.push({
                type: 'frozen',
                emoji: '🧊',
                title: 'Streak Freeze used',
                description: `You ghosted ${cur}. A freeze bravely sacrificed itself. ${d.economy.freezes} left.`,
              })
            } else {
              // no popup here — the death becomes a standing repair offer (StreakPrompts modal)
              d.streak.deadStreak = { value: d.streak.current, day: cur }
              d.streak.current = 0
            }
          }
          cur = addDays(cur, 1)
        }
        if (missedRequired > 0) {
          d.economy.gems = Math.max(0, d.economy.gems - missedRequired)
          events.push({
            type: 'penalty',
            emoji: '🪥',
            title: `Skipped the must-dos: −${missedRequired} 🪙`,
            description: `${missedNames.join(', ')} — these aren't optional, captain. Every skipped day costs exactly what doing it would have paid.`,
          })
        }
        d.streak.lastRolloverDay = today
        if (d.daily.day !== today) {
          // every pick you left hanging yesterday gets its own fine
          let penalty = 0
          const names: string[] = []
          for (const p of noFines ? [] : d.daily.pendingPicks) {
            const t = d.tasks.find((x) => x.id === p.taskId)
            if (t && !t.archived) {
              const fine = abandonPenalty(t)
              if (fine === 0) continue // no punishment asked for — walking away is free
              penalty += fine
              names.push(t.name)
            }
          }
          if (penalty > 0) {
            d.economy.gems = Math.max(0, d.economy.gems - penalty)
            events.push({
              type: 'penalty',
              emoji: '🧾',
              title: `Nami collects the debt: −${penalty} 🪙`,
              description: `You promised ${names.length === 1 ? `"${names[0]}"` : `${names.length} quests (${names.join(', ')})`} and left them adrift. Every abandoned quest costs Berries.`,
            })
          }
          d.daily = { day: today, completionsToday: 0, respinsToday: 0, pendingPicks: [] }
        }
        // §2b — a new day, a new card. Yesterday's pick, its clock and the
        // things waved off are all thrown away: the Today card is never a
        // backlog of its own, and nothing carries over to be ashamed of.
        if (d.today.day !== today) d.today = { day: today, taskId: null, passed: [] }
      })
    },

    addTask(t) {
      const parts = t.parts && t.parts > 1 ? Math.min(20, Math.floor(t.parts)) : 1
      commit((d) => {
        // Auto-split: one quest per session, each locked behind the previous one,
        // so only the next part is ever live on the wheel.
        const seriesId = parts > 1 ? crypto.randomUUID() : undefined
        let previousId: string | undefined
        for (let i = 1; i <= parts; i++) {
          const id = crypto.randomUUID()
          // part 1 keeps whatever gate the user chose; every later part waits on its predecessor
          const gate = previousId ?? t.afterTaskId
          d.tasks.push({
            id,
            name: parts > 1 ? `${t.name.trim()} (${i}/${parts})` : t.name.trim(),
            repeats: t.repeats,
            effort: t.effort,
            priority: t.priority,
            dayScope: t.dayScope,
            createdAt: new Date().toISOString(),
            archived: false,
            spinsSinceLastPicked: 0,
            timesPicked: 0,
            // omitted entirely when unset — Firestore rejects undefined values
            ...(t.dueDate ? { dueDate: t.dueDate } : {}),
            ...(t.startDate ? { startDate: t.startDate } : {}),
            ...(t.required ? { required: true } : {}),
            ...(t.penalty && t.penalty > 0 ? { penalty: Math.floor(t.penalty) } : {}),
            ...(t.required && t.onWheel ? { onWheel: true } : {}),
            ...(t.dayScope === 'custom' && t.weekDays?.length ? { weekDays: t.weekDays } : {}),
            ...(t.dayScope === 'monthdays' && t.monthDays?.length ? { monthDays: t.monthDays } : {}),
            ...(t.required && t.requiredFrom ? { requiredFrom: t.requiredFrom } : {}),
            ...(t.required && t.requiredUntil ? { requiredUntil: t.requiredUntil } : {}),
            ...(gate ? { afterTaskId: gate } : {}),
            ...(t.cooldownDays ? { cooldownDays: t.cooldownDays } : {}),
            ...(t.repeats && t.untilDone ? { untilDone: true } : {}),
            ...(t.categories?.length ? { categories: t.categories } : {}),
            ...(t.seasons?.length ? { seasons: t.seasons } : {}),
            ...(seriesId ? { seriesId, seriesPart: i, seriesTotal: parts } : {}),
          })
          previousId = id
        }
      })
    },

    finishSeriesEarly(seriesId) {
      let removed = 0
      commit((d, events) => {
        const doneIds = new Set(d.completions.map((c) => c.taskId))
        const dropping = d.tasks.filter((t) => t.seriesId === seriesId && !doneIds.has(t.id))
        if (dropping.length === 0) return
        removed = dropping.length
        const ids = new Set(dropping.map((t) => t.id))
        d.tasks = d.tasks.filter((t) => !ids.has(t.id))
        d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => !ids.has(p.taskId))
        events.push({
          type: 'goal',
          emoji: '🏁',
          title: 'Done ahead of schedule!',
          description: `You called it early — ${removed} leftover part${removed > 1 ? 's' : ''} dropped. Shishishi, that's a captain's call!`,
        })
      })
      return removed
    },

    updateTask(id, patch) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === id)
        if (!t) return
        // An explicit `undefined` means "clear this field" — delete the key rather
        // than assigning undefined, which Firestore rejects.
        const row = t as unknown as Record<string, unknown>
        for (const [k, v] of Object.entries(patch)) {
          if (v === undefined) delete row[k]
          else row[k] = v
        }
        // The edit can push the quest out of today (start date moved forward, day
        // scope narrowed, archived…). If so it can't stay on the plate.
        const today = dayKey()
        if (t.archived || !isAvailableOn(t, today, d.completions, d.tasks)) {
          d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => p.taskId !== id)
        }
      })
    },

    deleteTask(id) {
      commit((d) => {
        d.tasks = d.tasks.filter((x) => x.id !== id)
        d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => p.taskId !== id)
      })
    },

    completedTodayIds() {
      const today = dayKey()
      return new Set(get().data.completions.filter((c) => c.day === today).map((c) => c.taskId))
    },

    completeRequired(taskId) {
      const today = dayKey()
      let earned = 0
      commit((d, events) => {
        const task = d.tasks.find((t) => t.id === taskId)
        // Asked for today, or a scheduled must-do whose day passed unticked and
        // is still being carried in red — both can be ticked off right here.
        if (!task) return
        if (!isRequiredOn(task, today, d.completions, d.tasks) && missedSince(task, today, d.completions, d.tasks) === null) return
        if (d.completions.some((c) => c.day === today && c.taskId === taskId)) return // already ticked
        earned = requiredReward(task)
        d.completions.push({
          id: crypto.randomUUID(),
          taskId: task.id,
          taskName: task.name,
          effort: task.effort,
          wasUrgent: isEffectivelyUrgent(task),
          day: today,
          at: new Date().toISOString(),
          gemsEarned: earned,
          via: 'manual',
        })
        d.economy.gems += earned
        d.economy.totalGemsEarned += earned
        d.daily.completionsToday += 1
        // A one-shot requirement with a deadline is finished for good once it's
        // done — and so is a "repeat until done" one, the moment it's ticked.
        if (!task.repeats || task.untilDone) task.archived = true
        // Doing it settles any decision taken on it: a pending delay must not
        // keep the next occurrence hidden once the job is actually done.
        delete (task as unknown as Record<string, unknown>).delayedUntil

        if (d.streak.lastCompletionDay !== today) {
          d.streak.current += 1
          d.streak.lastCompletionDay = today
          d.streak.best = Math.max(d.streak.best, d.streak.current)
        }
        checkBadges(d, events)
      })
      return earned
    },

    setDoToday(taskId, on) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        // Firestore rejects undefined, so clearing means deleting the key.
        if (on) t.doTodayDay = dayKey()
        else delete (t as unknown as Record<string, unknown>).doTodayDay
      })
    },

    postponeRequired(taskId, days) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        // Push the deadline out from today, so postponing an already-late item still buys real time.
        t.requiredUntil = addDays(dayKey(), Math.max(1, days))
      })
    },

    delayRequired(taskId, days) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        // Counted from today, so delaying an already-late item buys real time.
        t.delayedUntil = addDays(dayKey(), Math.max(1, days))
      })
    },

    skipRequired(taskId) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        // Settles the past: the red carry (and today's own fine) stop here. A
        // repeating quest is back on its next scheduled day; a one-shot is over.
        t.waivedThrough = dayKey()
        delete (t as unknown as Record<string, unknown>).delayedUntil
        if (!t.repeats) t.archived = true
      })
    },

    dropRequired(taskId) {
      commit((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        // It stops being a requirement but survives as a normal wheel quest.
        t.required = false
        delete t.onWheel
        delete t.requiredFrom
        delete t.requiredUntil
      })
    },

    spin(filter) {
      const { data } = get()
      if (data.daily.pendingPicks.length >= MAX_PENDING) return 'full'
      const pendingIds = data.daily.pendingPicks.map((p) => p.taskId)
      const excluded = new Set([
        ...get().completedTodayIds(),
        ...pendingIds,
        // one study topic on the plate at a time
        ...studyLockedIds(data.tasks, pendingIds),
      ])
      const pool = eligibleTasks(data.tasks, filter, excluded, dayKey(), data.completions)
      if (pool.length === 0) return null
      const picked = pickWeighted(buildEntries(pool))
      if (TEST_DISABLE_SPIN_TRACKING) return picked
      commit((d) => {
        for (const t of d.tasks) {
          if (!pool.some((p) => p.id === t.id)) continue
          if (t.id === picked.id) {
            t.spinsSinceLastPicked = 0
            t.timesPicked += 1
          } else {
            t.spinsSinceLastPicked += 1
          }
        }
        d.daily.pendingPicks.unshift({ taskId: picked.id, via: 'wheel' })
      })
      return picked
    },

    respin(filter, replaceTaskId) {
      const { data } = get()
      const cost = respinCost(data.daily.respinsToday, data.daily.completionsToday)
      if (data.economy.gems < cost) return 'broke'
      commit((d) => {
        d.economy.gems -= cost
        d.daily.respinsToday += 1
        d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => p.taskId !== replaceTaskId)
      })
      return get().spin(filter)
    },

    manualPick(taskId) {
      const { data } = get()
      if (data.daily.pendingPicks.length >= MAX_PENDING) return 'full'
      const task = data.tasks.find((t) => t.id === taskId)
      if (!task || !isAvailableOn(task, dayKey(), data.completions, data.tasks)) return 'broke'
      commit((d) => {
        d.daily.pendingPicks.unshift({ taskId, via: 'manual' })
      })
      return 'ok'
    },

    dropPendingPick(taskId) {
      commit((d) => {
        d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => p.taskId !== taskId)
      })
    },

    completeTask(taskId) {
      const today = dayKey()
      let earned = 0
      commit((d, events) => {
        const task = d.tasks.find((t) => t.id === taskId)
        if (!task) return
        const first = d.daily.completionsToday === 0
        earned = rewardFor(task, first)
        const completion: Completion = {
          id: crypto.randomUUID(),
          taskId: task.id,
          taskName: task.name,
          effort: task.effort,
          wasUrgent: isEffectivelyUrgent(task),
          day: today,
          at: new Date().toISOString(),
          gemsEarned: earned,
          via: d.daily.pendingPicks.find((p) => p.taskId === taskId)?.via ?? 'manual',
        }
        d.completions.push(completion)
        d.economy.gems += earned
        d.economy.totalGemsEarned += earned
        d.daily.completionsToday += 1
        d.daily.pendingPicks = d.daily.pendingPicks.filter((p) => p.taskId !== taskId)
        // §2b — finishing CLOSES the day. The point of the Today card is that
        // there is an end to it: one thing done and the app stops asking. Only
        // "＋ one more" reopens it, and only because he asked.
        if (d.today.day === today && (d.today.taskId === taskId || !d.today.closed)) {
          d.today.closed = true
          d.today.taskId = taskId
          delete d.today.startedAt
        }
        // one-shots retire on completion, and so do "repeat until done" quests
        if (!task.repeats || task.untilDone) task.archived = true

        if (d.streak.lastCompletionDay !== today) {
          d.streak.current += 1
          d.streak.lastCompletionDay = today
          d.streak.best = Math.max(d.streak.best, d.streak.current)
          const goal = d.settings.streakGoal
          if (d.streak.current >= goal && !d.settings.goalsReached.includes(goal)) {
            const bonus = streakGoalBonus(goal)
            d.settings.goalsReached.push(goal)
            d.economy.gems += bonus
            d.economy.totalGemsEarned += bonus
            events.push({
              type: 'goal',
              emoji: '🏆',
              title: `Streak goal: ${goal} days!`,
              description: `+${bonus} Berries! Set a bigger goal for a bigger bounty!`,
            })
          }
        }
        checkBadges(d, events)
      })
      return earned
    },

    // --- the Today card (§2b) -------------------------------------------------
    //
    // One task, chosen by `logic/today.ts` and held on `data.today`, so the same
    // task is still there when the app is reopened — a card that re-rolled on
    // every render would be a wheel with extra steps.

    ensureToday() {
      const today = dayKey()
      const { data, dataLoaded } = get()
      if (!dataLoaded) return
      if (data.today.day === today && data.today.closed) return // the day is over; only ＋ one more reopens it
      if (data.today.day === today && data.today.taskId) {
        // The held task can go stale under us: archived from the Quests page,
        // ticked off on another device, or edited out of today's schedule.
        const held = data.tasks.find((t) => t.id === data.today.taskId)
        const doneToday = data.completions.some((c) => c.day === today && c.taskId === data.today.taskId)
        const stale = !held || held.archived || doneToday || !isAvailableOn(held, today, data.completions, data.tasks)
        if (!stale) return
      }
      const passed = data.today.day === today ? data.today.passed : []
      const next = pickToday(data.tasks, data.completions, data.week, today, passed)?.task.id ?? null
      // Nothing would change. Committing anyway hands React a brand-new `data`
      // object, which re-fires the effect that called us — a render loop, and on
      // a day with no candidates at all it would never settle.
      if (data.today.day === today && data.today.taskId === next) return
      commit((d) => {
        if (d.today.day !== today) d.today = { day: today, taskId: null, passed: [] }
        d.today.taskId = next
        // a different task means a fresh clock; the bonus stays paid for the day
        delete d.today.startedAt
      })
    },

    startToday() {
      const today = dayKey()
      let paid = 0
      commit((d) => {
        if (d.today.day !== today || !d.today.taskId || d.today.startedAt) return
        d.today.startedAt = new Date().toISOString()
        // Starting is the part that fails, so starting is what gets paid — once
        // a day, and never taken back if the work doesn't finish (§2b).
        if (!d.today.startPaid) {
          d.today.startPaid = true
          paid = START_BONUS
          d.economy.gems += paid
          d.economy.totalGemsEarned += paid
        }
      })
      return paid
    },

    passToday() {
      const today = dayKey()
      commit((d) => {
        if (d.today.day !== today || !d.today.taskId) return
        if (d.today.passed.length >= MAX_PASSES) return
        d.today.passed.push(d.today.taskId)
        const pick = pickToday(d.tasks, d.completions, d.week, today, d.today.passed)
        d.today.taskId = pick?.task.id ?? null
        delete d.today.startedAt
      })
    },

    oneMoreToday() {
      const today = dayKey()
      commit((d) => {
        if (d.today.day !== today) return
        d.today.reopened = true
        d.today.closed = false
        const pick = pickToday(d.tasks, d.completions, d.week, today, d.today.passed)
        d.today.taskId = pick?.task.id ?? null
        delete d.today.startedAt
      })
    },

    setTodayTask(taskId) {
      const today = dayKey()
      commit((d) => {
        if (!d.tasks.some((t) => t.id === taskId)) return
        if (d.today.day !== today) d.today = { day: today, taskId: null, passed: [] }
        d.today.taskId = taskId
        d.today.closed = false
        delete d.today.startedAt
      })
    },

    setWeekPlan(taskIds) {
      commit((d) => {
        d.week = { weekOf: weekOf(), taskIds: [...taskIds], pickedAt: new Date().toISOString() }
      })
    },


    // --- quiz ----------------------------------------------------------------

    recordQuizAnswer(targetId, qid, correct, timeMs, rewarded) {
      const today = dayKey()
      const q = get().quizBank.find((x) => x.id === qid)
      if (!q) return 0
      let earned = 0
      commitFor(targetId, (d) => {
        const stat = d.quiz.stats[qid]
        if (rewarded && correct) {
          earned = trainingReward(q, stat, today)
          if (earned > 0) {
            d.economy.gems += earned
            d.economy.totalGemsEarned += earned
          }
        }
        const next = updatedStat(stat, correct, timeMs)
        if (rewarded && correct && earned > 0) next.lastRewardDay = today
        d.quiz.stats[qid] = next
      })
      return earned
    },

    finishQuizTest(targetId, topicId, official, results, authId, challenge) {
      const scorePct = results.length === 0 ? 0 : Math.round((results.filter((r) => r.correct).length / results.length) * 100)
      const record: QuizTestRecord = {
        id: crypto.randomUUID(),
        topicId,
        day: dayKey(),
        official,
        results,
        scorePct,
        // §14h — a won challenge question is a pass, everywhere a pass counts
        passed: scorePct >= PASS_PCT || !!challenge?.correct,
        ...(challenge ? { challenge } : {}),
      }
      let unlockedTopicId: string | undefined
      commitFor(targetId, (d, events) => {
        d.quiz.tests.push(record)
        if (d.quiz.tests.length > 60) d.quiz.tests = d.quiz.tests.slice(-60) // keep the blob small
        if (official && record.passed && !d.quiz.passedTopics.includes(topicId)) {
          d.quiz.passedTopics.push(topicId)
          // Conquered → the topic locks itself and leaves the wheel. `autoUnlocked`
          // already holds its id, so syncTopicUnlocks won't spring it back open.
          d.quiz.unlockedTopics = d.quiz.unlockedTopics.filter((id) => id !== topicId)
          d.economy.devilFruits += 1
          events.push({
            type: 'goal',
            emoji: '🍇',
            title: 'Devil Fruit won!',
            description: record.challenge?.correct
              ? `Final test conquered with ${scorePct}% and the challenge question! A Devil Fruit joins the treasure — spend them in the Store.`
              : `Final test conquered with ${scorePct}%! A Devil Fruit joins the treasure — spend them in the Store.`,
          })
          // The reward for a pass: the next topic opens. Diogo's ladder knows its
          // own successor; Ben's flat topics just get the next locked one.
          const next = nextTopicToUnlock(d, targetId, topicId)
          if (next) {
            syncTopicUnlocks(d, targetId) // ladder bookkeeping (autoUnlocked)
            if (!d.quiz.unlockedTopics.includes(next.id)) d.quiz.unlockedTopics.push(next.id)
            if (!d.quiz.autoUnlocked?.includes(next.id)) d.quiz.autoUnlocked = [...(d.quiz.autoUnlocked ?? []), next.id]
            unlockedTopicId = next.id
            events.push({
              type: 'goal',
              emoji: next.emoji,
              title: next.level ? `LEVEL ${next.level} UNLOCKED` : 'NEW SEA UNLOCKED',
              description: `${next.title} is open. ${next.outcome ?? ''}`.trim(),
            })
          }
          // conquered topic off the wheel + any newly opened one on it
          syncQuizTasks(d, targetId)
        }
      })
      // a remotely-authorised test closes its row with the verdict → Dad's banner + push
      if (authId) {
        patchFinalTest(authId, {
          status: 'done',
          finishedAt: new Date().toISOString(),
          scorePct,
          passed: record.passed,
          unlockedTopicId,
          ...(challenge ? { challengeCorrect: challenge.correct } : {}),
        })
      }
      return record
    },

    finishReviewTest(targetId, topicId, results, authId) {
      const scorePct = results.length === 0 ? 0 : Math.round((results.filter((r) => r.correct).length / results.length) * 100)
      const record: QuizTestRecord = {
        id: crypto.randomUUID(),
        topicId,
        day: dayKey(),
        official: true,
        review: true,
        results,
        scorePct,
        passed: scorePct >= REVIEW_PASS_PCT,
      }
      commitFor(targetId, (d) => {
        d.quiz.tests.push(record)
        if (d.quiz.tests.length > 60) d.quiz.tests = d.quiz.tests.slice(-60)
      })
      // a failed warm-up ends the authorised run there and then — nothing was unlocked
      if (authId && !record.passed) {
        patchFinalTest(authId, {
          status: 'done',
          finishedAt: new Date().toISOString(),
          scorePct,
          passed: false,
          reviewFailed: true,
          reviewBreakdown: reviewBreakdown(get().quizBank, results),
        })
      }
      return record
    },

    finishWarmupTest(targetId, results) {
      const scorePct = results.length === 0 ? 0 : Math.round((results.filter((r) => r.correct).length / results.length) * 100)
      const record: QuizTestRecord = {
        id: crypto.randomUUID(),
        topicId: WARMUP_TOPIC_ID,
        day: dayKey(),
        official: false,
        review: true,
        results,
        scorePct,
        passed: scorePct >= REVIEW_PASS_PCT,
      }
      commitFor(targetId, (d) => {
        d.quiz.tests.push(record)
        // Keep only the last few of these: the 60-row cap below is shared with
        // his official tests, and a round he can run at will would otherwise
        // push every real result out of his record.
        const mine = d.quiz.tests.filter((t) => t.review && t.topicId === WARMUP_TOPIC_ID)
        if (mine.length > WARMUP_KEEP) {
          const drop = new Set(mine.slice(0, mine.length - WARMUP_KEEP).map((t) => t.id))
          d.quiz.tests = d.quiz.tests.filter((t) => !drop.has(t.id))
        }
        if (d.quiz.tests.length > 60) d.quiz.tests = d.quiz.tests.slice(-60)
      })
      return record
    },

    // --- remote final tests --------------------------------------------------

    authorizeFinalTest(targetId, topicId, pin, note) {
      const me = get().activeProfile()
      const auth: FinalTestAuth = {
        id: `ft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        targetId,
        topicId,
        pin,
        note: note.trim(),
        fromName: me?.name ?? 'Dad',
        createdAt: new Date().toISOString(),
        status: 'pending',
      }
      // only one open authorisation per topic — a new one replaces the old
      saveFinalTestList([
        ...get().finalTests.filter(
          (t) => !(t.targetId === targetId && t.topicId === topicId && (t.status === 'pending' || t.status === 'started')),
        ),
        auth,
      ])
    },

    cancelFinalTest(authId) {
      patchFinalTest(authId, { status: 'cancelled', finishedAt: new Date().toISOString() })
    },

    postponeFinalTest(authId) {
      patchFinalTest(authId, { postponed: true })
    },

    startFinalTest(authId) {
      // burnt the moment it opens: closing the app doesn't buy a second run
      patchFinalTest(authId, { status: 'started', startedAt: new Date().toISOString() })
    },

    abandonFinalTest(authId) {
      patchFinalTest(authId, { status: 'abandoned', finishedAt: new Date().toISOString() })
    },

    ackFinalTest(authId) {
      patchFinalTest(authId, { ackAt: new Date().toISOString() })
    },

    // --- Question of the Day -------------------------------------------------

    refreshDailyQuiz() {
      const today = dayKey()
      const { data, quizBank, quizBankLoaded, dataLoaded, activeProfileId } = get()
      if (!activeProfileId || !dataLoaded || !quizBankLoaded) return
      const cur = data.quiz.daily
      // §17 — switched off. A daily interruption with a fine on it is the wrong
      // shape for some people; clear whatever is parked rather than leaving a
      // question sitting there to be charged for.
      if (data.settings.qotdOff) {
        if (cur) commit((d) => { delete d.quiz.daily })
        return
      }
      // already set up for today — unless §14i took today's question out before he answered it
      const curRemoved = !!cur && cur.state !== 'done' && quizBank.find((q) => q.id === cur.qid)?.status === 'removed'
      if (cur && cur.day === today && !curRemoved) return
      const qid = pickDailyQuestion(quizBank, data.quiz, today)
      const needsPenalty = !!cur && cur.day < today && cur.state !== 'done'
      if (!qid && !needsPenalty && !cur) return // nothing trained yet, nothing to clean up — skip the write
      commit((d, events) => {
        const prev = d.quiz.daily
        if (prev && prev.day < today && prev.state !== 'done') {
          const q = quizBank.find((x) => x.id === prev.qid)
          if (q) {
            const pen = qotdPenalty(q)
            d.economy.gems = Math.max(0, d.economy.gems - pen)
            events.push({
              type: 'penalty',
              emoji: '🕰️',
              title: `Skipped the Question of the Day: −${pen} 🪙`,
              description: 'Yesterday’s question drifted away unanswered. Catch today’s while it’s fresh, captain!',
            })
          }
        }
        if (qid) d.quiz.daily = { day: today, qid, state: 'unseen' }
        else delete d.quiz.daily
      })
    },

    openQotd: () => set({ qotdOpen: true }),
    closeQotd: () => set({ qotdOpen: false }),

    answerDailyQuiz(correct, timeMs) {
      const today = dayKey()
      const q = get().quizBank.find((x) => x.id === get().data.quiz.daily?.qid)
      if (!q) return 0
      let delta = 0
      commit((d) => {
        const dq = d.quiz.daily
        if (!dq || dq.day !== today || dq.state === 'done') return
        // it's a genuine review, so the training stats learn from it (no training Berries though)
        d.quiz.stats[q.id] = updatedStat(d.quiz.stats[q.id], correct, timeMs)
        if (correct) {
          delta = qotdReward(q)
          d.economy.gems += delta
          d.economy.totalGemsEarned += delta
        } else {
          delta = -qotdPenalty(q)
          d.economy.gems = Math.max(0, d.economy.gems + delta)
        }
        dq.state = 'done'
        dq.answeredCorrect = correct
      })
      return delta
    },

    postponeDailyQuiz() {
      commit((d) => {
        const dq = d.quiz.daily
        if (dq && dq.state === 'unseen') dq.state = 'later'
      })
      set({ qotdOpen: false })
    },

    setTopicUnlocked(targetId, topicId, unlocked) {
      commitFor(targetId, (d) => {
        const has = d.quiz.unlockedTopics.includes(topicId)
        if (unlocked && !has) d.quiz.unlockedTopics.push(topicId)
        if (!unlocked && has) d.quiz.unlockedTopics = d.quiz.unlockedTopics.filter((t) => t !== topicId)
        syncQuizTasks(d, targetId) // keep the owner's wheel habits in step with the locks
      })
    },

    setTopicPassed(targetId, topicId, passed) {
      commitFor(targetId, (d) => {
        const has = d.quiz.passedTopics.includes(topicId)
        if (has === passed) return
        if (passed) {
          // Same bookkeeping as a real pass, minus the Devil Fruit — the prize was
          // already handed over (or Dad grants it with the +1 🍇 button).
          d.quiz.passedTopics.push(topicId)
          d.quiz.unlockedTopics = d.quiz.unlockedTopics.filter((id) => id !== topicId)
          const next = nextTopicToUnlock(d, targetId, topicId)
          if (next) {
            syncTopicUnlocks(d, targetId) // ladder bookkeeping (autoUnlocked)
            if (!d.quiz.unlockedTopics.includes(next.id)) d.quiz.unlockedTopics.push(next.id)
            if (!d.quiz.autoUnlocked?.includes(next.id)) d.quiz.autoUnlocked = [...(d.quiz.autoUnlocked ?? []), next.id]
          }
        } else {
          // Undo: the topic comes back to the wheel so it can be sat again.
          d.quiz.passedTopics = d.quiz.passedTopics.filter((id) => id !== topicId)
          if (!d.quiz.unlockedTopics.includes(topicId)) d.quiz.unlockedTopics.push(topicId)
        }
        syncQuizTasks(d, targetId)
      })
    },

    grantDevilFruit(targetId, topicId) {
      commitFor(targetId, (d) => {
        d.economy.devilFruits += 1
        d.quiz.bonusFruits[topicId] = (d.quiz.bonusFruits[topicId] ?? 0) + 1
      })
    },

    revokeDevilFruit(targetId, topicId) {
      commitFor(targetId, (d) => {
        if (d.economy.devilFruits <= 0) return // nothing to take back
        d.economy.devilFruits -= 1
        d.quiz.bonusFruits[topicId] = Math.max(0, (d.quiz.bonusFruits[topicId] ?? 0) - 1)
      })
    },

    removeQuizQuestion(qid) {
      saveBank(get().quizBank.map((q) => (q.id === qid ? { ...q, status: 'removed' as const } : q)))
    },

    approveQuizQuestion(qid) {
      saveBank(
        get().quizBank.map((q) => {
          if (q.id !== qid) return q
          // Firestore refuses `undefined`, so the §14i stamps are dropped, not blanked
          const { removedAt: _at, removedWhy: _why, ...rest } = q
          return { ...rest, status: 'active' as const }
        }),
      )
    },

    removeQuestionTooHard(qid) {
      const removedAt = new Date().toISOString()
      saveBank(get().quizBank.map((q) => (q.id === qid ? { ...q, status: 'removed' as const, removedAt, removedWhy: 'too-hard' as const } : q)))
      // today's Question of the Day may be this very question: pick another
      get().refreshDailyQuiz()
    },

    // --- gift cards ----------------------------------------------------------

    buyGiftCard(itemId) {
      const me = get().activeProfileId
      if (!me) return 'broke'
      const item = prizesFor(me, get().prizeCatalog).find((g) => g.id === itemId)
      const d = get().data
      if (!item) return 'broke'
      if (prizeAllowance(item, d).left <= 0) return 'cooldown' // this prize's own 30-day allowance is spent
      if (d.economy.devilFruits < item.cost) return 'broke'
      commit((b) => {
        b.economy.devilFruits -= item.cost
        b.giftcards.push({
          id: crypto.randomUUID(),
          itemId: item.id,
          label: item.label,
          cost: item.cost,
          day: dayKey(),
          at: new Date().toISOString(),
          // screen time lands in the Roblox bank on the spot — there is nothing
          // for Dad to hand over, so it is settled the moment it is bought
          paidAt: item.minutes ? new Date().toISOString() : null,
        })
        if (item.minutes) {
          applyRobloxEntry(b.roblox, makeRobloxEntry({ minutes: item.minutes, kind: 'buy', note: item.label, by: 'Shop' }))
        }
      })
      return 'ok'
    },

    // --- Roblox bank (§20) ---------------------------------------------------

    grantRobloxTime(targetId, minutes, note, kind = 'grant') {
      const mins = Math.round(minutes)
      if (mins <= 0) return false
      const by = get().activeProfile()?.name ?? 'Dad'
      return commitFor(targetId, (d) => {
        applyRobloxEntry(d.roblox, makeRobloxEntry({ minutes: mins, kind, note: note.trim(), by }))
      })
    },

    logRobloxPlay(minutes) {
      const mins = Math.round(minutes)
      const d = get().data
      if (mins <= 0 || d.roblox.minutes < mins) return 'broke'
      const by = get().activeProfile()?.name ?? 'Ben'
      commit((b) => {
        applyRobloxEntry(
          b.roblox,
          makeRobloxEntry({ minutes: -mins, kind: 'play', note: `Played ${formatMinutes(mins)}`, by }),
        )
      })
      return 'ok'
    },

    markRobloxSeen(entryId) {
      if (!get().data.roblox.entries.some((e) => e.id === entryId && !e.seenAt)) return
      commit((d) => {
        const e = d.roblox.entries.find((x) => x.id === entryId)
        if (e && !e.seenAt) e.seenAt = new Date().toISOString()
      })
    },

    savePrizeShelf(ownerId, prizes) {
      const catalog = { ...(get().prizeCatalog ?? DEFAULT_PRIZES), [ownerId]: prizes }
      set({ prizeCatalog: catalog })
      fireAndForget(savePrizeCatalog(catalog))
    },

    markGiftCardPaid(targetId, purchaseId) {
      commitFor(targetId, (d) => {
        const p = d.giftcards.find((x) => x.id === purchaseId)
        if (p && !p.paidAt) p.paidAt = new Date().toISOString()
      })
    },

    // --- Grand Line Bank ------------------------------------------------------

    bankTransfer(from, to, amount) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      const amt = round2(amount)
      if (!world || amt <= 0 || from === to) return 'broke'
      // College withdrawals can only pull HIS own contributions (Dad's match isn't his to move)
      const maxFrom = from === 'college' ? world.bank.accounts.college.deposited : world.bank.accounts[from].balance
      if (maxFrom < amt - 0.001) return 'broke'
      commitFor(KID_ID, (d, events) => {
        const day = dayKey()
        const src = d.bank.accounts[from]
        src.balance -= amt
        src.deposited = Math.max(0, src.deposited - amt)
        if (from === 'college') {
          // burn an equal slice of Dad's matched money — free money going up in smoke
          const burn = round2(Math.min(src.matched, amt))
          if (burn > 0) {
            src.matched = round2(src.matched - burn)
            src.balance -= burn
            pushTxn(d.bank, { day, type: 'adjust', from: 'college', amount: -burn, note: `🔥 Dad's matched ${fmt$(burn)} burned — you pulled from College` })
          }
        }
        const dst = d.bank.accounts[to]
        dst.balance += amt
        dst.deposited += amt
        pushTxn(d.bank, { day, type: 'transfer', from, to, amount: amt })
        if (to === 'college') {
          dst.balance += amt // Dad matches it 1:1
          dst.matched = round2(dst.matched + amt)
          pushTxn(d.bank, { day, type: 'match', from: 'dad', to: 'college', amount: amt, note: 'Dad matches your college deposit' })
        }
        // §8c — selling a ship back into the Pocket Chest clears an overdue bill now
        if (to === 'chequing') settleBills(d.bank, day, (e: BankSimEvent) => events.push({ type: 'goal', ...e }))
      })
      return 'ok'
    },

    bankAllocate(alloc) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      if (!world) return 'bad'
      const pool = round2(world.bank.pending.amount)
      const entries = ACCOUNT_IDS.map((id) => [id, round2(alloc[id] ?? 0)] as const).filter(([, v]) => v > 0)
      const sum = round2(entries.reduce((s, [, v]) => s + v, 0))
      if (pool <= 0 || sum > pool + 0.001 || entries.some(([, v]) => v < 0)) return 'bad'
      commitFor(KID_ID, (d, events) => {
        const day = dayKey()
        // any unallocated remainder stays as everyday money in the Pocket Chest
        const remainder = round2(pool - sum)
        for (const [id, v] of entries) {
          const dst = d.bank.accounts[id]
          dst.balance += v
          dst.deposited += v
          pushTxn(d.bank, { day, type: 'allowance', from: 'allowance', to: id, amount: v })
          if (id === 'college') {
            dst.balance += v
            dst.matched = round2(dst.matched + v)
            pushTxn(d.bank, { day, type: 'match', from: 'dad', to: 'college', amount: v, note: 'Dad matches your college deposit' })
          }
        }
        if (remainder > 0) {
          d.bank.accounts.chequing.balance += remainder
          d.bank.accounts.chequing.deposited += remainder
          pushTxn(d.bank, { day, type: 'allowance', from: 'allowance', to: 'chequing', amount: remainder })
        }
        d.bank.pending = { amount: 0, weeks: 0, since: null }
        // §8c — a bill that bounced on an empty chest pays itself the moment
        // allowance lands, rather than sitting red until tomorrow's catch-up.
        settleBills(d.bank, day, (e: BankSimEvent) => events.push({ type: 'goal', ...e }))
      })
      return 'ok'
    },

    bankPayDad(amount, note) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      const amt = round2(amount)
      if (!world || amt <= 0 || world.bank.accounts.chequing.balance < amt - 0.001) return 'broke'
      commitFor(KID_ID, (d) => {
        d.bank.accounts.chequing.balance -= amt
        d.bank.accounts.chequing.deposited = Math.max(0, d.bank.accounts.chequing.deposited - amt)
        pushTxn(d.bank, { day: dayKey(), type: 'payback', from: 'chequing', to: 'dad', amount: amt, note: note.trim() || undefined, ackAt: null })
      })
      return 'ok'
    },

    ackBankPayback(txnId) {
      commitFor(KID_ID, (d) => {
        const t = d.bank.txns.find((x) => x.id === txnId)
        if (t && (t.type === 'payback' || t.type === 'bill') && !t.ackAt) t.ackAt = new Date().toISOString()
      })
    },

    // --- §8c monthly bills ----------------------------------------------------

    addBankBill({ description, amount, dayOfMonth }) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      const desc = description.trim().slice(0, MAX_BILL_DESC)
      const amt = round2(amount)
      const dom = Math.round(dayOfMonth)
      if (!world) return 'bad'
      if (!desc || !(amt > 0) || !Number.isInteger(dom) || dom < 1 || dom > 31) return 'bad'
      if (bankBills(world.bank).length >= MAX_BILLS) return 'full'
      // 'bad' also covers the parent-session case where Ben's doc hasn't
      // arrived yet — never tell him a bill exists when nothing was written.
      const ok = commitFor(KID_ID, (d) => {
        d.bank.bills = [...bankBills(d.bank), newBill({ description: desc, amount: amt, dayOfMonth: dom }, dayKey())]
      })
      return ok ? 'ok' : 'bad'
    },

    setBankBillPaused(billId, paused) {
      commitFor(KID_ID, (d, events) => {
        const bill = bankBills(d.bank).find((b) => b.id === billId)
        if (!bill) return
        bill.paused = paused
        // Un-pausing with money in the chest settles anything it owes right away.
        if (!paused) settleBills(d.bank, dayKey(), (e: BankSimEvent) => events.push({ type: 'goal', ...e }))
      })
    },

    removeBankBill(billId) {
      commitFor(KID_ID, (d) => {
        d.bank.bills = bankBills(d.bank).filter((b) => b.id !== billId)
      })
    },

    payBankBillNow(billId) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      const bill = world ? bankBills(world.bank).find((b) => b.id === billId) : undefined
      if (!world || !bill || !bill.overdueSince) return 'broke'
      if (world.bank.accounts.chequing.balance + 0.001 < bill.amount) return 'broke'
      const ok = commitFor(KID_ID, (d, events) => {
        settleBills(d.bank, dayKey(), (e: BankSimEvent) => events.push({ type: 'goal', ...e }))
      })
      return ok ? 'ok' : 'broke'
    },

    setBankConfig(patch) {
      commitFor(KID_ID, (d) => {
        Object.assign(d.bank.config, patch)
      })
    },

    setBankConverter(patch) {
      commitFor(KID_ID, (d) => {
        const cur = d.bank.converter ?? { ...DEFAULT_CONVERTER }
        const { days, ...rest } = patch
        const next: BankConverterState = { ...cur, ...rest }
        // `days` is the friendly input — turn it into the concrete last day it works.
        if (days !== undefined) next.until = days > 0 ? addDays(dayKey(), days - 1) : null
        if (rest.rate !== undefined || days !== undefined) next.setAt = new Date().toISOString()
        d.bank.converter = next
      })
    },

    bankAdjust(acct, delta, note) {
      const amt = round2(delta)
      if (amt === 0) return false
      return commitFor(KID_ID, (d, events) => {
        const a = d.bank.accounts[acct]
        a.balance = Math.max(0, a.balance + amt)
        if (amt > 0) a.deposited += amt
        else a.deposited = Math.max(0, a.deposited + amt)
        pushTxn(d.bank, { day: dayKey(), type: 'adjust', to: acct, amount: amt, note: note.trim() || 'Banker adjustment' })
        // §8c — money Dad puts in the Pocket Chest can settle an overdue bill
        if (acct === 'chequing' && amt > 0) settleBills(d.bank, dayKey(), (e: BankSimEvent) => events.push({ type: 'goal', ...e }))
      })
    },

    resolveBankCrash(choice) {
      const world = get().activeProfileId === KID_ID ? get().data : get().kidData
      if (!world || !world.bank.shock.crashedDay || world.bank.shock.decision !== null) return
      commitFor(KID_ID, (d) => {
        const s = d.bank.shock
        if (!s.crashedDay || s.decision !== null) return
        if (choice === 'panic') {
          // sell EVERYTHING at the bottom — the loss becomes real and never comes back
          const a = d.bank.accounts.qqq
          const amt = round2(a.balance)
          if (amt > 0) {
            a.balance -= amt
            a.deposited = Math.max(0, a.deposited - amt)
            d.bank.accounts.chequing.balance += amt
            d.bank.accounts.chequing.deposited += amt
            pushTxn(d.bank, { day: dayKey(), type: 'transfer', from: 'qqq', to: 'chequing', amount: amt, note: 'PANIC SOLD during the crash 😱' })
          }
          s.decision = 'panic'
          s.crashedDay = null
          s.crashAmount = 0
          s.recoverDay = null
        } else {
          s.decision = 'hold'
          s.recoverDay = pickRecoverDay(dayKey())
          s.recoverTo = round2(d.bank.accounts.qqq.balance * BOUNCE_MULT) // ~6% above the pre-crash value
        }
      })
    },

    triggerBankCrash() {
      const kid = get().kidData
      if (!kid) return false
      const s = kid.bank.shock
      // never stack crashes on a pending decision or an armed recovery
      if (s.crashedDay || s.recoverDay || !crashWorthwhile(kid.bank)) return false
      commitFor(KID_ID, (d) => {
        applyCrash(d.bank, dayKey())
      })
      return true
    },

    celebrateBankBounce() {
      if (get().activeProfileId !== KID_ID) return
      const b = get().data.bank.shock.bounce
      if (!b) return
      commit((d, events) => {
        d.bank.shock.bounce = null
        events.push({
          type: 'goal',
          emoji: '🚀📈',
          title: `It bounced back! +${fmt$(b.gain)}`,
          description: 'You HELD THE LINE through the storm and the Rocket Ship came back HIGHER. Panic sells at the bottom — patience gets the treasure!',
        })
      })
    },

    repairStreak() {
      const { data } = get()
      const dead = data.streak.deadStreak
      if (!dead) return false
      const cost = streakRepairCost(dead.value)
      if (data.economy.gems < cost) return false
      const today = dayKey()
      commit((d, events) => {
        d.economy.gems -= cost
        // freeze every uncovered day since the streak broke, so rollover won't re-kill it
        const completed = new Set(d.completions.map((c) => c.day))
        const frozen = new Set(d.frozenDays.map((f) => f.day))
        let cur = dead.day
        while (cur < today) {
          if (!completed.has(cur) && !frozen.has(cur)) d.frozenDays.push({ day: cur })
          cur = addDays(cur, 1)
        }
        d.streak.current = dead.value
        d.streak.best = Math.max(d.streak.best, dead.value)
        d.streak.deadStreak = null
        events.push({
          type: 'frozen',
          emoji: '⚡🔥',
          title: `Streak revived! (${dead.value} days)`,
          description: `Chopper worked his miracle for 🪙${cost}. Complete a quest today to keep it burning!`,
        })
      })
      return true
    },

    dismissStreakRepair() {
      commit((d) => {
        d.streak.deadStreak = null
      })
    },

    buyFreeze() {
      const { data } = get()
      if (data.economy.freezes >= MAX_FREEZES || data.economy.gems < FREEZE_COST) return false
      commit((d) => {
        d.economy.gems -= FREEZE_COST
        d.economy.freezes += 1
      })
      return true
    },

    // --- free freezes from Dad ----------------------------------------------

    askForFreeze(reason) {
      const me = get().activeProfile()
      if (!me) return 'busy'
      const { freezeRequests, freezeGifts } = get()
      if (freezeRequests.some((r) => r.status === 'pending' && r.fromId === me.id)) return 'busy'
      const req: FreezeRequest = {
        id: `freeze-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fromId: me.id,
        fromName: me.name,
        reason: reason?.trim() || undefined,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      saveFreezeDeskList([...freezeRequests, req], freezeGifts)
      return 'ok'
    },

    cancelFreezeRequest() {
      const { freezeRequests, freezeGifts, activeProfileId } = get()
      saveFreezeDeskList(
        freezeRequests.filter((r) => !(r.status === 'pending' && r.fromId === activeProfileId)),
        freezeGifts,
      )
    },

    grantFreeze(count, message, requestId) {
      const n = Math.max(1, Math.floor(count))
      const giver = get().activeProfile()
      const today = dayKey()
      let revived: number | null = null

      commitFor(KID_ID, (d) => {
        // a gift deliberately overrides the shop's MAX_FREEZES cap — Dad decided
        d.economy.freezes += n
        const dead = d.streak.deadStreak
        if (!dead) return
        // same repair the kid could have bought, but free: cover every uncovered
        // day since the streak broke so rollover won't re-kill it
        const completed = new Set(d.completions.map((c) => c.day))
        const frozen = new Set(d.frozenDays.map((f) => f.day))
        let cur = dead.day
        while (cur < today) {
          if (!completed.has(cur) && !frozen.has(cur)) d.frozenDays.push({ day: cur })
          cur = addDays(cur, 1)
        }
        d.streak.current = dead.value
        d.streak.best = Math.max(d.streak.best, dead.value)
        d.streak.deadStreak = null
        revived = dead.value
      })

      const gift: FreezeGift = {
        id: `gift-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        toId: KID_ID,
        fromName: giver?.name ?? 'Dad',
        count: n,
        message: message.trim(),
        revived,
        createdAt: new Date().toISOString(),
      }
      const { freezeRequests, freezeGifts } = get()
      saveFreezeDeskList(
        freezeRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'granted' as const, resolvedAt: new Date().toISOString(), granted: n }
            : r,
        ),
        [...freezeGifts, gift],
      )
    },

    declineFreezeRequest(requestId) {
      const { freezeRequests, freezeGifts } = get()
      const req = freezeRequests.find((r) => r.id === requestId)
      // the ask was holding the streak alive — saying no is what finally zeroes it
      if (req?.fromId === KID_ID) {
        commitFor(KID_ID, (d) => {
          d.streak.deadStreak = null
          d.streak.current = 0
        })
      }
      saveFreezeDeskList(
        freezeRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'declined' as const, resolvedAt: new Date().toISOString() } : r,
        ),
        freezeGifts,
      )
    },

    markFreezeRequestSeen(requestId) {
      const { freezeRequests, freezeGifts } = get()
      saveFreezeDeskList(
        freezeRequests.map((r) => (r.id === requestId ? { ...r, seenAt: new Date().toISOString() } : r)),
        freezeGifts,
      )
    },

    markFreezeGiftSeen(giftId) {
      const { freezeRequests, freezeGifts } = get()
      saveFreezeDeskList(
        freezeRequests,
        freezeGifts.map((g) => (g.id === giftId ? { ...g, seenAt: new Date().toISOString() } : g)),
      )
    },

    async registerPushDevice() {
      try {
        const token = await enablePush()
        if (get().data.pushTokens.some((t) => t.token === token)) return null // already registered
        commit((d) => {
          d.pushTokens = [
            ...d.pushTokens,
            { token, label: deviceLabel(), addedAt: new Date().toISOString() },
          ]
        })
        return null
      } catch (err) {
        return (err as Error)?.message ?? 'Could not turn on push notifications.'
      }
    },

    // --- sticker album ------------------------------------------------------

    openPack(kind, col = 'album', roll = rollPack, cost = PACK_COST) {
      const { data } = get()
      const album = data[col]
      const today = dayKey()
      if (kind === 'free' && !freePackReady(album, today)) return 'used'
      if (kind === 'buy' && data.economy.gems < cost) return 'broke'
      if (kind === 'credit' && packCredits(album) < 1) return 'used'

      const drawn = roll(album)
      commit((d) => {
        const a = d[col]
        if (kind === 'buy') d.economy.gems = Math.max(0, d.economy.gems - cost)
        else if (kind === 'credit') a.packCredits = Math.max(0, (a.packCredits ?? 0) - 1)
        else a.lastFreePackDay = today
        for (const id of drawn) a.counts[id] = (a.counts[id] ?? 0) + 1
        a.packsOpened += 1
      })
      return drawn
    },

    proposeTrade(give, want, opts) {
      const col: CollectionSlice = opts?.col ?? 'album'
      const me = get().activeProfile()
      const mateId = get().activeProfileId === PARENT_ID ? KID_ID : PARENT_ID
      const mate = get().profiles.find((p) => p.id === mateId)
      if (!me || !mate) return 'busy'

      const gems = Math.max(0, Math.round(opts?.gems ?? 0))
      const pack = opts?.pack === true
      // Something has to be asked for, and something has to be put up for it.
      if (want.length === 0 || (give.length === 0 && gems === 0 && !pack)) return 'empty'
      // Card-for-card still has to balance. Berries or a pack on the table mean
      // there is no fair price to enforce — that's what the haggle is for.
      if (gems === 0 && !pack && !balancedIn(col, give, want)) return 'unbalanced'
      if (gems > get().data.economy.gems) return 'broke'
      if (pack && !freePackReady(get().data[col], dayKey())) return 'nopack'
      // one open offer at a time in each direction keeps the swap table readable
      if (tradesIn(col).some((t) => t.status === 'pending' && t.fromId === me.id)) return 'busy'

      const trade: StickerTrade = {
        id: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fromId: me.id,
        fromName: me.name,
        toId: mate.id,
        toName: mate.name,
        give,
        want,
        giveGems: gems,
        givePack: pack,
        turn: 'to',
        round: 0,
        haggle: gems > 0 ? [{ byId: me.id, byName: me.name, gems, at: new Date().toISOString() }] : [],
        status: 'pending',
        createdAt: new Date().toISOString(),
        ...(opts?.note ? { note: opts.note } : {}),
      }
      saveTradeList([...tradesIn(col), trade], col)
      return 'ok'
    },

    answerTrade(tradeId, accept, col = 'album') {
      const { activeProfileId, mateData } = get()
      const trades = tradesIn(col)
      const trade = trades.find((t) => t.id === tradeId)
      // only whoever's court it's in can answer, and only while it's still open
      if (!trade || !awaitsAnswer(trade, activeProfileId)) return

      if (!accept) {
        // walking away without a counter is what ends the haggle
        saveTradeList(
          trades.map((t) => (t.id === tradeId ? { ...t, status: 'declined' as const, resolvedAt: new Date().toISOString() } : t)),
          col,
        )
        return
      }
      // Their world hasn't loaded, or only from cache — accepting writes into their
      // doc, so a stale copy would roll back whatever they've done since.
      // The UI keeps Accept disabled until it has.
      if (!mateData || !get().mateDataFresh) return

      // The proposer puts up `give` + Berries + maybe the free pack; the
      // addressee puts up `want`. Whoever accepts settles BOTH sides, so work
      // out which side of that I'm standing on.
      const iPropose = trade.fromId === activeProfileId
      const mine = get().data
      const proposer = iPropose ? mine : mateData
      const answerer = iPropose ? mateData : mine
      const gems = tradeGems(trade)

      // Re-check the deal still stands — either world may have moved since the
      // offer was made (packs opened, other swaps, Berries spent).
      const proposerCardsOk = trade.give.every((id) => spareCount(proposer[col], id) > 0)
      const answererCardsOk = trade.want.every((id) => spareCount(answerer[col], id) > 0)
      const gemsOk = proposer.economy.gems >= gems
      const packOk = !trade.givePack || freePackReady(proposer[col], dayKey())
      if (!proposerCardsOk || !answererCardsOk || !gemsOk || !packOk) {
        saveTradeList(
          trades.map((t) =>
            t.id === tradeId ? { ...t, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : t,
          ),
          col,
        )
        return
      }

      const today = dayKey()
      // my side of the counter
      commit((d) => {
        const out = iPropose ? trade.give : trade.want
        const inn = iPropose ? trade.want : trade.give
        const a = d[col]
        for (const id of out) a.counts[id] = (a.counts[id] ?? 0) - 1
        for (const id of inn) a.counts[id] = (a.counts[id] ?? 0) + 1
        if (gems > 0) d.economy.gems = Math.max(0, d.economy.gems + (iPropose ? -gems : gems))
        if (trade.givePack) {
          if (iPropose) a.lastFreePackDay = today // I spend today's free pack
          else a.packCredits = (a.packCredits ?? 0) + 1 // it lands here, still sealed
        }
      })
      // their side: the mirror image, written straight into their doc
      const theirs: AppData = JSON.parse(JSON.stringify(mateData))
      const theirOut = iPropose ? trade.want : trade.give
      const theirIn = iPropose ? trade.give : trade.want
      for (const id of theirOut) theirs[col].counts[id] = (theirs[col].counts[id] ?? 0) - 1
      for (const id of theirIn) theirs[col].counts[id] = (theirs[col].counts[id] ?? 0) + 1
      if (gems > 0) theirs.economy.gems = Math.max(0, theirs.economy.gems + (iPropose ? gems : -gems))
      if (trade.givePack) {
        if (iPropose) theirs[col].packCredits = (theirs[col].packCredits ?? 0) + 1
        else theirs[col].lastFreePackDay = today
      }
      const mateId = iPropose ? trade.toId : trade.fromId
      set({ mateData: theirs, mateAlbum: theirs.album })
      // Berries move too now, so the swap writes their economy alongside the album
      fireAndForget(
        saveDataFields(
          mateId,
          col === 'cards'
            ? { cards: theirs.cards, economy: theirs.economy }
            : col === 'fcAlbum'
              ? { fcAlbum: theirs.fcAlbum, economy: theirs.economy }
              : { album: theirs.album, economy: theirs.economy },
        ),
      )
      auditDiff(mateId, get().activeProfileId ?? 'unknown', mateData, theirs) // log the counterpart's change

      saveTradeList(
        trades.map((t) => (t.id === tradeId ? { ...t, status: 'accepted' as const, resolvedAt: new Date().toISOString() } : t)),
        col,
      )
    },

    counterTrade(tradeId, gems, col = 'album') {
      const { activeProfileId } = get()
      const trades = tradesIn(col)
      const me = get().activeProfile()
      const trade = trades.find((t) => t.id === tradeId)
      if (!me || !trade || !awaitsAnswer(trade, activeProfileId)) return 'busy'
      const amount = Math.max(0, Math.round(gems))
      // Only the Berry amount moves in a counter; the cards on both sides stay
      // put, so the offer card stays readable however long the haggle runs.
      if (amount === tradeGems(trade)) return 'busy'
      // Never let a counter ask for Berries the proposer doesn't have — an
      // impossible number just stalls the loop.
      const iPropose = trade.fromId === activeProfileId
      const purse = iPropose ? get().data.economy.gems : get().mateData?.economy.gems
      if (purse !== undefined && amount > purse) return 'busy'

      saveTradeList(
        trades.map((t) =>
          t.id === tradeId
            ? {
                ...t,
                giveGems: amount,
                turn: (iPropose ? 'to' : 'from') as 'to' | 'from', // hand the decision back
                round: tradeRound(t) + 1,
                haggle: [...(t.haggle ?? []), { byId: me.id, byName: me.name, gems: amount, at: new Date().toISOString() }],
              }
            : t,
        ),
        col,
      )
      return 'ok'
    },

    cancelTrade(tradeId, col = 'album') {
      const { activeProfileId } = get()
      const trades = tradesIn(col)
      const trade = trades.find((t) => t.id === tradeId)
      if (!trade || trade.status !== 'pending' || trade.fromId !== activeProfileId) return
      saveTradeList(
        trades.map((t) => (t.id === tradeId ? { ...t, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : t)),
        col,
      )
    },

    // --- Davy Back Duel -----------------------------------------------------
    //
    // The whole match lives in the shared board doc. Each device only ever
    // writes a position it is legally allowed to reach (its own move), so the
    // last write always wins on purpose rather than by luck.

    challengeDuel(deck) {
      const me = get().activeProfile()
      const mateId = get().activeProfileId === PARENT_ID ? KID_ID : PARENT_ID
      const mate = get().profiles.find((p) => p.id === mateId)
      if (!me || !mate) return 'busy'
      if (deck.length !== DECK_SIZE) return 'deck'
      // one duel at a time between the two of them — two live boards would be chaos
      if (get().duels.some((d) => d.status === 'pending' || d.status === 'active')) return 'busy'

      saveDuelList([
        ...get().duels,
        {
          id: `duel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fromId: me.id,
          fromName: me.name,
          fromEmoji: me.emoji,
          fromDeck: deck,
          toId: mate.id,
          toName: mate.name,
          toEmoji: mate.emoji,
          toDeck: [],
          status: 'pending',
          state: null,
          createdAt: new Date().toISOString(),
          // the clock is fixed when the call goes out, so both phones play the
          // same match even if the captain moves the dial mid-duel
          moveSeconds: get().data.settings.duelMoveSeconds ?? DUEL_MOVE_SECONDS,
        },
      ])
      return 'ok'
    },

    answerChallenge(duelId, accept, deck) {
      const { duels, activeProfileId } = get()
      const duel = duels.find((d) => d.id === duelId)
      if (!duel || duel.status !== 'pending' || duel.toId !== activeProfileId) return
      if (!accept) {
        saveDuelList(
          duels.map((d) =>
            d.id === duelId ? { ...d, status: 'declined' as const, resolvedAt: new Date().toISOString() } : d,
          ),
        )
        return
      }
      if (!deck || deck.length !== DECK_SIZE) return
      // The side that accepted moves first — it's the small edge for answering the call.
      const state = startDuel(
        { profileId: duel.fromId, name: duel.fromName, emoji: duel.fromEmoji, deck: duel.fromDeck },
        { profileId: duel.toId, name: duel.toName, emoji: duel.toEmoji, deck },
        1,
      )
      saveDuelList(duels.map((d) => (d.id === duelId ? { ...d, toDeck: deck, status: 'active' as const, state } : d)))
    },

    playDuelMove(duelId, move) {
      const { duels, activeProfileId } = get()
      const duel = duels.find((d) => d.id === duelId)
      if (!duel || duel.status !== 'active' || !duel.state || duel.state.over) return
      // the board itself is the referee: only the side it says is to move may write
      if (duel.state.sides[duel.state.turn]?.profileId !== activeProfileId) return

      const state = applyMove(duel.state, move)
      if (state === duel.state) return // move wasn't legal; leave the board alone
      saveDuelList(duels.map((d) => (d.id === duelId ? { ...d, ...settledFields(state) } : d)))
    },

    resignDuel(duelId) {
      const { duels, activeProfileId } = get()
      const duel = duels.find((d) => d.id === duelId)
      if (!duel || duel.status !== 'active' || !duel.state || !activeProfileId) return
      const winner = duel.state.sides.find((s) => s.profileId !== activeProfileId)
      if (!winner) return
      const state = {
        ...duel.state,
        over: true,
        winnerId: winner.profileId,
        // seq is what the other phone's arena watches for "something happened"
        seq: (duel.state.seq ?? 0) + 1,
        log: [...duel.state.log, { by: activeProfileId, text: `🏳️ ${winner.name} wins — the other captain sailed off.` }],
      }
      saveDuelList(duels.map((d) => (d.id === duelId ? { ...d, ...settledFields(state) } : d)))
    },

    cancelDuel(duelId) {
      const { duels, activeProfileId } = get()
      const duel = duels.find((d) => d.id === duelId)
      if (!duel || duel.status !== 'pending' || duel.fromId !== activeProfileId) return
      saveDuelList(
        duels.map((d) =>
          d.id === duelId ? { ...d, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : d,
        ),
      )
    },

    saveDuelDeck(deck) {
      commit((d) => {
        d.duel.deck = deck
      })
    },

    /**
     * Both phones run this off the live board, and each one only ever banks its
     * OWN record — so a win is counted once by the winner and once as a loss by
     * the loser, no matter which device was looking when the match ended.
     * `paidAt` on the shared doc stops the Berries being paid twice.
     */
    settleDuels() {
      const { duels, activeProfileId, data, dataLoaded } = get()
      if (!activeProfileId || !dataLoaded) return
      const counted = new Set(data.duel.settled)
      const mine = duels.filter(
        (d) =>
          d.status === 'finished' &&
          (d.fromId === activeProfileId || d.toId === activeProfileId) &&
          !counted.has(d.id),
      )
      if (mine.length === 0) return

      commit((d, events) => {
        for (const duel of mine) {
          d.duel.settled = [...d.duel.settled, duel.id].slice(-20)
          if (duel.winnerId === activeProfileId) {
            d.duel.wins += 1
            d.economy.gems += DUEL_REWARD
            d.economy.totalGemsEarned += DUEL_REWARD
            events.push({
              type: 'goal',
              title: 'Card game won!',
              emoji: '🏴‍☠️',
              description: `You beat ${duel.fromId === activeProfileId ? duel.toName : duel.fromName} — +${DUEL_REWARD} Berries.`,
            })
          } else if (duel.winnerId) {
            d.duel.losses += 1
          }
        }
      })
      // `paidAt` is the shared marker of who has already counted a match; each
      // side appends its own id, so a finished board ends up naming both.
      const ids = new Set(mine.map((d) => d.id))
      saveDuelList(
        get().duels.map((d) => (ids.has(d.id) ? { ...d, paidAt: `${d.paidAt ?? ''}|${activeProfileId}` } : d)),
      )
    },

    soloPlaysLeft() {
      const { data } = get()
      const cap = data.settings.soloDuelLimit ?? SOLO_PLAY_LIMIT_DEFAULT
      const played = data.duel.soloDay === dayKey() ? data.duel.soloPlays : 0
      return Math.max(0, cap - played)
    },

    // The cap is spent when a match STARTS, not when it ends — otherwise backing
    // out of a losing board would be a free retry.
    spendSoloPlay() {
      if (get().soloPlaysLeft() <= 0) return false
      const today = dayKey()
      commit((d) => {
        const freshDay = d.duel.soloDay !== today
        d.duel.soloDay = today
        if (freshDay) {
          d.duel.soloWins = 0
          d.duel.soloPlays = 0
        }
        d.duel.soloPlays += 1
      })
      return true
    },

    recordSoloResult(won) {
      const today = dayKey()
      const { data } = get()
      const freshDay = data.duel.soloDay !== today
      const soloWins = freshDay ? 0 : data.duel.soloWins
      // Solo pays, but only for the first few wins a day — the dummy is practice,
      // not a Berry printer.
      const pay = won && soloWins < SOLO_REWARD_LIMIT ? SOLO_REWARD : 0
      commit((d) => {
        d.duel.soloDay = today
        d.duel.soloWins = soloWins + (won ? 1 : 0)
        // midnight can roll over mid-match; the new day starts with this match counted
        if (freshDay) d.duel.soloPlays = 1
        if (pay > 0) {
          d.economy.gems += pay
          d.economy.totalGemsEarned += pay
        }
      })
      return pay
    },

    // --- Chess & Checkers ---------------------------------------------------
    //
    // Deliberately the same shape as the duel above: one shared doc, the device
    // holding the move is the only one that writes, and each side banks its own
    // W/L off the finished board. The only real difference is that these games
    // can end in a DRAW, which the duel can't — so the record has a third column
    // and `winnerId` is genuinely absent rather than always set.

    challengeBoardGame(kind) {
      const { activeProfileId, profiles } = get()
      if (!activeProfileId) return 'busy'
      const me = profiles.find((p) => p.id === activeProfileId)
      const mate = profiles.find((p) => p.id !== activeProfileId)
      if (!me || !mate) return 'busy'
      // one live match PER GAME — you can have chess and checkers going at once,
      // but two chess boards between the same two people is just confusing
      if (get().boardGames.some((m) => m.kind === kind && (m.status === 'pending' || m.status === 'active'))) {
        return 'busy'
      }
      saveBoardList([
        ...get().boardGames,
        {
          id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind,
          fromId: me.id,
          fromName: me.name,
          fromEmoji: me.emoji,
          toId: mate.id,
          toName: mate.name,
          toEmoji: mate.emoji,
          status: 'pending',
          state: null,
          createdAt: new Date().toISOString(),
          moveSeconds: get().data.settings.boardMoveSeconds ?? BOARD_MOVE_SECONDS,
        },
      ])
      return 'ok'
    },

    answerBoardChallenge(matchId, accept) {
      const { boardGames, activeProfileId } = get()
      const match = boardGames.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.toId !== activeProfileId) return
      if (!accept) {
        saveBoardList(
          boardGames.map((m) =>
            m.id === matchId ? { ...m, status: 'declined' as const, resolvedAt: new Date().toISOString() } : m,
          ),
        )
        return
      }
      // the challenger plays the light pieces, which in chess is also who moves first
      saveBoardList(
        boardGames.map((m) => (m.id === matchId ? { ...m, status: 'active' as const, state: kitFor(m.kind).create() } : m)),
      )
    },

    playBoardMove(matchId, move) {
      const { boardGames, activeProfileId } = get()
      const match = boardGames.find((m) => m.id === matchId)
      if (!match || match.status !== 'active' || !match.state || match.state.over) return
      // only the side whose turn it is may write — the guarantee that makes
      // last-write-wins safe on a shared doc
      const mySide = match.fromId === activeProfileId ? 'w' : match.toId === activeProfileId ? 'b' : null
      if (mySide !== match.state.turn) return
      const state = kitFor(match.kind).apply(match.state, move)
      if (!state) return // illegal (or a stale tap from the other phone) — leave the board alone
      saveBoardList(boardGames.map((m) => (m.id === matchId ? { ...m, ...boardSettledFields(m, state) } : m)))
    },

    resignBoardGame(matchId) {
      const { boardGames, activeProfileId } = get()
      const match = boardGames.find((m) => m.id === matchId)
      if (!match || match.status !== 'active' || !match.state || !activeProfileId) return
      const mySide = match.fromId === activeProfileId ? 'w' : match.toId === activeProfileId ? 'b' : null
      if (!mySide) return
      const state = kitFor(match.kind).resign(match.state, mySide)
      saveBoardList(boardGames.map((m) => (m.id === matchId ? { ...m, ...boardSettledFields(m, state) } : m)))
    },

    cancelBoardGame(matchId) {
      const { boardGames, activeProfileId } = get()
      const match = boardGames.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.fromId !== activeProfileId) return
      saveBoardList(
        boardGames.map((m) =>
          m.id === matchId ? { ...m, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : m,
        ),
      )
    },

    settleBoardGames() {
      const { boardGames, activeProfileId, data, dataLoaded } = get()
      if (!activeProfileId || !dataLoaded) return
      const counted = new Set(data.games.settled)
      const mine = boardGames.filter(
        (m) =>
          m.status === 'finished' &&
          (m.fromId === activeProfileId || m.toId === activeProfileId) &&
          !counted.has(m.id),
      )
      if (mine.length === 0) return

      commit((d, events) => {
        for (const match of mine) {
          d.games.settled = [...d.games.settled, match.id].slice(-20)
          const record = d.games[match.kind]
          const kit = kitFor(match.kind)
          if (match.draw) {
            record.draws += 1
          } else if (match.winnerId === activeProfileId) {
            record.wins += 1
            d.economy.gems += BOARD_REWARD
            d.economy.totalGemsEarned += BOARD_REWARD
            events.push({
              type: 'goal',
              title: `${kit.title} won!`,
              emoji: kit.icon,
              description: `You beat ${match.fromId === activeProfileId ? match.toName : match.fromName} — +${BOARD_REWARD} Berries.`,
            })
          } else if (match.winnerId) {
            record.losses += 1
          }
        }
      })
      // `paidAt` is the shared marker of who has already counted a match; each
      // side appends its own id, so a finished board ends up naming both.
      const ids = new Set(mine.map((m) => m.id))
      saveBoardList(
        get().boardGames.map((m) => (ids.has(m.id) ? { ...m, paidAt: `${m.paidAt ?? ''}|${activeProfileId}` } : m)),
      )
    },

    setBoardHints(on) {
      commit((d) => {
        d.games.hints = on
      })
    },

    // --- Sea Battle ---------------------------------------------------------
    //
    // The same single-writer shape as everything above, with one wrinkle the
    // other games don't have: BOTH captains have to set up before anyone fires.
    // Doing that as a "placing" phase on the shared doc would put two devices
    // in it at once, so instead each side's fleet is written by the same tap
    // that moves the match forward — the challenger's with the challenge, the
    // accepter's with the accept. There is never a moment where both phones
    // hold the pen.

    challengeSeaBattle(side) {
      const { activeProfileId, profiles } = get()
      if (!activeProfileId) return 'busy'
      const me = profiles.find((p) => p.id === activeProfileId)
      const mate = profiles.find((p) => p.id !== activeProfileId)
      if (!me || !mate) return 'busy'
      if (get().seaBattles.some((m) => m.status === 'pending' || m.status === 'active')) return 'busy'
      saveSeaList([
        ...get().seaBattles,
        {
          id: `sb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fromId: me.id,
          fromName: me.name,
          fromEmoji: me.emoji,
          toId: mate.id,
          toName: mate.name,
          toEmoji: mate.emoji,
          status: 'pending',
          // the accepter's waters stay empty until they answer; the challenger
          // fires first, exactly as they move first in the board games
          state: newSea(side, emptySide()),
          createdAt: new Date().toISOString(),
          moveSeconds: get().data.settings.boardMoveSeconds ?? BOARD_MOVE_SECONDS,
        },
      ])
      return 'ok'
    },

    answerSeaChallenge(matchId, side) {
      const { seaBattles, activeProfileId } = get()
      const match = seaBattles.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.toId !== activeProfileId) return
      if (!side) {
        saveSeaList(
          seaBattles.map((m) =>
            m.id === matchId ? { ...m, status: 'declined' as const, resolvedAt: new Date().toISOString() } : m,
          ),
        )
        return
      }
      saveSeaList(
        seaBattles.map((m) =>
          m.id === matchId
            ? { ...m, status: 'active' as const, state: { ...m.state, b: { ...side, shots: m.state.b.shots } } }
            : m,
        ),
      )
    },

    playSeaShot(matchId, at) {
      const { seaBattles, activeProfileId } = get()
      const match = seaBattles.find((m) => m.id === matchId)
      if (!match || match.status !== 'active' || match.state.over) return
      // the board itself is the referee: only the side it says is to fire may write
      const mySide = match.fromId === activeProfileId ? 'w' : match.toId === activeProfileId ? 'b' : null
      if (mySide !== match.state.turn) return
      const state = fireSea(match.state, at)
      if (!state) return // already fired there, or a stale tap from the other phone
      saveSeaList(seaBattles.map((m) => (m.id === matchId ? { ...m, ...seaSettledFields(m, state) } : m)))
    },

    resignSeaBattle(matchId) {
      const { seaBattles, activeProfileId } = get()
      const match = seaBattles.find((m) => m.id === matchId)
      if (!match || match.status !== 'active' || !activeProfileId) return
      const mySide = match.fromId === activeProfileId ? 'w' : match.toId === activeProfileId ? 'b' : null
      if (!mySide) return
      const state = resignSea(match.state, mySide)
      saveSeaList(seaBattles.map((m) => (m.id === matchId ? { ...m, ...seaSettledFields(m, state) } : m)))
    },

    cancelSeaBattle(matchId) {
      const { seaBattles, activeProfileId } = get()
      const match = seaBattles.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.fromId !== activeProfileId) return
      saveSeaList(
        seaBattles.map((m) =>
          m.id === matchId ? { ...m, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : m,
        ),
      )
    },

    settleSeaBattles() {
      const { seaBattles, activeProfileId, data, dataLoaded } = get()
      if (!activeProfileId || !dataLoaded) return
      const counted = new Set(data.games.seaSettled)
      const mine = seaBattles.filter(
        (m) =>
          m.status === 'finished' &&
          (m.fromId === activeProfileId || m.toId === activeProfileId) &&
          !counted.has(m.id),
      )
      if (mine.length === 0) return

      commit((d, events) => {
        for (const match of mine) {
          d.games.seaSettled = [...d.games.seaSettled, match.id].slice(-20)
          if (match.winnerId === activeProfileId) {
            d.games.seabattle.wins += 1
            d.economy.gems += SEA_REWARD
            d.economy.totalGemsEarned += SEA_REWARD
            events.push({
              type: 'goal',
              title: 'Sea Battle won!',
              emoji: '🚢',
              description: `You sank ${match.fromId === activeProfileId ? match.toName : match.fromName}’s whole fleet — +${SEA_REWARD} Berries.`,
            })
          } else if (match.winnerId) {
            d.games.seabattle.losses += 1
          }
        }
      })
      const ids = new Set(mine.map((m) => m.id))
      saveSeaList(
        get().seaBattles.map((m) => (ids.has(m.id) ? { ...m, paidAt: `${m.paidAt ?? ''}|${activeProfileId}` } : m)),
      )
    },

    // --- One Piece TCG ------------------------------------------------------
    //
    // Same single-writer arrangement as the board games: the position names the
    // side to act, and only that side writes. Both decks are dealt in the same
    // breath as the accept, so there is never a moment where both phones are
    // shuffling into one document.

    challengeOptcg(deck) {
      const { activeProfileId, profiles, optcgMatches } = get()
      if (!activeProfileId) return 'busy'
      const me = profiles.find((p) => p.id === activeProfileId)
      const mate = profiles.find((p) => p.id !== activeProfileId)
      if (!me || !mate) return 'busy'
      if (optcgMatches.some((m) => m.status === 'pending' || m.status === 'active')) return 'busy'
      // The challenger's deck rides along; the accepter's is dealt on the accept,
      // which is also when the opening hands are drawn.
      saveOptcgList([
        ...optcgMatches,
        {
          id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fromId: me.id,
          fromName: me.name,
          fromEmoji: me.emoji,
          toId: mate.id,
          toName: mate.name,
          toEmoji: mate.emoji,
          status: 'pending',
          state: newOptcgMatch(deck, deck, me.name, mate.name, 'p1'),
          createdAt: new Date().toISOString(),
        },
      ])
      return 'ok'
    },

    answerOptcgChallenge(matchId, deck) {
      const { optcgMatches, activeProfileId } = get()
      const match = optcgMatches.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.toId !== activeProfileId) return
      if (!deck) {
        saveOptcgList(
          optcgMatches.map((m) =>
            m.id === matchId ? { ...m, status: 'declined' as const, resolvedAt: new Date().toISOString() } : m,
          ),
        )
        return
      }
      // Re-deal with the real second deck: the challenger's own list is already
      // in `state`, so only p2 is rebuilt.
      const dealt = newOptcgMatch(
        { id: 'p1', name: 'p1', leader: match.state.p1.leader, cards: [...match.state.p1.deck, ...match.state.p1.hand, ...match.state.p1.life] },
        deck,
        match.fromName,
        match.toName,
        'p1',
      )
      saveOptcgList(
        optcgMatches.map((m) => (m.id === matchId ? { ...m, status: 'active' as const, state: dealt } : m)),
      )
    },

    playOptcgMove(matchId, state) {
      const { optcgMatches, activeProfileId } = get()
      const match = optcgMatches.find((m) => m.id === matchId)
      if (!match || match.status !== 'active') return
      const mySide = match.fromId === activeProfileId ? 'p1' : match.toId === activeProfileId ? 'p2' : null
      // the position is the referee: only the side it is waiting on may write
      if (!mySide || optcgToAct(match.state) !== mySide) return
      saveOptcgList(optcgMatches.map((m) => (m.id === matchId ? { ...m, ...optcgSettledFields(m, state) } : m)))
    },

    resignOptcgMatch(matchId) {
      const { optcgMatches, activeProfileId } = get()
      const match = optcgMatches.find((m) => m.id === matchId)
      if (!match || match.status !== 'active' || !activeProfileId) return
      const mySide = match.fromId === activeProfileId ? 'p1' : match.toId === activeProfileId ? 'p2' : null
      if (!mySide) return
      const state = resignOptcg(match.state, mySide)
      saveOptcgList(optcgMatches.map((m) => (m.id === matchId ? { ...m, ...optcgSettledFields(m, state) } : m)))
    },

    cancelOptcgMatch(matchId) {
      const { optcgMatches, activeProfileId } = get()
      const match = optcgMatches.find((m) => m.id === matchId)
      if (!match || match.status !== 'pending' || match.fromId !== activeProfileId) return
      saveOptcgList(
        optcgMatches.map((m) =>
          m.id === matchId ? { ...m, status: 'cancelled' as const, resolvedAt: new Date().toISOString() } : m,
        ),
      )
    },

    settleOptcgMatches() {
      const { optcgMatches, activeProfileId, data, dataLoaded } = get()
      if (!activeProfileId || !dataLoaded) return
      const counted = new Set(data.optcg.settled)
      const mine = optcgMatches.filter(
        (m) =>
          m.status === 'finished' &&
          (m.fromId === activeProfileId || m.toId === activeProfileId) &&
          !counted.has(m.id),
      )
      if (mine.length === 0) return
      commit((d, events) => {
        for (const match of mine) {
          d.optcg.settled = [...d.optcg.settled, match.id].slice(-20)
          if (match.winnerId === activeProfileId) {
            d.optcg.wins += 1
            d.economy.gems += OPTCG_REWARD
            d.economy.totalGemsEarned += OPTCG_REWARD
            events.push({
              type: 'goal',
              title: 'Card game won!',
              emoji: '🏴‍☠️',
              description: `You took down ${match.fromId === activeProfileId ? match.toName : match.fromName}’s Leader — +${OPTCG_REWARD} Berries.`,
            })
          } else if (match.winnerId) {
            d.optcg.losses += 1
          }
        }
      })
      const ids = new Set(mine.map((m) => m.id))
      saveOptcgList(
        get().optcgMatches.map((m) => (ids.has(m.id) ? { ...m, paidAt: `${m.paidAt ?? ''}|${activeProfileId}` } : m)),
      )
    },

    recordOptcgSolo(won) {
      const today = dayKey()
      const { data } = get()
      const freshDay = data.optcg.soloDay !== today
      const wonToday = freshDay ? 0 : data.optcg.soloWins
      const pay = won && wonToday < OPTCG_SOLO_LIMIT ? OPTCG_SOLO_REWARD : 0
      commit((d) => {
        d.optcg.soloDay = today
        d.optcg.soloWins = wonToday + (won ? 1 : 0)
        if (pay > 0) {
          d.economy.gems += pay
          d.economy.totalGemsEarned += pay
        }
      })
      return pay
    },

    saveOptcgDeck(deck) {
      commit((d) => {
        const at = d.optcg.decks.findIndex((x) => x.id === deck.id)
        if (at >= 0) d.optcg.decks[at] = deck
        else d.optcg.decks.push(deck)
        d.optcg.activeDeck = deck.id
      })
    },

    deleteOptcgDeck(deckId) {
      commit((d) => {
        d.optcg.decks = d.optcg.decks.filter((x) => x.id !== deckId)
        if (d.optcg.activeDeck === deckId) d.optcg.activeDeck = 'st01'
      })
    },

    setOptcgDeck(deckId) {
      commit((d) => {
        d.optcg.activeDeck = deckId
      })
    },

    recordSeaSolo(won) {
      const today = dayKey()
      const { data } = get()
      const freshDay = data.games.seaDay !== today
      const wonToday = freshDay ? 0 : data.games.seaWins
      // The Marines are practice, not a Berry printer — the same rule the card
      // game's training hall plays by.
      const pay = won && wonToday < SEA_SOLO_REWARD_LIMIT ? SEA_SOLO_REWARD : 0
      commit((d) => {
        d.games.seaDay = today
        d.games.seaWins = wonToday + (won ? 1 : 0)
        if (pay > 0) {
          d.economy.gems += pay
          d.economy.totalGemsEarned += pay
        }
      })
      return pay
    },

    // --- 🐦 Shangri-La Frontier (§22) ---------------------------------------

    slfEquip(weapon, worn) {
      commit((d) => {
        const changed = d.frontier.weapon !== weapon
        d.frontier.weapon = weapon
        // a different blade is a different blade: it comes with its own life in
        // it, and swapping is not a way to dodge the durability rule
        if (changed) d.frontier.dur = Math.round(weaponById(weapon).dur * plusDurability(d.frontier.plus))
        // a scarred part can never be covered, and this is the one gate that
        // enforces it — the screens only ever hide the option
        const clean: FrontierState['worn'] = {}
        for (const [part, id] of Object.entries(worn)) {
          if (d.frontier.scars.includes(part)) continue
          if (id) clean[part as keyof FrontierState['worn']] = id
        }
        d.frontier.worn = clean
      })
    },

    slfGrade(grade) {
      commit((d) => {
        d.frontier.grade = grade
      })
    },

    slfStart() {
      commit((d) => {
        d.frontier.runs += 1
        // Luck is FOUND, not granted: three hunts in and you have seen enough
        // rolls go your way to work out there is a number behind them.
        if (d.frontier.runs >= 3 && !d.frontier.found.includes('luck')) d.frontier.found.push('luck')
      })
    },

    slfFinish(r) {
      const today = dayKey()
      const { data } = get()
      const boss = bossById(r.bossId)
      const first = r.won && boss && !data.frontier.paid.includes(r.bossId)
      const freshDay = data.frontier.day !== today
      const wonToday = freshDay ? 0 : data.frontier.wins
      // the one-off bounty, or the small daily practice rate — never both
      const pay = first ? (boss?.bounty ?? 0) : r.won && wonToday < SLF_SOLO_LIMIT ? SLF_SOLO_REWARD : 0

      commit((d) => {
        const f = d.frontier
        f.dur = Math.max(0, f.dur - r.wear)
        for (const id of r.drops) f.mats[id] = (f.mats[id] ?? 0) + 1
        // **A scar is permanent.** Nothing anywhere else in this app removes
        // one; the armour on that part comes off here and never goes back.
        if (r.scar && !f.scars.includes(r.scar)) {
          f.scars.push(r.scar)
          delete f.worn[r.scar]
          if (!f.found.includes('curse')) f.found.push('curse')
        }
        f.day = today
        f.wins = wonToday + (r.won ? 1 : 0)
        if (r.won) {
          const was = f.kills[r.bossId]
          f.kills[r.bossId] = {
            at: new Date().toISOString(),
            best: was ? Math.min(was.best, r.seconds) : r.seconds,
            runs: (was?.runs ?? 0) + 1,
            grade: f.grade,
          }
          if (!f.found.includes('aggro')) f.found.push('aggro')
          // Psyger-0 turns up once you have done what they have done
          if (r.bossId === 'wezaemon') f.assist = true
        }
        if (pay > 0) {
          if (first) f.paid.push(r.bossId)
          d.economy.gems += pay
          d.economy.totalGemsEarned += pay
        }
      })

      if (first && boss) {
        get().pushEvent({
          type: 'goal',
          title: `${boss.name} is down!`,
          emoji: boss.emoji,
          description: `A unique monster off the board — +${boss.bounty} Berries.`,
        })
      }
      return pay
    },

    slfUpgrade() {
      const { data } = get()
      const cost = nextUpgrade(data.frontier.plus)
      if (!cost || !canPay(data.frontier.mats, cost)) return false
      commit((d) => {
        for (const [id, n] of Object.entries(cost)) d.frontier.mats[id] = (d.frontier.mats[id] ?? 0) - (n ?? 0)
        d.frontier.plus = Math.min(MAX_PLUS, d.frontier.plus + 1)
        // a reforge comes back sharp AND whole; that is what a smith is for
        d.frontier.dur = Math.round(weaponById(d.frontier.weapon).dur * plusDurability(d.frontier.plus))
      })
      return true
    },

    slfForge(id, kind) {
      const { data } = get()
      const f = data.frontier
      const item = kind === 'weapon' ? WEAPONS.find((w) => w.id === id) : ARMOUR.find((a) => a.id === id)
      if (!item?.cost) return false
      if (item.needs && !f.kills[item.needs]) return false
      if (kind === 'weapon' ? f.forged.includes(id) : f.owned.includes(id)) return false
      if (!canPay(f.mats, item.cost)) return false
      commit((d) => {
        for (const [mid, n] of Object.entries(item.cost ?? {})) d.frontier.mats[mid] = (d.frontier.mats[mid] ?? 0) - (n ?? 0)
        if (kind === 'weapon') d.frontier.forged.push(id)
        else d.frontier.owned.push(id)
      })
      return true
    },

    slfRepair() {
      const { data } = get()
      const full = Math.round(weaponById(data.frontier.weapon).dur * plusDurability(data.frontier.plus))
      if (data.frontier.dur >= full) return false
      if (!canPay(data.frontier.mats, REPAIR_COST)) return false
      commit((d) => {
        for (const [id, n] of Object.entries(REPAIR_COST)) d.frontier.mats[id] = (d.frontier.mats[id] ?? 0) - (n ?? 0)
        d.frontier.dur = full
      })
      return true
    },

    // --- 🏫 St. Eugene 7 (§24) ---------------------------------------------

    seStart(subtopicId) {
      // A lesson already in flight is finished, not thrown away: its misses
      // are sealed and its cards count as seen, so starting over is never a
      // way round §24f.
      if (get().data.steugene.run?.answers.length) get().seFinish()
      const { data, seDesk } = get()
      const blocks = seBench(data, seDesk, subtopicId)
      const seen = data.steugene.stats[subtopicId]?.seen ?? []
      const minutes = data.steugene.minutes
      // §24q — the warm-up goes first and comes out of the main plan, so a
      // question is never asked twice in one lesson. It eats into the minutes
      // on purpose: remembering last week IS the work.
      const warm = seWarmUp(blocks, data.steugene.history, subtopicId, Date.now(), seWarmCount(minutes))
      const warmIds = new Set(warm.map((b) => b.id))
      const body = sePlanLesson(blocks, seen, minutes * 60).filter((b) => !warmIds.has(b.id))
      const plan = warm.length ? [SE_WARM_INTRO, ...warm, ...body] : body
      if (!plan.length) return
      commit((d) => {
        d.steugene.run = {
          subtopicId,
          startedAt: Date.now(),
          targetMinutes: minutes,
          activeSeconds: 0,
          blockIds: plan.map((b) => b.id),
          pos: 0,
          answers: [],
        }
      })
    },

    seTick(seconds) {
      if (seconds <= 0 || !get().data.steugene.run) return
      commit((d) => {
        if (d.steugene.run) d.steugene.run.activeSeconds += seconds
      })
    },

    seRecord(a) {
      const run = get().data.steugene.run
      if (!run) return
      // §24v — a review spans a whole strand, so the answer belongs to the
      // subtopic its question came from, not to the run.
      const answer = { ...a, subtopicId: run.subs?.[a.id] ?? run.subtopicId, at: Date.now() }
      commit((d) => {
        d.steugene.run?.answers.push(answer)
        d.steugene.history.push(answer)
        if (d.steugene.history.length > SE_HISTORY_CAP) {
          d.steugene.history = d.steugene.history.slice(-SE_HISTORY_CAP)
        }
        const stat = (d.steugene.stats[answer.subtopicId] ??= {
          attempts: 0,
          right: 0,
          seconds: 0,
          lessons: 0,
          lastAt: 0,
          seen: [],
        })
        stat.attempts += 1
        if (answer.right) stat.right += 1
        // §24p — counted separately from wrong, because they mean different
        // things: a nudge is "he needed starting", a miss is "he has it wrong".
        if (answer.helped) stat.helped = (stat.helped ?? 0) + 1
        stat.lastAt = answer.at
      })
    },

    seAdvance() {
      const { data, seDesk } = get()
      const run = data.steugene.run
      if (!run) return
      // Ahead of the clock and running out of cards: deal another one (§24d).
      // Two blocks of lookahead, so the next card is always already there.
      // "Mistakes to fix" is exactly its misses and is never topped up.
      const needMore =
        !run.fix && run.pos >= run.blockIds.length - 2 && run.activeSeconds < run.targetMinutes * 60
      // A question tops up together with its lead card, picture first.
      const extra = needMore ? seTopUp(seBench(data, seDesk, run.subtopicId), run.blockIds) : []
      commit((d) => {
        if (!d.steugene.run) return
        d.steugene.run.blockIds.push(...extra.map((b) => b.id))
        d.steugene.run.pos += 1
      })
    },

    seFinish() {
      const run = get().data.steugene.run
      if (!run) return
      const wrong = run.answers.filter((a) => !a.right)
      commit((d) => {
        const statFor = (id: string) =>
          (d.steugene.stats[id] ??= { attempts: 0, right: 0, seconds: 0, lessons: 0, lastAt: 0, seen: [] })
        // §24v — a review spans a strand, so its minutes belong to the
        // subtopics he actually answered in, split evenly between them. Any
        // other run is one subtopic and gets the lot.
        const touched = run.review ? [...new Set(run.answers.map((a) => a.subtopicId))] : [run.subtopicId]
        const share = touched.length ? Math.round(run.activeSeconds / touched.length) : 0
        for (const id of touched.length ? touched : [run.subtopicId]) {
          const stat = statFor(id)
          stat.lessons += 1
          stat.seconds += run.review ? share : run.activeSeconds
          stat.lastAt = Date.now()
        }
        // Every card he was shown is now "seen", so a repeat of this subtopic
        // reaches for the bench before it reaches for these again. Only up to
        // `pos`: a lesson closed early leaves the rest of its queue unseen.
        // A review deals nothing but cards he has already seen, so it has
        // nothing to add here.
        if (!run.review) {
          const stat = statFor(run.subtopicId)
          stat.seen = [...new Set([...stat.seen, ...run.blockIds.slice(0, run.pos + 1)])]
        }
        // Every finish settles, whichever route he came in by (§24v).
        seSettleFixes(d, run.answers)
        // A fresh miss is sealed per subtopic — a review's wrong answers can
        // belong to a dozen different ones, and a lock is about one topic.
        const bySub = new Map<string, SeAnswer[]>()
        for (const a of wrong) bySub.set(a.subtopicId, [...(bySub.get(a.subtopicId) ?? []), a])
        let n = 0
        for (const [subtopicId, mistakes] of bySub) {
          d.steugene.locks.push({
            id: `lock-${Date.now().toString(36)}-${n++}`,
            subtopicId,
            at: Date.now(),
            mistakes,
          })
        }
        // The honest length of this lesson, kept for good (§24d).
        if (run.activeSeconds > 0 || run.answers.length) {
          (d.steugene.sessions ??= []).push({
            at: Date.now(),
            subtopicId: run.subtopicId,
            kind: run.review ? 'review' : run.fix ? 'fix' : 'lesson',
            targetMinutes: run.fix ? 0 : run.targetMinutes,
            activeSeconds: Math.round(run.activeSeconds),
            wallSeconds: Math.max(0, Math.round((Date.now() - run.startedAt) / 1000)),
            cards: run.answers.length,
            right: run.answers.filter((a) => a.right).length,
          })
          if (d.steugene.sessions.length > SE_SESSIONS_CAP) d.steugene.sessions.splice(0, d.steugene.sessions.length - SE_SESSIONS_CAP)
        }
        d.steugene.run = null
      })
    },

    seStartFix(subtopicId) {
      if (get().data.steugene.run?.answers.length) get().seFinish()
      const { data, seDesk } = get()
      const ready = seFixGroups(data.steugene.locks).find((g) => g.subtopicId === subtopicId)?.left ?? []
      const byId = new Map(
        seWithChecks(seAvailable(packFor(subtopicId), seGenerated(seDesk, subtopicId))).map((b) => [b.id, b]),
      )
      const ids = [...new Set(ready.map((m) => m.id))]
      // A miss whose card has since left the pack can never be redone, so it
      // is ticked off rather than left in the row for ever. (That is why a
      // pack never renames an id he has played.)
      const gone = ids.filter((id) => !byId.has(id))
      // Each miss comes with its lead card in front of it, once (§24d).
      const blockIds: string[] = []
      for (const id of ids.filter((x) => byId.has(x))) {
        const lead = byId.get(id)?.lead
        if (lead && byId.has(lead) && !blockIds.includes(lead)) blockIds.push(lead)
        blockIds.push(id)
      }
      commit((d) => {
        if (gone.length) seSettleFixes(d, [], gone)
        if (!blockIds.length) return
        d.steugene.run = {
          subtopicId,
          startedAt: Date.now(),
          targetMinutes: data.steugene.minutes,
          activeSeconds: 0,
          blockIds,
          pos: 0,
          answers: [],
          fix: true,
        }
      })
    },

    /**
     * 🔁 Review (§24v): a lesson made of his own mistakes across one strand.
     *
     * The caller must have fetched every pack in `subtopicIds` first — this
     * reads them synchronously, like every other way into a lesson.
     *
     * It is the one run that spans subtopics, so it carries `subs` (block id →
     * subtopic) and every answer is filed against the question's own topic.
     * `fix: true` comes along for the two behaviours it already means: no
     * top-up from the bench, and a choice's options re-shuffled, because he
     * has seen this card and its right answer once already.
     */
    seStartReview(strandId) {
      if (get().data.steugene.run?.answers.length) get().seFinish()
      const { data, seDesk } = get()
      const group = seReviewGroups(data.steugene.history, data.steugene.locks).find((g) => g.strandId === strandId)
      if (!group) return

      const { byId, subs } = seDeck(seDesk, group.subtopicIds)

      // A miss whose card has left the pack can never be asked again; it is
      // ticked off here so it stops sitting in the pile for ever (§24u).
      const gone = group.misses.map((m) => m.id).filter((id) => !byId.has(id))
      // Every one of these is a mistake, so every one gets its lead card.
      const plan = seReviewPlan(
        byId,
        group.misses.map((m) => ({ id: m.id, lead: true })),
        data.steugene.minutes * 60,
      )

      commit((d) => {
        if (gone.length) seSettleFixes(d, [], gone)
        if (!plan.length) return
        d.steugene.run = {
          subtopicId: subs[plan[plan.length - 1].id] ?? group.subtopicIds[0],
          startedAt: Date.now(),
          targetMinutes: data.steugene.minutes,
          activeSeconds: 0,
          blockIds: plan.map((b) => b.id),
          pos: 0,
          answers: [],
          fix: true,
          review: strandId,
          strands: [strandId],
          subs: Object.fromEntries(plan.map((b) => [b.id, subs[b.id]])),
        }
      })
    },

    /**
     * 🎛️ A custom review (§24w): he picks the chapters and the length, and the
     * questions come from everything he has already answered in them.
     *
     * Only what he has met before — a review of material he has never been
     * taught is a lesson with the explanations removed. The pool therefore
     * comes from his history, so a subtopic he has never opened cannot turn
     * up in it, which is what "topics, not subtopics, and nothing new" means.
     *
     * Mistakes come first with the cards that teach them; everything he got
     * right follows, shuffled, so the same chapters never give the same
     * lesson twice (`seCustomOrder`).
     */
    seStartCustomReview(strandIds) {
      if (get().data.steugene.run?.answers.length) get().seFinish()
      const { data, seDesk } = get()
      const all = seAnsweredGroups(data.steugene.history, data.steugene.locks).filter((g) =>
        strandIds.includes(g.strandId),
      )
      if (!all.length) return

      const subtopicIds = [...new Set(all.flatMap((g) => g.subtopicIds))]
      const { byId, subs } = seDeck(seDesk, subtopicIds)
      // Second pass with the deck in hand: a question whose card has left the
      // pack (§24u) cannot be dealt, and the screen's own filter is advisory.
      const groups = seAnsweredGroups(data.steugene.history, data.steugene.locks, (id) => byId.has(id)).filter((g) =>
        strandIds.includes(g.strandId),
      )
      if (!groups.length) return
      const plan = seReviewPlan(
        byId,
        seCustomOrder(groups.flatMap((g) => g.seen)),
        data.steugene.minutes * 60,
      )
      if (!plan.length) return

      commit((d) => {
        d.steugene.run = {
          subtopicId: subs[plan[plan.length - 1].id] ?? subtopicIds[0],
          startedAt: Date.now(),
          targetMinutes: data.steugene.minutes,
          activeSeconds: 0,
          blockIds: plan.map((b) => b.id),
          pos: 0,
          answers: [],
          fix: true,
          review: groups[0].strandId,
          strands: groups.map((g) => g.strandId),
          custom: true,
          subs: Object.fromEntries(plan.map((b) => [b.id, subs[b.id]])),
        }
      })
    },

    /**
     * 📝 A test (§24ad): the questions off one real paper he has not put
     * right yet, in the order they were printed.
     *
     * In paper order and not coldest-first like a review, because he sat it
     * in that order and the thread through it was written to be walked that
     * way — the borrow move is taught once at question 18 and then wanted
     * again at 19, 20, 28, 30 and 31b.
     *
     * `fix: true` for the two things it already means — no clock and no
     * top-up from a bench, and a choice re-shuffled because he has seen the
     * card once (§24f) — and `test` for the name on the header.
     */
    seStartTest(testId) {
      if (get().data.steugene.run?.answers.length) get().seFinish()
      const { data, seDesk } = get()
      const test = seTestById(testId)
      if (!test) return
      const byId = new Map(
        seWithChecks(seAvailable(packFor(testId), seGenerated(seDesk, testId))).map((b) => [b.id, b]),
      )
      // Each question comes with its lead card, once (§24d) — the picture
      // that teaches the move, in front of the question that wants it.
      const blockIds: string[] = []
      for (const id of seTestLeft(test, data.steugene.history)) {
        if (!byId.has(id)) continue
        const lead = byId.get(id)?.lead
        if (lead && byId.has(lead) && !blockIds.includes(lead)) blockIds.push(lead)
        blockIds.push(id)
      }
      if (!blockIds.length) return
      commit((d) => {
        d.steugene.run = {
          subtopicId: testId,
          startedAt: Date.now(),
          targetMinutes: data.steugene.minutes,
          activeSeconds: 0,
          blockIds,
          pos: 0,
          answers: [],
          fix: true,
          test: testId,
        }
      })
    },

    seResume() {
      const run = get().data.steugene.run
      const id = run?.blockIds[run.pos]
      // A video's questions are filed as `<id>-q<n>`.
      if (!id || !run.answers.some((a) => a.id === id || a.id.startsWith(`${id}-q`))) return
      get().seAdvance()
    },

    seSetMinutes(minutes) {
      commit((d) => {
        d.steugene.minutes = minutes
      })
    },

    seSetSpeak(on, rate) {
      commit((d) => {
        d.steugene.speak = { on, rate: rate ?? d.steugene.speak.rate }
      })
    },

    seAskAi(subtopicId, want) {
      const { seDesk } = get()
      // One open ask per subtopic per kind — the button is not a doorbell.
      if (seDesk.requests.some((r) => r.status === 'pending' && r.subtopicId === subtopicId && r.want === want)) return
      const next: SeDesk = {
        ...seDesk,
        requests: [
          ...seDesk.requests,
          {
            id: `ask-${Date.now().toString(36)}`,
            subtopicId,
            subtopicTitle: seFind(subtopicId)?.subtopic.title ?? subtopicId,
            want,
            at: Date.now(),
            status: 'pending' as const,
          },
        ].slice(-60),
      }
      set({ seDesk: next })
      fireAndForget(saveStEugene(next))
    },

    async seDecideAi(id, allow) {
      const { seDesk, aiConfig } = get()
      const req = seDesk.requests.find((r) => r.id === id)
      if (!req || req.status !== 'pending') return

      const write = (desk: SeDesk) => {
        set({ seDesk: desk })
        fireAndForget(saveStEugene(desk))
      }
      const patch = (fields: Partial<typeof req>, desk = get().seDesk): SeDesk => ({
        ...desk,
        requests: desk.requests.map((r) => (r.id === id ? { ...r, ...fields } : r)),
      })

      if (!allow) {
        write(patch({ status: 'denied', decidedAt: Date.now() }))
        return
      }
      if (!aiConfig?.openrouterKey?.trim()) {
        write(patch({ status: 'failed', decidedAt: Date.now(), error: 'No OpenRouter key — Settings → API key.' }))
        return
      }

      set({ seBusy: id })
      try {
        const bench = seBench(get().data, get().seDesk, req.subtopicId)
        const blocks = await generateSeBlocks({
          ai: aiConfig,
          subtopicId: req.subtopicId,
          want: req.want,
          existing: bench.map((b) => (b.kind === 'explain' ? b.title : 'prompt' in b ? b.prompt : '')).filter(Boolean),
        })
        const desk = get().seDesk
        write({
          ...patch({ status: 'approved', decidedAt: Date.now(), made: blocks.length }, desk),
          generated: [
            ...desk.generated,
            { id: `gen-${Date.now().toString(36)}`, subtopicId: req.subtopicId, at: Date.now(), blocks },
          ].slice(-40),
        })
      } catch (e) {
        write(patch({ status: 'failed', decidedAt: Date.now(), error: (e as Error)?.message?.slice(0, 300) ?? 'failed' }))
      } finally {
        set({ seBusy: null })
      }
    },

    seAllowFix(lockId) {
      return commitFor(KID_ID, (d) => {
        const lock = d.steugene.locks.find((l) => l.id === lockId)
        if (lock) lock.allowedAt = Date.now()
      })
    },

    seSeenVerdict(id) {
      const desk = get().seDesk
      const next: SeDesk = { ...desk, requests: desk.requests.map((r) => (r.id === id ? { ...r, seen: true } : r)) }
      set({ seDesk: next })
      fireAndForget(saveStEugene(next))
    },

    buyBackground() {
      const { data } = get()
      const unowned = BACKGROUND_CATALOG.filter((id) => !data.backgrounds.owned.includes(id))
      if (unowned.length === 0) return 'complete'
      if (data.economy.gems < BACKGROUND_COST) return 'broke'
      const won = unowned[Math.floor(Math.random() * unowned.length)]
      commit((d) => {
        d.economy.gems = Math.max(0, d.economy.gems - BACKGROUND_COST)
        d.backgrounds.owned.push(won)
      })
      return won
    },

    equipBackground(id) {
      commit((d) => {
        d.backgrounds.active = id !== null && d.backgrounds.owned.includes(id) ? id : null
      })
    },

    setStreakGoal(goal) {
      commit((d) => {
        d.settings.streakGoal = goal
      })
    },

    setSettings(patch) {
      commit((d) => {
        Object.assign(d.settings, patch)
        setMuted(!d.settings.soundOn)
      })
    },

    setSettingsFor(targetId, patch) {
      commitFor(targetId, (d) => {
        Object.assign(d.settings, patch)
      })
      // muting only ever applies to THIS device's own login
      if (get().activeProfileId === targetId) setMuted(!get().data.settings.soundOn)
    },

    // --- gym ----------------------------------------------------------------
    // There is no network in here any more. The AI trainer is gone (see
    // BUSINESS_REQUIREMENTS §18) and `planSession` — which was always the
    // coach's failure path — is now simply the planner. No key, no credits, no
    // "the coach was slow so you got the offline one" state to explain.

    async gymPlan(minutes, mood, opts) {
      const { data, gymCatalog } = get()
      set({ gymPlanning: true })
      try {
        const session = planSession({
          catalog: gymCatalog,
          gym: data.gym,
          minutes,
          mood,
          gearMode: opts?.gearMode,
          followUp: opts?.followUp ?? null,
          paceFactor: paceCalibration(data.gym).factor,
        })
        commit((d) => {
          d.gym.active = session
        })
      } catch (e) {
        // the planner is pure, but the write can still fail. This used to escape
        // as an unhandled rejection: the button snapped back to normal, no
        // session appeared, and nothing was said anywhere.
        logError('gymPlan', e)
      } finally {
        set({ gymPlanning: false })
      }
    },

    gymPlanSolo(exId, followUp) {
      const { data, gymCatalog } = get()
      const e = exerciseById(gymCatalog, exId)
      if (!e) return false
      const session = planSolo(e, {
        catalog: gymCatalog,
        gym: data.gym,
        minutes: 5,
        mood: followUp?.mood ?? 'normal',
        gearMode: 'mixed',
        followUp: followUp ?? null,
        paceFactor: paceCalibration(data.gym).factor,
      })
      commit((d) => {
        d.gym.active = session
      })
      return true
    },

    gymPlanBlock(opts) {
      const { data, gymCatalog } = get()
      const session = planBlockSession({
        catalog: gymCatalog,
        gym: data.gym,
        mood: opts?.mood ?? 'normal',
        pos: opts?.pos,
        length: opts?.length,
        paceFactor: paceCalibration(data.gym).factor,
      })
      if (!session) return false
      commit((d) => {
        // asking for a specific session moves the cursor to it, so finishing it
        // advances from THERE — otherwise the rotation would jump backwards
        if (opts?.pos != null) d.gym.blockPos = opts.pos
        d.gym.active = session
      })
      return true
    },

    gymPlanSnack(snackId, mood) {
      const { data, gymCatalog } = get()
      const session = planSnackSession({
        catalog: gymCatalog,
        gym: data.gym,
        snackId,
        mood,
        paceFactor: paceCalibration(data.gym).factor,
      })
      if (!session || session.exercises.length === 0) return false
      commit((d) => {
        d.gym.active = session
      })
      return true
    },

    gymSetBlockPos(pos) {
      commit((d) => {
        const n = d.gym.blocks.find((b) => b.id === d.gym.activeBlockId)?.sessions.length ?? 0
        if (n > 0) d.gym.blockPos = ((pos % n) + n) % n
      })
    },

    gymRestartBlock(name) {
      commit((d) => {
        const current = d.gym.blocks.find((b) => b.id === d.gym.activeBlockId)
        if (!current) return
        // The rotation is kept and the clock restarts, as a NEW block — the old
        // one stays in the library with the sessions logged against it, so
        // "what was I doing in the spring?" is still answerable.
        const next = copyBlock(current, name)
        d.gym.blocks = [...d.gym.blocks, next]
        d.gym.activeBlockId = next.id
        d.gym.blockPos = 0
      })
    },

    gymSaveBlock(block) {
      commit((d) => {
        const at = d.gym.blocks.findIndex((b) => b.id === block.id)
        // Touching a block makes it YOURS: a seeded block is only ever replaced
        // by a newer copy from the code while it is still pristine, and one
        // keystroke in the Blocks tab ends that.
        block = { ...block, source: 'manual', seedVersion: undefined }
        // Editing the rotation you are standing in can leave the cursor past
        // the end (six sessions became four) — pull it back into range.
        if (at >= 0) d.gym.blocks[at] = block
        else d.gym.blocks = [...d.gym.blocks, block]
        if (block.id === d.gym.activeBlockId) {
          const n = block.sessions.length
          d.gym.blockPos = n > 0 ? ((d.gym.blockPos % n) + n) % n : 0
        }
      })
    },

    gymAddBlock(block) {
      commit((d) => {
        d.gym.blocks = [...d.gym.blocks, block]
      })
    },

    gymDeleteBlock(id) {
      commit((d) => {
        d.gym.blocks = d.gym.blocks.filter((b) => b.id !== id)
        if (d.gym.activeBlockId === id) {
          // deleting the one you were on drops you onto the newest survivor
          d.gym.activeBlockId = d.gym.blocks[d.gym.blocks.length - 1]?.id ?? null
          d.gym.blockPos = 0
        }
      })
    },

    gymSetActiveBlock(id) {
      commit((d) => {
        if (id !== null && !d.gym.blocks.some((b) => b.id === id)) return
        if (d.gym.activeBlockId === id) return
        d.gym.activeBlockId = id
        d.gym.blockPos = 0 // a different rotation starts at its own session 1
      })
    },

    async gymSwap(exId) {
      const { data, gymCatalog } = get()
      const active = data.gym.active
      const target = active?.exercises.find((e) => e.exId === exId)
      if (!active || !target) return 'none'
      const keep = active.exercises.filter((e) => e.exId !== exId)

      set({ gymPlanning: true })
      try {
        const replacement = pickReplacement(
          {
            catalog: gymCatalog,
            gym: data.gym,
            minutes: active.minutes,
            mood: active.mood,
            gearMode: active.gearMode,
            day: active.day,
          },
          target,
          keep,
        )
        if (!replacement) return 'none'
        commit((d) => {
          if (!d.gym.active) return
          d.gym.active.exercises = d.gym.active.exercises.map((e) => (e.exId === exId ? replacement : e))
        })
        return 'ok'
      } finally {
        set({ gymPlanning: false })
      }
    },

    gymDrop(exId) {
      // "I don't want this one" used to just leave a hole in the session — you
      // asked for 30 minutes and quietly got 25. The offline planner knows what
      // the rest of the session is working, so it fills the slot on the spot:
      // same body area where it can, never something already on the list.
      const { data, gymCatalog } = get()
      const active = data.gym.active
      const target = active?.exercises.find((e) => e.exId === exId)
      if (!active || !target) return 'dropped'
      const keep = active.exercises.filter((e) => e.exId !== exId)

      // A block session — and an exercise snack (§18ab) — is a fixed list.
      // "I haven't got time for this one" must not quietly become "here's a
      // different exercise": that is the behaviour the block replaced, and a
      // push-up snack that hands you a lateral raise is not a push-up snack.
      // The slot simply closes for today.
      if (isFixedSession(active)) {
        commit((d) => {
          if (d.gym.active) d.gym.active.exercises = d.gym.active.exercises.filter((e) => e.exId !== exId)
        })
        return 'dropped'
      }

      const replacement = pickReplacement(
        {
          catalog: gymCatalog,
          gym: data.gym,
          minutes: active.minutes,
          mood: active.mood,
          gearMode: active.gearMode,
          day: active.day,
          exclude: keep.map((k) => k.exId),
        },
        target,
        keep,
      )

      commit((d) => {
        if (!d.gym.active) return
        d.gym.active.exercises = replacement
          ? d.gym.active.exercises.map((e) =>
              e.exId === exId ? { ...replacement, why: `swapped in offline for ${target.name}` } : e,
            )
          : d.gym.active.exercises.filter((e) => e.exId !== exId)
      })
      return replacement ? 'swapped' : 'dropped'
    },

    gymReorder(exId, dir) {
      // Order is yours before you commit: the planner's sequence is a suggestion,
      // and "I want to squat first today" shouldn't cost you the whole session.
      // Block sessions reorder too — the list is still the same list (§18m); only
      // swapping something out is off the table.
      commit((d) => {
        const list = d.gym.active?.exercises
        if (!list) return
        const i = list.findIndex((e) => e.exId === exId)
        const to = i + dir
        if (i < 0 || to < 0 || to >= list.length) return
        ;[list[i], list[to]] = [list[to], list[i]]
      })
    },

    gymReplace(exId) {
      const { data, gymCatalog } = get()
      const active = data.gym.active
      const target = active?.exercises.find((e) => e.exId === exId)
      if (!active || !target) return 'none'
      const keep = active.exercises.filter((e) => e.exId !== exId)

      const replacement = pickReplacement(
        {
          catalog: gymCatalog,
          gym: data.gym,
          minutes: active.minutes,
          mood: active.mood,
          gearMode: active.gearMode,
          day: active.day,
          exclude: keep.map((k) => k.exId),
        },
        target,
        keep,
      )
      if (!replacement) return 'none'

      // Inside a block — or a snack — the SLOT is the prescription, not the
      // movement (§18m): a three-set slot stays three sets whoever fills it, so
      // swapping the exercise can never quietly hand you less work than the
      // programme asked for.
      const fitted =
        isFixedSession(active) && target.plan.reps.length !== replacement.plan.reps.length
          ? (() => {
              const n = target.plan.reps.length
              const at = <T,>(list: T[] | undefined, i: number) => list?.[Math.min(i, list.length - 1)]
              const reps = Array.from({ length: n }, (_, i) => at(replacement.plan.reps, i) ?? replacement.plan.reps[0])
              const weights = replacement.plan.weights
                ? Array.from({ length: n }, (_, i) => at(replacement.plan.weights, i) as number)
                : undefined
              return { ...replacement, plan: { ...replacement.plan, reps, weights }, quality: target.quality }
            })()
          : replacement

      commit((d) => {
        if (!d.gym.active) return
        d.gym.active.exercises = d.gym.active.exercises.map((e) =>
          e.exId === exId ? { ...fitted, why: `swapped in for ${target.name} — same job, different movement` } : e,
        )
      })
      return 'swapped'
    },

    gymDeleteExercise(exId) {
      // Gone for good, for the whole crew. A starter exercise lives in the code
      // and can't be filtered out of the catalog, so it is stored back as a
      // retired override — same effect everywhere: the planner never offers it.
      const c: GymCatalog = get().gymCatalog ?? { equipment: [], exercises: [] }
      const isStarter = STARTER_EXERCISES.some((s) => s.id === exId)
      const def = exerciseById(c, exId)
      let exercises: ExerciseDef[]
      if (!isStarter) exercises = c.exercises.filter((x) => x.id !== exId)
      else if (c.exercises.some((x) => x.id === exId))
        exercises = c.exercises.map((x) => (x.id === exId ? { ...x, retired: true } : x))
      else if (def) exercises = [...c.exercises, { ...def, retired: true }]
      else exercises = c.exercises
      get().gymSaveCatalog({ ...c, exercises })
      commit((d) => {
        if (d.gym.active) d.gym.active.exercises = d.gym.active.exercises.filter((e) => e.exId !== exId)
      })
    },

    gymDiscard() {
      commit((d) => {
        d.gym.active = null
      })
    },

    gymStart() {
      commit((d) => {
        if (!d.gym.active) return
        d.gym.active.status = 'running'
        d.gym.active.startedAt = new Date().toISOString()
      })
    },

    gymLogSet(exId, reps, weight, sec, sides) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const s = d.gym.active
        const se = s?.exercises.find((e) => e.exId === exId)
        if (!s || !se || reps <= 0) return
        // the plan for THIS set — the target the report grades this set against.
        // Extra sets beyond the plan reuse the last prescribed one.
        const planned = se.plan.reps[Math.min(se.sets.length, se.plan.reps.length - 1)] ?? reps
        const base: LoggedSet = { reps }
        if (weight != null && weight > 0) base.weight = weight
        if (sec != null && sec > 0) base.sec = Math.round(sec)
        if (sides && sides.length > 1) base.sides = sides.map((n) => Math.round(n))
        se.sets.push(base)
        se.skipped = false
        if (base.sec != null) {
          s.workSec = (s.workSec ?? 0) + base.sec
          s.workTargetSec = (s.workTargetSec ?? 0) + plannedSetSeconds(se, planned)
        }
      })
    },

    gymUndoSet(exId) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const s = d.gym.active
        const se = s?.exercises.find((e) => e.exId === exId)
        if (!s || !se) return
        const planned = se.plan.reps[Math.min(se.sets.length - 1, se.plan.reps.length - 1)]
        const gone = se.sets.pop()
        if (gone?.sec != null) {
          s.workSec = Math.max(0, (s.workSec ?? 0) - gone.sec)
          s.workTargetSec = Math.max(0, (s.workTargetSec ?? 0) - plannedSetSeconds(se, planned ?? gone.reps))
        }
      })
    },

    gymArmWarmup(exId, band, reps) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const se = d.gym.active?.exercises.find((e) => e.exId === exId)
        if (!se) return
        se.warmup = { band, reps }
        // the band is remembered on the exercise, not on the session: the point
        // is that next time it is already chosen
        const mem = d.gym.ex[exId] ?? { timesDone: 0, totalReps: 0 }
        mem.warmupBand = band
        d.gym.ex[exId] = mem
      })
    },

    gymLogWarmup(exId, done) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const se = d.gym.active?.exercises.find((e) => e.exId === exId)
        if (!se) return
        // turning the offer down before arming it still has to be recorded, or a
        // refresh mid-exercise would ask again. `band: 0` is "no band chosen".
        if (!se.warmup) {
          if (!done) se.warmup = { band: 0, reps: 0, skipped: true }
          return
        }
        if (done) se.warmup.done = { reps: done.reps, sec: Math.round(done.sec) }
        else se.warmup.skipped = true
        // a warm-up is not work: it stays out of `sets`, out of the volume, and
        // out of the pace grade (§18c-3), which only ever reads the real sets
      })
    },

    gymLogRest(exId, seconds, targetSec) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const s = d.gym.active
        const se = s?.exercises.find((e) => e.exId === exId)
        if (!s || !se) return
        // several rests inside one exercise average out — what we want to learn
        // is "how long does THIS move take him to recover from"
        se.restSec = se.restSec ? Math.round((se.restSec + seconds) / 2) : Math.round(seconds)
        s.restTotalSec = (s.restTotalSec ?? 0) + Math.round(seconds)
        s.restTargetSec = (s.restTargetSec ?? 0) + Math.round(targetSec ?? se.plan.restSec)
      })
    },

    /**
     * May this device write to the running session right now? (§18aa)
     *
     * Enforced HERE and not on the buttons, because "the phone won't log
     * anything" has to be true of every path into the session — a stray hook,
     * a rest timer firing in a backgrounded tab, a hot-reload — not just of the
     * controls I remembered to disable.
     */
    gymMayDrive() {
      return canDrive(get().data.gym.active, deviceId())
    },

    gymClaimDrive(force) {
      const { data, activeProfileId: id } = get()
      const active = data.gym.active
      if (!active || !id) return false
      const me = deviceId()
      if (!force && !canDrive(active, me)) return false
      const driver: SessionDriver = { device: 'phone', id: me, at: new Date().toISOString() }
      // Local first so the UI is instant, then ONE field up the wire. A
      // heartbeat must not cost the whole gym object every 30 s (§18aa).
      set((st) => ({ data: { ...st.data, gym: { ...st.data.gym, active: { ...active, driver } } } }))
      fireAndForget(saveField(id, 'gym.active.driver', driver))
      return true
    },

    gymReleaseDrive() {
      const { data, activeProfileId: id } = get()
      const active = data.gym.active
      if (!active || !id || active.driver?.id !== deviceId()) return
      set((st) => ({ data: { ...st.data, gym: { ...st.data.gym, active: { ...active, driver: undefined } } } }))
      fireAndForget(saveField(id, 'gym.active.driver', null))
    },

    gymSetRestUntil(until) {
      const { data, activeProfileId: id } = get()
      const active = data.gym.active
      if (!active || !id) return
      set((st) => ({
        data: { ...st.data, gym: { ...st.data.gym, active: { ...active, restUntil: until ?? undefined } } },
      }))
      fireAndForget(saveField(id, 'gym.active.restUntil', until))
    },

    gymRateInSession(exId, rating) {
      commit((d) => {
        const se = d.gym.active?.exercises.find((e) => e.exId === exId)
        if (se) se.rating = rating
      })
    },

    gymSkip(exId) {
      if (!get().gymMayDrive()) return // the watch has the session (§18aa)
      commit((d) => {
        const se = d.gym.active?.exercises.find((e) => e.exId === exId)
        // SKIP on an exercise you have already logged sets for means "no more
        // sets of this", not "none of that happened": `skipped` is what the
        // report, the pay and the permanent memory all read as "didn't do it",
        // so setting it here would delete work that is already on the board.
        if (se && se.sets.length === 0) se.skipped = true
      })
    },

    gymFinish(rating, feedback) {
      const catalog = get().gymCatalog
      const active = get().data.gym.active
      if (!active) return { coins: 0, session: null }
      let paid = 0
      let filed: GymSession | null = null

      commit((d, events) => {
        const s = d.gym.active
        if (!s) return
        const day = s.day
        s.status = 'done'
        // A session the WATCH closed already carries the instant it really
        // ended (§18aa). Stamping `now` here would date it to whenever the
        // phone was next unlocked — an hour in a pocket would be logged as an
        // hour of training, and the Body map would keep it "just worked" the
        // whole time.
        s.finishedAt = s.finishedAt ?? new Date().toISOString()
        s.rating = rating
        s.feedback = feedback
        if (s.startedAt) s.activeSec = Math.round((Date.parse(s.finishedAt) - Date.parse(s.startedAt)) / 1000)

        let coins = 0
        let done = 0
        let prs = 0

        for (const se of s.exercises) {
          const mem = d.gym.ex[se.exId]
          const pr = isPersonalRecord(mem, se)
          se.coins = coinsForExercise(se, pr)
          coins += se.coins
          if (!se.skipped && se.sets.length > 0) {
            done += 1
            if (pr) prs += 1
          }
          // the permanent memory — this is what makes unplugging the coach possible
          d.gym.ex[se.exId] = learnFromExercise(mem, se, day)

          // rep ladders: seeded from your first honest set, then climbed; a max
          // test reseeds the whole thing from the new number.
          //
          // Only OFF-PROGRAMME sessions feed it. A block session's pull-ups —
          // and a snack's push-ups — are done under their own prescription
          // (§18d's rep ladder), and letting them advance this one means a later
          // free session starts from a rung that was never earned under these
          // rules. A movement on two ladders at once has neither of them honest.
          const def = exerciseById(catalog, se.exId)
          if (def?.ladder && !isFixedSession(s) && !se.skipped && se.sets.length > 0) {
            const best = Math.max(...se.sets.map((x) => x.reps))
            const cur = d.gym.ladders[se.exId]
            d.gym.ladders[se.exId] = cur ? advanceLadder(cur, se.ladderTest ? best : null, day) : defaultLadder(best)
          }
        }

        coins += sessionBonus(s, done)
        s.coins = coins
        paid = coins

        if (done > 0) {
          // the rotation only moves for work you actually did — an abandoned
          // session with nothing logged leaves you on the same session
          const running = d.gym.blocks.find((b) => b.id === d.gym.activeBlockId)
          if (s.blockId && running && s.blockId === running.id) {
            const n = running.sessions.length
            const at = running.sessions.findIndex((x) => x.id === s.blockSessionId)
            if (n > 0) d.gym.blockPos = (((at >= 0 ? at : d.gym.blockPos) + 1) % n + n) % n
          }
          d.gym.streak = bumpStreak(d.gym.streak, day)
          d.gym.totals.sessions += 1
          d.gym.totals.minutes += Math.round((s.activeSec ?? s.minutes * 60) / 60)
          d.gym.totals.reps += s.exercises.reduce((n, e) => n + loggedReps(e), 0)
          d.gym.totals.coins += coins
          d.economy.gems += coins
          d.economy.totalGemsEarned += coins
          d.gym.sessions = [...d.gym.sessions, s].slice(-GYM_LOG_CAP)
          events.push({
            type: 'badge',
            title: prs > 0 ? `${prs} new record${prs > 1 ? 's' : ''}!` : 'Session logged',
            emoji: prs > 0 ? '🏆' : '💪',
            description: `${done} exercise${done === 1 ? '' : 's'} · +${coins} 🪙${prs > 0 ? ' · you beat your own best' : ''}`,
          })
        }
        // a plain snapshot: the report screen outlives `gym.active`
        filed = JSON.parse(JSON.stringify(s)) as GymSession
        d.gym.active = null
      })

      return { coins: paid, session: filed }
    },

    gymAbandon() {
      const active = get().data.gym.active
      const anyWork = !!active?.exercises.some((e) => !e.skipped && e.sets.length > 0)
      // walked out having actually lifted something: keep it, pay it, learn from
      // it. Nothing logged at all: throw it away rather than pollute the history.
      if (anyWork) return get().gymFinish(undefined, 'Left early')
      commit((d) => {
        d.gym.active = null
      })
      return { coins: 0, session: null }
    },

    gymSetBrief(patch) {
      commit((d) => {
        Object.assign(d.gym.brief, patch, { updatedAt: new Date().toISOString() })
      })
    },

    gymRateExercise(exId, rating) {
      commit((d) => {
        const mem = d.gym.ex[exId] ?? { timesDone: 0, totalReps: 0 }
        if (rating) {
          mem.rating = rating
          mem.ratedAt = new Date().toISOString()
        } else {
          delete mem.rating
          delete mem.ratedAt
        }
        d.gym.ex[exId] = mem
      })
    },

    gymSetExerciseNote(exId, note) {
      commit((d) => {
        const mem = d.gym.ex[exId] ?? { timesDone: 0, totalReps: 0 }
        mem.notes = note.trim() || undefined
        d.gym.ex[exId] = mem
      })
    },

    gymSetExerciseVideo(exId, video) {
      const c: GymCatalog = get().gymCatalog ?? { equipment: [], exercises: [] }
      const def = exerciseById(c, exId)
      if (!def) return
      const next = { ...def, video: video ?? undefined }
      get().gymSaveCatalog({
        ...c,
        exercises: c.exercises.some((x) => x.id === exId)
          ? c.exercises.map((x) => (x.id === exId ? next : x))
          : [...c.exercises, next],
      })
    },

    async gymFindExerciseVideo(exId, avoid = []) {
      const def = exerciseById(get().gymCatalog, exId)
      if (!def) throw new Error('That exercise is no longer in the catalog.')
      const video = await findExerciseVideo({ ai: get().aiConfig, ex: def, avoid })
      get().gymSetExerciseVideo(exId, video)
      return video
    },

    gymSetOptions(patch) {
      commit((d) => {
        Object.assign(d.gym, patch)
      })
    },

    gymSaveCatalog(catalog) {
      set({ gymCatalog: catalog })
      fireAndForget(saveGymCatalog(catalog))
    },

    // --- essays -------------------------------------------------------------
    // The desk is a shared doc, so every action here is a write-through: the
    // writer's side and the reviewer's side are literally looking at the same
    // essay. The AI calls throw on failure and the reason is kept verbatim in
    // `essayError` — a review that didn't happen must never look like one that
    // found nothing wrong.

    async essaySuggestTopics(count, steer) {
      set({ essayBusy: 'topics', essayError: null })
      try {
        // every title ever offered, kept or binned — this is what stops it looping
        const avoid = get().essayTopics.map((t) => t.title)
        return await suggestTopics(essayCtx(), count, avoid, steer)
      } catch (e) {
        set({ essayError: essayAiError(e) })
        return []
      } finally {
        set({ essayBusy: null, essayAttempt: null })
      }
    },

    essayJudgeTopic(offer, keep, source = 'ai') {
      const { essayTopics } = get()
      if (essayTopics.some((t) => t.title.toLowerCase() === offer.title.toLowerCase())) return
      const topic: EssayTopic = {
        id: crypto.randomUUID(),
        title: offer.title,
        blurb: offer.blurb,
        subject: offer.subject,
        status: keep ? 'kept' : 'rejected',
        enabled: keep, // a kept topic is live straight away; the switch is there to take it back
        minWords: DEFAULT_MIN_WORDS,
        source,
        createdAt: new Date().toISOString(),
      }
      saveEssayDesk({ topics: [...essayTopics, topic] })
    },

    /**
     * Ben asks for a topic of his own.
     *
     * It goes into the same list as everything else, so it is covered by the
     * "never offer this again" list from the moment he types it — the AI can't
     * propose an idea that is already sitting on Dad's desk. `suggested` is
     * inert: `writableTopics` ignores it, so nothing appears on his write screen
     * until the answer comes back.
     */
    essayAskTopic({ title, blurb, subject }) {
      const { essayTopics, activeProfileId } = get()
      const me = get().activeProfile()
      if (!activeProfileId || !me) return 'Sign in first.'
      const clean = title.trim().slice(0, 120)
      if (!clean) return 'Give your idea a title.'
      if (titleTaken(essayTopics, clean)) return 'That one is already on the list.'
      const room = canSuggestTopic(essayTopics, activeProfileId)
      if (!room.ok) return room.why
      const topic: EssayTopic = {
        id: crypto.randomUUID(),
        title: clean,
        blurb: blurb.trim().slice(0, 240),
        subject: subject.trim().slice(0, 40) || 'My idea',
        status: 'suggested',
        enabled: false,
        minWords: DEFAULT_MIN_WORDS,
        source: 'kid',
        createdAt: new Date().toISOString(),
        suggestedById: activeProfileId,
        suggestedByName: me.name,
      }
      saveEssayDesk({ topics: [...essayTopics, topic] })
      return ''
    },

    /**
     * The parent's answer. Approved joins the normal flow exactly as if Diogo
     * had written the topic himself — kept, enabled, same word target, same
     * everything. Turned down keeps it as a rejection, so the AI is told never
     * to offer it either.
     */
    essayDecideTopic(topicId, approve) {
      const now = new Date().toISOString()
      saveEssayDesk({
        topics: get().essayTopics.map((t) =>
          t.id === topicId
            ? { ...t, status: approve ? ('kept' as const) : ('rejected' as const), enabled: approve, decidedAt: now }
            : t,
        ),
      })
    },

    essayMarkTopicSeen(topicId) {
      saveEssayDesk({
        topics: get().essayTopics.map((t) => (t.id === topicId ? { ...t, seenAt: new Date().toISOString() } : t)),
      })
    },

    essaySetTopicEnabled(topicId, enabled) {
      saveEssayDesk({ topics: get().essayTopics.map((t) => (t.id === topicId ? { ...t, enabled } : t)) })
    },

    essaySetTopicWords(topicId, minWords) {
      const target = Math.max(30, Math.min(600, Math.round(minWords)))
      saveEssayDesk({ topics: get().essayTopics.map((t) => (t.id === topicId ? { ...t, minWords: target } : t)) })
    },

    essayDeleteTopic(topicId) {
      // Dropped from the list but NOT forgotten: it stays as a rejection so the
      // AI is still told never to offer it again.
      saveEssayDesk({
        topics: get().essayTopics.map((t) => (t.id === topicId ? { ...t, status: 'rejected' as const, enabled: false } : t)),
      })
    },

    essayStart(topicId) {
      const { essayTopics, essays, activeProfileId } = get()
      const topic = essayTopics.find((t) => t.id === topicId)
      const me = get().activeProfile()
      if (!topic || !activeProfileId || !me) return null
      // one draft per topic per writer — reopening picks up where he left off
      const existing = essays.find((e) => e.topicId === topicId && e.authorId === activeProfileId && e.status === 'writing')
      if (existing) return existing.id
      const essay = newEssay(topic, activeProfileId, me.name)
      saveEssayDesk({ essays: [...essays, essay] })
      return essay.id
    },

    essaySaveDraft(essayId, patch) {
      patchEssay(essayId, (e) => {
        if (patch.title !== undefined) e.title = patch.title.slice(0, 120)
        if (patch.paragraphs) e.paragraphs = patch.paragraphs.map((p) => p.slice(0, 4000))
        return e
      })
    },

    essaySubmit(essayId) {
      // Free and instant: the mechanical rules get their say on every hand-in,
      // so the desk always opens onto a complete list.
      get().essayProofread(essayId)
      const now = new Date().toISOString()
      patchEssay(essayId, (e) => {
        e.round += 1
        e.status = 'submitted'
        e.submittedAt = now
        // the snapshot is what the next round's fix-check compares against
        e.versions = [...e.versions, { round: e.round, title: e.title, paragraphs: [...e.paragraphs], at: now }]
        return e
      })
    },

    async essayAiReview(essayId) {
      const essay = get().essays.find((e) => e.id === essayId)
      if (!essay) return
      const topic = get().essayTopics.find((t) => t.id === essay.topicId)
      set({ essayBusy: 'review', essayError: null })
      try {
        const drafts = await reviewEssay(essayCtx(), essay, topic?.blurb ?? '')
        // Every word it caught joins the bank, right now — a word he misspelled
        // once is a word he'll misspell again, and this list is the only
        // spelling list that is actually about him.
        absorbWords(
          essayId,
          essay.authorId,
          drafts
            .filter((d) => d.issue === 'spelling' && d.correct)
            .map((d) => ({ typed: d.quote ?? d.correct!, correct: d.correct!, options: d.options ?? [] })),
        )
        patchEssay(essayId, (e) => {
          e.comments = [
            ...e.comments,
            ...drafts.map((d: DraftComment) => ({
              ...d,
              id: crypto.randomUUID(),
              round: e.round,
              source: 'ai' as const,
              // praise is not a chore: it shows up and settles itself
              status: (d.issue === 'praise' ? 'fixed' : 'open') as EssayComment['status'],
            })),
          ]
          return e
        })
      } catch (e) {
        set({ essayError: essayAiError(e) })
      } finally {
        set({ essayBusy: null, essayAttempt: null })
      }
    },

    async essayAiCheckFixes(essayId) {
      await runFixCheck(essayId)
    },

    /**
     * The writer's own send button.
     *
     * Two gates, cheapest first. **The app's own rules go before everything** —
     * a missing capital is not worth a minute of a model's time or a trip to
     * Dad's desk, so it comes straight back to him, instantly and for free, with
     * the word "review" carefully not used. Only once the rules are clean does
     * round 2 onwards spend an AI call on the spelling, and a failed check locks
     * the button for five minutes so "send" can't be used as a spellchecker.
     */
    async essaySubmitChecked(essayId) {
      const before = get().essays.find((e) => e.id === essayId)
      if (!before) return 'sent'

      // Gate one: the rules that have right answers. Free, instant, offline, and
      // it runs on every hand-in including the very first — nothing goes to a
      // person or a model while one of these is open.
      get().essayAutoResolve(essayId)
      get().essayProofread(essayId)
      const ruled = get().essays.find((e) => e.id === essayId)
      if (ruled && openRuleNotes(ruled).length > 0) return 'rules'

      // The first hand-in has nothing to check against, and a draft with no
      // notes left open on it is just a draft. The free pass above has already
      // closed anything he visibly fixed, so most rounds end right here — no AI
      // call, no credits, no waiting.
      const settled = ruled ?? before
      if (settled.round === 0 || openComments(settled).length === 0) {
        get().essaySubmit(essayId)
        return 'sent'
      }

      if (openSpelling(settled).length === 0) {
        get().essaySubmit(essayId)
        return 'sent'
      }
      if (resendWaitMs(before) > 0) return 'wait'

      set({ essayCheck: null })
      const ok = await runFixCheck(essayId)
      // The check itself is what costs money, so the clock starts whether it
      // passed or failed.
      patchEssay(essayId, (e) => {
        e.lastCheckAt = new Date().toISOString()
        return e
      })
      if (!ok) return 'failed' // the AI never answered; the error banner says why

      const after = get().essays.find((e) => e.id === essayId)
      const stillWrong = after ? openSpelling(after).length : 0
      if (stillWrong > 0) {
        set({ essayCheck: { ok: false, stillWrong } })
        return 'spelling'
      }
      set({ essayCheck: { ok: true, stillWrong: 0 } })
      get().essaySubmit(essayId)
      return 'sent'
    },

    essayClearCheck() {
      set({ essayCheck: null })
    },

    essaySetDeskEssay(essayId) {
      set({ essayDeskId: essayId })
    },

    essayProofread(essayId) {
      const essay = get().essays.find((e) => e.id === essayId)
      if (!essay) return
      const next = syncRuleNotes(essay, Math.max(1, essay.round))
      if (!next) return // the rules say exactly what the list already says
      patchEssay(essayId, (e) => {
        e.comments = next
        return e
      })
    },

    essayAutoResolve(essayId) {
      const essay = get().essays.find((e) => e.id === essayId)
      if (!essay) return
      const resolved = autoResolve(essay)
      if (!resolved) return // nothing moved — don't write for the sake of writing
      patchEssay(essayId, (e) => {
        e.comments = resolved
        return e
      })
    },

    essayAddComment(essayId, c) {
      patchEssay(essayId, (e) => {
        e.comments = [
          ...e.comments,
          { ...c, id: crypto.randomUUID(), round: e.round, source: 'parent', status: c.issue === 'praise' ? 'fixed' : 'open' },
        ]
        return e
      })
      // A word circled by hand belongs in the bank just as much as one the model
      // caught. The note only carries the wrong spelling, so the right one is
      // fetched in the background — the parent never waits for it, and a failed
      // lookup costs nothing but that one word.
      if (c.issue === 'spelling' && c.quote) void bankMarkedWord(essayId, c.quote, c.para)
    },

    essayEditComment(essayId, commentId, text) {
      patchEssay(essayId, (e) => {
        e.comments = e.comments.map((c) => (c.id === commentId ? { ...c, text: text.slice(0, 300), edited: true } : c))
        return e
      })
    },

    essayDeleteComment(essayId, commentId) {
      patchEssay(essayId, (e) => {
        const note = e.comments.find((c) => c.id === commentId)
        // A rule note can't just be deleted: the rules run again every time the
        // essay is opened, so it would be back within the second. Disagreeing
        // with one settles it for good instead.
        if (note?.rule) {
          e.comments = e.comments.map((c) =>
            c.id === commentId ? { ...c, status: 'fixed' as const, dismissed: true, resolvedAt: new Date().toISOString() } : c,
          )
          return e
        }
        e.comments = e.comments.filter((c) => c.id !== commentId)
        return e
      })
    },

    essayResolveComment(essayId, commentId, fixed) {
      patchEssay(essayId, (e) => {
        e.comments = e.comments.map((c) =>
          c.id === commentId
            ? { ...c, status: fixed ? 'fixed' : 'open', ...(fixed ? { resolvedAt: new Date().toISOString() } : {}) }
            : c,
        )
        return e
      })
    },

    essayReturn(essayId) {
      const now = new Date().toISOString()
      patchEssay(essayId, (e) => {
        e.status = 'returned'
        e.returnedAt = now
        return e
      })
    },

    async essayGrade(essayId) {
      const essay = get().essays.find((e) => e.id === essayId)
      if (!essay) return
      // Don't grade what we can't pay for: a grade with no Berries behind it is
      // worse than waiting ten seconds for the writer's world to finish loading.
      const canPay =
        essay.authorId === get().activeProfileId || (essay.authorId === KID_ID && !!get().kidData && get().kidDataFresh)
      if (!canPay) {
        set({ essayError: `${essay.authorName}’s world hasn’t loaded from the cloud yet — give it a moment and try again.` })
        return
      }
      set({ essayBusy: 'grade', essayError: null })
      try {
        const result = await gradeEssay(essayCtx(), essay)
        const coins = gradeCoins(result.grade)
        patchEssay(essayId, (e) => {
          e.status = 'graded'
          e.grade = result.grade
          e.gradeGood = result.good
          e.gradeImprove = result.improve
          e.coins = coins
          e.gradedAt = new Date().toISOString()
          // The round-by-round snapshots existed to answer "what did he change?"
          // while the loop was running. It has stopped: what's left is the final
          // essay, and every old draft is dead weight in a shared doc.
          e.versions = []
          return e
        })
        // …and the topic is spent for this writer. Stamped here rather than read
        // back off `essays[]`, which is capped: the essay eventually falls out of
        // history and the topic must not reappear on his list when it does.
        saveEssayDesk({
          topics: get().essayTopics.map((t) =>
            t.id === essay.topicId && !(t.writtenBy ?? []).includes(essay.authorId)
              ? { ...t, writtenBy: [...(t.writtenBy ?? []), essay.authorId] }
              : t,
          ),
        })
        // the Berries land in the WRITER's world, whichever side is grading
        commitFor(essay.authorId, (d) => {
          d.economy.gems += coins
          d.economy.totalGemsEarned += coins
        })
      } catch (e) {
        set({ essayError: essayAiError(e) })
      } finally {
        set({ essayBusy: null, essayAttempt: null })
      }
    },

    essayMarkSeen(essayId) {
      patchEssay(essayId, (e) => {
        e.seenAt = new Date().toISOString()
        return e
      })
    },

    essayDelete(essayId) {
      saveEssayDesk({ essays: get().essays.filter((e) => e.id !== essayId) })
    },

    essayClearError() {
      set({ essayError: null })
    },

    /**
     * Bank one sitting of the word test.
     *
     * Practice changes nothing but the counters. A FINAL test can mark a word
     * mastered — the first time he picks it correctly there, and only then, it
     * pays. That is what lets the test be retaken forever without turning into
     * a Berry tap: the second correct answer for a word is worth zero.
     */
    essayFinishWordTest(results, final) {
      const now = new Date().toISOString()
      let coins = 0
      const words = get().essayWords.map((w) => {
        const r = results.find((x) => x.wordId === w.id)
        if (!r) return w
        const next: EssayWord = { ...w, asked: w.asked + 1, right: w.right + (r.right ? 1 : 0) }
        if (final && r.right && !w.masteredAt) {
          next.masteredAt = now
          coins += WORD_COIN
        }
        return next
      })

      const patch: Partial<EssayDesk> = { words }
      if (final) {
        patch.wordTests = [
          ...get().essayWordTests,
          {
            id: crypto.randomUUID(),
            at: now,
            total: results.length,
            right: results.filter((r) => r.right).length,
            coins,
          },
        ]
      }
      saveEssayDesk(patch)

      if (coins > 0) {
        commit((d) => {
          d.economy.gems += coins
          d.economy.totalGemsEarned += coins
        })
      }
      return coins
    },

    essayDeleteWord(wordId) {
      saveEssayDesk({ words: get().essayWords.filter((w) => w.id !== wordId) })
    },

    setAiConfig(patch) {
      const next = { ...(get().aiConfig ?? {}), ...patch }
      set({ aiConfig: next })
      fireAndForget(saveAiConfig(next))
    },
  })
})
