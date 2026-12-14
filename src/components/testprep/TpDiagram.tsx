// 🎒 Test Prep (§27) — the drawings. Code, not files: they cost the repo no
// storage (CLAUDE.md) and they animate in when the stop opens, like the
// St. Eugene drawings do (§24b). Every one has a sentence that says it out
// loud (`DIAGRAM_SAY` in src/testprep/diagramSay.ts), so a drawing is never the one thing he cannot hear.
import { useState } from 'react'
import { sfx } from '../../audio'
import { speak } from '../../lib/speak'
import type { TpDiagramId } from '../../testprep/types'


export function TpDiagram({
  id,
  photoOf,
  onJump,
}: {
  id: TpDiagramId
  /** The first photo of a stop, for the side-by-side grid. */
  photoOf?: (stopId: string) => string | undefined
  onJump?: (stopId: string) => void
}) {
  switch (id) {
    case 'parts':
      return <Parts />
    case 'chain':
      return <Chain />
    case 'sort':
      return <Sort />
    case 'layers':
      return <Layers />
    case 'zones':
      return <Zones />
    case 'compare':
      return <Compare photoOf={photoOf} onJump={onJump} />
    case 'capacity':
      return <Capacity />
    case 'cycle':
      return <Cycle />
    case 'water':
      return <Water />
  }
}

function Parts() {
  return (
    <div className="tp-parts">
      <div className="tp-parts__box tp-parts__box--bio">
        <b>Biotic</b>
        <small>living, or once living</small>
        <span className="tp-parts__icons">🌳 🐸 🦌 🍄 🦠</span>
      </div>
      <div className="tp-parts__swap" aria-hidden>
        <span>⇄</span>
        <small>interact</small>
      </div>
      <div className="tp-parts__box tp-parts__box--abio">
        <b>Abiotic</b>
        <small>non-living</small>
        <span className="tp-parts__icons">☀️ 💧 💨 🌡️ 🪨</span>
      </div>
    </div>
  )
}

const CHAIN: [string, string, string][] = [
  ['☀️', 'Sun', 'gives energy'],
  ['🍁', 'Producer', 'maple tree'],
  ['🦌', 'Herbivore', 'deer'],
  ['🐺', 'Carnivore', 'wolf'],
  ['🍄', 'Decomposer', 'fungi'],
]

function Chain() {
  return (
    <div className="tp-chain">
      {CHAIN.map(([emoji, name, eg], i) => (
        <div key={name} className="tp-chain__step" style={{ animationDelay: `${i * 180}ms` }}>
          {i > 0 && (
            <span className="tp-chain__arrow" aria-hidden>
              →
            </span>
          )}
          <span className="tp-chain__card">
            <span className="tp-chain__emoji">{emoji}</span>
            <b>{name}</b>
            <small>{eg}</small>
          </span>
        </div>
      ))}
      <div className="tp-chain__back">↺ the decomposers put the nutrients back in the soil, for new producers</div>
    </div>
  )
}

const SORT: { emoji: string; name: string; biotic: boolean; note?: string }[] = [
  { emoji: '🪨', name: 'Rock', biotic: false },
  { emoji: '🍂', name: 'Dead leaf', biotic: true, note: 'It was once alive!' },
  { emoji: '☀️', name: 'Sunlight', biotic: false },
  { emoji: '🐟', name: 'Fish', biotic: true },
  { emoji: '💧', name: 'Water', biotic: false },
  { emoji: '🍄', name: 'Mushroom', biotic: true },
  { emoji: '🌡️', name: 'Temperature', biotic: false },
  { emoji: '🦴', name: 'Old bone', biotic: true, note: 'It was once alive!' },
]

function Sort() {
  const [open, setOpen] = useState<Set<number>>(new Set())
  return (
    <div className="tp-sort">
      <p className="tp-sort__ask">Guess first, then tap: biotic or abiotic?</p>
      <div className="tp-sort__grid">
        {SORT.map((s, i) => {
          const shown = open.has(i)
          return (
            <button
              key={s.name}
              className={`tp-sort__card${shown ? (s.biotic ? ' is-bio' : ' is-abio') : ''}`}
              onClick={() => {
                sfx.click()
                setOpen((o) => new Set(o).add(i))
                speak(`${s.name}: ${s.biotic ? 'biotic' : 'abiotic'}. ${s.note ?? ''}`)
              }}
            >
              <span className="tp-sort__emoji">{s.emoji}</span>
              <span className="tp-sort__name">{s.name}</span>
              <span className="tp-sort__verdict">
                {shown ? (s.biotic ? 'Biotic' : 'Abiotic') : '?'}
                {shown && s.note && <small>{s.note}</small>}
              </span>
            </button>
          )
        })}
      </div>
      <p className="muted tp-sort__count">
        {open.size === SORT.length ? '✅ All 8 sorted!' : `${open.size} of ${SORT.length} flipped`}
      </p>
    </div>
  )
}

const LAYERS: [string, string, string][] = [
  ['Emergent', '🦅 🦋', 'The tallest trees poke out above the rest.'],
  ['Canopy', '🦜 🐒', 'A thick roof of leaves. Most animals live here.'],
  ['Understory', '🐸 🐆', 'Shady and damp, under the roof.'],
  ['Forest floor', '🐜 🍄', 'Dark. Decomposers turn dead leaves into soil.'],
]

function Layers() {
  return (
    <div className="tp-layers">
      {LAYERS.map(([name, icons, line], i) => (
        <div key={name} className={`tp-layers__row tp-layers__row--${i}`} style={{ animationDelay: `${i * 150}ms` }}>
          <span className="tp-layers__icons">{icons}</span>
          <span>
            <b>{name}</b>
            <small>{line}</small>
          </span>
        </div>
      ))}
    </div>
  )
}

function Zones() {
  // A mountain cut into bands: each band is the mountain shape clipped to a
  // height range, so the zones follow the slopes like they do in real life.
  const bands: [number, number, string][] = [
    [150, 210, '#2f6b3a'],
    [104, 150, '#a7b85a'],
    [62, 104, '#8a8f98'],
    [20, 62, '#f4f8ff'],
  ]
  return (
    <svg className="tp-svg tp-zones" viewBox="0 0 340 220" role="img" aria-label="A mountain's zones">
      <defs>
        <clipPath id="tp-mtn">
          <polygon points="20,210 150,20 205,95 230,70 320,210" />
        </clipPath>
      </defs>
      <g clipPath="url(#tp-mtn)">
        {bands.map(([top, bottom, fill], i) => (
          <rect key={fill} className="tp-zones__band" style={{ animationDelay: `${i * 160}ms` }} x="0" y={top} width="340" height={bottom - top} fill={fill} />
        ))}
      </g>
      <line x1="60" y1="150" x2="284" y2="150" stroke="#ffce00" strokeWidth="2" strokeDasharray="6 5" />
      <text x="232" y="146" className="tp-svg__label tp-svg__label--gold">tree line</text>
      <text x="88" y="196" className="tp-svg__label">🌲 Forest</text>
      <text x="96" y="134" className="tp-svg__label tp-svg__label--dark">🌼 Alpine tundra</text>
      <text x="118" y="90" className="tp-svg__label">🪨 Rock</text>
      <text x="151" y="60" className="tp-svg__label tp-svg__label--dark" textAnchor="middle">❄️ Snow</text>
      {/* the thermometer: colder going up */}
      <line x1="12" y1="200" x2="12" y2="30" stroke="#60bff5" strokeWidth="3" markerEnd="url(#tp-arrow)" />
      <defs>
        <marker id="tp-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#60bff5" />
        </marker>
      </defs>
      <text x="18" y="26" className="tp-svg__label tp-svg__label--blue">colder ↑</text>
    </svg>
  )
}

const COMPARE: [string, string, string, string][] = [
  ['rainforest', 'Tropical rainforest', 'hot', 'very wet'],
  ['temperate', 'Temperate forest', '4 seasons', 'medium'],
  ['grassland', 'Grassland', 'hot + cold', 'medium-low'],
  ['desert', 'Desert', 'hot or cold', 'very dry'],
  ['tundra', 'Tundra', 'freezing', 'very dry'],
  ['river', 'River / stream', 'cool', 'fresh, moving'],
  ['reef', 'Coral reef', 'warm', 'salty, clear'],
  ['mountain', 'Mountain', 'colder going up', 'snow up high'],
]

function Compare({ photoOf, onJump }: { photoOf?: (id: string) => string | undefined; onJump?: (id: string) => void }) {
  return (
    <div className="tp-compare">
      {COMPARE.map(([id, name, temp, water], i) => (
        <button
          key={id}
          className="tp-compare__card"
          style={{ animationDelay: `${i * 70}ms` }}
          onClick={() => {
            sfx.click()
            onJump?.(id)
          }}
        >
          {photoOf?.(id) && <img src={photoOf(id)} alt="" loading="lazy" decoding="async" />}
          <b>{name}</b>
          <span>🌡️ {temp}</span>
          <span>💧 {water}</span>
        </button>
      ))}
    </div>
  )
}

function Capacity() {
  return (
    <svg className="tp-svg tp-cap" viewBox="0 0 340 210" role="img" aria-label="Carrying capacity graph">
      <line x1="34" y1="180" x2="330" y2="180" stroke="#8fb4dc" strokeWidth="2" />
      <line x1="34" y1="180" x2="34" y2="14" stroke="#8fb4dc" strokeWidth="2" />
      <text x="182" y="200" className="tp-svg__label tp-svg__label--muted" textAnchor="middle">time →</text>
      <text x="16" y="100" className="tp-svg__label tp-svg__label--muted" textAnchor="middle" transform="rotate(-90 16 100)">
        population →
      </text>
      <line x1="34" y1="78" x2="330" y2="78" stroke="#ffce00" strokeWidth="2" strokeDasharray="7 5" />
      <text x="326" y="70" className="tp-svg__label tp-svg__label--gold" textAnchor="end">carrying capacity</text>
      {/* levels off: an S-curve that creeps up to the line */}
      <path className="tp-cap__line" d="M36,176 C110,174 130,86 190,82 S300,79 328,79" stroke="#60bff5" />
      {/* overshoot: the reindeer — straight past the line, then a crash */}
      <path className="tp-cap__line tp-cap__line--late" d="M36,176 C90,172 110,40 150,28 C176,22 186,150 214,168 C236,178 280,170 328,166" stroke="#ff6b6b" />
      <text x="156" y="22" className="tp-svg__label tp-svg__label--red">overshoot!</text>
      <text x="232" y="160" className="tp-svg__label tp-svg__label--red">crash</text>
      <text x="246" y="98" className="tp-svg__label tp-svg__label--blue">levels off</text>
    </svg>
  )
}

function Cycle() {
  // Four stations on a ring, clockwise, with the sun feeding in from outside.
  const nodes: [number, number, string, string][] = [
    [170, 46, '🌱', 'Producers'],
    [288, 118, '🐇', 'Consumers'],
    [170, 192, '🍄', 'Decomposers'],
    [52, 118, '🟤', 'Nutrients in soil'],
  ]
  const arc = (a: number, b: number) => {
    const r = 72
    const p = (deg: number) => [170 + r * Math.cos((deg * Math.PI) / 180), 118 + r * Math.sin((deg * Math.PI) / 180)]
    const [x1, y1] = p(a)
    const [x2, y2] = p(b)
    return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`
  }
  return (
    <svg className="tp-svg tp-cycle" viewBox="0 0 340 236" role="img" aria-label="The cycling of matter">
      <defs>
        <marker id="tp-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#60bff5" />
        </marker>
      </defs>
      {[
        [-62, -28],
        [28, 62],
        [118, 152],
        [208, 242],
      ].map(([a, b], i) => (
        <path key={i} className="tp-cycle__arc" style={{ animationDelay: `${i * 200}ms` }} d={arc(a, b)} stroke="#60bff5" strokeWidth="3" fill="none" markerEnd="url(#tp-head)" />
      ))}
      <text x="170" y="114" className="tp-svg__label tp-svg__label--muted" textAnchor="middle">matter goes</text>
      <text x="170" y="130" className="tp-svg__label tp-svg__label--muted" textAnchor="middle">round and round</text>
      {nodes.map(([x, y, emoji, name]) => (
        <g key={name}>
          <text x={x} y={y - 4} fontSize="26" textAnchor="middle">
            {emoji}
          </text>
          <text x={x} y={y + 16} className="tp-svg__label" textAnchor="middle">
            {name}
          </text>
        </g>
      ))}
      <text x="292" y="30" fontSize="22" textAnchor="middle">☀️</text>
      <text x="292" y="48" className="tp-svg__label tp-svg__label--gold" textAnchor="middle">energy in</text>
      <path d="M270,34 L210,40" stroke="#ffce00" strokeWidth="2" strokeDasharray="5 4" />
      <text x="292" y="214" className="tp-svg__label tp-svg__label--red" textAnchor="middle">🔥 heat out</text>
    </svg>
  )
}

function Water() {
  return (
    <svg className="tp-svg tp-water" viewBox="0 0 340 210" role="img" aria-label="The water cycle">
      <defs>
        <marker id="tp-wa" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#9adcff" />
        </marker>
      </defs>
      <rect x="0" y="168" width="200" height="42" fill="#2e63a4" />
      <text x="72" y="196" className="tp-svg__label">🌊 lake / ocean</text>
      <polygon points="190,210 270,96 340,210" fill="#6b5a44" />
      <polygon points="252,122 270,96 288,122" fill="#f4f8ff" />
      <text x="36" y="36" fontSize="28">☀️</text>
      <text x="196" y="44" fontSize="34">☁️</text>
      {/* evaporation: up from the sea */}
      <path className="tp-water__arrow" d="M70,160 C66,120 92,80 120,58" stroke="#9adcff" markerEnd="url(#tp-wa)" />
      <text x="20" y="120" className="tp-svg__label tp-svg__label--blue">evaporation</text>
      {/* condensation: the cloud forms */}
      <path className="tp-water__arrow" style={{ animationDelay: '300ms' }} d="M132,50 L184,36" stroke="#9adcff" markerEnd="url(#tp-wa)" />
      <text x="142" y="24" className="tp-svg__label tp-svg__label--blue">condensation</text>
      {/* precipitation: rain onto the mountain */}
      <path className="tp-water__arrow" style={{ animationDelay: '600ms' }} d="M246,58 L262,96" stroke="#9adcff" markerEnd="url(#tp-wa)" />
      <text x="262" y="66" className="tp-svg__label tp-svg__label--blue">precipitation</text>
      {/* collection: back down to the sea */}
      <path className="tp-water__arrow" style={{ animationDelay: '900ms' }} d="M236,150 C212,164 196,170 176,176" stroke="#9adcff" markerEnd="url(#tp-wa)" />
      <text x="214" y="140" className="tp-svg__label tp-svg__label--blue" textAnchor="end">collection</text>
    </svg>
  )
}
