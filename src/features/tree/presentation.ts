import { Activity, Blocks, Braces, Cpu, Layers3, Workflow } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { BranchId } from '../../domain'

export const branchIcons = {
  runtime: Braces,
  system: Cpu,
  perf: Activity,
  build: Workflow,
  arch: Layers3,
  ai: Blocks,
}

export interface BranchPalette {
  main: string
  soft: string
  border: string
  deep: string
}

export const branchPalettes: Record<BranchId, BranchPalette> = {
  runtime: { main: '#109c7b', soft: '#e6f7f1', border: '#9ee0cc', deep: '#0b725a' },
  system: { main: '#2b7de9', soft: '#eaf3fe', border: '#a8cdf9', deep: '#1d5bb0' },
  perf: { main: '#e67332', soft: '#fef1e8', border: '#f8c3a3', deep: '#b8541c' },
  build: { main: '#7e5bef', soft: '#f2edfe', border: '#c9b8fb', deep: '#5c3cc4' },
  arch: { main: '#df558c', soft: '#fdecf3', border: '#f5b4cf', deep: '#b03869' },
  ai: { main: '#d4941a', soft: '#fef7e4', border: '#f4d58d', deep: '#9e6b0a' },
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
