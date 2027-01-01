'use client'

import { ArrowRight, X } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { describeCategory } from '@/lib/poker/evaluate'
import { ACTION_META, BUCKET_NAME } from '@/lib/poker/meta'
import { buildMatrix, contextActions, describeConditional, type DealtHand } from '@/lib/poker/strategy'
import type { Scenario } from '@/lib/poker/types'
import { ActionLegend, HandMatrix } from '../poker/hand-matrix'
import { CardRow } from '../poker/playing-card'
import type { ReviewState } from './training-view'

function ActionWord({ action }: { action: keyof typeof ACTION_META }) {
  return (
    <span className="rounded px-1.5 py-0.5 font-mono text-foreground" style={{ background: ACTION_META[action].color }}>
      {ACTION_META[action].label}
    </span>
  )
}

interface Props {
  scenario: Scenario
  hand: DealtHand
  review: ReviewState
  onNext: () => void
}

export function ReviewPanel({ scenario, hand, review, onNext }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const cells = useMemo(() => buildMatrix(scenario, hand.board), [scenario, hand.board])
  const { result } = review

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true })
    if (window.matchMedia('(max-width: 1023px)').matches) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hand.id])

  return (
    <div
      ref={ref}
      role="alertdialog"
      aria-labelledby="review-title"
      className="flex flex-col gap-4 rounded-xl border border-destructive/50 bg-card p-4 animate-in fade-in slide-in-from-right-2"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-foreground">
          <X className="size-3.5" strokeWidth={3} aria-hidden />
        </span>
        <h2 id="review-title" className="text-pretty text-sm font-semibold leading-relaxed">
          Ошибка! Вы выбрали <ActionWord action={review.chosen} />, по вашей стратегии здесь{' '}
          <ActionWord action={result.action} />
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <CardRow cards={hand.hole} size="sm" />
        <span className="text-muted-foreground" aria-hidden>
          /
        </span>
        <CardRow cards={hand.board} size="sm" />
        <span className="ml-auto font-mono text-sm font-semibold">{result.label}</span>
      </div>

      <dl className="flex flex-col gap-2.5 rounded-lg bg-background p-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Категория</dt>
          <dd className="font-medium">{describeCategory(result.category)}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Источник правила</dt>
          <dd>
            {result.source === 'override'
              ? `Переопределение руки ${result.label}`
              : result.source === 'conditional' && result.conditional
                ? `Условное правило: ${describeConditional(result.conditional)}`
                : `Категория «${BUCKET_NAME[result.category.bucket]}»`}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Пояснение</dt>
          <dd className="text-pretty leading-relaxed">
            {result.note || <span className="text-muted-foreground">Пояснение не задано в редакторе.</span>}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <HandMatrix cells={cells} highlight={result.label} />
        <ActionLegend actions={contextActions(scenario.villainAction)} />
      </div>

      <button
        ref={nextRef}
        type="button"
        onClick={onNext}
        className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Следующая раздача
        <ArrowRight className="size-4" aria-hidden />
        <span className="ml-1 font-mono text-[11px] font-normal opacity-70">Space / Enter</span>
      </button>
    </div>
  )
}
