import { cardRank, cardSuit, combosOf, drawCards, handClass, MATRIX_LABELS, VALUE_TO_RANK } from './cards'
import { categorize, type Categorization } from './evaluate'
import { ACTION_META, ACTION_ORDER, BOARD_CONDITION_LABEL, BUCKET_NAME } from './meta'
import type {
  Action,
  BoardCondition,
  Card,
  ConditionalRule,
  Scenario,
  Texture,
  VillainAction,
} from './types'

export function contextActions(va: VillainAction): Action[] {
  return va === 'bet' ? ['fold', 'call', 'allin'] : ['check', 'bet25', 'bet50', 'bet100', 'allin']
}

export function coerceAction(action: Action, va: VillainAction): Action {
  if (va === 'bet') {
    if (action === 'check') return 'fold'
    if (action === 'bet25' || action === 'bet50' || action === 'bet100') return 'call'
    return action
  }
  if (action === 'fold' || action === 'call') return 'check'
  return action
}

export function remapScenarioActions(s: Scenario, va: VillainAction): Scenario {
  const rules = { ...s.rules }
  for (const k of Object.keys(rules) as (keyof typeof rules)[])
    rules[k] = { ...rules[k], action: coerceAction(rules[k].action, va) }
  const overrides = Object.fromEntries(
    Object.entries(s.overrides).map(([k, v]) => [k, { ...v, action: coerceAction(v.action, va) }]),
  )
  const conditionals = s.conditionals.map((c) => ({ ...c, action: coerceAction(c.action, va) }))
  return { ...s, villainAction: va, rules, overrides, conditionals }
}

export interface BoardFeatures {
  top: number
  straightPossible: boolean
  flushPossible: boolean
  connected: boolean
}

export function boardFeatures(board: Card[]): BoardFeatures {
  const ranks = [...new Set(board.map(cardRank))]
  const withLowAce = ranks.includes(14) ? [...ranks, 1] : ranks
  let straightPossible = false
  for (let low = 1; low <= 10 && !straightPossible; low++) {
    const inWindow = new Set(withLowAce.filter((r) => r >= low && r <= low + 4).map((r) => (r === 1 ? 14 : r)))
    if (inWindow.size >= 3) straightPossible = true
  }
  let connected = false
  for (let i = 0; i < withLowAce.length; i++)
    for (let j = i + 1; j < withLowAce.length; j++) {
      const a = withLowAce[i]
      const b = withLowAce[j]
      const same = (a === 1 && b === 14) || (a === 14 && b === 1)
      if (!same && a !== b && Math.abs(a - b) <= 4) connected = true
    }
  return {
    top: Math.max(...ranks),
    straightPossible,
    flushPossible: new Set(board.map(cardSuit)).size === 1,
    connected,
  }
}

export function matchesBoardCondition(cond: BoardCondition, f: BoardFeatures): boolean {
  switch (cond) {
    case 'any':
      return true
    case 'straightPossible':
      return f.straightPossible
    case 'lowDry':
      return f.top <= 8 && !f.straightPossible && !f.flushPossible
    case 'highConnected':
      return f.top >= 9 && !f.straightPossible && f.connected
  }
}

function matchConditional(s: Scenario, cat: Categorization, f: BoardFeatures): ConditionalRule | null {
  for (const c of s.conditionals) {
    if (!c.enabled) continue
    if (c.buckets.length && !c.buckets.includes(cat.bucket)) continue
    if (s.stack < c.stackMin || s.stack > c.stackMax) continue
    if (!matchesBoardCondition(c.board, f)) continue
    if (c.minPairRank !== null && (cat.pairRank ?? 0) < c.minPairRank) continue
    return c
  }
  return null
}

const BUCKET_GROUPS: [string, string[]][] = [
  ['ТП и сильнее', ['setplus', 'twopair', 'tpStrong', 'tpWeak']],
  ['Пары и сильнее', ['setplus', 'twopair', 'tpStrong', 'tpWeak', 'second', 'under']],
  ['2-я / 3-я пара', ['second', 'under']],
  ['Блефы (без пары)', ['fd', 'oesd', 'gutshot', 'overs', 'akhigh', 'air']],
]

function describeBuckets(buckets: ConditionalRule['buckets']): string {
  if (!buckets.length) return 'Любые руки'
  const key = [...buckets].sort().join()
  const group = BUCKET_GROUPS.find(([, ids]) => [...ids].sort().join() === key)
  return group ? group[0] : buckets.map((b) => BUCKET_NAME[b]).join(', ')
}

export function describeConditional(c: ConditionalRule): string {
  const parts: string[] = []
  parts.push(describeBuckets(c.buckets))
  if (c.minPairRank !== null) parts.push(`пара ${VALUE_TO_RANK[c.minPairRank]}+`)
  if (c.stackMin > 5 || c.stackMax < 15) parts.push(`стек ${c.stackMin}–${c.stackMax}bb`)
  if (c.board !== 'any') parts.push(BOARD_CONDITION_LABEL[c.board].toLowerCase())
  return `${parts.join(' · ')} → ${ACTION_META[c.action].label}`
}

interface Decision {
  action: Action
  note: string
  source: 'override' | 'conditional' | 'rule'
  conditional: ConditionalRule | null
}

function decide(s: Scenario, label: string, cat: Categorization, f: BoardFeatures): Decision {
  const ov = s.overrides[label]
  const cond = matchConditional(s, cat, f)
  const rule = s.rules[cat.bucket]
  const fallbackNote = cond?.note || rule.note
  if (ov)
    return {
      action: coerceAction(ov.action, s.villainAction),
      note: ov.note || fallbackNote,
      source: 'override',
      conditional: null,
    }
  if (cond)
    return { action: coerceAction(cond.action, s.villainAction), note: cond.note, source: 'conditional', conditional: cond }
  return { action: coerceAction(rule.action, s.villainAction), note: rule.note, source: 'rule', conditional: null }
}

export interface HandResolution extends Decision {
  label: string
  category: Categorization
}

export function resolveHand(s: Scenario, hole: [Card, Card], board: Card[]): HandResolution {
  const label = handClass(hole[0], hole[1])
  const category = categorize(hole, board)
  return { label, category, ...decide(s, label, category, boardFeatures(board)) }
}

export function actionForCategory(s: Scenario, cat: Categorization, board: Card[]): Action {
  return decide(s, '', cat, boardFeatures(board)).action
}

export interface MatrixCell {
  label: string
  dist: [Action, number][]
  combos: number
  overridden: boolean
}

export function buildMatrix(s: Scenario, board: Card[]): MatrixCell[] {
  const blocked = new Set(board)
  const f = boardFeatures(board)
  return MATRIX_LABELS.map((label) => {
    const combos = combosOf(label).filter(([a, b]) => !blocked.has(a) && !blocked.has(b))
    const overridden = !!s.overrides[label]
    if (combos.length === 0) return { label, dist: [], combos: 0, overridden }
    const counts = new Map<Action, number>()
    for (const c of combos) {
      const a = decide(s, label, categorize(c, board), f).action
      counts.set(a, (counts.get(a) ?? 0) + 1)
    }
    const dist = ACTION_ORDER.filter((a) => counts.has(a)).map(
      (a) => [a, counts.get(a)! / combos.length] as [Action, number],
    )
    return { label, dist, combos: combos.length, overridden }
  })
}

export function matchesTexture(board: Card[], t: Texture): boolean {
  if (t === 'any') return true
  const ranks = board.map(cardRank).sort((a, b) => b - a)
  const suits = new Set(board.map(cardSuit))
  const paired = new Set(ranks).size < 3
  switch (t) {
    case 'high':
      return !paired && ranks[0] >= 12
    case 'low':
      return !paired && ranks[0] <= 9
    case 'paired':
      return paired
    case 'monotone':
      return suits.size === 1
    case 'wet': {
      if (paired || suits.size > 2) return false
      const span = ranks[0] - ranks[2]
      const wheelSpan = ranks[0] === 14 ? ranks[1] - 1 : Infinity
      return span <= 4 || wheelSpan <= 4
    }
  }
}

export function generateBoard(s: Pick<Scenario, 'flop' | 'texture'>): Card[] {
  if (s.flop && s.flop.length === 3) return [...s.flop]
  let board = drawCards(3)
  for (let i = 0; i < 600 && !matchesTexture(board, s.texture); i++) board = drawCards(3)
  return board
}

export interface DealtHand {
  id: string
  scenarioId: string
  stack: number
  hole: [Card, Card]
  board: Card[]
}

export function stackOverlap(s: Scenario, min: number, max: number): [number, number] | null {
  const lo = Math.max(s.stack, min)
  const hi = Math.min(s.stackTo, max)
  return lo <= hi ? [lo, hi] : null
}

export function dealHand(pool: Scenario[], stackMin: number, stackMax: number): DealtHand {
  const s = pool[Math.floor(Math.random() * pool.length)]
  const [lo, hi] = stackOverlap(s, stackMin, stackMax) ?? [s.stack, s.stack]
  const stack = lo + Math.floor(Math.random() * (hi - lo + 1))
  const board = generateBoard(s)
  const [a, b] = drawCards(2, board)
  const hole: [Card, Card] = cardRank(a) >= cardRank(b) ? [a, b] : [b, a]
  return { id: Math.random().toString(36).slice(2), scenarioId: s.id, stack, hole, board }
}

const round1 = (n: number) => Math.round(n * 10) / 10

export function tableMath(s: Scenario) {
  const behind = round1(s.stack - s.pot / 2)
  const bet = s.villainAction === 'bet' ? round1(Math.min(behind, (s.pot * s.villainBetPct) / 100)) : 0
  return {
    heroStack: behind,
    villainStack: round1(behind - bet),
    bet,
    pot: s.pot,
    spr: s.pot > 0 ? round1(behind / s.pot) : 0,
  }
}

export function actionAmount(s: Scenario, a: Action): number | null {
  const m = tableMath(s)
  switch (a) {
    case 'bet25':
      return round1(Math.min(m.heroStack, s.pot * 0.25))
    case 'bet50':
      return round1(Math.min(m.heroStack, s.pot * 0.5))
    case 'bet100':
      return round1(Math.min(m.heroStack, s.pot))
    case 'allin':
      return m.heroStack
    case 'call':
      return m.bet
    default:
      return null
  }
}

export const fmtBB = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))
