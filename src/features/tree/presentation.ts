import { Activity, Braces, Database, Gauge, Layers3, Sparkles } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { BranchId } from '../../domain'

export const branchIcons = {
  runtime: Braces,
  ui: Layers3,
  data: Database,
  perf: Gauge,
  arch: Activity,
  leverage: Sparkles,
}

export interface BranchPalette {
  main: string
  soft: string
  border: string
  deep: string
}

export const branchPalettes: Record<BranchId, BranchPalette> = {
  runtime: { main: '#0d9488', soft: '#e6f7f2', border: '#99e0cc', deep: '#0b6e64' },
  ui: { main: '#2563eb', soft: '#eaf2fe', border: '#a8caf9', deep: '#1d4eb8' },
  data: { main: '#ea580c', soft: '#fef1e8', border: '#f8c3a3', deep: '#b84309' },
  perf: { main: '#d97706', soft: '#fef6e4', border: '#f4d38c', deep: '#a35804' },
  arch: { main: '#7c3aed', soft: '#f3edfe', border: '#cbb6fb', deep: '#5c28bd' },
  leverage: { main: '#db2777', soft: '#fdecf4', border: '#f5b4d1', deep: '#a81c5b' },
}

export const branchColor = (branchId: BranchId): string => branchPalettes[branchId].main

export const accent = (branchId: BranchId): CSSProperties => {
  const p = branchPalettes[branchId]
  return {
    '--accent': p.main,
    '--accent-soft': p.soft,
    '--accent-border': p.border,
    '--accent-deep': p.deep,
  } as CSSProperties
}
