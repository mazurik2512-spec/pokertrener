import { Crosshair } from 'lucide-react'
import { ACTION_META } from '@/lib/poker/meta'
import type { MatrixCell } from '@/lib/poker/strategy'
import type { Action } from '@/lib/poker/types'
import { cn } from '@/lib/utils'

function cellBackground(dist: [Action, number][]) {
  if (dist.length === 1) return ACTION_META[dist[0][0]].color
  let acc = 0
  const stops = dist.map(([a, f]) => {
    const from = acc * 100
    acc += f
    return `${ACTION_META[a].color} ${from}% ${acc * 100}%`
  })
  return `linear-gradient(to right, ${stops.join(', ')})`
}

interface Props {
  cells: MatrixCell[]
  highlight?: string
  selected?: string | null
  onSelect?: (label: string) => void
  className?: string
}

export function HandMatrix({ cells, highlight, selected, onSelect, className }: Props) {
  return (
    <div
      role="grid"
      aria-label="Матрица рук 13×13"
      className={cn('grid grid-cols-13 gap-px rounded-md bg-background p-px', className)}
    >
      {cells.map((cell) => {
        const empty = cell.combos === 0
        const isHi = highlight === cell.label
        const isSel = selected === cell.label
        const title = empty
          ? `${cell.label}: заблокировано бордом`
          : `${cell.label}: ${cell.dist
              .map(([a, f]) => `${ACTION_META[a].label} ${Math.round(f * 100)}%`)
              .join(', ')}${cell.overridden ? ' (переопределено)' : ''}`
        const content = (
          <>
            <span className="relative z-[1] [text-shadow:0_1px_2px_rgb(0_0_0/0.6)]">{cell.label}</span>
            {cell.overridden && (
              <span
                aria-hidden
                className="absolute right-0.5 top-0.5 size-1 rounded-full bg-foreground sm:size-1.5"
              />
            )}
            {isHi && (
              <Crosshair
                aria-hidden
                className="absolute bottom-0 right-0 size-2.5 text-primary sm:size-3"
              />
            )}
          </>
        )
        const cls = cn(
          'relative flex aspect-square items-center justify-center overflow-visible rounded-[2px] font-mono text-[8px] font-semibold leading-none text-foreground sm:text-[10px] xl:text-[11px]',
          empty && 'bg-muted/40 text-muted-foreground/50',
          isHi && 'cell-highlight',
          isSel && !isHi && 'ring-2 ring-foreground z-10',
          onSelect && 'cursor-pointer transition-[filter] hover:brightness-125 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring',
        )
        const style = empty ? undefined : { background: cellBackground(cell.dist) }
        return onSelect ? (
          <button
            key={cell.label}
            type="button"
            role="gridcell"
            title={title}
            aria-label={title}
            aria-selected={isSel}
            onClick={() => onSelect(cell.label)}
            className={cls}
            style={style}
          >
            {content}
          </button>
        ) : (
          <div key={cell.label} role="gridcell" title={title} aria-label={title} className={cls} style={style}>
            {content}
          </div>
        )
      })}
    </div>
  )
}

export function ActionLegend({ actions }: { actions: Action[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {actions.map((a) => (
        <li key={a} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-sm" style={{ background: ACTION_META[a].color }} />
          {ACTION_META[a].label}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
        переопределено
      </li>
    </ul>
  )
}
