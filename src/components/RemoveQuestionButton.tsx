// §14i — the parent's way to take a too-hard question out of Ben's quizzes,
// from the question screen itself. A faded 🚫 in the card's corner opens a
// security question only a parent knows; the right answer flags the question
// `removed` in the shared bank (so it never comes back, on any device) and the
// quiz moves on without counting it.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore'
import type { QuizQuestion } from '../types'
import { sfx } from '../audio'

/**
 * SHA-256 of the normalised answer. Not a secret anyone could not guess — the
 * owner accepted that — it only keeps the word out of plain sight in the code.
 */
const ANSWER_SHA256 = '5634119f1efb739bf480a855fad1ee6083951956d093ce658317741c5612f554'

/** Case, accents and surrounding spaces don't matter: " LARANJÉIRAS " is right. */
function normaliseAnswer(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
}

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function isParentAnswer(typed: string): Promise<boolean> {
  return (await sha256Hex(normaliseAnswer(typed))) === ANSWER_SHA256
}

export function RemoveQuestionButton({ q, onRemoved }: { q: QuizQuestion; onRemoved: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="quiz-remove-btn"
        aria-label="Parent: remove this question"
        title="Parent: remove this question"
        onClick={() => setOpen(true)}
      >
        🚫
      </button>
      {open && (
        <RemoveQuestionPrompt
          q={q}
          onCancel={() => setOpen(false)}
          onRemoved={() => {
            setOpen(false)
            onRemoved()
          }}
        />
      )}
    </>
  )
}

function RemoveQuestionPrompt({ q, onCancel, onRemoved }: { q: QuizQuestion; onCancel: () => void; onRemoved: () => void }) {
  const removeTooHard = useStore((s) => s.removeQuestionTooHard)
  const [typed, setTyped] = useState('')
  const [wrong, setWrong] = useState(false)
  const [checking, setChecking] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => input.current?.focus(), [])

  async function check() {
    if (checking) return
    setChecking(true)
    const ok = await isParentAnswer(typed)
    setChecking(false)
    if (!ok) {
      sfx.error()
      setWrong(true)
      setTyped('')
      return
    }
    sfx.click()
    removeTooHard(q.id)
    onRemoved()
  }

  return (
    <div className="overlay overlay--center" style={{ zIndex: 1000 }} onClick={onCancel}>
      <div className="sheet" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 4 }}>🚫 Remove this question?</div>
        <p className="muted" style={{ fontSize: 12, marginBottom: 12 }}>
          Parent only. It leaves every quiz for good and is not counted in this one.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void check()
          }}
        >
          <div className="field">
          <label>qual bairro vc morou em seu primeiro apartamento</label>
          <input
            ref={input}
            type="password"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value)
              setWrong(false)
            }}
          />
          </div>
          {wrong && (
            <p style={{ color: 'var(--red)', fontWeight: 800, fontSize: 13, marginTop: 6 }}>Wrong answer.</p>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button type="button" className="btn btn--ghost" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn" style={{ background: 'var(--red)' }} disabled={!typed.trim() || checking}>
              Remove
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
