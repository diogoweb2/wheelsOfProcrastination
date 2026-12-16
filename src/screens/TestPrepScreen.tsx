// 🎒 Test Prep (§27) — one real test, reviewed in under an hour, then quizzed.
//
// Two pages per test, each its own URL: /testprep/<tab> (the walk) and
// /testprep/<tab>-quiz (the 20 questions) — /testprep/history, /testprep/science. It is not St. Eugene (§24): nothing here is sealed, paced or
// planned. It is a single pass over a single test's topics, shaped for him —
// one stop on screen at a time, every line read aloud, a real photo on every
// stop, a short video on most, and a time estimate that says exactly how long
// is left.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { useStore } from '../store/useStore'
import { KID_ID, PARENT_ID } from '../store/storage'
import { sfx } from '../audio'
import { canSpeak, speak, stopSpeaking } from '../lib/speak'
import { track } from '../lib/usage'
import { SeVideoBlock } from '../components/steugene/SeVideoBlock'
import { TpDiagram } from '../components/testprep/TpDiagram'
import { DIAGRAM_SAY } from '../testprep/diagramSay'
import { CREW } from '../testprep/crew'
import { ECOSYSTEMS } from '../testprep/ecosystems'
import { HUMAN_ACTIVITY } from '../testprep/humanactivity'
import { NEW_FRANCE } from '../testprep/newfrance'
import {
  logTpAttempt,
  saveTpProgress,
  subscribeTestPrep,
  type TpAttempt,
  type TpDoc,
  type TpProgress,
} from '../testprep/cloud'
import type { TpPack, TpPhoto, TpQuestion, TpStop } from '../testprep/types'

/**
 * Every test, newest first: /testprep opens on the first. The next test is a
 * new pack file, a line here, and its two tabs in registry.ts.
 */
const PACKS: TpPack[] = [HUMAN_ACTIVITY, NEW_FRANCE, ECOSYSTEMS]
/** The test on screen, for every part of the page below the tabs. */
const PackCtx = createContext<TpPack>(PACKS[0])
const usePack = () => useContext(PackCtx)
/** A touch slower than talking speed: he is listening AND looking. */
const RATE = 0.95

// --- time, honestly ------------------------------------------------------------

/** Words he hears on a stop, at ~2.3 words a second, plus looking at the pictures. */
function stopSeconds(s: TpStop): number {
  const vs = s.vs ? [...s.vs.left.items, ...s.vs.right.items] : []
  const words = [s.title, ...s.lines, ...(s.facts ? Object.values(s.facts) : []), ...vs, s.remember]
    .join(' ')
    .split(/\s+/).length
  return words / 2.3 + 15 + (s.diagrams?.length ?? 0) * 20 + (s.video?.seconds ?? 0)
}
const mins = (seconds: number) => Math.max(1, Math.round(seconds / 60))

// --- what this device remembers ---------------------------------------------------

function readJson<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode: progress just will not survive a reload */
  }
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])]

/**
 * Which stops he has finished and which videos played to the end. Kept on the
 * device (instant) and mirrored to `app/testPrep` (so Dad can see it, and so a
 * second device picks up where the first left off).
 */
function useProgress(profileId: string, packId: string) {
  const key = `tp.${profileId}.${packId}.progress`
  const [p, setP] = useState<TpProgress>(() => readJson(key, { done: [], watched: [] }))
  const merged = useRef(false)

  // Pull the cloud copy in once: what any device has done counts here too.
  useEffect(() => {
    merged.current = false
    return subscribeTestPrep((d) => {
      if (merged.current) return
      merged.current = true
      const cloud = d.progress?.[profileId]?.[packId]
      if (cloud) setP((mine) => ({ done: union(mine.done, cloud.done ?? []), watched: union(mine.watched, cloud.watched ?? []) }))
    })
  }, [profileId, packId])

  // Push every change, a beat later so a burst of taps is one write.
  const first = useRef(true)
  useEffect(() => {
    writeJson(key, p)
    if (first.current) {
      first.current = false
      return
    }
    const t = setTimeout(() => void saveTpProgress(profileId, packId, p).catch(() => {}), 1200)
    return () => clearTimeout(t)
  }, [key, p, profileId, packId])

  const markDone = useCallback((id: string) => setP((x) => (x.done.includes(id) ? x : { ...x, done: [...x.done, id] })), [])
  const markWatched = useCallback(
    (yt: string) => setP((x) => (x.watched.includes(yt) ? x : { ...x, watched: [...x.watched, yt] })),
    [],
  )
  return { progress: p, markDone, markWatched }
}

/** Dad's view of the shared doc, live. */
function useTestPrepDoc(): TpDoc {
  const [d, setD] = useState<TpDoc>({})
  useEffect(() => subscribeTestPrep(setD), [])
  return d
}

// --- reading aloud ---------------------------------------------------------------

/**
 * Reads a list of texts one after another and says which one is being read,
 * so the screen can light it up — he follows the words with his eyes while
 * the voice carries them. Any new play (or a 🔊 tap) cancels the old one.
 */
function useReader() {
  const [current, setCurrent] = useState<number | null>(null)
  const run = useRef(0)

  const stop = useCallback(() => {
    run.current++
    setCurrent(null)
    stopSpeaking()
  }, [])

  const play = useCallback((items: string[], from = 0, single = false) => {
    const id = ++run.current
    const step = (i: number) => {
      if (run.current !== id) return
      if (i >= items.length || (single && i > from)) {
        setCurrent(null)
        return
      }
      setCurrent(i)
      speak(items[i], RATE, () => {
        if (run.current === id) window.setTimeout(() => step(i + 1), 250)
      })
    }
    step(from)
  }, [])

  useEffect(
    () => () => {
      run.current++
      stopSpeaking()
    },
    [],
  )
  return { current, play, stop }
}

function Say({ onClick, label = 'Read this out loud' }: { onClick: () => void; label?: string }) {
  if (!canSpeak()) return null
  return (
    <button
      className="tp-say"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={label}
      title={label}
    >
      🔊
    </button>
  )
}

const AUTO_KEY = 'tp.autoread'

// --- the screen -----------------------------------------------------------------

export function TestPrepScreen({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  const pack = PACKS.find((p) => tab === p.tab || tab === `${p.tab}-quiz`) ?? PACKS[0]
  // Keyed by the test: switching tests starts that test's page fresh.
  return (
    <PackCtx.Provider value={pack}>
      <PackScreen key={pack.id} quiz={tab === `${pack.tab}-quiz`} setTab={setTab} />
    </PackCtx.Provider>
  )
}

function PackScreen({ quiz, setTab }: { quiz: boolean; setTab: (t: string) => void }) {
  const PACK = usePack()
  const { activeProfileId } = useStore()
  const me = activeProfileId ?? 'anon'
  const admin = me === PARENT_ID
  const { progress, markDone, markWatched } = useProgress(me, PACK.id)
  // Which stop is open: null is the map. Kept here, above both tabs, so a
  // missed quiz question can send him straight to the stop that teaches it.
  const [at, setAt] = useState<number | null>(() => readJson(`tp.${me}.${PACK.id}.at`, null as number | null))
  useEffect(() => writeJson(`tp.${me}.${PACK.id}.at`, at), [me, PACK.id, at])

  const study = (stopId: string) => {
    const i = PACK.stops.findIndex((s) => s.id === stopId)
    setAt(i >= 0 ? i : null)
    setTab(PACK.tab)
  }

  return (
    <div className="screen tp">
      {quiz ? (
        <Quiz me={me} admin={admin} progress={progress} onStudy={study} onLesson={() => setTab(PACK.tab)} />
      ) : at === null || !PACK.stops[at] ? (
        <LessonMap admin={admin} progress={progress} onOpen={setAt} onQuiz={() => setTab(`${PACK.tab}-quiz`)} />
      ) : (
        <StopView
          key={PACK.stops[at].id}
          index={at}
          progress={progress}
          onWatched={markWatched}
          onMap={() => setAt(null)}
          onGo={(i) => {
            sfx.click()
            setAt(i)
          }}
          onNext={() => {
            markDone(PACK.stops[at].id)
            sfx.gem()
            if (at + 1 < PACK.stops.length) setAt(at + 1)
            else {
              setAt(null)
              setTab(`${PACK.tab}-quiz`)
            }
          }}
        />
      )}
    </div>
  )
}

// --- the lesson: the map -----------------------------------------------------------

function LessonMap({
  admin,
  progress,
  onOpen,
  onQuiz,
}: {
  admin: boolean
  progress: TpProgress
  onOpen: (i: number) => void
  onQuiz: () => void
}) {
  const PACK = usePack()
  const done = new Set(progress.done)
  const total = PACK.stops.reduce((n, s) => n + stopSeconds(s), 0)
  const left = PACK.stops.filter((s) => !done.has(s.id)).reduce((n, s) => n + stopSeconds(s), 0)
  const next = PACK.stops.findIndex((s) => !done.has(s.id))
  const all = next === -1
  const parts = [...new Set(PACK.stops.map((s) => s.part))]

  return (
    <>
      <div className="tp-hero">
        <span className="tp-hero__emoji" aria-hidden>
          {PACK.emoji}
        </span>
        <div>
          <div className="h1" style={{ marginBottom: 0 }}>
            {PACK.title}
          </div>
          <div className="muted">{PACK.subject} · test review</div>
        </div>
      </div>
      <p className="tp-blurb">{PACK.blurb}</p>

      {admin && <KidPanel />}

      <div className="tp-meter card">
        <div className="tp-meter__row">
          <b>
            {done.size} of {PACK.stops.length} stops
          </b>
          <span className="muted">
            {all ? 'All done! 🎉' : `about ${mins(left)} min left of ${mins(total)}`}
          </span>
        </div>
        <div className="tp-meter__bar">
          <div style={{ width: `${(done.size / PACK.stops.length) * 100}%` }} />
        </div>
        <button
          className="btn"
          style={{ marginTop: 12 }}
          onClick={() => {
            sfx.click()
            if (all) onQuiz()
            else onOpen(next)
          }}
        >
          {all ? '✅ Take the quiz' : done.size ? `▶ Continue: ${PACK.stops[next].title}` : '▶ Start'}
        </button>
      </div>

      {parts.map((part) => (
        <div key={part}>
          <div className="h2">{part}</div>
          <div className="tp-stops">
            {PACK.stops.map((s, i) =>
              s.part !== part ? null : (
                <button
                  key={s.id}
                  className={`tp-stoprow${done.has(s.id) ? ' is-done' : ''}${i === next ? ' is-next' : ''}`}
                  onClick={() => {
                    sfx.click()
                    onOpen(i)
                  }}
                >
                  <span className="tp-stoprow__num">{done.has(s.id) ? '✅' : i + 1}</span>
                  <span className="tp-stoprow__emoji" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="tp-stoprow__title">{s.title}</span>
                  <span className="tp-stoprow__meta">
                    {s.video && (progress.watched.includes(s.video.youtube) ? '🎬✓ ' : '🎬 ')}
                    {mins(stopSeconds(s))} min
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      ))}

      <button className="btn btn--blue" style={{ marginTop: 18 }} onClick={onQuiz}>
        ✅ The 20-question quiz
      </button>
    </>
  )
}

// --- the lesson: one stop ------------------------------------------------------------

function StopView({
  index,
  progress,
  onWatched,
  onMap,
  onGo,
  onNext,
}: {
  index: number
  progress: TpProgress
  onWatched: (youtube: string) => void
  onMap: () => void
  onGo: (i: number) => void
  onNext: () => void
}) {
  const PACK = usePack()
  const stop = PACK.stops[index]
  const last = index === PACK.stops.length - 1
  const reader = useReader()
  const [auto, setAuto] = useState(() => localStorage.getItem(AUTO_KEY) !== '0')
  const [zoom, setZoom] = useState<TpPhoto | null>(null)

  // Everything on the stop that the voice reads, in reading order. Each piece
  // of the page knows its slot here, so it can light up while it is spoken.
  const items = useMemo(() => {
    const out: string[] = [stop.title, ...stop.lines]
    if (stop.facts) {
      const f = stop.facts
      out.push(`Temperature: ${f.temp}. Water: ${f.water}. Plants: ${f.plants}. Animals: ${f.animals}. Where: ${f.where}.`)
    }
    if (stop.vs) {
      const { left, right } = stop.vs
      out.push(`${left.name}: ${left.items.join('. ')}. ${right.name}: ${right.items.join('. ')}.`)
    }
    for (const d of stop.diagrams ?? []) out.push(DIAGRAM_SAY[d])
    if (stop.video) out.push(`Video. Listen for this: ${stop.video.watchFor}`)
    out.push(`Remember: ${stop.remember}`)
    return out
  }, [stop])
  const factsAt = 1 + stop.lines.length
  const vsAt = factsAt + (stop.facts ? 1 : 0)
  const diagramsAt = vsAt + (stop.vs ? 1 : 0)
  const videoAt = diagramsAt + (stop.diagrams?.length ?? 0)
  const rememberAt = items.length - 1

  // A new stop reads itself, the way a St. Eugene card does (§24c) — unless
  // he switched that off. Leaving the stop cuts the voice.
  const { play, stop: hush } = reader
  useEffect(() => {
    window.scrollTo?.({ top: 0 })
    document.querySelector('.tp')?.scrollTo?.({ top: 0 })
    if (!auto) return
    const t = window.setTimeout(() => play(items), 450)
    return () => {
      window.clearTimeout(t)
      hush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop.id])

  const lit = (i: number) => (reader.current === i ? ' is-reading' : '')
  const sayOne = (i: number) => reader.play(items, i, true)
  const photoOf = (id: string) => PACK.stops.find((s) => s.id === id)?.photos[0]?.src
  const [hero, ...more] = stop.photos

  return (
    <>
      <div className="tp-top">
        <button className="btn btn--ghost btn--small" onClick={onMap}>
          🗺️ All stops
        </button>
        <span className="tp-top__count">
          Stop {index + 1} of {PACK.stops.length}
        </span>
        {canSpeak() && (
          <button
            className="btn btn--ghost btn--small"
            onClick={() => {
              const next = !auto
              setAuto(next)
              localStorage.setItem(AUTO_KEY, next ? '1' : '0')
              if (!next) reader.stop()
            }}
            title="Read every stop out loud when it opens"
          >
            {auto ? '🔊 Auto' : '🔇 Auto'}
          </button>
        )}
      </div>
      <div className="tp-track" aria-hidden>
        <div className="tp-track__fill" style={{ width: `${((index + 1) / PACK.stops.length) * 100}%` }} />
        <span className="tp-track__ship" style={{ left: `${((index + 0.5) / PACK.stops.length) * 100}%` }}>
          ⛵
        </span>
      </div>

      <div className={`tp-title${lit(0)}`}>
        <span className="tp-title__emoji" aria-hidden>
          {stop.emoji}
        </span>
        <span className="tp-title__text">{stop.title}</span>
        {canSpeak() && (
          <button
            className={`btn btn--small ${reader.current === null ? 'btn--blue' : 'btn--red'} tp-listen`}
            onClick={() => (reader.current === null ? reader.play(items) : reader.stop())}
          >
            {reader.current === null ? '🔊 Listen' : '⏹ Stop'}
          </button>
        )}
      </div>

      {hero && (
        <figure className={`tp-photo tp-photo--hero${hero.whole ? ' tp-photo--whole' : ''}`} onClick={() => setZoom(hero)}>
          <img src={hero.src} alt={hero.caption} decoding="async" />
          <figcaption>
            <span>{hero.caption}</span>
            <Say onClick={() => reader.play([hero.caption], 0, true)} />
          </figcaption>
        </figure>
      )}

      <div className="tp-lines">
        {stop.lines.map((line, i) => (
          <p key={i} className={`tp-line${lit(1 + i)}`} onClick={() => sayOne(1 + i)}>
            <span>{line}</span>
            <Say onClick={() => sayOne(1 + i)} />
          </p>
        ))}
      </div>

      {stop.vs && (
        // One row of the comparison chart, the two sides next to each other.
        <div className={`tp-vs card${lit(vsAt)}`}>
          <div className="tp-vs__say">
            <Say onClick={() => sayOne(vsAt)} />
          </div>
          {[stop.vs.left, stop.vs.right].map((side, k) => (
            <div key={side.name} className={`tp-vs__side tp-vs__side--${k ? 'right' : 'left'}`}>
              <b>{side.name}</b>
              <ul>
                {side.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {more.length > 0 && (
        <div className={`tp-gallery tp-gallery--${Math.min(more.length, 3)}`}>
          {more.map((p) => (
            <figure key={p.src} className={`tp-photo${p.whole ? ' tp-photo--whole' : ''}`} onClick={() => setZoom(p)}>
              <img src={p.src} alt={p.caption} loading="lazy" decoding="async" />
              <figcaption>
                <span>{p.caption}</span>
                <Say onClick={() => reader.play([p.caption], 0, true)} />
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {stop.facts && (
        <div className={`tp-facts card${lit(factsAt)}`}>
          <div className="tp-facts__head">
            <b>🪪 ID card</b>
            <Say onClick={() => sayOne(factsAt)} />
          </div>
          {(
            [
              ['🌡️', 'Temperature', stop.facts.temp],
              ['💧', 'Water', stop.facts.water],
              ['🌱', 'Plants', stop.facts.plants],
              ['🐾', 'Animals', stop.facts.animals],
              ['📍', 'Where', stop.facts.where],
            ] as const
          ).map(([icon, label, value]) => (
            <div key={label} className="tp-facts__row">
              <span className="tp-facts__icon" aria-hidden>
                {icon}
              </span>
              <span className="tp-facts__label">{label}</span>
              <span className="tp-facts__value">{value}</span>
            </div>
          ))}
        </div>
      )}

      {(stop.diagrams ?? []).map((d, i) => (
        <div key={d} className={`tp-diagram card${lit(diagramsAt + i)}`}>
          <div className="tp-diagram__say">
            <Say onClick={() => sayOne(diagramsAt + i)} label="Read the drawing out loud" />
          </div>
          <TpDiagram id={d} photoOf={photoOf} onJump={(id) => onGo(PACK.stops.findIndex((s) => s.id === id))} />
        </div>
      ))}

      {stop.video && (
        // Touching the video cuts the voice: two things talking at once is
        // neither of them heard.
        <div className={`tp-video card${lit(videoAt)}`} onPointerDownCapture={() => reader.stop()}>
          <div className="tp-video__head">
            <b>🎬 Watch · {mins(stop.video.seconds)} min</b>
            {progress.watched.includes(stop.video.youtube) && <span className="tp-video__done">✅ watched</span>}
          </div>
          <SeVideoBlock
            youtube={stop.video.youtube}
            title={stop.video.title}
            by={stop.video.by}
            watchFor={stop.video.watchFor}
            free
            onFinished={(why) => {
              if (why === 'ended') {
                onWatched(stop.video!.youtube)
                sfx.gem()
              }
            }}
          />
        </div>
      )}

      <div className={`tp-remember${lit(rememberAt)}`}>
        <span className="tp-remember__tag">⭐ Remember for the test</span>
        <span className="tp-remember__text">{stop.remember}</span>
        <Say onClick={() => sayOne(rememberAt)} />
      </div>

      <div className="tp-nav">
        <button className="btn btn--ghost" disabled={index === 0} onClick={() => onGo(index - 1)}>
          ◀ Back
        </button>
        <button className="btn" onClick={onNext}>
          {last ? '🏁 Finish → quiz' : 'Next ▶'}
        </button>
      </div>

      {zoom && (
        <div className="tp-zoom" role="dialog" onClick={() => setZoom(null)}>
          <img src={zoom.src} alt={zoom.caption} />
          <p>{zoom.caption}</p>
          <small>Photo: {zoom.credit} · Wikimedia Commons</small>
        </div>
      )}
    </>
  )
}

// --- the quiz ---------------------------------------------------------------------

/** Fisher–Yates on a copy. */
function shuffled<T>(xs: T[]): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface Run {
  /** Question indices into PACK.quiz, in the order he meets them. */
  order: number[]
  /** For each question in `order`: the option index shown in each slot. */
  slots: number[][]
  i: number
  picks: (number | null)[]
  startedAt: number
}

function newRun(pack: TpPack): Run {
  const order = shuffled(pack.quiz.map((_, i) => i))
  // The right answer never sits in the same slot twice running (§24ae):
  // "it was the bottom one again" is a pattern, not a fact about tundra.
  let prev = -1
  const slots = order.map(() => {
    let s = shuffled([0, 1, 2])
    if (s.indexOf(0) === prev) s = [s[1], s[2], s[0]]
    prev = s.indexOf(0)
    return s
  })
  return { order, slots, i: 0, picks: order.map(() => null), startedAt: Date.now() }
}

const LETTERS = ['A', 'B', 'C']

function Quiz({
  me,
  admin,
  progress,
  onStudy,
  onLesson,
}: {
  me: string
  admin: boolean
  progress: TpProgress
  onStudy: (stopId: string) => void
  onLesson: () => void
}) {
  const PACK = usePack()
  const [run, setRun] = useState<Run | null>(null)
  const [finished, setFinished] = useState(false)
  const shared = useTestPrepDoc()
  const mine = (shared.attempts ?? []).filter((a) => a.profileId === me && a.pack === PACK.id)
  const best = mine.reduce((b, a) => Math.max(b, a.score), -1)

  if (run && finished) {
    return (
      <QuizDone
        run={run}
        onAgain={() => {
          sfx.click()
          setFinished(false)
          setRun(newRun(PACK))
        }}
        onStudy={onStudy}
      />
    )
  }
  if (run) {
    return (
      <QuizQuestion
        key={run.i}
        run={run}
        onPick={(slot) => setRun({ ...run, picks: run.picks.map((p, k) => (k === run.i ? slot : p)) })}
        onNext={() => {
          if (run.i + 1 < run.order.length) {
            setRun({ ...run, i: run.i + 1 })
            return
          }
          const misses = run.order.filter((_, k) => run.slots[k][run.picks[k] ?? 0] !== 0).map((qi) => PACK.quiz[qi].id)
          const score = run.order.length - misses.length
          const attempt: TpAttempt = {
            pack: PACK.id,
            profileId: me,
            at: Date.now(),
            score,
            total: run.order.length,
            misses,
            seconds: Math.round((Date.now() - run.startedAt) / 1000),
          }
          void logTpAttempt(attempt).catch(() => {})
          track('act', 'testprep-quiz', PACK.id, score)
          setFinished(true)
        }}
        onQuit={() => {
          stopSpeaking()
          setRun(null)
        }}
      />
    )
  }

  const left = PACK.stops.length - progress.done.length
  return (
    <>
      <div className="tp-hero">
        <span className="tp-hero__emoji" aria-hidden>
          ✅
        </span>
        <div>
          <div className="h1" style={{ marginBottom: 0 }}>
            {PACK.title} quiz
          </div>
          <div className="muted">{PACK.subject}</div>
        </div>
      </div>

      {admin && <KidPanel />}

      <div className="card tp-quizstart">
        <p>
          <b>{PACK.quiz.length} questions</b> · about 10 minutes · every question reads itself to you.
        </p>
        <p className="muted">Three answers each. Pick one and you find out right away, with the reason.</p>
        {best >= 0 && (
          <p className="tp-best">
            🏆 Your best: <b>{best} / {PACK.quiz.length}</b> · {mine.length} {mine.length === 1 ? 'try' : 'tries'}
          </p>
        )}
        {left > 0 && (
          <p className="tp-tip">
            Tip: {left} lesson {left === 1 ? 'stop is' : 'stops are'} still unread.{' '}
            <button className="tp-link" onClick={onLesson}>
              Open the lesson
            </button>
          </p>
        )}
        <button
          className="btn"
          onClick={() => {
            sfx.click()
            setFinished(false)
            setRun(newRun(PACK))
          }}
        >
          ▶ Start the quiz
        </button>
      </div>
    </>
  )
}

function QuizQuestion({
  run,
  onPick,
  onNext,
  onQuit,
}: {
  run: Run
  onPick: (slot: number) => void
  onNext: () => void
  onQuit: () => void
}) {
  const PACK = usePack()
  const q: TpQuestion = PACK.quiz[run.order[run.i]]
  const slots = run.slots[run.i]
  const shown = slots.map((oi) => q.options[oi])
  const rightSlot = slots.indexOf(0)
  const pick = run.picks[run.i]
  const answered = pick !== null
  const right = pick === rightSlot
  const crew = CREW[q.who]
  const stop = PACK.stops.find((s) => s.id === q.stop)
  const reader = useReader()

  const askItems = useMemo(() => [q.q, ...shown.map((o, k) => `${LETTERS[k]}. ${o}`)], [q, shown])
  const { play } = reader
  useEffect(() => {
    if (localStorage.getItem(AUTO_KEY) === '0') return
    const t = window.setTimeout(() => play(askItems), 350)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const feedback = right ? `Right! ${q.why}` : `Not quite. The answer is: ${q.options[0]}. ${q.why}`

  return (
    <>
      <div className="tp-top">
        <button className="btn btn--ghost btn--small" onClick={onQuit}>
          ✕ Quit
        </button>
        <span className="tp-top__count">
          Question {run.i + 1} of {run.order.length}
        </span>
        <span />
      </div>
      <div className="tp-dots" aria-hidden>
        {run.order.map((qi, k) => {
          const p = run.picks[k]
          const cls = p === null ? (k === run.i ? ' is-now' : '') : run.slots[k][p] === 0 ? ' is-right' : ' is-wrong'
          return <span key={qi} className={`tp-dot${cls}`} />
        })}
      </div>

      {crew && <img className="quiz-illus tp-crew" src={crew.img} alt={crew.name} />}

      <div className={`tp-q card${reader.current === 0 ? ' is-reading' : ''}`}>
        <span>{q.q}</span>
        <Say onClick={() => reader.play(askItems)} label="Read the question and answers" />
      </div>

      <div className="tp-options">
        {shown.map((o, k) => {
          const state = !answered ? '' : k === rightSlot ? ' is-right' : k === pick ? ' is-wrong' : ' is-dim'
          return (
            <button
              key={k}
              className={`tp-option${state}${reader.current === k + 1 ? ' is-reading' : ''}`}
              disabled={answered}
              onClick={() => {
                const ok = k === rightSlot
                if (ok) sfx.gem()
                else sfx.error()
                onPick(k)
                reader.play([ok ? `Right! ${q.why}` : `Not quite. The answer is: ${q.options[0]}. ${q.why}`])
              }}
            >
              <span className="tp-option__letter">{LETTERS[k]}</span>
              <span>{o}</span>
            </button>
          )
        })}
      </div>

      {answered && (
        <div className={`tp-feedback card ${right ? 'is-right' : 'is-wrong'}`}>
          <div className="tp-feedback__head">
            <b>{right ? '✅ Right!' : '❌ Not quite'}</b>
            <Say onClick={() => reader.play([feedback])} />
          </div>
          {!right && (
            <p>
              The answer is <b>{q.options[0]}</b>.
            </p>
          )}
          <p>{q.why}</p>
          {stop?.photos[0] && (
            <div className="tp-feedback__from">
              <img src={stop.photos[0].src} alt="" loading="lazy" />
              <span>
                📖 From the lesson: <b>{stop.title}</b>
              </span>
            </div>
          )}
          <button className="btn" style={{ marginTop: 12 }} onClick={onNext}>
            {run.i + 1 < run.order.length ? 'Next ▶' : '🏁 See my score'}
          </button>
        </div>
      )}
    </>
  )
}

function QuizDone({ run, onAgain, onStudy }: { run: Run; onAgain: () => void; onStudy: (stopId: string) => void }) {
  const PACK = usePack()
  const missed = run.order
    .map((qi, k) => ({ q: PACK.quiz[qi], ok: run.slots[k][run.picks[k] ?? 0] === 0 }))
    .filter((x) => !x.ok)
    .map((x) => x.q)
  const total = run.order.length
  const score = total - missed.length
  const pct = score / total
  const line =
    score === total
      ? 'Perfect! You are ready for this test. 🏆'
      : pct >= 0.85
        ? 'Excellent! Read the few you missed and you are set.'
        : pct >= 0.7
          ? 'Good! Study the stops below, then take it again.'
          : 'Keep going! Re-read the stops below and take it again.'
  const stops = [...new Set(missed.map((q) => q.stop))].map((id) => PACK.stops.find((s) => s.id === id)!).filter(Boolean)

  useEffect(() => {
    if (pct >= 0.8) {
      sfx.fanfare()
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.35 } })
    } else sfx.click()
    speak(`You got ${score} out of ${total}. ${line}`, RATE)
    return () => stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <div className="tp-score card">
        <div className="tp-score__num">
          {score}
          <small> / {total}</small>
        </div>
        <p>{line}</p>
      </div>

      {missed.length > 0 && (
        <>
          <div className="h2">Study these stops</div>
          <div className="tp-stops">
            {stops.map((s) => (
              <button key={s.id} className="tp-stoprow is-next" onClick={() => onStudy(s.id)}>
                <span className="tp-stoprow__emoji" aria-hidden>
                  {s.emoji}
                </span>
                <span className="tp-stoprow__title">{s.title}</span>
                <span className="tp-stoprow__meta">📖 open</span>
              </button>
            ))}
          </div>

          <div className="h2">The ones you missed</div>
          {missed.map((q) => (
            <div key={q.id} className="card tp-missed">
              <p className="tp-missed__q">{q.q}</p>
              <p>
                ✅ <b>{q.options[0]}</b>
              </p>
              <p className="muted">{q.why}</p>
            </div>
          ))}
        </>
      )}

      <button className="btn" style={{ marginTop: 16 }} onClick={onAgain}>
        🔁 Take it again
      </button>
    </>
  )
}

// --- Dad's panel --------------------------------------------------------------------

/** What Ben has done, read from the shared doc. Only Dad's copy draws it. */
function KidPanel() {
  const PACK = usePack()
  const d = useTestPrepDoc()
  const p = d.progress?.[KID_ID]?.[PACK.id]
  const tries = (d.attempts ?? []).filter((a) => a.profileId === KID_ID && a.pack === PACK.id).sort((a, b) => b.at - a.at)
  const videos = PACK.stops.filter((s) => s.video).length
  const when = (t: number) =>
    new Date(t).toLocaleString('en-CA', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
  const title = (qid: string) => {
    const q = PACK.quiz.find((x) => x.id === qid)
    return PACK.stops.find((s) => s.id === q?.stop)?.title ?? qid
  }

  return (
    <div className="card tp-kid">
      <div className="tp-kid__head">👀 Ben so far</div>
      <p>
        📖 Lesson: <b>{p?.done?.length ?? 0} of {PACK.stops.length}</b> stops · 🎬{' '}
        <b>
          {p?.watched?.length ?? 0} of {videos}
        </b>{' '}
        videos watched to the end
        {p?.at ? <span className="muted"> · last {when(p.at)}</span> : null}
      </p>
      {tries.length === 0 ? (
        <p className="muted">✅ Quiz: not taken yet.</p>
      ) : (
        tries.slice(0, 5).map((a) => (
          <p key={a.at} className="tp-kid__try">
            ✅ <b>{a.score}/{a.total}</b> <span className="muted">· {when(a.at)} · {mins(a.seconds)} min</span>
            {a.misses.length > 0 && (
              <small className="muted"> — missed: {[...new Set(a.misses.map(title))].join(', ')}</small>
            )}
          </p>
        ))
      )}
    </div>
  )
}
