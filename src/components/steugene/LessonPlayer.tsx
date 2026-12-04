// 🏫 St. Eugene 7 (§24d–f) — the lesson, running.
//
// One card at a time, and the card fills the screen. Everything that could be
// a second thing to look at has been taken off it: no clock, no score, no
// question counter. The only progress he can see is a ship sailing along the
// top, and the ship moves per card, not per minute, so there is nothing to
// game by sitting still.
//
// Three rules live in here and nowhere else:
//  - The clock only runs while he is doing something (§24d).
//  - A submitted answer is final (§24f). The buttons go dead the instant he
//    picks, and what follows is an explanation, not another go.
//  - That explanation is worked on a DIFFERENT number, so it teaches the move
//    rather than handing him the answer he just missed.
//  - He may ask BEFORE answering (§24p). "I don't get it yet" hands him that
//    same walk-through up front, and the answer still counts.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { useStore } from '../../store/useStore'
import { sfx } from '../../audio'
import { seFind } from '../../logic/steugene'
import { packFor } from '../../steugene/packs'
import { SE_WARM_INTRO, seAnswerShown, seAvailable, seBuildRight, seBuilt, seForFix, seTiles, seWithChecks } from '../../logic/steugeneLesson'
import { speak, stopSpeaking, canSpeak } from '../../lib/speak'
import { SeArtwork } from './SeArtwork'
import { SeCalculator } from './SeCalculator'
import { SePlanBox } from './SePlanBox'
import { SeVideoBlock } from './SeVideoBlock'
import { seTipFor } from '../../steugene/tips'
import { hasLangChoice, langAsChoice } from '../../steugene/langChoices'
import { holdFreshen } from '../../lib/fresh'
import type { SeTipPlan } from '../../steugene/tips'
import type { SeBlock, SeChoice, SeBuild, SeExplain, SeGame, SeStep } from '../../steugene/types'

/** Idle longer than this and the clock stops counting (§24d). */
const IDLE_MS = 60_000
/** How often banked seconds are written to the cloud. Not every tick. */
const FLUSH_EVERY = 60

// --- the clock ---------------------------------------------------------------

/**
 * Counts only the seconds he was actually here for.
 *
 * "Here" means: the tab is visible AND something has happened in the last
 * minute. A tap, a key, a scroll — anything. Walk off mid-lesson and the
 * minutes simply do not accrue, which is the only honest way to promise "an
 * hour of work" without putting a timer on screen for him to outlast.
 */
function useActiveClock(enabled: boolean, flush: (seconds: number) => void) {
  const last = useRef(Date.now())
  const banked = useRef(0)
  const flushRef = useRef(flush)
  flushRef.current = flush

  useEffect(() => {
    if (!enabled) return
    const touch = () => {
      last.current = Date.now()
    }
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'se-activity'] as const
    for (const e of events) window.addEventListener(e, touch, { passive: true })

    const tick = setInterval(() => {
      if (document.hidden) return
      if (Date.now() - last.current > IDLE_MS) return
      banked.current += 1
      if (banked.current >= FLUSH_EVERY) {
        flushRef.current(banked.current)
        banked.current = 0
      }
    }, 1000)

    return () => {
      for (const e of events) window.removeEventListener(e, touch)
      clearInterval(tick)
      if (banked.current) flushRef.current(banked.current)
      banked.current = 0
    }
  }, [enabled])

  /** Count the pending seconds now — called on every card change. */
  return useCallback(() => {
    if (banked.current) {
      flushRef.current(banked.current)
      banked.current = 0
    }
  }, [])
}

// --- read-aloud --------------------------------------------------------------

/** Say a card out loud when it appears, if read-aloud is on. */
function useAutoRead(text: string, on: boolean, rate: number) {
  useEffect(() => {
    if (!on || !text) return
    const t = setTimeout(() => speak(text, rate), 250) // let the card paint first
    return () => {
      clearTimeout(t)
      stopSpeaking()
    }
  }, [text, on, rate])
}

function SpeakButton({ text, rate }: { text: string; rate: number }) {
  if (!canSpeak()) return null
  return (
    <button
      className="btn btn--ghost btn--small se-speak"
      onClick={() => speak(text, rate)}
      aria-label="Read this out loud"
      title="Read this out loud"
    >
      🔊
    </button>
  )
}

// --- the player --------------------------------------------------------------

/**
 * Question ids whose answer he has already been shown once (§24f). A second
 * miss on one of these says it is wrong and nothing more — no right option
 * lit up, no `why`, no board filled in, no "→ expected" on the result card.
 */
const AnswerShown = createContext<Set<string>>(new Set())
const useAnswerShown = (id: string) => useContext(AnswerShown).has(id)

/** Said instead of the answer on a second miss. */
const ANSWER_HIDDEN = 'You have seen this one before, so the answer stays hidden this time. Ask Dad to go through it with you.'

export function LessonPlayer({ onLeave }: { onLeave: () => void }) {
  const { data, seDesk, seTick, seAdvance, seRecord, seFinish } = useStore()
  const run = data.steugene.run
  const speakOn = data.steugene.speak.on
  const rate = data.steugene.speak.rate

  const flushNow = useActiveClock(!!run, seTick)

  // A reload mid-lesson loses his place in it, so a waiting build holds off
  // until he is out of the lesson (src/lib/fresh.ts).
  useEffect(() => holdFreshen(), [])

  // Everything that could be dealt, by id — video questions on their own too,
  // which is how "mistakes to fix" deals one. Note this is NOT filtered by the
  // fix-lock: a block already in the queue stays playable even if a lock was
  // written mid-lesson.
  const byId = useMemo(() => {
    if (!run) return new Map<string, SeBlock>()
    // §24v — a review spans a whole strand, so its cards come from every pack
    // the run touched, not just `run.subtopicId`. Any other run has one.
    const subtopicIds = run.subs ? [...new Set(Object.values(run.subs))] : [run.subtopicId]
    const blocks = subtopicIds.flatMap((id) =>
      seWithChecks(seAvailable(packFor(id), seDesk.generated.filter((g) => g.subtopicId === id).flatMap((g) => g.blocks))),
    )
    // Seeded on the run (§24y): this memo recomputes whenever his data syncs,
    // and an unseeded re-shuffle moved the answer buttons mid-question.
    const map = new Map((run.fix ? blocks.map((b) => seForFix(b, run.startedAt)) : blocks).map((b) => [b.id, b]))
    // The warm-up's own title card (§24q) belongs to no pack, so it is added
    // here rather than to the bench — the bench is what gets dealt from, and
    // a top-up must never hand him the warm-up sign a second time.
    map.set(SE_WARM_INTRO.id, SE_WARM_INTRO)
    return map
    // `startedAt` identifies the run; `subs` is fixed for its whole length and
    // is deliberately NOT a dep — `commit` deep-clones his data, so depending
    // on the object would rebuild this deck about once a minute.
  }, [run?.startedAt, run?.subtopicId, run?.fix, seDesk.generated]) // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(
    () => (run ? seAnswerShown(data.steugene.locks, run.startedAt) : new Set<string>()),
    [run?.startedAt, data.steugene.locks], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const [finished, setFinished] = useState(false)
  // §24ab — asked for once, open for the rest of the lesson. Re-deciding to
  // ask on every card is the friction the plan exists to remove.
  const [planOpen, setPlanOpen] = useState(false)

  if (!run) return null
  const where = seFind(run.subtopicId)
  const block = byId.get(run.blockIds[run.pos] ?? '')
  const done = run.pos >= run.blockIds.length || !block

  const next = () => {
    flushNow()
    // Read the clock back AFTER banking the seconds this card took — `run` in
    // this closure is a render old.
    const fresh = useStore.getState().data.steugene.run ?? run
    // §24d — the CLOCK ends the lesson, at the end of a card. The queue is
    // dealt with headroom precisely so it is rarely what runs out first.
    // "Mistakes to fix" has no clock: it ends when the misses do.
    const timeUp = !fresh.fix && fresh.activeSeconds >= fresh.targetMinutes * 60
    if (timeUp || fresh.pos + 1 >= fresh.blockIds.length) {
      void confetti({ particleCount: 140, spread: 95, origin: { y: 0.5 } })
      sfx.fanfare()
      setFinished(true)
      return
    }
    seAdvance()
  }

  if (finished || done) {
    return (
      <AnswerShown.Provider value={shown}>
        <LessonResult
          onClose={() => {
            seFinish()
            onLeave()
          }}
        />
      </AnswerShown.Provider>
    )
  }

  const total = run.blockIds.length
  const sailed = Math.round(((run.pos + 1) / total) * 100)

  // §24ab — the 🧭 plan, but only where it is a help: a maths question made of
  // sentences. A review spans several packs, so the subtopic is the one this
  // card came from, not the one the run is filed under.
  const cardSub = run.subs?.[block.id] ?? run.subtopicId
  const prompt = block.kind === 'choice' || block.kind === 'build' ? block.prompt : ''
  const plan =
    prompt && seFind(cardSub)?.subject.id === 'math' ? seTipFor(prompt, cardSub) : null

  return (
    <div className="se-lesson">
      <div className="se-lesson__top">
        {/* Leaving keeps his place: the lesson stays in flight and ▶️ Carry on
            picks it up here. The clock needs nothing — it only runs while
            this player is on screen (§24d). */}
        <button
          className="btn btn--ghost btn--small"
          title="Leave — your place is kept"
          onClick={() => {
            stopSpeaking()
            onLeave()
          }}
        >
          ✕
        </button>
        <div className="se-voyage" aria-hidden>
          <div className="se-voyage__sea" />
          <div className="se-voyage__ship" style={{ left: `calc(${sailed}% - 14px)` }}>
            ⛵
          </div>
        </div>
        <SpeakToggle />
      </div>

      <div className="se-lesson__where muted">
        {run.review ? (
          <>
            {run.custom ? '🎛️' : '🔁'}{' '}
            {run.custom && (run.strands?.length ?? 1) > 1
              ? `${run.strands?.length} chapters`
              : seFind(run.subs?.[block.id] ?? run.subtopicId)?.strand.title}{' '}
            — review · {seFind(run.subs?.[block.id] ?? run.subtopicId)?.subtopic.title}
          </>
        ) : run.test ? (
          /* 📝 §24ad — the paper is the thing. "Math test 2 — mistakes to
             fix" is both wrong (two of these he never attempted) and unkind. */
          <>📝 {where?.subtopic.title} — putting it right</>
        ) : (
          <>
            {where?.subject.emoji} {where?.subtopic.title}
            {run.fix && ' — mistakes to fix'}
          </>
        )}
      </div>

      <AnswerShown.Provider value={shown}>
      <div key={block.id} className="se-card-in">
        {block.kind === 'explain' && <ExplainCard block={block} speakOn={speakOn} rate={rate} onNext={next} />}
        {block.kind === 'choice' && (
          <ChoiceCard
            block={block}
            speakOn={speakOn}
            rate={rate}
            plan={plan}
            planOpen={planOpen}
            onPlan={() => setPlanOpen(true)}
            onNext={next}
            onRecord={seRecord}
          />
        )}
        {block.kind === 'build' && hasLangChoice(block.id) && (
          <LangChoiceCard
            block={block}
            speakOn={speakOn}
            rate={rate}
            plan={plan}
            planOpen={planOpen}
            onPlan={() => setPlanOpen(true)}
            onNext={next}
            onRecord={seRecord}
          />
        )}
        {block.kind === 'build' && !hasLangChoice(block.id) && (
          <BuildCard
            block={block}
            speakOn={speakOn}
            rate={rate}
            plan={plan}
            planOpen={planOpen}
            onPlan={() => setPlanOpen(true)}
            onNext={next}
            onRecord={seRecord}
          />
        )}
        {block.kind === 'game' && (
          <GameCard block={block} speakOn={speakOn} rate={rate} onNext={next} onRecord={seRecord} />
        )}
        {block.kind === 'video' && (
          <VideoCard block={block} speakOn={speakOn} rate={rate} onNext={next} onRecord={seRecord} />
        )}
      </div>
      </AnswerShown.Provider>

      {/* §24o — maths only. Nothing in History is helped by a keypad, and an
          extra thing on the screen is a cost whenever it is not a help. */}
      {where?.subject.id === 'math' && <SeCalculator />}
    </div>
  )
}

function SpeakToggle() {
  const { data, seSetSpeak } = useStore()
  if (!canSpeak()) return null
  const on = data.steugene.speak.on
  return (
    <button
      className={`btn btn--small ${on ? 'btn--blue' : 'btn--ghost'}`}
      onClick={() => {
        sfx.click()
        stopSpeaking()
        seSetSpeak(!on)
      }}
      title={on ? 'Reading out loud' : 'Silent'}
    >
      {on ? '🔊' : '🔇'}
    </button>
  )
}

// --- explain -----------------------------------------------------------------

function ExplainCard({
  block,
  speakOn,
  rate,
  onNext,
}: {
  block: SeExplain
  speakOn: boolean
  rate: number
  onNext: () => void
}) {
  const spoken = `${block.title}. ${block.lines.join(' ')}${block.callout ? ` ${block.callout.text}` : ''}`
  useAutoRead(spoken, speakOn, rate)

  return (
    <div className="card se-card">
      <div className="se-card__head">
        <div className="h1" style={{ marginBottom: 0 }}>
          {block.emoji ?? '📘'} {block.title}
        </div>
        <SpeakButton text={spoken} rate={rate} />
      </div>

      {block.art && <SeArtwork art={block.art} />}

      <ul className="se-lines">
        {block.lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>

      {block.callout && <Callout callout={block.callout} />}

      <button className="btn btn--blue se-next" onClick={onNext}>
        Got it →
      </button>
    </div>
  )
}

const CALLOUT_ICON = { imagine: '🌊', gotcha: '⚠️', key: '🗝️', pirate: '🏴‍☠️' } as const

function Callout({ callout }: { callout: NonNullable<SeExplain['callout']> }) {
  return (
    <div className={`se-callout se-callout--${callout.flavour}`}>
      <span aria-hidden>{CALLOUT_ICON[callout.flavour]}</span>
      <span>{callout.text}</span>
    </div>
  )
}

// --- the verdict strip, shared by every question ------------------------------

type Record_ = (a: { id: string; right: boolean; prompt: string; given: string; expected: string; helped?: boolean }) => void

/**
 * The walk-through, revealed one step at a time.
 *
 * Shared by the verdict on a miss and by the nudge before an answer (§24p),
 * because it is the same teaching either way: the move, worked on numbers
 * that are not the ones in front of him. One step at a time matters — four
 * steps at once is a wall of text, and he stops reading walls.
 */
function Walk({
  steps,
  label,
  speakOn,
  rate,
  autoRead = false,
}: {
  steps: SeStep[]
  label: string
  speakOn: boolean
  rate: number
  /** Say the first step on its own, for when nothing else on the card is spoken. */
  autoRead?: boolean
}) {
  const [step, setStep] = useState(0)
  useAutoRead(autoRead ? (steps[0]?.text ?? '') : '', speakOn, rate)

  return (
    <div className="se-walk">
      <div className="muted se-walk__label">{label}</div>
      {steps.slice(0, step + 1).map((s, i) => (
        <div key={i} className="se-walk__step">
          <span className="se-walk__n">{i + 1}</span>
          <div>
            <div>{s.text}</div>
            {s.art && <SeArtwork art={s.art} />}
          </div>
        </div>
      ))}
      {step < steps.length - 1 && (
        <button
          className="btn btn--ghost btn--small"
          onClick={() => {
            sfx.click()
            const s = steps[step + 1]
            setStep(step + 1)
            if (speakOn) speak(s.text, rate)
          }}
        >
          Then what? ↓
        </button>
      )}
    </div>
  )
}

/**
 * "I don't get it yet" — the third thing he can do with a question (§24p).
 *
 * Before this, a question he did not understand left him exactly one legal
 * move: guess. A wrong guess is final (§24f), gets sealed, and lands on Dad's
 * desk labelled *mistake* — when the truth was that he never had a way in.
 * Worse, it trained the habit this whole app exists to break: when you do not
 * understand, pick one and move on.
 *
 * So he can ask first, and what he gets is the walk-through the card already
 * carries. Because those steps are worked on DIFFERENT numbers (§24f),
 * reading every one of them still never hands him the answer. It hands him
 * the move and leaves him the question.
 *
 * The answer that follows counts for real — right is right. It is only
 * flagged `helped`, so the Report can tell "he has this" apart from "he has
 * this once someone starts him off". Those are different conversations.
 */
function Nudge({
  steps,
  asked,
  onAsk,
  speakOn,
  rate,
}: {
  steps?: SeStep[]
  asked: boolean
  onAsk: () => void
  speakOn: boolean
  rate: number
}) {
  if (!steps?.length) return null
  if (!asked) {
    return (
      <button
        className="btn btn--ghost btn--small se-nudge__ask"
        onClick={() => {
          sfx.click()
          onAsk()
        }}
      >
        🤔 I don’t get it yet
      </button>
    )
  }
  return (
    <div className="se-nudge">
      <Walk
        steps={steps}
        label="Start here — the same move on different numbers:"
        speakOn={speakOn}
        rate={rate}
        autoRead
      />
      <div className="se-nudge__foot">Now have a go. Getting it after a nudge still counts.</div>
    </div>
  )
}

function Verdict({
  right,
  why,
  steps,
  helped,
  hideAnswer = false,
  rate,
  speakOn,
  onNext,
}: {
  right: boolean
  /** A second miss on this question: say it is wrong, never what is right. */
  hideAnswer?: boolean
  why: string
  steps?: SeStep[]
  /** He asked for the nudge first (§24p). */
  helped?: boolean
  rate: number
  speakOn: boolean
  onNext: () => void
}) {
  const walk = right ? [] : (steps ?? [])
  // The walk stays even when the answer is hidden: it is worked on other
  // numbers (§24f), so it teaches the move without handing over the answer.
  const said = !right && hideAnswer ? ANSWER_HIDDEN : why
  const spoken = right ? `Yes. ${said}` : `Not this time. ${said}`
  useAutoRead(spoken, speakOn, rate)

  return (
    <div className={`se-verdict ${right ? 'se-verdict--yes' : 'se-verdict--no'}`}>
      <div className="se-verdict__head">
        {/* A nudge is said out loud as a good move, never as an asterisk on
            the win — asking is the behaviour we want more of. */}
        <strong>{right ? (helped ? '✅ Yes — you asked, then you got it' : '✅ Yes') : '❌ Not this time'}</strong>
        <SpeakButton text={spoken} rate={rate} />
      </div>
      {said && <p>{said}</p>}

      {walk.length > 0 && (
        <Walk steps={walk} label="Same move, different number:" speakOn={speakOn} rate={rate} />
      )}

      <button className="btn btn--blue se-next" onClick={onNext}>
        Next →
      </button>
    </div>
  )
}

// --- multiple choice ----------------------------------------------------------

function ChoiceCard({
  block,
  speakOn,
  rate,
  plan,
  planOpen,
  onPlan,
  onNext,
  onRecord,
}: {
  block: SeChoice
  speakOn: boolean
  rate: number
  plan: SeTipPlan | null
  planOpen: boolean
  onPlan: () => void
  onNext: () => void
  onRecord: Record_
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const [helped, setHelped] = useState(false)
  const hideAnswer = useAnswerShown(block.id)
  const spoken = `${block.prompt}. ${block.options.map((o, i) => `${i + 1}. ${o}`).join('. ')}`
  useAutoRead(picked === null && !helped ? spoken : '', speakOn, rate)

  const choose = (i: number) => {
    if (picked !== null) return // §24f — one answer, and it is the one that counts
    setPicked(i)
    const right = i === block.answer
    if (right) {
      sfx.gem()
      void confetti({ particleCount: 36, spread: 55, startVelocity: 26, origin: { y: 0.65 }, ticks: 90 })
    } else {
      sfx.error()
    }
    onRecord({
      id: block.id,
      right,
      prompt: block.prompt,
      given: block.options[i],
      expected: block.options[block.answer],
      ...(helped ? { helped: true } : {}),
    })
  }

  return (
    <div className="card se-card">
      <div className="se-card__head">
        <div className="se-prompt">{block.prompt}</div>
        <SpeakButton text={spoken} rate={rate} />
      </div>

      {block.art && <SeArtwork art={block.art} />}

      <div className="se-options">
        {block.options.map((o, i) => (
          <button
            key={i}
            className={`se-option${
              picked === null
                ? ''
                : i === picked
                  ? i === block.answer
                    ? ' se-option--right'
                    : ' se-option--wrong'
                  : i === block.answer && !hideAnswer
                    ? ' se-option--right'
                    : ' se-option--dim'
            }`}
            disabled={picked !== null}
            onClick={() => choose(i)}
          >
            {o}
          </button>
        ))}
      </div>

      {picked === null && (
        <>
          {plan && <SePlanBox plan={plan} open={planOpen} onOpen={onPlan} rate={rate} />}
          <Nudge steps={block.steps} asked={helped} onAsk={() => setHelped(true)} speakOn={speakOn} rate={rate} />
        </>
      )}

      {picked !== null && (
        <Verdict
          right={picked === block.answer}
          why={block.why}
          steps={block.steps}
          helped={helped}
          hideAnswer={hideAnswer}
          rate={rate}
          speakOn={speakOn}
          onNext={onNext}
        />
      )}
    </div>
  )
}

// --- build-your-own answer ----------------------------------------------------

/**
 * A Language build block dealt as multiple choice: options re-ordered and the
 * question sometimes re-worded each time it comes up, answer unchanged.
 */
function LangChoiceCard({ block, ...rest }: Omit<React.ComponentProps<typeof ChoiceCard>, 'block'> & { block: SeBuild }) {
  const choice = useMemo(() => langAsChoice(block), [block])
  if (!choice) return null
  return <ChoiceCard block={choice} {...rest} />
}

function BuildCard({
  block,
  speakOn,
  rate,
  plan,
  planOpen,
  onPlan,
  onNext,
  onRecord,
}: {
  block: SeBuild
  speakOn: boolean
  rate: number
  plan: SeTipPlan | null
  planOpen: boolean
  onPlan: () => void
  onNext: () => void
  onRecord: Record_
}) {
  // The hand is dealt once per card, not on every keystroke.
  const tiles = useMemo(() => seTiles(block.answer, block.decoys), [block.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const [used, setUsed] = useState<number[]>([])
  const [locked, setLocked] = useState<boolean | null>(null)
  const [helped, setHelped] = useState(false)
  const hideAnswer = useAnswerShown(block.id)

  const built = used.map((i) => tiles[i]).join('')
  useAutoRead(locked === null && !helped ? block.prompt : '', speakOn, rate)

  const check = () => {
    if (locked !== null || !built) return
    const right = seBuildRight(block.answer, built)
    setLocked(right)
    if (right) {
      sfx.gem()
      void confetti({ particleCount: 36, spread: 55, startVelocity: 26, origin: { y: 0.65 }, ticks: 90 })
    } else {
      sfx.error()
    }
    onRecord({
      id: block.id,
      right,
      prompt: block.prompt,
      // Unit and all, so the report reads "$41" and not "41" (§24y).
      given: seBuilt(block, built),
      expected: seBuilt(block, block.answer),
      ...(helped ? { helped: true } : {}),
    })
  }

  return (
    <div className="card se-card">
      <div className="se-card__head">
        <div className="se-prompt">{block.prompt}</div>
        <SpeakButton text={block.prompt} rate={rate} />
      </div>

      {block.art && <SeArtwork art={block.art} />}

      <div className={`se-slot${locked === false ? ' se-slot--wrong' : locked ? ' se-slot--right' : ''}`}>
        {built ? (
          <span className="se-slot__built">
            {block.unit?.pre && <span className="se-slot__unit">{block.unit.pre}</span>}
            {built}
            {block.unit?.post && <span className="se-slot__unit">{block.unit.post}</span>}
          </span>
        ) : (
          <span className="muted">tap the tiles below</span>
        )}
      </div>

      <div className="se-tiles">
        {tiles.map((t, i) => (
          <button
            key={i}
            className="se-tile"
            disabled={locked !== null || used.includes(i)}
            onClick={() => {
              sfx.tick()
              setUsed([...used, i])
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {locked === null && (
        <div className="se-build__actions">
          <button
            className="btn btn--ghost btn--small"
            disabled={!used.length}
            onClick={() => {
              sfx.click()
              setUsed(used.slice(0, -1))
            }}
          >
            ⌫ Back
          </button>
          <button className="btn btn--blue" style={{ flex: 1 }} disabled={!built} onClick={check}>
            Check it
          </button>
        </div>
      )}

      {locked === null && (
        <>
          {plan && <SePlanBox plan={plan} open={planOpen} onOpen={onPlan} rate={rate} />}
          <Nudge steps={block.steps} asked={helped} onAsk={() => setHelped(true)} speakOn={speakOn} rate={rate} />
        </>
      )}

      {locked !== null && (
        <Verdict
          right={locked}
          why={block.why}
          steps={block.steps}
          helped={helped}
          hideAnswer={hideAnswer}
          rate={rate}
          speakOn={speakOn}
          onNext={onNext}
        />
      )}
    </div>
  )
}

// --- video + its questions -----------------------------------------------------

function VideoCard({
  block,
  speakOn,
  rate,
  onNext,
  onRecord,
}: {
  block: Extract<SeBlock, { kind: 'video' }>
  speakOn: boolean
  rate: number
  onNext: () => void
  onRecord: Record_
}) {
  const [watched, setWatched] = useState(false)
  const [q, setQ] = useState(0)
  const check = watched ? block.checks[q] : undefined

  // A video with no questions behind it is just a video: move on by itself
  // rather than parking him on an empty card.
  useEffect(() => {
    if (watched && !check) onNext()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watched, check])

  if (!watched) {
    return (
      <div className="card se-card">
        <div className="se-prompt">🎬 Watch this, then answer two things about it.</div>
        <SeVideoBlock
          youtube={block.youtube}
          title={block.title}
          by={block.by}
          start={block.start}
          end={block.end}
          watchFor={block.watchFor}
          onFinished={(reason) => {
            // Broken → move on entirely. Ended OR let go after the two-minute
            // hold (§24g) → the questions, which is why the skip button says so.
            if (reason === 'broken') onNext()
            else setWatched(true)
          }}
        />
      </div>
    )
  }

  if (!check) return null
  return (
    <ChoiceCard
      key={`${block.id}-${q}`}
      block={{ ...check, kind: 'choice', id: `${block.id}-q${q}` }}
      speakOn={speakOn}
      rate={rate}
      // No 🧭 here: a question about the video he just watched is not a word
      // problem, and the five moves have nothing to say about it.
      plan={null}
      planOpen={false}
      onPlan={() => {}}
      onRecord={onRecord}
      onNext={() => (q + 1 < block.checks.length ? setQ(q + 1) : onNext())}
    />
  )
}

// --- the minigames --------------------------------------------------------------

/** What he tapped wrong, and what it should have been — the report's two columns. */
type Miss = { given: string; expected: string }

/**
 * A game is a question like any other (§24f): the first wrong tap ends it.
 * Until Oct 2026 a wrong tap only shook, and he could keep tapping until the
 * game gave in — a second go, and a third, which is the brute-force every
 * other card on this screen is built to rule out. Now the board freezes on
 * the right answer and the verdict takes over, same as a choice.
 */
function GameCard({
  block,
  speakOn,
  rate,
  onNext,
  onRecord,
}: {
  block: SeGame
  speakOn: boolean
  rate: number
  onNext: () => void
  onRecord: Record_
}) {
  const [right, setRight] = useState<boolean | null>(null)
  const hideAnswer = useAnswerShown(block.id)

  const finish = (miss?: Miss) => {
    if (right !== null) return
    setRight(!miss)
    if (miss) {
      sfx.error()
    } else {
      sfx.fanfare()
      void confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } })
    }
    onRecord({
      id: block.id,
      right: !miss,
      prompt: block.title,
      given: miss?.given ?? 'clean run',
      expected: miss?.expected ?? 'clean run',
    })
  }

  return (
    <div className="card se-card">
      <div className="se-prompt">🎮 {block.title}</div>
      {block.game.mode === 'order' && <OrderGame game={block.game} hideAnswer={hideAnswer} onMiss={finish} onWin={() => finish()} />}
      {block.game.mode === 'pair' && <PairGame game={block.game} hideAnswer={hideAnswer} onMiss={finish} onWin={() => finish()} />}
      {block.game.mode === 'line' && <LineGame game={block.game} hideAnswer={hideAnswer} onMiss={finish} onWin={() => finish()} />}
      {right !== null && (
        <Verdict right={right} why={block.why ?? ''} hideAnswer={hideAnswer} rate={rate} speakOn={speakOn} onNext={onNext} />
      )}
    </div>
  )
}

function OrderGame({
  game,
  hideAnswer,
  onMiss,
  onWin,
}: {
  game: Extract<SeGame['game'], { mode: 'order' }>
  hideAnswer: boolean
  onMiss: (miss: Miss) => void
  onWin: () => void
}) {
  const sorted = useMemo(() => [...game.values].sort((a, b) => a.value - b.value), [game.values])
  const shuffled = useMemo(() => [...game.values].sort(() => Math.random() - 0.5), [game.values])
  const [placed, setPlaced] = useState<string[]>([])
  const [missed, setMissed] = useState<string | null>(null)

  const tap = (label: string) => {
    if (missed !== null || placed.includes(label)) return
    if (sorted[placed.length].label === label) {
      sfx.tick()
      const next = [...placed, label]
      setPlaced(next)
      if (next.length === sorted.length) onWin()
    } else {
      setMissed(label)
      onMiss({ given: `${[...placed, label].join(', ')} …`, expected: sorted.map((v) => v.label).join(', ') })
    }
  }

  return (
    <>
      <p className="muted">{game.hint ?? 'Tap them smallest first.'}</p>
      {/* After a miss the row fills in the whole right order: the answer is
          shown, never left for another go. */}
      <div className="se-order__done">
        {(missed !== null && !hideAnswer ? sorted.map((v) => v.label) : placed).map((l) => (
          <span key={l} className="se-chip se-chip--done">
            {l}
          </span>
        ))}
      </div>
      <div className="se-order__pool">
        {shuffled.map((v) => (
          <button
            key={v.label}
            className={`se-chip${
              missed === v.label ? ' se-chip--wrong se-shake' : placed.includes(v.label) || missed !== null ? ' se-chip--gone' : ''
            }`}
            disabled={missed !== null || placed.includes(v.label)}
            onClick={() => tap(v.label)}
          >
            {v.label}
          </button>
        ))}
      </div>
    </>
  )
}

function PairGame({
  game,
  hideAnswer,
  onMiss,
  onWin,
}: {
  game: Extract<SeGame['game'], { mode: 'pair' }>
  hideAnswer: boolean
  onMiss: (miss: Miss) => void
  onWin: () => void
}) {
  const shuffled = useMemo(() => game.pairs.map((p) => p[1]).sort(() => Math.random() - 0.5), [game.pairs])
  const [held, setHeld] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [missed, setMissed] = useState(false)
  // After a miss the right column lines up with the left, so every row reads
  // as a correct pair — that is the answer, shown.
  const rights = missed && !hideAnswer ? game.pairs.map((p) => p[1]) : shuffled

  const tapRight = (r: string) => {
    if (missed || !held || matched.includes(r)) return
    const partner = game.pairs.find(([l]) => l === held)?.[1]
    if (partner === r) {
      sfx.tick()
      const next = [...matched, held]
      setMatched(next)
      setHeld(null)
      if (next.length === game.pairs.length) onWin()
    } else {
      setMissed(true)
      onMiss({ given: `${held} ↔ ${r}`, expected: `${held} ↔ ${partner}` })
    }
  }

  return (
    <>
      <p className="muted">Tap one on the left, then its twin on the right.</p>
      <div className="se-pairs">
        <div>
          {game.pairs.map(([l]) => (
            <button
              key={l}
              className={`se-chip${matched.includes(l) || missed ? ' se-chip--done' : held === l ? ' se-chip--held' : ''}`}
              disabled={missed || matched.includes(l)}
              onClick={() => {
                sfx.click()
                setHeld(l)
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div>
          {rights.map((r) => {
            const owner = game.pairs.find(([, rr]) => rr === r)?.[0]
            const taken = !!owner && matched.includes(owner)
            return (
              <button
                key={r}
                className={`se-chip${taken || missed ? ' se-chip--done' : ''}`}
                disabled={missed || taken}
                onClick={() => tapRight(r)}
              >
                {r}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}

function LineGame({
  game,
  hideAnswer,
  onMiss,
  onWin,
}: {
  game: Extract<SeGame['game'], { mode: 'line' }>
  hideAnswer: boolean
  onMiss: (miss: Miss) => void
  onWin: () => void
}) {
  const [i, setI] = useState(0)
  const [missed, setMissed] = useState<number | null>(null)
  const spots: number[] = []
  for (let v = game.from; v <= game.to + 1e-9; v += game.step) spots.push(Number(v.toFixed(4)))
  const target = game.targets[i]

  const tap = (v: number) => {
    if (missed !== null || !target) return
    if (Math.abs(v - target.at) < 1e-6) {
      sfx.tick()
      if (i + 1 >= game.targets.length) onWin()
      else setI(i + 1)
    } else {
      setMissed(v)
      onMiss({ given: `${target.label} at ${v}`, expected: `${target.label} at ${target.at}` })
    }
  }

  return (
    <>
      <p className="muted">
        Where does <strong style={{ color: 'var(--yellow)', fontSize: 20 }}>{target?.label}</strong> go?
      </p>
      <div className="se-line">
        {spots.map((v) => (
          <button
            key={v}
            className={`se-line__spot${
              missed === null
                ? ''
                : v === missed
                  ? ' se-line__spot--wrong se-shake'
                  : !hideAnswer && target && Math.abs(v - target.at) < 1e-6
                    ? ' se-line__spot--right'
                    : ''
            }`}
            disabled={missed !== null}
            onClick={() => tap(v)}
            aria-label={String(v)}
          >
            <span>{Number.isInteger(v) ? v : ''}</span>
          </button>
        ))}
      </div>
    </>
  )
}

// --- the end of the lesson -------------------------------------------------------

/**
 * What he sees at the end, and what he is meant to show Dad (§24f).
 *
 * Every mistake is listed with what he said and what it should have been —
 * and a line saying plainly that he cannot have another go at these until Dad
 * unlocks them. That sentence is doing real work: without it the screen reads
 * as a punishment rather than an appointment.
 */
function LessonResult({ onClose }: { onClose: () => void }) {
  const { data } = useStore()
  const shown = useContext(AnswerShown)
  const run = data.steugene.run
  const where = run ? seFind(run.subtopicId) : null
  const answers = run?.answers ?? []
  const right = answers.filter((a) => a.right).length
  const wrong = answers.filter((a) => !a.right)
  const nudged = answers.filter((a) => a.helped).length
  const pct = answers.length ? Math.round((right / answers.length) * 100) : 100
  // §24v — on a review, what he has actually just done is clear mistakes off
  // his own pile, and that is the number worth saying back to him.
  // §24v — on the mistakes review, what he has just done is clear things off
  // his own pile, and that is the number worth saying back to him. A custom
  // review is mostly questions he already had right, so it is not that.
  const cleared = (run?.review && !run.custom) || run?.test ? right : 0

  useEffect(() => {
    stopSpeaking()
  }, [])

  return (
    <div className="screen">
      <div className="card se-result">
        <div style={{ fontSize: 46 }}>{pct >= 80 ? '🏴‍☠️' : pct >= 50 ? '⚽' : '📘'}</div>
        <div className="h1">
          {right} / {answers.length} right
        </div>
        <p className="muted">
          {run?.review
            ? run.custom && (run.strands?.length ?? 1) > 1
              ? `🎛️ Your own review — ${run.strands?.length} chapters`
              : `${run.custom ? '🎛️' : '🔁'} ${seFind(run.subtopicId)?.strand.title} — review`
            : run?.test
              ? `📝 ${where?.subtopic.title} — putting it right`
              : `${where?.subtopic.title}${run?.fix ? ' — mistakes to fix' : ''}`}
        </p>
        <div className="se-result__bar">
          <div style={{ width: `${pct}%` }} />
        </div>
        <p style={{ marginTop: 10, fontWeight: 800 }}>
          {pct >= 80 ? 'That was a strong run.' : pct >= 50 ? 'Decent. The misses are the interesting part.' : 'Hard one. Now you know which bits to ask about.'}
        </p>
        {/* §24p — said back to him as a win, because it is one. Asking before
            guessing is the single habit this app is trying to build. */}
        {nudged > 0 && (
          <p className="se-result__nudged">
            🤔 You asked for a nudge {nudged === 1 ? 'once' : `${nudged} times`} instead of guessing. That is the
            right move.
          </p>
        )}
        {cleared > 0 && (
          <p className="se-result__cleared">
            ✅ {cleared === 1 ? 'One mistake' : `${cleared} mistakes`} off your pile for good. They do not come back.
          </p>
        )}
      </div>

      {wrong.length > 0 && (
        <div className="card">
          <div className="h1" style={{ fontSize: 18 }}>📋 Show Dad these</div>
          <p className="muted" style={{ marginBottom: 10 }}>
            {run?.test
              ? 'Still on the paper. Dad has the notes for every one of these on his 📝 Tests page — ask him for one, then have another go whenever you like.'
              : run?.review
                ? 'These went back on your review pile. Get Dad to explain one, then try it again whenever you like.'
                : 'Ask Dad to go through these with you. They are on your 🔁 Review pile whenever you want another go.'}
          </p>
          {wrong.map((m, i) => (
            <div key={i} className="se-miss">
              <div className="se-miss__q">{m.prompt}</div>
              <div className="se-miss__a">
                <span className="se-miss__given">{m.given}</span>
                <span className="muted"> → </span>
                {shown.has(m.id) ? (
                  <span className="muted">ask Dad</span>
                ) : (
                  <span className="se-miss__right">{m.expected}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn btn--blue" onClick={onClose}>
        Done
      </button>
    </div>
  )
}
