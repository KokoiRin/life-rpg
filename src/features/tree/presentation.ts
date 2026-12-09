import { Activity, Braces, Compass, Layers3, Smartphone } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { BranchId } from '../../domain'

export const branchIcons = {
  runtime: Braces,
  ui: Smartphone,
  stability: Activity,
  arch: Layers3,
  leverage: Compass,
}

export interface BranchPalette {
  main: string
  soft: string
  border: string
  deep: string
}

export const branchPalettes: Record<BranchId, BranchPalette> = {
  runtime: { main: '#109c7b', soft: '#e6f7f1', border: '#9ee0cc', deep: '#0b725a' },
  ui: { main: '#2b7de9', soft: '#eaf3fe', border: '#a8cdf9', deep: '#1d5bb0' },
  stability: { main: '#e67332', soft: '#fef1e8', border: '#f8c3a3', deep: '#b8541c' },
  arch: { main: '#df558c', soft: '#fdecf3', border: '#f5b4cf', deep: '#b03869' },
  leverage: { main: '#d4941a', soft: '#fef7e4', border: '#f4d58d', deep: '#9e6b0a' },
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
