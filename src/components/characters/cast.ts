import type { Look } from './Person'

export type CastId = 'cami' | 'lucia' | 'mateo' | 'rosa' | 'diego'

export type CastMember = {
  id: CastId
  name: string
  /** One line about who they are, shown when they first appear. */
  about: string
  /** Missing for Cami, who is drawn by the Eagle component. */
  look?: Look
}

/** Camino's recurring characters. Their stories are set in Latin America. */
export const CAST: Record<CastId, CastMember> = {
  cami: { id: 'cami', name: 'Cami', about: 'An eagle who has flown every road in Latin America.' },
  lucia: {
    id: 'lucia',
    name: 'Lucía',
    about: 'A graphic designer in Mexico City who never says no to tacos.',
    look: { skin: '#c68a62', hair: '#2b1b14', hairStyle: 'long', shirt: '#e0684b', earrings: true },
  },
  mateo: {
    id: 'mateo',
    name: 'Mateo',
    about: 'A teacher from Bogotá, always a little late, always with a book.',
    look: { skin: '#e3b48f', hair: '#3b2a20', hairStyle: 'short', shirt: '#3a6ea5', glasses: true, beard: true },
  },
  rosa: {
    id: 'rosa',
    name: 'Doña Rosa',
    about: 'She runs the café on the corner and knows everyone’s order.',
    look: { skin: '#a86e4c', hair: '#bdb6ae', hairStyle: 'bun', shirt: '#9b6fb5', apron: '#1f7a4d', earrings: true },
  },
  diego: {
    id: 'diego',
    name: 'Diego',
    about: 'Lucía’s little brother. Fourteen, plays fútbol, has opinions.',
    look: { skin: '#7a4e35', hair: '#16110e', hairStyle: 'curly', shirt: '#f0b429' },
  },
}
