'use client'

import { POT_TYPE_LABEL, TEXTURE_LABEL, VILLAIN_ACTION_LABEL } from '@/lib/poker/meta'
import { updateScenario } from '@/lib/poker/store'
import { fmtBB, remapScenarioActions, tableMath } from '@/lib/poker/strategy'
import type { PotType, Scenario, Texture, VillainAction } from '@/lib/poker/types'
import { Segmented } from '../poker/segmented'
import { CardPicker } from './card-picker'

const POT_DEFAULT: Record<PotType, number> = { limp: 2, minraise: 4, '3bet': 10 }
const STACKS = Array.from({ length: 11 }, (_, i) => i + 5)

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-xs text-muted-foreground">
          {label}
        </label>
      ) : (
        <span className="text-xs text-muted-foreground">{label}</span>
      )}
      {children}
    </div>
  )
}

export function ScenarioParams({ scenario: s }: { scenario: Scenario }) {
  const patch = (p: Partial<Scenario>) => updateScenario(s.id, (cur) => ({ ...cur, ...p }))
  const maxPot = s.stack * 2 - 1
  const m = tableMath(s)

  return (
    <section aria-labelledby="params-title" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="params-title" className="text-sm font-semibold">
          Параметры спота
        </h2>
        <span className="font-mono text-xs text-muted-foreground">
          За спиной {fmtBB(m.heroStack)}bb · SPR {m.spr}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="md:col-span-2">
          <Field label="Название" htmlFor="sc-name">
            <input
              id="sc-name"
              value={s.name}
              maxLength={80}
              onChange={(e) => patch({ name: e.target.value })}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </Field>
        </div>
        <Field label="Эффективный стек (bb): от – до" htmlFor="sc-stack">
          <div className="flex items-center gap-2">
            <select
              id="sc-stack"
              value={s.stack}
              onChange={(e) => {
                const stack = Number(e.target.value)
                patch({ stack, stackTo: Math.max(stack, s.stackTo), pot: Math.min(s.pot, stack * 2 - 1) })
              }}
              className="flex-1 rounded-md border border-input bg-background px-2 py-2 font-mono text-sm"
            >
              {STACKS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="text-muted-foreground">–</span>
            <label htmlFor="sc-stack-to" className="sr-only">
              Стек до
            </label>
            <select
              id="sc-stack-to"
              value={s.stackTo}
              onChange={(e) => {
                const stackTo = Number(e.target.value)
                const stack = Math.min(stackTo, s.stack)
                patch({ stackTo, stack, pot: Math.min(s.pot, stack * 2 - 1) })
              }}
              className="flex-1 rounded-md border border-input bg-background px-2 py-2 font-mono text-sm"
            >
              {STACKS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </Field>
        <Field label="Банк (bb)" htmlFor="sc-pot">
          <input
            id="sc-pot"
            type="number"
            min={1}
            max={maxPot}
            step={0.5}
            value={s.pot}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v)) patch({ pot: Math.min(maxPot, Math.max(1, v)) })
            }}
            className="rounded-md border border-input bg-background px-3 py-2 font-mono text-sm"
          />
        </Field>

        <Field label="Наша позиция">
          <Segmented
            ariaLabel="Наша позиция"
            value={s.position}
            onChange={(position) => patch({ position })}
            options={[
              { value: 'SB', label: 'SB (BTN)' },
              { value: 'BB', label: 'BB' },
            ]}
          />
        </Field>
        <Field label="Тип банка">
          <Segmented<PotType>
            ariaLabel="Тип банка"
            value={s.potType}
            onChange={(potType) => patch({ potType, pot: Math.min(maxPot, POT_DEFAULT[potType]) })}
            options={(Object.keys(POT_TYPE_LABEL) as PotType[]).map((v) => ({ value: v, label: POT_TYPE_LABEL[v] }))}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Действие оппонента перед нами">
            <div className="flex flex-wrap items-center gap-2">
              <Segmented<VillainAction>
                ariaLabel="Действие оппонента"
                value={s.villainAction}
                onChange={(va) => updateScenario(s.id, (cur) => remapScenarioActions(cur, va))}
                options={(Object.keys(VILLAIN_ACTION_LABEL) as VillainAction[]).map((v) => ({
                  value: v,
                  label: VILLAIN_ACTION_LABEL[v],
                }))}
              />
              {s.villainAction === 'bet' && (
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  размер
                  <select
                    value={s.villainBetPct}
                    onChange={(e) => patch({ villainBetPct: Number(e.target.value) })}
                    className="rounded-md border border-input bg-background px-2 py-1 font-mono text-foreground"
                  >
                    {[25, 33, 50, 75, 100].map((p) => (
                      <option key={p} value={p}>
                        {p}%
                      </option>
                    ))}
                  </select>
                  <span className="font-mono">= {fmtBB(m.bet)}bb</span>
                </label>
              )}
            </div>
          </Field>
        </div>

        <div className="md:col-span-2 xl:col-span-4">
          <Field label="Флоп">
            <div className="flex flex-col gap-3">
              <Segmented<Texture | 'exact'>
                ariaLabel="Текстура флопа"
                value={s.flop ? 'exact' : s.texture}
                onChange={(v) =>
                  v === 'exact' ? patch({ flop: s.flop ?? [] }) : patch({ texture: v, flop: null })
                }
                options={[
                  ...(Object.keys(TEXTURE_LABEL) as Texture[]).map((v) => ({ value: v, label: TEXTURE_LABEL[v] })),
                  { value: 'exact' as const, label: 'Конкретные карты' },
                ]}
              />
              {s.flop && <CardPicker value={s.flop} onChange={(flop) => patch({ flop })} />}
            </div>
          </Field>
        </div>
      </div>
    </section>
  )
}
