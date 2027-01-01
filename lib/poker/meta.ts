import type { Action, BoardCondition, BucketId, PotType, Texture, VillainAction } from './types'

export const BUCKETS: { id: BucketId; name: string; hint: string }[] = [
  { id: 'setplus', name: 'Сет+', hint: 'Сет, трипс, стрит, флеш, фулл-хаус' },
  { id: 'twopair', name: 'Две пары', hint: 'Обе карты спарились с бордом' },
  { id: 'tpStrong', name: 'Топ-пара (сильный кикер)', hint: 'Кикер T+ или оверпара' },
  { id: 'tpWeak', name: 'Топ-пара (слабый кикер)', hint: 'Кикер 9 и ниже' },
  { id: 'second', name: 'Вторая пара', hint: 'Средняя карта борда или пара между картами' },
  { id: 'under', name: 'Андерпара / Третья пара', hint: 'Нижняя карта борда или пара ниже борда' },
  { id: 'fd', name: 'Флеш-дро', hint: '4 карты одной масти, 9 аутов' },
  { id: 'oesd', name: 'Двустороннее стрит-дро (OESD)', hint: '8 аутов, включая дабл-гатшот' },
  { id: 'gutshot', name: 'Гатшот', hint: '4 аута на стрит' },
  { id: 'overs', name: 'Оверкарты + бэкдор', hint: 'Обе карты выше борда' },
  { id: 'akhigh', name: 'A-хай / K-хай', hint: 'Без пары и дро, есть A или K' },
  { id: 'air', name: 'Мусор (Воздух)', hint: 'Ничего' },
]

export const BUCKET_IDS: BucketId[] = BUCKETS.map((b) => b.id)
export const BUCKET_NAME = Object.fromEntries(BUCKETS.map((b) => [b.id, b.name])) as Record<
  BucketId,
  string
>

export const ACTION_META: Record<Action, { label: string; color: string }> = {
  allin: { label: 'All-in', color: 'var(--action-allin)' },
  bet100: { label: 'Pot bet', color: 'var(--action-bet100)' },
  bet50: { label: 'Bet 50%', color: 'var(--action-bet50)' },
  bet25: { label: 'Bet 25%', color: 'var(--action-bet25)' },
  call: { label: 'Call', color: 'var(--action-check)' },
  check: { label: 'Check', color: 'var(--action-check)' },
  fold: { label: 'Fold', color: 'var(--action-fold)' },
}

export const ACTION_ORDER: Action[] = ['allin', 'bet100', 'bet50', 'bet25', 'call', 'check', 'fold']
export const ALL_ACTIONS: Action[] = ['check', 'bet25', 'bet50', 'bet100', 'allin', 'fold', 'call']

export const BOARD_CONDITION_LABEL: Record<BoardCondition, string> = {
  any: 'Любой борд',
  straightPossible: 'Борд с готовым стритом',
  lowDry: 'Низкий 8xx- без стрита и флеша',
  highConnected: 'Высокий 9xx+ связанный, без стрита',
}

export const BOARD_CONDITION_HINT: Record<BoardCondition, string> = {
  any: 'Без ограничений по борду',
  straightPossible: 'Три карты флопа укладываются в 5 рангов подряд (например, T87, J9 8)',
  lowDry: 'Старшая карта 8 и ниже, стрит и флеш на флопе невозможны',
  highConnected:
    'Старшая карта 9+, стрит невозможен, но две карты флопа дают стрит-дро (984: 9–8 и 8–4; QJ7)',
}

export const POT_TYPE_LABEL: Record<PotType, string> = {
  limp: 'Limp Pot',
  minraise: 'Minraise Pot',
  '3bet': '3-Bet Pot',
}

export const TEXTURE_LABEL: Record<Texture, string> = {
  any: 'Любой',
  high: 'Высокий',
  low: 'Низкий',
  paired: 'Спаренный',
  monotone: 'Монотон',
  wet: 'Дровяной',
}

export const VILLAIN_ACTION_LABEL: Record<VillainAction, string> = {
  none: 'Мы ходим первыми',
  check: 'Оппонент чекает',
  bet: 'Оппонент ставит',
}
