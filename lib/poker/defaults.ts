import { isValidCard, MATRIX_LABEL_SET } from './cards'
import { ALL_ACTIONS, BUCKET_IDS } from './meta'
import type {
  Action,
  AppData,
  BoardCondition,
  BucketId,
  ConditionalRule,
  Position,
  PotType,
  Scenario,
  Stats,
  StrategyRule,
  Texture,
  VillainAction,
} from './types'

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const r = (action: Action, note = ''): StrategyRule => ({ action, note })

export function blankRules(): Record<BucketId, StrategyRule> {
  return {
    setplus: r('allin'),
    twopair: r('allin'),
    tpStrong: r('allin'),
    tpWeak: r('check'),
    second: r('check'),
    under: r('check'),
    fd: r('allin'),
    oesd: r('allin'),
    gutshot: r('check'),
    overs: r('check'),
    akhigh: r('check'),
    air: r('check'),
  }
}

export function blankScenario(): Scenario {
  return {
    id: uid(),
    name: 'Новый сценарий',
    stack: 10,
    stackTo: 10,
    pot: 2,
    position: 'SB',
    potType: 'limp',
    texture: 'any',
    flop: null,
    villainAction: 'check',
    villainBetPct: 50,
    rules: blankRules(),
    conditionals: [],
    overrides: {},
  }
}

export function blankConditional(): ConditionalRule {
  return {
    id: uid(),
    enabled: true,
    buckets: [],
    stackMin: 5,
    stackMax: 15,
    board: 'any',
    minPairRank: null,
    action: 'check',
    note: '',
  }
}

const TP_PLUS: BucketId[] = ['setplus', 'twopair', 'tpStrong', 'tpWeak']
const PAIRS_PLUS: BucketId[] = [...TP_PLUS, 'second', 'under']
const BLUFFS: BucketId[] = ['fd', 'oesd', 'gutshot', 'overs', 'akhigh', 'air']

function cond(
  id: string,
  buckets: BucketId[],
  stackMin: number,
  stackMax: number,
  board: BoardCondition,
  action: Action,
  note: string,
  minPairRank: number | null = null,
): ConditionalRule {
  return { id, enabled: true, buckets, stackMin, stackMax, board, minPairRank, action, note }
}

export const CBET_PRESET_ID = 'preset-sb-cbet-limp'

export function cbetLimp(): Scenario {
  return {
    id: CBET_PRESET_ID,
    name: 'HU SB C-bet Limp Pot 5–15bb',
    stack: 5,
    stackTo: 15,
    pot: 2,
    position: 'SB',
    potType: 'limp',
    texture: 'any',
    flop: null,
    villainAction: 'check',
    villainBetPct: 50,
    rules: {
      setplus: r('check'),
      twopair: r('check'),
      tpStrong: r('check'),
      tpWeak: r('check'),
      second: r('check', 'Стек 11bb и ниже: слабые пары не ставим — чек, реализуем шоудаун.'),
      under: r('check', 'Стек 11bb и ниже: слабые пары не ставим — чек, реализуем шоудаун.'),
      fd: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
      oesd: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
      gutshot: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
      overs: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
      akhigh: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
      air: r('bet50', 'Блеф в лимп-поте — всегда 50% банка.'),
    },
    conditionals: [
      cond('cb-straight', TP_PLUS, 5, 15, 'straightPossible', 'allin',
        'На борде уже возможен готовый стрит: ТП и сильнее не даём дешёвых карт и сразу идём All-in.'),
      cond('cb-low', TP_PLUS, 5, 15, 'lowDry', 'bet100',
        'Низкий борд 8xx и ниже без готового стрита и флеша: ТП+ ставим потбет на флопе, на тёрне — пуш.'),
      cond('cb-high-conn', TP_PLUS, 5, 15, 'highConnected', 'bet100',
        'Высокий связанный борд 9xx+ без готовых стритов: ТП+ ставим потбет на флопе — дро должны платить максимум.'),
      cond('cb-short-tp', TP_PLUS, 5, 11, 'any', 'check',
        'Стек 11bb и ниже: ТП и сильнее на обычных бордах играем через чек.'),
      cond('cb-deep-mid', ['second', 'under'], 12, 15, 'any', 'check',
        'Стек 12bb+: исключение — вторая/третья пара девятками и выше играется чеком.', 9),
      cond('cb-deep-pairs', PAIRS_PLUS, 12, 15, 'any', 'bet50',
        'Стек 12bb+: пары и сильнее ставим 50% банка.'),
      cond('cb-bluffs', BLUFFS, 5, 15, 'any', 'bet50',
        'Блефы в лимп-поте всегда ставим 50% от банка.'),
    ],
    overrides: {},
  }
}

function limp8(): Scenario {
  return {
    id: 'preset-sb-limp-8',
    name: 'HU SB vs BB Limp Pot 8bb',
    stack: 8,
    stackTo: 8,
    pot: 2,
    position: 'SB',
    potType: 'limp',
    texture: 'any',
    flop: null,
    villainAction: 'check',
    villainBetPct: 50,
    rules: {
      setplus: r('bet50', 'Монстр при SPR 3.5: ставка 50% (1bb) провоцирует чек-рейз пуш от топ-пар и дро. Пуш сразу выбивает весь худший диапазон.'),
      twopair: r('allin', 'Две пары уязвимы к дро и бэкдорам. При 7bb за спиной пуш забирает максимум с топ-пар и защищает эквити.'),
      tpStrong: r('allin', 'Топ-пара с хорошим кикером (или оверпара) далеко впереди лимп-диапазона BB. Пуш получает колл от худших пар и дро.'),
      tpWeak: r('check', 'В коротком стеке 8bb топ-пара со слабым кикером не имеет фолд-эквити против пуша: лучшие руки не выбросят, худшие сфолдят. Играем чек, реализуем шоудаун.'),
      second: r('check', 'Средняя пара — чистое шоудаун-вэлью. Ставкой выбиваем только худшие руки, чек за и вскрытие.'),
      under: r('check', 'Слабая пара: блефовать ею бессмысленно, вэлью-ставка не получит колла от худших. Чек.'),
      fd: r('allin', 'Флеш-дро ~35% эквити даже против топ-пары + фолд-эквити против воздуха BB. При SPR 3.5 пуш — самая прибыльная линия.'),
      oesd: r('allin', '8 аутов (~32%) + фолд-эквити. Пуш полублефом лучше чека: мы редко реализуем эквити без ставки.'),
      gutshot: r('bet25', 'Гатшот — дешёвый блеф: лимп-диапазон BB часто промахивается мимо флопа. 0.5bb выигрывает банк достаточно часто.'),
      overs: r('bet25', 'Две оверкарты с бэкдорами: 6+ аутов и фолд-эквити. Маленькая ставка 25% забирает банк у воздуха.'),
      akhigh: r('check', 'A-хай/K-хай часто впереди блефов оппонента. Ставка превращает руку в блеф — чекаем за и бесплатно вскрываемся.'),
      air: r('bet25', 'BB в лимп-банке широкий и слабый. Ставка 25% (0.5bb) — дешёвый блеф с хорошей фолд-эквити.'),
    },
    conditionals: [],
    overrides: {
      A5s: r('allin', 'A5s: блокер туза + потенциал колеса и бэкдор-флеша. Пушим как полублеф на любом борде.'),
    },
  }
}

function minraise12(): Scenario {
  return {
    id: 'preset-bb-minraise-12',
    name: 'HU BB vs SB Minraise 12bb',
    stack: 12,
    stackTo: 12,
    pot: 4,
    position: 'BB',
    potType: 'minraise',
    texture: 'any',
    flop: null,
    villainAction: 'bet',
    villainBetPct: 50,
    rules: {
      setplus: r('allin', 'Чек-рейз пуш: SB с 10bb за спиной не выбросит топ-пару и дро. Получаем максимум со всего его вэлью.'),
      twopair: r('allin', 'Две пары — пуш. Защищаемся от дро и забираем стек у топ-пар.'),
      tpStrong: r('allin', 'Против широкой конт-ставки SB топ-пара с хорошим кикером далеко впереди. Пуш защищает эквити от оверкарт и дро.'),
      tpWeak: r('call', 'Слабый кикер: пушем выбиваем худшее и получаем колл только от лучших рук. Колл и контроль банка.'),
      second: r('call', 'Нужно всего 25% эквити (2bb в банк 8bb). Вторая пара легко набирает это против широкого c-bet.'),
      under: r('call', 'Андерпара держит ~25–30% против конт-ставки — колл по шансам банка. На тёрне часто чек-фолд.'),
      fd: r('allin', 'Чек-рейз пуш с флеш-дро: 35% эквити + фолд-эквити против всего воздуха SB.'),
      oesd: r('allin', 'OESD + фолд-эквити — пуш. Колл оставляет нас без реализации на тёрне при SPR 1.25.'),
      gutshot: r('fold', 'Гатшот ~16% эквити — меньше необходимых 25%. Фолд-эквити против частой конт-ставки слишком мало.'),
      overs: r('call', 'Две оверкарты: ~24–26% эквити + бэкдоры. По шансам банка — колл.'),
      akhigh: r('call', 'A-хай/K-хай впереди блефов SB при c-bet 100% частоты. Колл, ловим блефы.'),
      air: r('fold', 'Без пары, дро и оверкарт нет эквити против ставки. Фолд.'),
    },
    conditionals: [],
    overrides: {},
  }
}

export function defaultStats(): Stats {
  return { total: 0, correct: 0, streak: 0, bestStreak: 0 }
}

export function createDefaultData(): AppData {
  const scenarios = [cbetLimp(), limp8(), minraise12()]
  return {
    version: 2,
    scenarios,
    stats: defaultStats(),
    trainer: { selectedIds: scenarios.map((s) => s.id), stackMin: 5, stackMax: 15 },
  }
}

const clamp = (n: unknown, min: number, max: number, fb: number) => {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : fb
  return Math.min(max, Math.max(min, v))
}
const isAction = (a: unknown): a is Action => ALL_ACTIONS.includes(a as Action)
const oneOf = <T extends string>(v: unknown, list: readonly T[], fb: T): T =>
  list.includes(v as T) ? (v as T) : fb

function normalizeRule(x: unknown): StrategyRule | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Partial<StrategyRule>
  if (!isAction(o.action)) return null
  return { action: o.action, note: typeof o.note === 'string' ? o.note.slice(0, 1000) : '' }
}

function normalizeConditional(x: unknown): ConditionalRule | null {
  if (!x || typeof x !== 'object') return null
  const c = x as Partial<ConditionalRule>
  if (!isAction(c.action)) return null
  const stackMin = clamp(c.stackMin, 5, 15, 5)
  return {
    id: typeof c.id === 'string' && c.id ? c.id.slice(0, 64) : uid(),
    enabled: c.enabled !== false,
    buckets: Array.isArray(c.buckets) ? BUCKET_IDS.filter((b) => c.buckets!.includes(b)) : [],
    stackMin,
    stackMax: clamp(c.stackMax, stackMin, 15, 15),
    board: oneOf<BoardCondition>(c.board, ['any', 'straightPossible', 'lowDry', 'highConnected'], 'any'),
    minPairRank:
      typeof c.minPairRank === 'number' && c.minPairRank >= 2 && c.minPairRank <= 14
        ? Math.round(c.minPairRank)
        : null,
    action: c.action,
    note: typeof c.note === 'string' ? c.note.slice(0, 1000) : '',
  }
}

function normalizeScenario(x: unknown): Scenario | null {
  if (!x || typeof x !== 'object') return null
  const s = x as Partial<Scenario>
  const base = blankScenario()
  const rules = { ...base.rules }
  for (const b of BUCKET_IDS) {
    const rule = normalizeRule(s.rules?.[b])
    if (rule) rules[b] = rule
  }
  const overrides: Record<string, StrategyRule> = {}
  if (s.overrides && typeof s.overrides === 'object')
    for (const [k, v] of Object.entries(s.overrides)) {
      const rule = normalizeRule(v)
      if (rule && MATRIX_LABEL_SET.has(k)) overrides[k] = rule
    }
  const flop =
    Array.isArray(s.flop) && s.flop.length === 3 && s.flop.every(isValidCard) && new Set(s.flop).size === 3
      ? [...s.flop]
      : null
  const stack = clamp(s.stack, 5, 15, base.stack)
  const conditionals = Array.isArray(s.conditionals)
    ? s.conditionals.map(normalizeConditional).filter((c): c is ConditionalRule => !!c).slice(0, 50)
    : []
  return {
    id: typeof s.id === 'string' && s.id ? s.id : base.id,
    name: typeof s.name === 'string' && s.name.trim() ? s.name.slice(0, 80) : base.name,
    stack,
    stackTo: clamp(s.stackTo, stack, 15, stack),
    conditionals,
    pot: clamp(s.pot, 1, stack * 2 - 1, base.pot),
    position: oneOf<Position>(s.position, ['SB', 'BB'], 'SB'),
    potType: oneOf<PotType>(s.potType, ['limp', 'minraise', '3bet'], 'limp'),
    texture: oneOf<Texture>(s.texture, ['any', 'high', 'low', 'paired', 'monotone', 'wet'], 'any'),
    flop,
    villainAction: oneOf<VillainAction>(s.villainAction, ['none', 'check', 'bet'], 'check'),
    villainBetPct: clamp(s.villainBetPct, 10, 200, 50),
    rules,
    overrides,
  }
}

export function normalizeData(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null
  const d = raw as Partial<AppData>
  if (!Array.isArray(d.scenarios)) return null
  const scenarios = d.scenarios.map(normalizeScenario).filter((s): s is Scenario => !!s)
  const seen = new Set<string>()
  for (const s of scenarios) {
    if (seen.has(s.id)) s.id = uid()
    seen.add(s.id)
  }
  const st = (d.stats ?? {}) as Partial<Stats>
  const stats: Stats = {
    total: clamp(st.total, 0, 1e9, 0),
    correct: clamp(st.correct, 0, 1e9, 0),
    streak: clamp(st.streak, 0, 1e9, 0),
    bestStreak: clamp(st.bestStreak, 0, 1e9, 0),
  }
  const selected = Array.isArray(d.trainer?.selectedIds)
    ? d.trainer.selectedIds.filter((id) => seen.has(id))
    : scenarios.map((s) => s.id)
  if ((d as { version?: unknown }).version !== 2 && !seen.has(CBET_PRESET_ID)) {
    scenarios.push(cbetLimp())
    selected.push(CBET_PRESET_ID)
  }
  const stackMin = clamp(d.trainer?.stackMin, 5, 15, 5)
  const stackMax = clamp(d.trainer?.stackMax, stackMin, 15, 15)
  return { version: 2, scenarios, stats, trainer: { selectedIds: selected, stackMin, stackMax } }
}
