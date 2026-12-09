import { Activity, Blocks, Braces, Cpu, Layers3, Workflow } from 'lucide-react'
import type { CSSProperties } from 'react'
export const branchIcons = {
  runtime: Braces,
  system: Cpu,
  perf: Activity,
  build: Workflow,
  arch: Layers3,
  ai: Blocks,
}
export const accent = (color: string) => ({ '--accent': color }) as CSSProperties
