'use client'

import { Copy, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { blankScenario, uid } from '@/lib/poker/defaults'
import { POT_TYPE_LABEL } from '@/lib/poker/meta'
import { addScenario, deleteScenario } from '@/lib/poker/store'
import type { AppData } from '@/lib/poker/types'
import { cn } from '@/lib/utils'
import { BucketRules } from './bucket-rules'
import { ConditionalRules } from './conditional-rules'
import { MatrixSection } from './matrix-section'
import { ScenarioParams } from './scenario-params'

export function EditorView({ data }: { data: AppData }) {
  const [selectedId, setSelectedId] = useState<string | null>(data.scenarios[0]?.id ?? null)
  const scenario = data.scenarios.find((s) => s.id === selectedId) ?? data.scenarios[0] ?? null

  const create = () => {
    const s = blankScenario()
    addScenario(s)
    setSelectedId(s.id)
  }

  const duplicate = () => {
    if (!scenario) return
    const s = { ...structuredClone(scenario), id: uid(), name: `${scenario.name} (копия)` }
    addScenario(s)
    setSelectedId(s.id)
  }

  const remove = () => {
    if (!scenario || !window.confirm(`Удалить сценарий «${scenario.name}»?`)) return
    const rest = data.scenarios.filter((s) => s.id !== scenario.id)
    deleteScenario(scenario.id)
    setSelectedId(rest[0]?.id ?? null)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside aria-label="Список сценариев" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Сценарии · {data.scenarios.length}
          </h2>
          <button
            type="button"
            onClick={create}
            className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:brightness-105"
          >
            <Plus className="size-3.5" aria-hidden />
            Новый
          </button>
        </div>
        <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {data.scenarios.map((s) => (
            <li key={s.id} className="shrink-0 lg:shrink">
              <button
                type="button"
                onClick={() => setSelectedId(s.id)}
                aria-current={scenario?.id === s.id ? 'true' : undefined}
                className={cn(
                  'flex w-56 flex-col gap-1 rounded-lg border p-3 text-left transition-colors lg:w-full',
                  scenario?.id === s.id
                    ? 'border-primary/60 bg-card'
                    : 'border-border bg-card/40 hover:bg-card',
                )}
              >
                <span className="truncate text-sm font-medium">{s.name}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {s.stackTo > s.stack ? `${s.stack}–${s.stackTo}` : s.stack}bb · {s.position} ·{' '}
                  {POT_TYPE_LABEL[s.potType]} · {s.conditionals.length} усл · {Object.keys(s.overrides).length} ovr
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {scenario ? (
        <div key={scenario.id} className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="truncate text-lg font-semibold">{scenario.name}</h1>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={duplicate}
                className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Copy className="size-3.5" aria-hidden />
                Дублировать
              </button>
              <button
                type="button"
                onClick={remove}
                className="flex items-center gap-1.5 rounded-md border border-destructive/40 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-3.5" aria-hidden />
                Удалить
              </button>
            </div>
          </div>
          <ScenarioParams scenario={scenario} />
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,500px)]">
            <div className="flex min-w-0 flex-col gap-4">
              <ConditionalRules scenario={scenario} />
              <BucketRules scenario={scenario} />
            </div>
            <MatrixSection scenario={scenario} />
          </div>
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-sm text-muted-foreground">Сценариев пока нет.</p>
          <button
            type="button"
            onClick={create}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"
          >
            Создать сценарий
          </button>
        </div>
      )}
    </div>
  )
}
