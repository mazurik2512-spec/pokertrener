'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { recordAnswer } from '@/lib/poker/store'
import {
  contextActions,
  dealHand,
  resolveHand,
  stackOverlap,
  type DealtHand,
  type HandResolution,
} from '@/lib/poker/strategy'
import type { Action, AppData } from '@/lib/poker/types'
import { ActionBar } from './action-bar'
import { FilterBar } from './filter-bar'
import { PokerTable } from './poker-table'
import { ReviewPanel } from './review-panel'
import { SessionPanel, type HistoryEntry } from './session-panel'

export interface ReviewState {
  chosen: Action
  result: HandResolution
}

export function TrainingView({ data }: { data: AppData }) {
  const { scenarios, trainer, stats } = data
  const pool = useMemo(
    () =>
      scenarios.filter(
        (s) => trainer.selectedIds.includes(s.id) && !!stackOverlap(s, trainer.stackMin, trainer.stackMax),
      ),
    [scenarios, trainer],
  )
  const { stackMin, stackMax } = trainer

  const [hand, setHand] = useState<DealtHand | null>(null)
  const [review, setReview] = useState<ReviewState | null>(null)
  const [flash, setFlash] = useState<Action | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const timer = useRef<number | null>(null)

  const baseScenario = hand ? (scenarios.find((s) => s.id === hand.scenarioId) ?? null) : null
  const handStack = hand?.stack
  const scenario = useMemo(
    () => (baseScenario && handStack ? { ...baseScenario, stack: handStack } : null),
    [baseScenario, handStack],
  )

  const deal = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = null
    setReview(null)
    setFlash(null)
    setHand(pool.length ? dealHand(pool, stackMin, stackMax) : null)
  }, [pool, stackMin, stackMax])

  useEffect(() => {
    const s = hand && pool.find((p) => p.id === hand.scenarioId)
    if (!hand || !s || hand.stack < Math.max(s.stack, stackMin) || hand.stack > Math.min(s.stackTo, stackMax)) deal()
  }, [pool, hand, deal, stackMin, stackMax])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const answer = useCallback(
    (action: Action) => {
      if (!hand || !scenario || review || flash) return
      const result = resolveHand(scenario, hand.hole, hand.board)
      const ok = action === result.action
      recordAnswer(ok)
      setHistory((h) =>
        [
          {
            id: hand.id,
            label: result.label,
            hole: hand.hole,
            board: hand.board,
            scenarioName: scenario.name,
            chosen: action,
            correct: result.action,
            ok,
          },
          ...h,
        ].slice(0, 12),
      )
      if (ok) {
        setFlash(action)
        timer.current = window.setTimeout(deal, 650)
      } else {
        setReview({ chosen: action, result })
      }
    },
    [hand, scenario, review, flash, deal],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      if (review) {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault()
          deal()
        }
        return
      }
      if (!scenario) return
      const idx = Number(e.key) - 1
      const acts = contextActions(scenario.villainAction)
      if (Number.isInteger(idx) && idx >= 0 && idx < acts.length) {
        e.preventDefault()
        answer(acts[idx])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [review, scenario, deal, answer])

  return (
    <div className="flex flex-col gap-4">
      <FilterBar data={data} poolSize={pool.length} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section aria-label="Игровой стол" className="flex flex-col gap-3">
          {scenario && hand ? (
            <>
              <PokerTable scenario={scenario} hand={hand} stats={stats} flash={flash} />
              <ActionBar
                scenario={scenario}
                disabled={!!review || !!flash}
                onAction={answer}
                chosen={review?.chosen ?? flash}
                correct={review?.result.action ?? null}
              />
            </>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium">Нет сценариев для тренировки</p>
              <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
                Отметьте хотя бы один сценарий в фильтре выше и проверьте диапазон стеков — либо создайте
                новый сценарий в редакторе.
              </p>
            </div>
          )}
        </section>

        <aside aria-label="Панель разбора">
          {review && scenario && hand ? (
            <ReviewPanel scenario={scenario} hand={hand} review={review} onNext={deal} />
          ) : (
            <SessionPanel stats={stats} history={history} />
          )}
        </aside>
      </div>
    </div>
  )
}
