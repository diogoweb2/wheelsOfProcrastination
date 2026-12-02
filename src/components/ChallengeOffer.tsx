// §14h — the challenge-question offer: a 70–79% curriculum final test gets one
// more shot. A little straw-hat ship sails in to a treasure chest (~2.8 s, pure
// CSS + SVG, no assets), then Yes / No. Tapping the scene skips straight to the
// buttons; reduced-motion users get the end frame at once.
import { useEffect, useState } from 'react'
import { sfx } from '../audio'

const SCENE_MS = 2800

interface Props {
  scorePct: number
  passPct: number
  onYes: () => void
  onNo: () => void
}

export function ChallengeOffer({ scorePct, passPct, onYes, onNo }: Props) {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [ready, setReady] = useState(!!reduced)
  useEffect(() => {
    if (ready) return
    const t = window.setTimeout(() => setReady(true), SCENE_MS)
    return () => window.clearTimeout(t)
  }, [ready])

  return (
    <div className="card chal" style={{ borderColor: 'var(--gold)' }}>
      <div
        className={`chal-scene${ready ? ' chal-scene--done' : ''}`}
        onClick={() => setReady(true)}
        role="img"
        aria-label="A straw-hat pirate ship sails up to a treasure chest"
      >
        <div className="chal-sun" />
        <div className="chal-ship">
          <ShipSvg />
        </div>
        <div className="chal-island">
          <div className="chal-chest">🧰</div>
          <div className="chal-sparkle">✨</div>
        </div>
        <div className="chal-waves" />
        {!ready && <div className="chal-skip">tap to skip</div>}
      </div>

      <div className="chal-score">
        {scorePct}% — so close to {passPct}%!
      </div>
      <div className="chal-ask">Want to try a challenge question? Get it right and you pass!</div>

      <div className={`chal-buttons${ready ? ' chal-buttons--on' : ''}`}>
        <button
          className="btn"
          disabled={!ready}
          onClick={() => {
            sfx.click()
            onYes()
          }}
        >
          🏴‍☠️ Yes, bring it on!
        </button>
        <button
          className="btn btn--ghost"
          style={{ marginTop: 8 }}
          disabled={!ready}
          onClick={() => {
            sfx.click()
            onNo()
          }}
        >
          No thanks
        </button>
      </div>
    </div>
  )
}

/** A small caravel with a sheep figurehead and a straw-hat skull on the sail. Original drawing. */
function ShipSvg() {
  return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" aria-hidden>
      {/* mast */}
      <rect x="57" y="10" width="4" height="62" fill="#6b3f1d" />
      {/* sail */}
      <path d="M30 18 Q59 12 88 18 L84 58 Q59 64 34 58 Z" fill="#fffaf0" stroke="#6b3f1d" strokeWidth="2" />
      {/* straw-hat skull */}
      <circle cx="59" cy="40" r="9" fill="#fff" stroke="#111" strokeWidth="1.6" />
      <circle cx="55.5" cy="40" r="2" fill="#111" />
      <circle cx="62.5" cy="40" r="2" fill="#111" />
      <ellipse cx="59" cy="31" rx="14" ry="3" fill="#f2c94c" stroke="#111" strokeWidth="1.2" />
      <path d="M50 31 Q59 20 68 31 Z" fill="#f2c94c" stroke="#111" strokeWidth="1.2" />
      <rect x="50.5" y="28.5" width="17" height="2.6" fill="#d70000" />
      {/* flag */}
      <path d="M61 10 L74 13 L61 16 Z" fill="#111" />
      {/* hull */}
      <path d="M14 70 L106 70 Q100 90 82 92 L38 92 Q20 90 14 70 Z" fill="#f2c94c" stroke="#6b3f1d" strokeWidth="2.4" />
      <rect x="14" y="68" width="92" height="5" rx="2" fill="#8b5a2b" />
      {/* sheep figurehead */}
      <circle cx="108" cy="66" r="8" fill="#fff" stroke="#6b3f1d" strokeWidth="1.6" />
      <circle cx="111" cy="65" r="1.4" fill="#111" />
      <path d="M102 60 q-4 -4 -1 -8" stroke="#6b3f1d" strokeWidth="1.8" fill="none" />
    </svg>
  )
}
