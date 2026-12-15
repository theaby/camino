type RecognitionResult = { 0: { transcript: string }; isFinal: boolean }

type RecognitionEvent = {
  resultIndex: number
  results: ArrayLike<RecognitionResult>
}

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

type RecognitionCtor = new () => Recognition

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const host = window as Window & {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null
}

export function canRecognizeSpeech(): boolean {
  return recognitionCtor() !== null
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/**
 * Camino teaches Latin American Spanish. Prefer a Mexican, US, or pan-Latin-American voice,
 * then any Spanish voice that is not from Spain, then whatever Spanish voice exists.
 */
export const SPEECH_LANG = 'es-MX'
const PREFERRED_VOICES = ['es-mx', 'es-us', 'es-419'] as const

export function pickSpanishVoice<T extends { lang: string }>(voices: readonly T[]): T | undefined {
  const lang = (voice: T) => voice.lang.toLowerCase().replace('_', '-')
  for (const preferred of PREFERRED_VOICES) {
    const match = voices.find((voice) => lang(voice).startsWith(preferred))
    if (match) return match
  }
  return (
    voices.find((voice) => lang(voice).startsWith('es-') && !lang(voice).startsWith('es-es')) ??
    voices.find((voice) => lang(voice).startsWith('es'))
  )
}

function spanishVoice(): SpeechSynthesisVoice | undefined {
  if (!canSpeak()) return undefined
  return pickSpanishVoice(window.speechSynthesis.getVoices())
}

export type VoiceStyle = { pitch?: number; rate?: number }

/** Speak Spanish aloud. `onEnd` runs when speech finishes, is cancelled, or fails. */
export function speakSpanish(text: string, style: VoiceStyle = {}, onEnd?: () => void): void {
  if (!canSpeak()) {
    onEnd?.()
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = spanishVoice()
  utterance.lang = voice?.lang ?? SPEECH_LANG
  utterance.rate = style.rate ?? 0.92
  utterance.pitch = style.pitch ?? 1
  if (voice) utterance.voice = voice
  if (onEnd) {
    utterance.onend = () => onEnd()
    utterance.onerror = () => onEnd()
  }
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (!canSpeak()) return
  window.speechSynthesis.cancel()
}

export function startRecognition(handlers: {
  onTranscript: (text: string) => void
  onError: (code: string) => void
  onEnd: () => void
}): { stop: () => void } | null {
  const Ctor = recognitionCtor()
  if (!Ctor) return null
  const recognition = new Ctor()
  recognition.lang = SPEECH_LANG
  recognition.interimResults = true
  recognition.continuous = false
  recognition.onresult = (event) => {
    let text = ''
    for (let i = 0; i < event.results.length; i++) {
      text += event.results[i]?.[0]?.transcript ?? ''
    }
    handlers.onTranscript(text.trim())
  }
  recognition.onerror = (event) => handlers.onError(event.error)
  recognition.onend = () => handlers.onEnd()
  try {
    recognition.start()
  } catch {
    handlers.onError('start-failed')
    return null
  }
  return {
    stop() {
      try {
        recognition.stop()
      } catch {
        // Already stopped.
      }
    },
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    window.speechSynthesis.getVoices()
  })
}
