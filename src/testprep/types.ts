// 🎒 Test Prep (§27) — one real school test, reviewed in under an hour.
//
// A pack is everything one test needs: the lesson (a short walk of "stops",
// each a few lines, photos and at most one short video) and the quiz that
// follows it. Every line is data, so the screen can read any of it aloud.

/** A photo shipped in `public/lessons/<pack>/`, already shrunk (CLAUDE.md). */
export interface TpPhoto {
  src: string
  /** Shown under the photo and read aloud with the page. */
  caption: string
  /** Who took it and the licence — they are Wikimedia Commons photos. */
  credit: string
  /** A tall picture (a portrait, a drawing): shown whole, never cropped. */
  whole?: boolean
}

/** A short YouTube video, played in the locked St. Eugene player (§24g). */
export interface TpVideo {
  youtube: string
  title: string
  by: string
  seconds: number
  /** One thing to listen for, pinned above the frame. */
  watchFor: string
}

/** The drawings the screen knows how to make (`TpDiagram.tsx`). No files. */
export type TpDiagramId =
  | 'parts' // living ⇄ non-living
  | 'chain' // sun → producer → consumer → decomposer
  | 'sort' // tap: biotic or abiotic?
  | 'layers' // the four rainforest layers
  | 'zones' // a mountain's zones, colder going up
  | 'compare' // the eight ecosystems by temperature and rain
  | 'capacity' // the S-curve and the overshoot
  | 'cycle' // matter going round
  | 'water' // the water cycle
  | 'pyramid' // king → seigneurs → habitants
  | 'strips' // a seigneury from above: long strips off the river
  | 'deal' // what the seigneur gives, what the habitant owes
  | 'duties' // tap: the seigneur's job or the habitant's?
  | 'chart' // the habitants and the Haudenosaunee, row by row
  | 'venn' // what they shared, what only one of them did
  | 'problems' // the worksheet's 8 problems, A to H: tap one to go to it
  | 'acidrain' // each problem as cause → effect, ending in its worksheet fix…
  | 'sediment'
  | 'pumping'
  | 'bloom'
  | 'flood'
  | 'invader'
  | 'waste'
  | 'miles'
  | 'aquifer' // the ground cut open: a well down to the groundwater
  | 'fixes' // tap: which problem does each worksheet solution solve?

/** One ecosystem's ID card: the same five rows every time, so they compare. */
export interface TpFacts {
  temp: string
  /** Rain for the land ones; the water itself for the river and the reef. */
  water: string
  plants: string
  animals: string
  where: string
}

/** Two ways of life side by side, one topic at a time (a comparison chart row). */
export interface TpVersus {
  left: { name: string; items: string[] }
  right: { name: string; items: string[] }
}

export interface TpStop {
  id: string
  emoji: string
  title: string
  /** Which section of the walk it sits in. */
  part: string
  /** Big photo first, then the small ones. */
  photos: TpPhoto[]
  /** Short lines, one idea each. Every one has its own 🔊. */
  lines: string[]
  facts?: TpFacts
  vs?: TpVersus
  diagrams?: TpDiagramId[]
  video?: TpVideo
  /** The one sentence to walk into the test with. */
  remember: string
}

export interface TpQuestion {
  id: string
  /** The stop that teaches it — "study this again" goes there. */
  stop: string
  /** A crewmate from `public/stickers/`, the person in the scene. */
  who: string
  q: string
  /** The right answer is always options[0]; the screen shuffles them. */
  options: [string, string, string]
  why: string
}

export interface TpPack {
  /** Storage key (progress, attempts). Never renamed once he has used it. */
  id: string
  /** Its pages: /testprep/<tab> (the lesson) and /testprep/<tab>-quiz. */
  tab: string
  title: string
  subject: string
  emoji: string
  /** One line under the title on the lesson's map. */
  blurb: string
  stops: TpStop[]
  quiz: TpQuestion[]
}
