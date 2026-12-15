import './characters.css'

export type EagleMood = 'idle' | 'talk' | 'cheer' | 'worried' | 'fly'

type Props = {
  mood?: EagleMood
  size?: number
  className?: string
  /** Read out to screen readers. Leave empty when the eagle is decoration. */
  label?: string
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

/**
 * Cami, Camino's eagle. Vector art, so every part moves on its own: the moods are CSS
 * animations on named parts (wings, beak, eyes, brows), switched with data-mood.
 */
export function Eagle({ mood = 'idle', size = 160, className = '', label }: Props) {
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
            <path d="M64 58 L44 50 L58 66 L42 70 L62 78 Z" fill={HEAD} />
            <path d="M136 58 L156 50 L142 66 L158 70 L138 78 Z" fill={HEAD} />
            <circle cx="100" cy="76" r="44" fill={HEAD} />
            <path d="M60 64 Q100 50 140 64 Q100 58 60 64 Z" fill="#f3e4c8" />
            <circle cx="70" cy="92" r="6" fill="#f4a6a0" opacity="0.55" />
            <circle cx="130" cy="92" r="6" fill="#f4a6a0" opacity="0.55" />
            <g className="char-eyes">
              <g className="char-eye">
                <circle cx="82" cy="76" r="9.5" fill="#f0b429" />
                <circle cx="83" cy="77" r="6.2" fill={INK} />
                <circle cx="85.5" cy="73.5" r="2.4" fill="#fff" />
              </g>
              <g className="char-eye">
                <circle cx="118" cy="76" r="9.5" fill="#f0b429" />
                <circle cx="117" cy="77" r="6.2" fill={INK} />
                <circle cx="119.5" cy="73.5" r="2.4" fill="#fff" />
              </g>
            </g>
            <path className="char-happy-eyes" d="M74 76 q8 -10 16 0 M110 76 q8 -10 16 0" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <g className="char-brows" stroke="#7a4a1c" strokeWidth="6" strokeLinecap="round" fill="none">
              <path className="char-brow char-brow-left" d="M70 62 Q82 58 93 66" />
              <path className="char-brow char-brow-right" d="M107 66 Q118 58 130 62" />
            </g>
            <path className="eagle-beak-lower" d="M90 98 Q100 104 108 100 Q104 112 96 110 Q91 106 90 98 Z" fill={BEAK_DARK} />
            <path d="M84 88 Q100 76 118 86 Q126 98 116 114 Q113 104 104 100 Q90 99 84 88 Z" fill={BEAK} />
            <path d="M92 86 q4 -2 8 0" stroke={BEAK_DARK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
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
