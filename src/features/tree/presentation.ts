import { Activity, Braces, Compass, Layers3, Smartphone } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { BranchId } from '../../domain'

export const branchIcons = {
  core: Compass,
  lang: Braces,
  ui: Smartphone,
  data: Activity,
  arch: Layers3,
}

export interface BranchPalette {
  main: string
  soft: string
  border: string
  deep: string
}

export const branchPalettes: Record<BranchId, BranchPalette> = {
  core: { main: '#0f9d76', soft: '#e5f7f0', border: '#95dcc5', deep: '#0a7054' },
  lang: { main: '#109c7b', soft: '#e6f7f1', border: '#9ee0cc', deep: '#0b725a' },
  ui: { main: '#2b7de9', soft: '#eaf3fe', border: '#a8cdf9', deep: '#1d5bb0' },
  data: { main: '#e67332', soft: '#fef1e8', border: '#f8c3a3', deep: '#b8541c' },
  arch: { main: '#7e5bef', soft: '#f2edfe', border: '#c9b8fb', deep: '#5c3cc4' },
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
