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

export const branchLightColors: Record<BranchId, string> = {
  runtime: '#0d9488',
  system: '#2563eb',
  perf: '#ea580c',
  build: '#7c3aed',
  arch: '#db2777',
  ai: '#ca8a04',
}

export const branchColor = (branchId: BranchId): string => branchLightColors[branchId]

export const accent = (colorOrBranch: string) => {
  const color =
    colorOrBranch in branchLightColors
      ? branchLightColors[colorOrBranch as BranchId]
      : colorOrBranch
  return { '--accent': color } as CSSProperties
}
