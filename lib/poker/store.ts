'use client'

import { useSyncExternalStore } from 'react'
import { createDefaultData, defaultStats, normalizeData } from './defaults'
import type { AppData, Scenario, TrainerSettings } from './types'

const STORAGE_KEY = 'hu-postflop-trainer:v1'
let state: AppData | null = null
const listeners = new Set<() => void>()

function persist(d: AppData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d))
  } catch {
    // storage full or blocked; keep in-memory state
  }
}

function read(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = normalizeData(JSON.parse(raw))
      if (parsed) return parsed
    }
  } catch {
    // corrupted data falls through to defaults
  }
  const d = createDefaultData()
  persist(d)
  return d
}

function getSnapshot(): AppData {
  if (!state) state = read()
  return state
}

function getServerSnapshot(): AppData | null {
  return null
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function setData(updater: (d: AppData) => AppData) {
  state = updater(getSnapshot())
  persist(state)
  listeners.forEach((l) => l())
}

export function useAppData(): AppData | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function updateScenario(id: string, fn: (s: Scenario) => Scenario) {
  setData((d) => ({ ...d, scenarios: d.scenarios.map((s) => (s.id === id ? fn(s) : s)) }))
}

export function addScenario(s: Scenario) {
  setData((d) => ({
    ...d,
    scenarios: [...d.scenarios, s],
    trainer: { ...d.trainer, selectedIds: [...d.trainer.selectedIds, s.id] },
  }))
}

export function deleteScenario(id: string) {
  setData((d) => ({
    ...d,
    scenarios: d.scenarios.filter((s) => s.id !== id),
    trainer: { ...d.trainer, selectedIds: d.trainer.selectedIds.filter((x) => x !== id) },
  }))
}

export function updateTrainer(patch: Partial<TrainerSettings>) {
  setData((d) => ({ ...d, trainer: { ...d.trainer, ...patch } }))
}

export function recordAnswer(ok: boolean) {
  setData((d) => {
    const streak = ok ? d.stats.streak + 1 : 0
    return {
      ...d,
      stats: {
        total: d.stats.total + 1,
        correct: d.stats.correct + (ok ? 1 : 0),
        streak,
        bestStreak: Math.max(d.stats.bestStreak, streak),
      },
    }
  })
}

export function resetStats() {
  setData((d) => ({ ...d, stats: defaultStats() }))
}

export function replaceData(raw: unknown): boolean {
  const n = normalizeData(raw)
  if (!n) return false
  setData(() => n)
  return true
}

export function exportJSON(): string {
  return JSON.stringify(getSnapshot(), null, 2)
}
