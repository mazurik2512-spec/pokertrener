export type Action = 'check' | 'bet25' | 'bet50' | 'bet100' | 'allin' | 'fold' | 'call'
export type Position = 'SB' | 'BB'
export type PotType = 'limp' | 'minraise' | '3bet'
export type Texture = 'any' | 'high' | 'low' | 'paired' | 'monotone' | 'wet'
export type VillainAction = 'none' | 'check' | 'bet'
export type BoardCondition = 'any' | 'straightPossible' | 'lowDry' | 'highConnected'

export type BucketId =
  | 'setplus'
  | 'twopair'
  | 'tpStrong'
  | 'tpWeak'
  | 'second'
  | 'under'
  | 'fd'
  | 'oesd'
  | 'gutshot'
  | 'overs'
  | 'akhigh'
  | 'air'

export type Card = string

export interface StrategyRule {
  action: Action
  note: string
}

export interface ConditionalRule {
  id: string
  enabled: boolean
  buckets: BucketId[]
  stackMin: number
  stackMax: number
  board: BoardCondition
  minPairRank: number | null
  action: Action
  note: string
}

export interface Scenario {
  id: string
  name: string
  stack: number
  stackTo: number
  pot: number
  position: Position
  potType: PotType
  texture: Texture
  flop: Card[] | null
  villainAction: VillainAction
  villainBetPct: number
  rules: Record<BucketId, StrategyRule>
  conditionals: ConditionalRule[]
  overrides: Record<string, StrategyRule>
}

export interface Stats {
  total: number
  correct: number
  streak: number
  bestStreak: number
}

export interface TrainerSettings {
  selectedIds: string[]
  stackMin: number
  stackMax: number
}

export interface AppData {
  version: 2
  scenarios: Scenario[]
  stats: Stats
  trainer: TrainerSettings
}
