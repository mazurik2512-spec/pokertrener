import type { Card } from './types'

export const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'] as const
export const SUITS = ['s', 'h', 'd', 'c'] as const
export type Suit = (typeof SUITS)[number]

export const SUIT_SYMBOL: Record<Suit, string> = { s: '♠', h: '♥', d: '♦', c: '♣' }
export const SUIT_NAME: Record<Suit, string> = { s: 'пики', h: 'червы', d: 'бубны', c: 'трефы' }

const RANK_VALUE: Record<string, number> = {
  A: 14, K: 13, Q: 12, J: 11, T: 10,
  '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2,
}

export const VALUE_TO_RANK: Record<number, string> = {
  14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: 'T',
  9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2', 1: 'A',
}

export const cardRank = (c: Card) => RANK_VALUE[c[0]]
export const cardSuit = (c: Card) => c[1] as Suit

export const DECK: Card[] = RANKS.flatMap((r) => SUITS.map((s) => `${r}${s}`))
const DECK_SET = new Set(DECK)

export function isValidCard(c: unknown): c is Card {
  return typeof c === 'string' && DECK_SET.has(c)
}

export function handClass(a: Card, b: Card): string {
  const [hi, lo] = cardRank(a) >= cardRank(b) ? [a, b] : [b, a]
  if (hi[0] === lo[0]) return hi[0] + lo[0]
  return hi[0] + lo[0] + (hi[1] === lo[1] ? 's' : 'o')
}

export function matrixLabel(row: number, col: number): string {
  if (row === col) return RANKS[row] + RANKS[col]
  if (col > row) return RANKS[row] + RANKS[col] + 's'
  return RANKS[col] + RANKS[row] + 'o'
}

export const MATRIX_LABELS: string[] = Array.from({ length: 169 }, (_, i) =>
  matrixLabel(Math.floor(i / 13), i % 13),
)
export const MATRIX_LABEL_SET = new Set(MATRIX_LABELS)

export function combosOf(label: string): [Card, Card][] {
  const r1 = label[0]
  const r2 = label[1]
  const out: [Card, Card][] = []
  if (label.length === 2) {
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) out.push([r1 + SUITS[i], r2 + SUITS[j]])
    return out
  }
  if (label[2] === 's') return SUITS.map((s) => [r1 + s, r2 + s] as [Card, Card])
  for (const s1 of SUITS) for (const s2 of SUITS) if (s1 !== s2) out.push([r1 + s1, r2 + s2])
  return out
}

export function drawCards(n: number, exclude: Iterable<Card> = []): Card[] {
  const blocked = new Set(exclude)
  const pool = DECK.filter((c) => !blocked.has(c))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, n)
}
