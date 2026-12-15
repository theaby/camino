import './characters.css'

export type PersonMood = 'idle' | 'talk' | 'happy' | 'worried'

export type Look = {
  skin: string
  hair: string
  hairStyle: 'long' | 'short' | 'bun' | 'curly'
  shirt: string
  glasses?: boolean
  beard?: boolean
  earrings?: boolean
  apron?: string
}

type Props = {
  look: Look
  mood?: PersonMood
  size?: number
  className?: string
  label?: string
}

const INK = '#1c2430'

function shade(hex: string, amount: number): string {
  const value = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) => Math.max(0, Math.min(255, ((value >> shift) & 255) + amount))
  return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, '0')).join('')}`
}

function HairBack({ look }: { look: Look }) {
  if (look.hairStyle === 'long') {
    return <path d="M58 96 C50 36 150 36 142 96 L150 172 Q100 186 50 172 Z" fill={look.hair} />
  }
  if (look.hairStyle === 'bun') return <circle cx="100" cy="42" r="17" fill={look.hair} />
  return null
}

function HairFront({ look }: { look: Look }) {
  switch (look.hairStyle) {
    case 'long':
      return <path d="M58 96 C52 40 148 40 142 96 C138 76 128 66 112 64 C100 78 80 82 58 96 Z" fill={look.hair} />
    case 'short':
      return <path d="M60 94 C52 40 148 38 140 94 C138 76 128 66 116 62 C104 72 82 74 60 94 Z" fill={look.hair} />
    case 'bun':
      return <path d="M60 94 C56 46 144 46 140 94 C134 72 114 64 100 66 C86 64 66 72 60 94 Z" fill={look.hair} />
    case 'curly':
      return (
        <g fill={look.hair}>
          {[
            [66, 80, 14],
            [76, 62, 15],
            [94, 54, 15],
            [112, 56, 15],
            [128, 66, 14],
            [136, 82, 12],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      )
  }
}

/** A story character: a head-and-shoulders figure that blinks, talks, and reacts. */
export function Person({ look, mood = 'idle', size = 140, className = '', label }: Props) {
  const skinShade = shade(look.skin, -28)
  return (
    <svg
      className={`char person ${className}`}
      data-mood={mood}
      viewBox="0 0 200 220"
      width={size}
      height={(size * 220) / 200}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className="char-rig">
        <g className="char-body">
          <HairBack look={look} />
          <path d="M36 220 C36 172 64 152 100 152 C136 152 164 172 164 220 Z" fill={look.shirt} />
          {look.apron ? <path d="M72 168 Q100 160 128 168 L132 220 H68 Z" fill={look.apron} /> : null}
          <path d="M86 126 h28 v30 q-14 10 -28 0 z" fill={skinShade} />
          <g className="char-head">
            <circle cx="62" cy="98" r="9" fill={look.skin} />
            <circle cx="138" cy="98" r="9" fill={look.skin} />
            {look.earrings ? (
              <g fill="#f0b429">
                <circle cx="61" cy="110" r="4" />
                <circle cx="139" cy="110" r="4" />
              </g>
            ) : null}
            <ellipse cx="100" cy="94" rx="38" ry="42" fill={look.skin} />
            {look.beard ? (
              <path d="M64 100 C66 142 134 142 136 100 C130 120 120 124 100 124 C80 124 70 120 64 100 Z" fill={look.hair} />
            ) : null}
            <HairFront look={look} />
            <circle cx="80" cy="110" r="6" fill="#f08c80" opacity="0.35" />
            <circle cx="120" cy="110" r="6" fill="#f08c80" opacity="0.35" />
            <g className="char-eyes">
              <ellipse className="char-eye" cx="86" cy="96" rx="4.5" ry="5.5" fill={INK} />
              <ellipse className="char-eye" cx="114" cy="96" rx="4.5" ry="5.5" fill={INK} />
            </g>
            <path className="char-happy-eyes" d="M80 98 q6 -7 12 0 M108 98 q6 -7 12 0" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {look.glasses ? (
              <g stroke={INK} strokeWidth="3" fill="none">
                <circle cx="86" cy="96" r="11" />
                <circle cx="114" cy="96" r="11" />
                <path d="M97 95 q3 -3 6 0" />
              </g>
            ) : null}
            <g className="char-brows" stroke={shade(look.hair, -10)} strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path className="char-brow char-brow-left" d="M79 82 q7 -4 14 0" />
              <path className="char-brow char-brow-right" d="M107 82 q7 -4 14 0" />
            </g>
            <path d="M98 104 q2 6 -2 8" stroke={skinShade} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path className="char-mouth-closed" d="M90 118 q10 7 20 0" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <g className="char-mouth-open">
              <ellipse cx="100" cy="119" rx="8" ry="6" fill="#7a2e2a" />
              <ellipse cx="100" cy="122" rx="5" ry="2.5" fill="#e8737a" />
            </g>
            <path className="char-sweat" d="M138 64 q9 14 0 20 q-9 -6 0 -20 z" fill="#4fb3e8" />
          </g>
        </g>
      </g>
    </svg>
  )
}
