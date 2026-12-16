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
    case 'pyramid':
      return <Pyramid />
    case 'strips':
      return <Strips />
    case 'deal':
      return <Deal />
    case 'duties':
      return <Duties />
    case 'chart':
      return <Chart />
    case 'venn':
      return <Venn />
    case 'problems':
      return <Problems photoOf={photoOf} onJump={onJump} />
    case 'acidrain':
    case 'sediment':
    case 'pumping':
    case 'bloom':
    case 'flood':
    case 'invader':
    case 'waste':
    case 'miles':
      return <Effects id={id} />
    case 'aquifer':
      return <Aquifer />
    case 'fixes':
      return <Fixes />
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

// --- History: New France (§27) ------------------------------------------------------

const PYRAMID: [string, string, string][] = [
  ['👑', 'The King of France', 'owns ALL the land'],
  ['🎩', 'Seigneurs', 'get big seigneuries from the king'],
  ['🧑‍🌾', 'Habitants', 'rent long strips and farm them'],
]

function Pyramid() {
  return (
    <div className="tp-pyr">
      {PYRAMID.map(([emoji, name, line], i) => (
        <div key={name} className="tp-pyr__step" style={{ animationDelay: `${i * 220}ms` }}>
          {i > 0 && (
            <div className="tp-pyr__gives" aria-hidden>
              ↓ gives land to
            </div>
          )}
          <div className={`tp-pyr__tier tp-pyr__tier--${i}`}>
            <span className="tp-pyr__emoji">{emoji}</span>
            <span>
              <b>{name}</b>
              <small>{line}</small>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function Strips() {
  // A seigneury from above: nine strips off the river, the forest behind.
  const W = 40
  const xs = Array.from({ length: 9 }, (_, i) => i * W)
  const mine = 1 // the strip that gets the gold outline
  return (
    <svg className="tp-svg" viewBox="0 0 360 250" role="img" aria-label="Long, thin strips of farmland running from the river back to the forest">
      {xs.map((x, i) => (
        <rect
          key={x}
          className="tp-strips__strip"
          x={x}
          y={34}
          width={W}
          height={172}
          fill={i % 2 ? '#8fbf57' : '#a9cf6a'}
          stroke="#5d7f35"
          strokeWidth="1"
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
      <path d="M0 0 H360 V46 Q 330 58 300 46 T 240 48 T 180 44 T 120 50 T 60 46 T 0 48 Z" fill="#24502f" />
      {[30, 75, 120, 165, 210, 255, 300, 340].map((x, i) => (
        <path key={x} d={`M${x - 9} ${44 + (i % 2) * 4} L${x} ${26 + (i % 3) * 3} L${x + 9} ${44 + (i % 2) * 4} Z`} fill="#3f7a46" />
      ))}
      <rect x="0" y="204" width="360" height="46" fill="#2e63a4" />
      <path d="M10 216 q10 -5 20 0 t20 0 M120 238 q10 -5 20 0 t20 0 M250 214 q10 -5 20 0 t20 0" stroke="#9adcff" strokeWidth="1.5" fill="none" />
      <path d="M286 224 Q 302 233 318 224 Z" fill="#8b5a2b" />
      {xs.map((x, i) =>
        i === 4 ? (
          // the seigneur's manor: the biggest house
          <g key={`h${x}`}>
            <rect x={x + 6} y={176} width="28" height="16" fill="#f3e6cc" />
            <path d={`M${x + 3} 176 L${x + 20} 165 L${x + 37} 176 Z`} fill="#5b2a1f" />
          </g>
        ) : i === 5 ? (
          // the mill
          <g key={`h${x}`}>
            <rect x={x + 15} y={174} width="10" height="18" fill="#cfc6b4" />
            <path d={`M${x + 8} 166 L${x + 32} 182 M${x + 32} 166 L${x + 8} 182`} stroke="#5b4a3a" strokeWidth="2.5" />
          </g>
        ) : i === 6 ? (
          // the church
          <g key={`h${x}`}>
            <rect x={x + 12} y={178} width="16" height="14" fill="#f3e6cc" />
            <path d={`M${x + 10} 178 L${x + 20} 168 L${x + 30} 178 Z`} fill="#6b6f78" />
            <path d={`M${x + 20} 160 V168 M${x + 16} 163 H${x + 24}`} stroke="#ffce00" strokeWidth="2" />
          </g>
        ) : (
          <g key={`h${x}`}>
            <rect x={x + 13} y={182} width="14" height="10" fill="#f3e6cc" />
            <path d={`M${x + 11} 182 L${x + 20} 174 L${x + 29} 182 Z`} fill="#8b3a2b" />
          </g>
        ),
      )}
      <rect x={xs[mine] + 1.5} y={36} width={W - 3} height={168} fill="none" stroke="#ffce00" strokeWidth="3" strokeDasharray="7 5" />
      <text className="tp-svg__label tp-svg__label--gold" x={xs[mine] + 24} y={114} textAnchor="middle" transform={`rotate(-90 ${xs[mine] + 24} 114)`}>
        a habitant's strip
      </text>
      <text className="tp-svg__label" x="180" y="20" textAnchor="middle">
        ↑ uncleared forest ↑
      </text>
      <text className="tp-svg__label" x={xs[4] + 20} y="160" textAnchor="middle">
        manor
      </text>
      <text className="tp-svg__label" x={xs[5] + 20} y="160" textAnchor="middle">
        mill
      </text>
      <text className="tp-svg__label" x={xs[6] + 20} y="155" textAnchor="middle">
        church
      </text>
      <text className="tp-svg__label" x="170" y="231" textAnchor="middle">
        St. Lawrence River: water + a road
      </text>
    </svg>
  )
}

function Deal() {
  return (
    <div className="tp-deal">
      <div className="tp-deal__who">
        🎩 <b>The seigneur</b>
      </div>
      <div className="tp-deal__flows">
        <div className="tp-deal__flow tp-deal__flow--gives">
          <span className="tp-deal__arrow">↓ gives</span>
          <ul>
            <li>a strip of land</li>
            <li>a flour mill for their grain</li>
            <li>a church</li>
            <li>settles their disputes</li>
          </ul>
        </div>
        <div className="tp-deal__flow tp-deal__flow--owes">
          <span className="tp-deal__arrow">↑ owe</span>
          <ul>
            <li>taxes (rent)</li>
            <li>unpaid labour, a few days a year</li>
            <li>part of their harvest</li>
          </ul>
        </div>
      </div>
      <div className="tp-deal__who">
        🧑‍🌾 <b>The habitants</b>
      </div>
    </div>
  )
}

const DUTIES: { emoji: string; name: string; seigneur: boolean }[] = [
  { emoji: '⛪', name: 'Build a church', seigneur: true },
  { emoji: '💰', name: 'Pay taxes', seigneur: false },
  { emoji: '🌾', name: 'Build a flour mill', seigneur: true },
  { emoji: '🧺', name: 'Give part of the harvest', seigneur: false },
  { emoji: '⚖️', name: 'Settle disputes', seigneur: true },
  { emoji: '🪓', name: 'Unpaid labour', seigneur: false },
  { emoji: '🏡', name: 'Live in the manor', seigneur: true },
  { emoji: '🌲', name: 'Clear the forest', seigneur: false },
]

function Duties() {
  const [open, setOpen] = useState<Set<number>>(new Set())
  return (
    <div className="tp-sort">
      <p className="tp-sort__ask">Guess first, then tap: the seigneur or the habitants?</p>
      <div className="tp-sort__grid">
        {DUTIES.map((d, i) => {
          const shown = open.has(i)
          return (
            <button
              key={d.name}
              className={`tp-sort__card${shown ? (d.seigneur ? ' is-seigneur' : ' is-habitant') : ''}`}
              onClick={() => {
                sfx.click()
                setOpen((o) => new Set(o).add(i))
                speak(`${d.name}: ${d.seigneur ? 'the seigneur' : 'the habitants'}.`)
              }}
            >
              <span className="tp-sort__emoji">{d.emoji}</span>
              <span className="tp-sort__name">{d.name}</span>
              <span className="tp-sort__verdict">{shown ? (d.seigneur ? '🎩 Seigneur' : '🧑‍🌾 Habitants') : '?'}</span>
            </button>
          )
        })}
      </div>
      <p className="muted tp-sort__count">
        {open.size === DUTIES.length ? '✅ All 8 sorted!' : `${open.size} of ${DUTIES.length} flipped`}
      </p>
    </div>
  )
}

const CHART: [string, string, string, string][] = [
  ['👫', 'Gender roles', 'Whole family worked the fields. Men cleared land, built homes, hunted, fished. Women did the chores.', 'Men and women shared child care. Men cleared land, hunted, fought. Women grew the crops and made clothing.'],
  ['🏠', 'Shelter', 'Log houses on a seigneury', 'A village of longhouses'],
  ['🍞', 'Food', 'Bread', 'Corn, beans and squash'],
  ['📚', 'Education', 'Priests and nuns, in schools', 'Elders, parents and grandparents: traditions and history'],
  ['🙏', 'Beliefs', 'Roman Catholic; the Church was important', 'The Great Spirit, Creator of everything'],
]

function Chart() {
  return (
    <div className="tp-chart">
      <div className="tp-chart__head">
        <span />
        <b>Habitants</b>
        <b>Haudenosaunee</b>
      </div>
      {CHART.map(([icon, topic, hab, hau], i) => (
        <button
          key={topic}
          className="tp-chart__row"
          style={{ animationDelay: `${i * 120}ms` }}
          onClick={() => {
            sfx.click()
            speak(`${topic}. Habitants: ${hab}. Haudenosaunee: ${hau}.`)
          }}
        >
          <span className="tp-chart__topic">
            <span aria-hidden>{icon}</span>
            {topic}
          </span>
          <span className="tp-chart__cell tp-chart__cell--hab">{hab}</span>
          <span className="tp-chart__cell tp-chart__cell--hau">{hau}</span>
        </button>
      ))}
    </div>
  )
}

function Venn() {
  const only = (x: number, words: string[], y0: number) =>
    words.map((w, i) => (
      <text key={w} className="tp-svg__label" x={x} y={y0 + i * 24} textAnchor="middle">
        {w}
      </text>
    ))
  return (
    <svg className="tp-svg" viewBox="0 0 400 270" role="img" aria-label="What only the habitants did, what only the Haudenosaunee did, and what both did">
      <circle className="tp-venn__circle" cx="140" cy="145" r="120" fill="#af6528" fillOpacity="0.45" stroke="#d98a45" strokeWidth="2" />
      <circle className="tp-venn__circle tp-venn__circle--late" cx="260" cy="145" r="120" fill="#2e63a4" fillOpacity="0.45" stroke="#5b9be0" strokeWidth="2" />
      <text className="tp-svg__label tp-svg__label--gold" x="78" y="16" textAnchor="middle">
        Only habitants
      </text>
      <text className="tp-svg__label tp-svg__label--blue" x="322" y="16" textAnchor="middle">
        Only Haudenosaunee
      </text>
      <text className="tp-svg__label tp-svg__label--gold" x="200" y="52" textAnchor="middle">
        BOTH
      </text>
      {only(80, ['bread', 'log houses', 'priests & nuns', 'Catholic', 'women: chores'], 98)}
      {only(200, ['farmed', 'men hunted', 'men cleared land', 'wooden homes', 'taught their kids', 'strong beliefs'], 82)}
      {only(320, ['corn, beans, squash', 'longhouses', 'Elders taught', 'Great Spirit', 'women: crops'], 98)}
    </svg>
  )
}


// --- Human Activity (§27): the worksheet's 8 problems and their 8 fixes -------------

const PROBLEMS: [string, string, string, string][] = [
  ['acid', 'A', 'Acid rain', 'air pollution from factories and cars'],
  ['mud', 'B', 'Mud in streams', 'from construction and logging'],
  ['groundwater', 'C', 'Groundwater used up', 'hundreds of years to refill'],
  ['fertilizer', 'D', 'Fertilizer in lakes', 'washed off farm fields'],
  ['dam', 'E', 'Dams flood land', 'animals leave or die'],
  ['invasive', 'F', 'Invasive species', 'newcomers take over'],
  ['waste', 'G', 'Industrial waste', 'hard to get rid of'],
  ['transport', 'H', 'Food that travels far', 'trucks burn fuel'],
]

function Problems({ photoOf, onJump }: { photoOf?: (id: string) => string | undefined; onJump?: (id: string) => void }) {
  return (
    <div className="tp-compare">
      {PROBLEMS.map(([id, letter, name, line], i) => (
        <button
          key={id}
          className="tp-compare__card tp-problems__card"
          style={{ animationDelay: `${i * 70}ms` }}
          onClick={() => {
            sfx.click()
            onJump?.(id)
          }}
        >
          <span className="tp-problems__letter">{letter}</span>
          {photoOf?.(id) && <img src={photoOf(id)} alt="" loading="lazy" decoding="async" />}
          <b>{name}</b>
          <span>{line}</span>
        </button>
      ))}
    </div>
  )
}

type EffectId = 'acidrain' | 'sediment' | 'pumping' | 'bloom' | 'flood' | 'invader' | 'waste' | 'miles'

/** Each problem, cause first, as a row of cards — then the worksheet fix. */
const EFFECTS: Record<EffectId, { letter: string; steps: [string, string, string][]; fix: string }> = {
  acidrain: {
    letter: 'A',
    steps: [
      ['🏭', 'Factories + cars', 'burn fuel'],
      ['💨', 'Smoke', 'goes up into the air'],
      ['☁️', 'Clouds', 'pollution mixes with water'],
      ['🌧️', 'Acid rain', 'falls on the land'],
      ['🥀', 'Harm', 'trees, plants, lakes'],
    ],
    fix: '#7: walk, bike or take the bus (A&M Company)',
  },
  sediment: {
    letter: 'B',
    steps: [
      ['🪓', 'Logging + building', 'remove the plants'],
      ['🟫', 'Bare soil', 'no roots to hold it'],
      ['🌧️', 'Rain', 'washes it away'],
      ['🏞️', 'Muddy stream', 'full of sediment'],
      ['🐟', 'Fish', 'suffocate, eggs buried'],
    ],
    fix: '#1: protect the plants on stream banks (Remington)',
  },
  pumping: {
    letter: 'C',
    steps: [
      ['🚰', 'Wells pump', 'homes, farms, factories'],
      ['⬇️', 'Water table drops', 'faster than it refills'],
      ['🐢', 'Slow refill', 'hundreds of years'],
      ['🏜️', 'Dry', 'wells, streams, wetlands'],
    ],
    fix: '#6: save water, like a water-saving toilet (the Forest family)',
  },
  bloom: {
    letter: 'D',
    steps: [
      ['🧪', 'Fertilizer', 'on farm fields'],
      ['🌧️', 'Rain', 'washes it into lakes'],
      ['🟢', 'Algae bloom', 'algae grow out of control'],
      ['🦠', 'Algae die', 'decomposers use up oxygen'],
      ['🐟', 'Fish', 'suffocate'],
    ],
    fix: '#2: organic farming, no chemical fertilizers (BeeCome Farms)',
  },
  flood: {
    letter: 'E',
    steps: [
      ['🧱', 'Dam', 'blocks the river'],
      ['🌊', 'Reservoir', 'the water backs up'],
      ['🌲', 'Flooded land', 'forests, wetlands, homes'],
      ['🦌', 'Animals', 'leave or die'],
    ],
    fix: '#5: study the impacts before choosing how to make power (Sand City)',
  },
  invader: {
    letter: 'F',
    steps: [
      ['✈️', 'Brought in', 'by people, from far away'],
      ['🚫', 'No enemies', 'no predators here'],
      ['📈', 'Spreads fast', 'takes food, space, light'],
      ['🥀', 'Natives lose', "they can't compete"],
    ],
    fix: "#8: don't bring plants or animals home from a trip (Lydia)",
  },
  waste: {
    letter: 'G',
    steps: [
      ['🏭', 'Factories', 'make our goods'],
      ['🛢️', 'Leftovers', 'chemicals, scraps, sludge'],
      ['🗑️', 'Hard to get rid of', 'some are poisonous'],
      ['☠️', 'Pollution', 'in soil and water'],
    ],
    fix: '#4: reduce, reuse, recycle (Margaret)',
  },
  miles: {
    letter: 'H',
    steps: [
      ['🍓', 'Grown far away', 'another country'],
      ['🚚', 'Trucks, ships, planes', 'hundreds of km'],
      ['💨', 'Burning fuel', 'pollutes the air'],
      ['🍽️', 'Your plate', 'at last!'],
    ],
    fix: "#3: buy local food (the Wests, at the farmers' market)",
  },
}

function Effects({ id }: { id: EffectId }) {
  const { letter, steps, fix } = EFFECTS[id]
  return (
    <div className="tp-chain tp-effects">
      <div className="tp-effects__tag">Problem {letter}: how it happens</div>
      {steps.map(([emoji, name, eg], i) => (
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
      <div className="tp-effects__fix">✅ Fix {fix}</div>
    </div>
  )
}

function Aquifer() {
  // The ground cut open: rain soaking down, the water table, a well.
  const grains = Array.from({ length: 36 }, (_, i) => [14 + (i % 12) * 29 + (Math.floor(i / 12) % 2) * 14, 150 + Math.floor(i / 12) * 16])
  return (
    <svg className="tp-svg" viewBox="0 0 360 236" role="img" aria-label="Underground: soil, the water table, groundwater, and a well pumping it up">
      <rect x="0" y="66" width="360" height="8" fill="#4f9a4f" />
      <rect x="0" y="74" width="360" height="62" fill="#8b6b45" />
      <rect className="tp-aq__water" x="0" y="136" width="360" height="66" fill="#2e63a4" />
      {grains.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#c9a66b" opacity="0.75" />
      ))}
      <rect x="0" y="202" width="360" height="34" fill="#5b5f66" />
      <line x1="0" y1="136" x2="360" y2="136" stroke="#9adcff" strokeWidth="2.5" strokeDasharray="8 5" />
      {/* the house and its well */}
      <rect x="28" y="40" width="40" height="26" fill="#f3e6cc" />
      <path d="M22 40 L48 22 L74 40 Z" fill="#8b3a2b" />
      <rect x="92" y="44" width="7" height="146" fill="#cfd5dd" />
      <path d="M86 44 H112 M106 44 V36" stroke="#cfd5dd" strokeWidth="4" />
      <text className="tp-svg__label tp-svg__label--blue" x="106" y="186">↑ pumped up</text>
      <text className="tp-svg__label" x="106" y="100">well</text>
      {/* rain, soaking down slowly */}
      {[230, 262, 294, 326].map((x, i) => (
        <path key={x} className="tp-aq__drop" style={{ animationDelay: `${i * 300}ms` }} d={`M${x} 6 v14 M${x - 8} 24 v12`} stroke="#9adcff" strokeWidth="2" />
      ))}
      {[240, 300].map((x, i) => (
        <path key={x} className="tp-water__arrow" style={{ animationDelay: `${600 + i * 300}ms` }} d={`M${x} 78 V128`} stroke="#9adcff" markerEnd="url(#tp-aq-arrow)" />
      ))}
      <defs>
        <marker id="tp-aq-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#9adcff" />
        </marker>
      </defs>
      <text className="tp-svg__label" x="270" y="56" textAnchor="middle">rain soaks in, slowly</text>
      <text className="tp-svg__label tp-svg__label--blue" x="110" y="130">water table</text>
      <text className="tp-svg__label" x="262" y="190" textAnchor="middle">groundwater (aquifer)</text>
      <text className="tp-svg__label tp-svg__label--muted" x="232" y="226" textAnchor="middle">solid rock</text>
    </svg>
  )
}

const FIXES: { n: number; emoji: string; text: string; letter: string; problem: string; why: string }[] = [
  { n: 1, emoji: '🏞️', text: 'Remington protects the plants on stream banks', letter: 'B', problem: 'mud in streams', why: 'Roots hold the soil, so less mud washes in.' },
  { n: 2, emoji: '🐝', text: 'BeeCome Farms goes organic', letter: 'D', problem: 'fertilizer in lakes', why: 'No chemical fertilizer to wash into the lakes.' },
  { n: 3, emoji: '🧺', text: "The Wests shop at the farmers' market", letter: 'H', problem: 'food that travels far', why: 'Local food travels a short way, so less fuel is burned.' },
  { n: 4, emoji: '🎁', text: 'Margaret makes gifts from recycled items', letter: 'G', problem: 'industrial waste', why: 'Fewer new goods made means less factory waste.' },
  { n: 5, emoji: '⚡', text: 'Sand City studies every way to make power', letter: 'E', problem: 'dams flood land', why: 'Dams make power. The study checks the harm before anything is built.' },
  { n: 6, emoji: '🚽', text: 'The Forest family gets a water-saving toilet', letter: 'C', problem: 'groundwater used up', why: 'Less water used means less groundwater pumped up.' },
  { n: 7, emoji: '🚶', text: 'A&M rewards staff who walk to work', letter: 'A', problem: 'air pollution, acid rain', why: 'Fewer cars means less air pollution, so less acid rain.' },
  { n: 8, emoji: '✈️', text: "Lydia can't bring her plants home", letter: 'F', problem: 'invasive species', why: 'Plants from far away could become invasive here.' },
]

function Fixes() {
  const [open, setOpen] = useState<Set<number>>(new Set())
  return (
    <div className="tp-sort">
      <p className="tp-sort__ask">Guess the letter first, then tap: which problem does it solve?</p>
      <div className="tp-sort__grid tp-sort__grid--wide">
        {FIXES.map((f, i) => {
          const shown = open.has(i)
          return (
            <button
              key={f.n}
              className={`tp-sort__card tp-fixes__card${shown ? ' is-bio' : ''}`}
              onClick={() => {
                sfx.click()
                setOpen((o) => new Set(o).add(i))
                speak(`Number ${f.n}, ${f.text}: problem ${f.letter}, ${f.problem}. ${f.why}`)
              }}
            >
              <span className="tp-fixes__n">#{f.n}</span>
              <span className="tp-sort__emoji">{f.emoji}</span>
              <span className="tp-sort__name">{f.text}</span>
              <span className="tp-sort__verdict">
                {shown ? `${f.letter} · ${f.problem}` : '?'}
                {shown && <small>{f.why}</small>}
              </span>
            </button>
          )
        })}
      </div>
      <p className="muted tp-sort__count">
        {open.size === FIXES.length ? '✅ All 8 matched!' : `${open.size} of ${FIXES.length} flipped`}
      </p>
    </div>
  )
}
