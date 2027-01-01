import { cardRank, cardSuit, VALUE_TO_RANK } from './cards'
import type { BucketId, Card } from './types'

export interface Categorization {
  bucket: BucketId
  label: string
  extras: string[]
  pairRank?: number
}

const name = (v: number) => VALUE_TO_RANK[v]

export function categorize(hole: [Card, Card], board: Card[]): Categorization {
  const hr = hole.map(cardRank)
  const br = board.map(cardRank)
  const all = [...hole, ...board]
  const allRanks = all.map(cardRank)

  const rankCount = new Map<number, number>()
  for (const r of allRanks) rankCount.set(r, (rankCount.get(r) ?? 0) + 1)
  const suitCount = new Map<string, number>()
  for (const c of all) suitCount.set(cardSuit(c), (suitCount.get(cardSuit(c)) ?? 0) + 1)
  const heroSuits = new Set(hole.map(cardSuit))
  const uniqueBoard = [...new Set(br)].sort((a, b) => b - a)

  const rankSet = new Set(allRanks)
  if (rankSet.has(14)) rankSet.add(1)
  const heroRanks = new Set(hr)
  if (heroRanks.has(14)) heroRanks.add(1)

  let madeStraight = false
  let backdoorStraight = false
  const outs = new Set<number>()
  for (let low = 1; low <= 10; low++) {
    const win = [low, low + 1, low + 2, low + 3, low + 4]
    if (!win.some((r) => heroRanks.has(r))) continue
    const present = win.filter((r) => rankSet.has(r)).length
    if (present === 5) madeStraight = true
    else if (present === 4) {
      const miss = win.find((r) => !rankSet.has(r))!
      outs.add(miss === 1 ? 14 : miss)
    } else if (present === 3) backdoorStraight = true
  }

  let madeFlush = false
  let fd = false
  let bdfd = false
  for (const [s, n] of suitCount) {
    if (!heroSuits.has(s as never)) continue
    if (n >= 5) madeFlush = true
    else if (n === 4) fd = true
    else if (n === 3) bdfd = true
  }

  const oesd = outs.size >= 2
  const gutshot = outs.size === 1
  const drawExtras: string[] = []
  if (fd) drawExtras.push('флеш-дро')
  if (oesd) drawExtras.push('OESD')
  else if (gutshot) drawExtras.push('гатшот')

  const isPocket = hr[0] === hr[1]
  const hi = Math.max(...hr)
  const lo = Math.min(...hr)

  if (madeFlush) return { bucket: 'setplus', label: 'Флеш', extras: [] }
  if (madeStraight) return { bucket: 'setplus', label: 'Стрит', extras: [] }

  for (const r of new Set(hr)) {
    const n = rankCount.get(r) ?? 0
    if (n >= 3) {
      const fullHouse = [...rankCount].some(([rr, c]) => rr !== r && c >= 2)
      let label = isPocket ? 'Сет' : 'Трипс'
      if (n === 4) label = 'Каре'
      else if (fullHouse) label = 'Фулл-хаус'
      return { bucket: 'setplus', label, extras: [] }
    }
  }

  if (isPocket) {
    const p = hr[0]
    if (p > uniqueBoard[0])
      return { bucket: 'tpStrong', label: `Оверпара ${name(p)}${name(p)}`, extras: drawExtras, pairRank: p }
    if (uniqueBoard.length > 1 && p > uniqueBoard[1])
      return { bucket: 'second', label: `Карманная пара ниже топ-карты`, extras: drawExtras, pairRank: p }
    return { bucket: 'under', label: 'Андерпара', extras: drawExtras, pairRank: p }
  }

  const matched = hr.filter((r) => br.includes(r))
  if (matched.length === 2)
    return {
      bucket: 'twopair',
      label: `Две пары (${name(hi)} и ${name(lo)})`,
      extras: drawExtras,
      pairRank: hi,
    }

  if (matched.length === 1) {
    const r = matched[0]
    const kicker = hr[0] === r ? hr[1] : hr[0]
    const idx = uniqueBoard.indexOf(r)
    if (idx === 0) {
      return kicker >= 10
        ? { bucket: 'tpStrong', label: `Топ-пара, кикер ${name(kicker)}`, extras: drawExtras, pairRank: r }
        : { bucket: 'tpWeak', label: `Топ-пара, слабый кикер ${name(kicker)}`, extras: drawExtras, pairRank: r }
    }
    if (idx === 1) return { bucket: 'second', label: `Вторая пара (${name(r)})`, extras: drawExtras, pairRank: r }
    return { bucket: 'under', label: `Третья пара (${name(r)})`, extras: drawExtras, pairRank: r }
  }

  const overs = lo > uniqueBoard[0]
  const backdoors: string[] = []
  if (bdfd) backdoors.push('бэкдор флеш-дро')
  if (backdoorStraight) backdoors.push('бэкдор стрит-дро')

  if (fd) {
    const extras = [...(oesd ? ['OESD'] : gutshot ? ['гатшот'] : []), ...(overs ? ['оверкарты'] : [])]
    return { bucket: 'fd', label: outs.size > 0 ? 'Комбо-дро (флеш + стрит)' : 'Флеш-дро', extras }
  }
  if (oesd)
    return {
      bucket: 'oesd',
      label: outs.size > 2 ? 'Стрит-дро (дабл-гатшот+)' : 'Двустороннее стрит-дро',
      extras: [...(overs ? ['оверкарты'] : []), ...(bdfd ? ['бэкдор флеш-дро'] : [])],
    }
  if (gutshot)
    return {
      bucket: 'gutshot',
      label: 'Гатшот',
      extras: [...(overs ? ['оверкарты'] : []), ...(bdfd ? ['бэкдор флеш-дро'] : [])],
    }
  if (overs) return { bucket: 'overs', label: 'Две оверкарты', extras: backdoors }
  if (hi >= 13) return { bucket: 'akhigh', label: hi === 14 ? 'A-хай' : 'K-хай', extras: backdoors }
  return { bucket: 'air', label: 'Воздух', extras: backdoors }
}

export function describeCategory(c: Categorization) {
  return c.extras.length ? `${c.label} + ${c.extras.join(' + ')}` : c.label
}
