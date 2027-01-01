'use client'

import { useState } from 'react'
import { useAppData } from '@/lib/poker/store'
import { AppHeader, type Tab } from './app-header'
import { EditorView } from './editor/editor-view'
import { TrainingView } from './trainer/training-view'

export function TrainerApp() {
  const data = useAppData()
  const [tab, setTab] = useState<Tab>('train')

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader tab={tab} onTabChange={setTab} />
      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-3 py-4 sm:px-6 sm:py-6">
        {!data ? (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            Загрузка данных…
          </div>
        ) : tab === 'train' ? (
          <TrainingView data={data} />
        ) : (
          <EditorView data={data} />
        )}
      </main>
    </div>
  )
}
