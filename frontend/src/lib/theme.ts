import { useSyncExternalStore } from 'react'

/**
 * Site theme: 'dark' (black + gold, the default) or 'light' (white + gold).
 *
 * The theme lives on <html data-theme>. public/theme-init.js sets it from localStorage before the first paint (an
 * external file, because the CSP allows only same-origin scripts), so a page never flashes the wrong theme.
 * Components subscribe with useTheme(); 3D scenes call isLight() inside their frame loop (no React context there).
 */
export type Theme = 'dark' | 'light'

const KEY = 'yog.theme'
const root = () => document.documentElement

export const currentTheme = (): Theme => (root().dataset.theme === 'light' ? 'light' : 'dark')
export const isLight = (): boolean => currentTheme() === 'light'

function subscribe(onChange: () => void): () => void {
  const watch = new MutationObserver(onChange)
  watch.observe(root(), { attributes: true, attributeFilter: ['data-theme'] })
  return () => watch.disconnect()
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => 'dark')
}

function apply(theme: Theme): void {
  root().dataset.theme = theme
  try { localStorage.setItem(KEY, theme) } catch { /* the choice just is not remembered */ }
}

type ViewTransitionDoc = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } }

/**
 * Switch the theme with a big reveal: the new theme spreads over the page as a circle growing from `origin` (the
 * button). Uses the View Transitions API; browsers without it get a short colour cross-fade. With the OS "reduce
 * motion" setting the switch is instant.
 */
export function switchTheme(theme: Theme, origin?: { x: number; y: number }): void {
  const doc = document as ViewTransitionDoc
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) { apply(theme); return }
  if (!doc.startViewTransition) {
    root().classList.add('theme-fade')
    apply(theme)
    window.setTimeout(() => root().classList.remove('theme-fade'), 500)
    return
  }
  const x = origin?.x ?? window.innerWidth - 40
  const y = origin?.y ?? 28
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  root().classList.add('theme-switching')
  const vt = doc.startViewTransition(() => apply(theme))
  vt.ready.then(() => {
    root().animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 950, easing: 'cubic-bezier(.75, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  }).catch(() => undefined)
  vt.finished.finally(() => root().classList.remove('theme-switching'))
}
