import {
  Activity,
  Braces,
  Compass,
  Cpu,
  Database,
  Layers3,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import type { GroupId } from '../../domain'

export const groupIcons = {
  'lang-async': Braces,
  'ui-system': Smartphone,
  'data-device': Database,
  'dev-tooling': Wrench,
  engineering: ShieldCheck,
  'spec-perf': Activity,
  'spec-system': Cpu,
  'spec-arch': Layers3,
  'spec-leverage': Compass,
}

export interface GroupPalette {
  main: string
  soft: string
  border: string
  deep: string
}

export const groupPalettes: Record<GroupId, GroupPalette> = {
  'lang-async': { main: '#109c7b', soft: '#e6f7f1', border: '#9ee0cc', deep: '#0b725a' },
  'ui-system': { main: '#2b7de9', soft: '#eaf3fe', border: '#a8cdf9', deep: '#1d5bb0' },
  'data-device': { main: '#e67332', soft: '#fef1e8', border: '#f8c3a3', deep: '#b8541c' },
  'dev-tooling': { main: '#7e5bef', soft: '#f2edfe', border: '#c9b8fb', deep: '#5c3cc4' },
  engineering: { main: '#0f9d76', soft: '#e5f7f0', border: '#95dcc5', deep: '#0a7054' },
  'spec-perf': { main: '#e67332', soft: '#fef1e8', border: '#f8c3a3', deep: '#b8541c' },
  'spec-system': { main: '#2b7de9', soft: '#eaf3fe', border: '#a8cdf9', deep: '#1d5bb0' },
  'spec-arch': { main: '#df558c', soft: '#fdecf3', border: '#f5b4cf', deep: '#b03869' },
  'spec-leverage': { main: '#d4941a', soft: '#fef7e4', border: '#f4d58d', deep: '#9e6b0a' },
}

export const groupColor = (groupId: GroupId): string => groupPalettes[groupId].main

export const accent = (groupId: GroupId): CSSProperties => {
  const p = groupPalettes[groupId]
  return {
    '--accent': p.main,
    '--accent-soft': p.soft,
    '--accent-border': p.border,
    '--accent-deep': p.deep,
  } as CSSProperties
}
