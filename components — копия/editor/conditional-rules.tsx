'use client'

import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { VALUE_TO_RANK } from '@/lib/poker/cards'
import { blankConditional } from '@/lib/poker/defaults'
import { ACTION_META, BOARD_CONDITION_HINT, BOARD_CONDITION_LABEL, BUCKETS } from '@/lib/poker/meta'
import { updateScenario } from '@/lib/poker/store'
import { coerceAction, contextActions, describeConditional } from '@/lib/poker/strategy'
import type { BoardCondition, ConditionalRule, Scenario } from '@/lib/poker/types'
import { cn } from '@/lib/utils'
import { Segmented } from '../poker/segmented'

const STACKS = Array.from({ length: 11 }, (_, i) => i + 5)
const PAIR_RANKS = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
const SELECT = 'rounded-md border border-input bg-background px-2 py-1.5 font-mono text-xs'

export function ConditionalRules({ scenario: s }: { scenario: Scenario }) {
  const [editing, setEditing] = useState<string | null>(null)
  const actions = contextActions(s.villainAction)

  const mutate = (fn: (list: ConditionalRule[]) => ConditionalRule[]) =>
    updateScenario(s.id, (cur) => ({ ...cur, conditionals: fn(cur.conditionals) }))
  const patch = (id: string, p: Partial<ConditionalRule>) =>
    mutate((list) => list.map((c) => (c.id === id ? { ...c, ...p } : c)))
  const move = (i: number, dir: -1 | 1) =>
    mutate((list) => {
      const next = [...list]
      const j = i + dir
      if (j < 0 || j >= next.length) return list
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })

  const add = () => {
    const c = { ...blankConditional(), action: actions[0] }
    mutate((list) => [...list, c])
    setEditing(c.id)
  }

  return (
    <section aria-labelledby="cond-title" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id="cond-title" className="text-sm font-semibold">
            Условные правила
          </h2>
          <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
            Проверяются сверху вниз, срабатывает первое подходящее. Приоритет: переопределение руки → условное
            правило → правило категории.
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs hover:bg-secondary"
        >
          <Plus className="size-3.5" aria-hidden />
          Добавить правило
        </button>
      </div>

      {s.conditionals.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Нет условных правил — действуют только правила категорий.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {s.conditionals.map((c, i) => {
            const open = editing === c.id
            const action = coerceAction(c.action, s.villainAction)
            return (
              <li
                key={c.id}
                className={cn('flex flex-col gap-3 rounded-lg border bg-background p-3', open ? 'border-primary/50' : 'border-border', !c.enabled && 'opacity-55')}
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-[11px] text-muted-foreground">{i + 1}.</span>
                  <input
                    type="checkbox"
                    checked={c.enabled}
                    onChange={(e) => patch(c.id, { enabled: e.target.checked })}
                    aria-label={`Правило ${i + 1} включено`}
                    className="mt-0.5 size-3.5 shrink-0 accent-primary"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-pretty text-xs font-medium leading-relaxed">
                      <span
                        className="mr-1.5 rounded px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                        style={{ background: ACTION_META[action].color }}
                      >
                        {ACTION_META[action].label}
                      </span>
                      {describeConditional({ ...c, action }).split(' → ')[0]}
                    </p>
                    {!open && c.note && (
                      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{c.note}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center">
                    <IconBtn label="Выше" onClick={() => move(i, -1)} disabled={i === 0}>
                      <ChevronUp className="size-3.5" />
                    </IconBtn>
                    <IconBtn label="Ниже" onClick={() => move(i, 1)} disabled={i === s.conditionals.length - 1}>
                      <ChevronDown className="size-3.5" />
                    </IconBtn>
                    <IconBtn label={open ? 'Свернуть' : 'Изменить'} onClick={() => setEditing(open ? null : c.id)} active={open}>
                      <Pencil className="size-3.5" />
                    </IconBtn>
                    <IconBtn
                      label="Удалить"
                      onClick={() => mutate((list) => list.filter((x) => x.id !== c.id))}
                      danger
                    >
                      <Trash2 className="size-3.5" />
                    </IconBtn>
                  </div>
                </div>

                {open && (
                  <div className="flex flex-col gap-3 border-t border-border pt-3">
                    <fieldset className="flex flex-col gap-1.5">
                      <legend className="mb-1.5 text-xs text-muted-foreground">
                        Категории рук {c.buckets.length === 0 && '(не выбрано — любые)'}
                      </legend>
                      <div className="flex flex-wrap gap-1">
                        {BUCKETS.map((b) => {
                          const on = c.buckets.includes(b.id)
                          return (
                            <button
                              key={b.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() =>
                                patch(c.id, {
                                  buckets: on ? c.buckets.filter((x) => x !== b.id) : [...c.buckets, b.id],
                                })
                              }
                              className={cn(
                                'rounded-md border px-2 py-1 text-[11px] transition-colors',
                                on
                                  ? 'border-primary/60 bg-primary/15 text-foreground'
                                  : 'border-border text-muted-foreground hover:text-foreground',
                              )}
                            >
                              {b.name}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>

                    <div className="flex flex-wrap items-end gap-3">
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Стек от
                        <select
                          value={c.stackMin}
                          onChange={(e) => {
                            const v = Number(e.target.value)
                            patch(c.id, { stackMin: v, stackMax: Math.max(v, c.stackMax) })
                          }}
                          className={SELECT}
                        >
                          {STACKS.map((n) => (
                            <option key={n} value={n}>
                              {n}bb
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        до
                        <select
                          value={c.stackMax}
                          onChange={(e) => {
                            const v = Number(e.target.value)
                            patch(c.id, { stackMax: v, stackMin: Math.min(v, c.stackMin) })
                          }}
                          className={SELECT}
                        >
                          {STACKS.map((n) => (
                            <option key={n} value={n}>
                              {n}bb
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Пара не ниже
                        <select
                          value={c.minPairRank ?? ''}
                          onChange={(e) =>
                            patch(c.id, { minPairRank: e.target.value ? Number(e.target.value) : null })
                          }
                          className={SELECT}
                        >
                          <option value="">любая</option>
                          {PAIR_RANKS.map((r) => (
                            <option key={r} value={r}>
                              {VALUE_TO_RANK[r]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-muted-foreground">
                        Борд
                        <select
                          value={c.board}
                          onChange={(e) => patch(c.id, { board: e.target.value as BoardCondition })}
                          className={cn(SELECT, 'font-sans')}
                        >
                          {(Object.keys(BOARD_CONDITION_LABEL) as BoardCondition[]).map((b) => (
                            <option key={b} value={b}>
                              {BOARD_CONDITION_LABEL[b]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{BOARD_CONDITION_HINT[c.board]}</p>

                    <Segmented
                      size="sm"
                      ariaLabel={`Действие правила ${i + 1}`}
                      value={action}
                      onChange={(a) => patch(c.id, { action: a })}
                      options={actions.map((a) => ({ value: a, label: ACTION_META[a].label, color: ACTION_META[a].color }))}
                    />

                    <label className="sr-only" htmlFor={`cond-note-${c.id}`}>
                      Пояснение к правилу {i + 1}
                    </label>
                    <textarea
                      id={`cond-note-${c.id}`}
                      rows={2}
                      maxLength={1000}
                      value={c.note}
                      placeholder="Пояснение — покажется в разборе ошибки"
                      onChange={(e) => patch(c.id, { note: e.target.value })}
                      className="resize-y rounded-md border border-input bg-card px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground/60"
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function IconBtn({
  label,
  onClick,
  disabled,
  active,
  danger,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors enabled:hover:bg-secondary enabled:hover:text-foreground disabled:opacity-30',
        active && 'bg-secondary text-foreground',
        danger && 'enabled:hover:text-destructive',
      )}
    >
      {children}
    </button>
  )
}
