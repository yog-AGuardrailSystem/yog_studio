import { MotionConfig, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Motion system.
 *  - `m(id)` tags an element as one registered motion behaviour (docs/motion-inventory.md, e2e/motion.mjs counts them).
 *  - Motion is always on. The only exception is the visitor's own OS setting "reduce motion" (an accessibility need):
 *    then animations calm down. There is no in-app switch (the header has the theme button instead).
 *  - `useCalm()` is what custom animation code asks before moving anything.
 */
export const m = (id: string) => ({ 'data-motion': id }) as const

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/** True when nothing should move: the OS asks for reduced motion. */
export function useCalm(): boolean {
  return !!useReducedMotion()
}
