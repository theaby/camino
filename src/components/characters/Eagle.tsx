import './characters.css'

export type EagleMood = 'idle' | 'talk' | 'cheer' | 'worried' | 'fly'
export type EagleDesign = 'friendly' | 'fledgling'

type Props = {
  mood?: EagleMood
  size?: number
  className?: string
  /** Read out to screen readers. Leave empty when the eagle is decoration. */
  label?: string
  design?: EagleDesign
}

const FEATHER = '#c98a3a'
const FEATHER_DARK = '#a2672a'
const BELLY = '#f4ddae'
const HEAD = '#fff6e6'
const BEAK = '#f5a524'
const BEAK_DARK = '#d9820f'
const INK = '#1c2430'
const SCARF = '#1f7a4d'
const SCARF_DARK = '#145c38'

/** Soft brows set high, big shiny eyes, rounded head feathers, a small hooked beak. */
function FriendlyFace() {
  return (
    <>
      <path d="M66 54 C52 44 46 58 58 64 C46 64 48 78 62 76 Z" fill={HEAD} />
      <path d="M134 54 C148 44 154 58 142 64 C154 64 152 78 138 76 Z" fill={HEAD} />
      <circle cx="100" cy="78" r="44" fill={HEAD} />
      <circle cx="68" cy="94" r="8" fill="#f6a8a0" opacity="0.6" />
      <circle cx="132" cy="94" r="8" fill="#f6a8a0" opacity="0.6" />
      <g className="char-eyes">
        <g className="char-eye">
          <ellipse cx="82" cy="78" rx="9" ry="11" fill={INK} />
          <circle cx="85" cy="73" r="3.6" fill="#fff" />
          <circle cx="79.5" cy="83" r="1.6" fill="#fff" />
        </g>
        <g className="char-eye">
          <ellipse cx="118" cy="78" rx="9" ry="11" fill={INK} />
          <circle cx="121" cy="73" r="3.6" fill="#fff" />
          <circle cx="115.5" cy="83" r="1.6" fill="#fff" />
        </g>
      </g>
      <path className="char-happy-eyes" d="M73 80 q9 -11 18 0 M109 80 q9 -11 18 0" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <g className="char-brows" stroke="#b9865a" strokeWidth="4" strokeLinecap="round" fill="none">
        <path className="char-brow char-brow-left" d="M73 58 Q82 52 91 57" />
        <path className="char-brow char-brow-right" d="M109 57 Q118 52 127 58" />
      </g>
      <path className="eagle-beak-lower" d="M92 99 Q100 104 107 101 Q103 110 97 109 Q93 106 92 99 Z" fill={BEAK_DARK} />
      <path d="M88 91 Q100 82 112 90 Q116 99 109 106 Q106 100 100 99 Q91 99 88 91 Z" fill={BEAK} />
    </>
  )
}

/** A young eagle: fluffy crown, no brows, big eyes, a short beak. */
function FledglingFace() {
  return (
    <>
      <circle cx="100" cy="80" r="45" fill={HEAD} />
      <path d="M84 40 C84 28 96 28 98 38 C100 26 114 28 112 40 C120 34 126 42 118 48 L82 48 C74 42 78 34 84 40 Z" fill={HEAD} />
      <circle cx="68" cy="96" r="8.5" fill="#f6a8a0" opacity="0.6" />
      <circle cx="132" cy="96" r="8.5" fill="#f6a8a0" opacity="0.6" />
      <g className="char-eyes">
        <g className="char-eye">
          <circle cx="81" cy="80" r="12" fill={INK} />
          <circle cx="85" cy="75" r="4.4" fill="#fff" />
          <circle cx="77.5" cy="85" r="2" fill="#fff" />
        </g>
        <g className="char-eye">
          <circle cx="119" cy="80" r="12" fill={INK} />
          <circle cx="123" cy="75" r="4.4" fill="#fff" />
          <circle cx="115.5" cy="85" r="2" fill="#fff" />
        </g>
      </g>
      <path className="char-happy-eyes" d="M71 82 q10 -12 20 0 M109 82 q10 -12 20 0" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <g className="char-brows" stroke="#b9865a" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0">
        <path className="char-brow char-brow-left" d="M73 60 Q81 55 89 59" />
        <path className="char-brow char-brow-right" d="M111 59 Q119 55 127 60" />
      </g>
      <path className="eagle-beak-lower" d="M93 101 Q100 105 106 102 Q103 109 98 109 Q94 106 93 101 Z" fill={BEAK_DARK} />
      <path d="M89 94 Q100 86 111 93 Q113 100 107 105 Q104 101 100 100 Q92 100 89 94 Z" fill={BEAK} />
    </>
  )
}

/**
 * Cami, Camino's eagle. Vector art, so every part moves on its own: the moods are CSS
 * animations on named parts (wings, beak, eyes, brows), switched with data-mood.
 */
export function Eagle({ mood = 'idle', size = 160, className = '', label, design = 'friendly' }: Props) {
  return (
    <svg
      className={`char eagle ${className}`}
      data-mood={mood}
      viewBox="0 0 200 220"
      width={size}
      height={(size * 220) / 200}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ellipse className="char-shadow" cx="100" cy="210" rx="46" ry="7" fill={INK} opacity="0.12" />
      <g className="char-rig">
        <g className="eagle-feet">
          <path d="M80 192 q-6 10 -12 12 h10 l4 -4 l4 4 h8 q-6 -4 -6 -12 z" fill={BEAK_DARK} />
          <path d="M120 192 q6 10 12 12 h-10 l-4 -4 l-4 4 h-8 q6 -4 6 -12 z" fill={BEAK_DARK} />
        </g>
        <g className="char-body">
          <g className="eagle-wing eagle-wing-left">
            <path
              d="M56 118 C30 126 20 160 30 192 C38 186 44 182 52 184 C48 176 54 170 60 170 C58 158 64 140 70 128 Z"
              fill={FEATHER_DARK}
            />
            <path d="M40 176 q6 -16 18 -24 M36 160 q8 -14 22 -20" stroke={FEATHER} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
          <g className="eagle-wing eagle-wing-right">
            <path
              d="M144 118 C170 126 180 160 170 192 C162 186 156 182 148 184 C152 176 146 170 140 170 C142 158 136 140 130 128 Z"
              fill={FEATHER_DARK}
            />
            <path d="M160 176 q-6 -16 -18 -24 M164 160 q-8 -14 -22 -20" stroke={FEATHER} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
          <ellipse cx="100" cy="150" rx="56" ry="50" fill={FEATHER} />
          <ellipse cx="100" cy="160" rx="34" ry="34" fill={BELLY} />
          <path
            d="M88 150 l6 6 l6 -6 M100 166 l6 6 l6 -6 M84 170 l6 6 l6 -6"
            stroke="#e2bd84"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="char-head">
            {design === 'fledgling' ? <FledglingFace /> : <FriendlyFace />}
            <path className="char-sweat" d="M142 46 q9 14 0 20 q-9 -6 0 -20 z" fill="#4fb3e8" />
          </g>
          <g className="eagle-scarf">
            <path d="M64 112 Q100 128 136 112 L128 124 Q100 138 72 124 Z" fill={SCARF} />
            <path d="M100 128 L90 150 L104 146 Z" fill={SCARF} />
            <circle cx="100" cy="128" r="6.5" fill={SCARF_DARK} />
          </g>
        </g>
      </g>
    </svg>
  )
}
