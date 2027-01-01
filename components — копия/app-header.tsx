'use client'

import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { exportJSON, replaceData } from '@/lib/poker/store'
import { cn } from '@/lib/utils'

export type Tab = 'train' | 'editor'

const TABS: { id: Tab; label: string }[] = [
  { id: 'train', label: 'Тренировка' },
  { id: 'editor', label: 'Редактор сценариев' },
]

export function AppHeader({ tab, onTabChange }: { tab: Tab; onTabChange: (t: Tab) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)

  const flash = (ok: boolean, text: string) => {
    setStatus({ ok, text })
    window.setTimeout(() => setStatus(null), 3500)
  }

  const onExport = () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hu-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    flash(true, 'Резервная копия сохранена')
  }

  const onImportFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      if (!window.confirm('Импорт заменит все текущие сценарии и статистику. Продолжить?')) return
      if (replaceData(parsed)) flash(true, 'Данные импортированы')
      else flash(false, 'Неверный формат файла')
    } catch {
      flash(false, 'Не удалось прочитать JSON')
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-3 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden
            className="flex size-8 items-center justify-center rounded-md bg-primary font-mono text-sm font-bold text-primary-foreground"
          >
            HU
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Short Stack Postflop</span>
            <span className="font-mono text-[11px] text-muted-foreground">Heads-Up · 5–15bb</span>
          </div>
        </div>

        <nav aria-label="Разделы" className="order-3 flex w-full gap-1 rounded-lg bg-card p-1 sm:order-none sm:w-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cn(
                'flex-1 rounded-md px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none',
                tab === t.id
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {status && (
            <span
              role="status"
              className={cn('hidden text-xs md:inline', status.ok ? 'text-action-check' : 'text-destructive')}
            >
              {status.text}
            </span>
          )}
          <button
            type="button"
            onClick={onExport}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Download className="size-3.5" aria-hidden />
            Экспорт JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Upload className="size-3.5" aria-hidden />
            Импорт JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Файл резервной копии JSON"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onImportFile(f)
              e.target.value = ''
            }}
          />
        </div>
      </div>
    </header>
  )
}
