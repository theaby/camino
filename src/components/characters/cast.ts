import type { VoiceStyle } from '../../lib/speech'
import type { Look } from './Person'

export type CastId = 'cami' | 'lucia' | 'mateo' | 'rosa' | 'diego'

export type CastMember = {
  id: CastId
  name: string
  /** One line about who they are, shown in the story list. */
  about: string
  /** Missing for Cami, who is drawn by the Eagle component. */
  look?: Look
  /** Pitch and pace, so each character sounds a little different on one device voice. */
  voice: VoiceStyle
}

/** Camino's recurring characters. Their stories are set in Latin America. */
export const CAST: Record<CastId, CastMember> = {
  cami: {
    id: 'cami',
    name: 'Cami',
    about: 'An eagle who has flown every road in Latin America.',
    voice: { pitch: 1.25, rate: 0.95 },
  },
  lucia: {
    id: 'lucia',
    name: 'Lucía',
    about: 'A graphic designer in Mexico City who never says no to tacos.',
    look: { skin: '#c68a62', hair: '#2b1b14', hairStyle: 'long', shirt: '#e0684b', earrings: true },
    voice: { pitch: 1.1, rate: 0.95 },
  },
  mateo: {
    id: 'mateo',
    name: 'Mateo',
    about: 'A teacher from Bogotá, always a little late, always with a book.',
    look: { skin: '#e3b48f', hair: '#3b2a20', hairStyle: 'short', shirt: '#3a6ea5', glasses: true, beard: true },
    voice: { pitch: 0.8, rate: 0.9 },
  },
  rosa: {
    id: 'rosa',
    name: 'Doña Rosa',
    about: 'She runs the café on the corner and knows everyone’s order.',
    look: { skin: '#a86e4c', hair: '#bdb6ae', hairStyle: 'bun', shirt: '#9b6fb5', apron: '#1f7a4d', earrings: true },
    voice: { pitch: 0.95, rate: 0.85 },
  },
  diego: {
    id: 'diego',
    name: 'Diego',
    about: 'Lucía’s little brother. Fourteen, plays fútbol, has opinions.',
    look: { skin: '#7a4e35', hair: '#16110e', hairStyle: 'curly', shirt: '#f0b429' },
    voice: { pitch: 1.3, rate: 1 },
  },
}
