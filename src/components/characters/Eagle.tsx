import { useId } from 'react'
import './characters.css'

export type EagleMood = 'idle' | 'talk' | 'cheer' | 'worried' | 'fly'

type Props = {
  mood?: EagleMood
  size?: number
  className?: string
  /** Read out to screen readers. Leave empty when the eagle is decoration. */
  label?: string
}

const INK = '#1c2430'
const BODY = '#d9822b'
const BODY_DARK = '#a55a1d'
const CREST = '#8a4413'
const CREAM = '#ffe6bf'
const BEAK = '#ffc233'
const BEAK_DARK = '#e8920c'
const SCARF = '#1f7a4d'
const SCARF_DARK = '#145c38'

/**
 * Cami, Camino's eagle: a round amber cartoon eagle with a swept-back crest and a green
 * scarf. Vector art, so every part moves on its own: the moods are CSS animations on
 * named parts (wings, beak, eyes, brows), switched with data-mood.
 */
export function Eagle({ mood = 'idle', size = 160, className = '', label }: Props) {
  // Several eagles can share a page, so the eye clip needs its own id.
  const eyeClip = `cami-eyes-${useId().replace(/:/g, '')}`
  return (
    <svg
      className={`char eagle ${className}`}
      data-mood={mood}
      viewBox="0 0 200 222"
      width={size}
      height={(size * 222) / 200}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={eyeClip}>
          <ellipse cx="80" cy="82" rx="16" ry="20" />
          <ellipse cx="120" cy="82" rx="16" ry="20" />
        </clipPath>
      </defs>
      <ellipse className="char-shadow" cx="100" cy="214" rx="48" ry="6" fill={INK} opacity="0.12" />
      <g className="char-rig">
        <path d="M78 196 L64 214 L86 206 L100 216 L114 206 L136 214 L122 196 Z" fill={BODY_DARK} />
        <g className="char-body">
          <path d="M100 118 C142 118 160 144 160 170 C160 196 134 206 100 206 C66 206 40 196 40 170 C40 144 58 118 100 118 Z" fill={BODY} />
          <ellipse cx="100" cy="176" rx="32" ry="24" fill={CREAM} />
          <path
            d="M90 172 l6 5 l6 -5 M100 184 l6 5 l6 -5"
            stroke="#f0c48a"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="eagle-feet">
            <path d="M74 198 h18 v5 l5 7 h-8 l-3 -4 l-3 4 h-8 l-3 -4 l-3 4 h-5 l5 -7 z" fill={BEAK_DARK} />
            <path d="M108 198 h18 v5 l5 7 h-5 l-3 -4 l-3 4 h-8 l-3 -4 l-3 4 h-8 l5 -7 z" fill={BEAK_DARK} />
          </g>
          <g className="eagle-wing eagle-wing-left">
            <path d="M52 140 C32 144 18 160 14 178 L26 172 L20 188 L34 178 L34 192 L46 178 C54 166 58 152 58 142 Z" fill={BODY_DARK} />
          </g>
          <g className="eagle-wing eagle-wing-right">
            <path d="M148 140 C168 144 182 160 186 178 L174 172 L180 188 L166 178 L166 192 L154 178 C146 166 142 152 142 142 Z" fill={BODY_DARK} />
          </g>
          <g className="char-head">
            <path
              d="M86 38 C84 20 96 8 112 8 C104 14 104 20 108 26 C114 12 132 8 146 14 C132 18 128 26 130 34 C140 28 152 30 158 38 C146 40 140 46 138 52 Z"
              fill={CREST}
            />
            <ellipse cx="100" cy="84" rx="64" ry="54" fill={BODY} />
            <ellipse cx="100" cy="90" rx="50" ry="40" fill={CREAM} />
            <circle cx="62" cy="104" r="9" fill="#ff8f7a" opacity="0.5" />
            <circle cx="138" cy="104" r="9" fill="#ff8f7a" opacity="0.5" />
            <g className="char-eyes">
              <g className="char-eye">
                <ellipse cx="80" cy="82" rx="14" ry="18" fill={INK} />
                <circle cx="85" cy="74" r="5.6" fill="#fff" />
                <circle cx="75" cy="90" r="2.6" fill="#fff" />
              </g>
              <g className="char-eye">
                <ellipse cx="120" cy="82" rx="14" ry="18" fill={INK} />
                <circle cx="125" cy="74" r="5.6" fill="#fff" />
                <circle cx="115" cy="90" r="2.6" fill="#fff" />
              </g>
            </g>
            <g className="eagle-lids" fill={CREAM} clipPath={`url(#${eyeClip})`}>
              <path d="M60 58 H99 V67 L60 82 Z" />
              <path d="M101 58 H140 V82 L101 67 Z" />
            </g>
            <path className="char-happy-eyes" d="M66 86 q14 -18 28 0 M106 86 q14 -18 28 0" stroke={INK} strokeWidth="6.5" fill="none" strokeLinecap="round" />
            <g className="char-brows" stroke={CREST} strokeWidth="7" strokeLinecap="round" fill="none">
              <path className="char-brow char-brow-left" d="M64 56 Q78 46 92 55" />
              <path className="char-brow char-brow-right" d="M108 55 Q122 46 136 56" />
            </g>
            <path className="eagle-mouth" d="M88 112 Q100 120 112 115 Q108 130 99 130 Q90 126 88 112 Z" fill="#8c2f2a" />
            <path className="eagle-beak-lower" d="M88 110 Q100 120 112 114 Q108 130 98 130 Q90 126 88 110 Z" fill={BEAK_DARK} />
            <path d="M82 100 Q100 86 118 100 Q124 114 108 126 Q106 114 100 113 Q90 113 82 100 Z" fill={BEAK} />
            <path className="char-sweat" d="M162 44 q10 15 0 22 q-10 -7 0 -22 z" fill="#2f8fd0" stroke="#fff" strokeWidth="2" />
          </g>
          <g className="eagle-scarf">
            <path d="M58 132 Q100 152 142 132 L138 146 Q100 164 62 146 Z" fill={SCARF} />
            <path d="M100 152 L90 172 L106 168 Z" fill={SCARF} />
            <circle cx="100" cy="152" r="7" fill={SCARF_DARK} />
          </g>
        </g>
      </g>
    </svg>
  )
}
