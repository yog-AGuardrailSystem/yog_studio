import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { switchTheme, useTheme } from '../lib/theme'
import { useCalm } from '../lib/motion'

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45)
const SPARKS = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2)
const SPRING = { type: 'spring', stiffness: 170, damping: 13 } as const

/**
 * The theme button in every header. Dark theme shows a moon; clicking spins it into a sun (the crater slides off, the
 * body shrinks, eight rays grow out), throws a ring of gold sparks, and the light theme spreads from the button over
 * the whole page (lib/theme.ts). Clicking the sun reverses it.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useTheme()
  const light = theme === 'light'
  const calm = useCalm()
  const [burst, setBurst] = useState(0)
  const maskId = `theme-moon-${useId().replace(/:/g, '')}`

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      data-testid="theme-toggle"
      data-icon={light ? 'sun' : 'moon'}
      aria-pressed={light}
      aria-label={light ? 'Light theme is on. Switch to the dark theme' : 'Dark theme is on. Switch to the light theme'}
      title={light ? 'Switch to the dark theme' : 'Switch to the light theme'}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setBurst((n) => n + 1)
        switchTheme(light ? 'dark' : 'light', { x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
    >
      <motion.svg viewBox="0 0 24 24" width="20" height="20" aria-hidden initial={false}
        animate={{ rotate: light ? 180 : 0 }} transition={SPRING} whileTap={{ scale: 0.75 }} whileHover={{ scale: 1.12 }}>
        <defs>
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <motion.circle r="8" fill="black" initial={false}
              animate={light ? { cx: 31, cy: -7 } : { cx: 17.5, cy: 6.5 }} transition={SPRING} />
          </mask>
        </defs>
        <motion.circle cx="12" cy="12" fill="currentColor" mask={`url(#${maskId})`} initial={false}
          animate={{ r: light ? 5 : 8.5 }} transition={SPRING} />
        <motion.g initial={false} animate={{ opacity: light ? 1 : 0, scale: light ? 1 : 0.2, rotate: light ? 0 : -120 }}
          transition={SPRING} style={{ transformOrigin: '12px 12px' }}>
          {RAYS.map((deg) => (
            <line key={deg} x1="12" y1="1.6" x2="12" y2="4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              transform={`rotate(${deg} 12 12)`} />
          ))}
        </motion.g>
      </motion.svg>
      <AnimatePresence>
        {!calm && burst > 0 && (
          <span key={burst} className="theme-sparks" aria-hidden>
            <motion.span className="theme-ring" initial={{ scale: 0.4, opacity: 0.9 }} animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }} />
            {SPARKS.map((a, i) => (
              <motion.span key={i} className="theme-spark" initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ x: Math.cos(a) * (34 + (i % 3) * 10), y: Math.sin(a) * (34 + (i % 3) * 10), scale: 0, opacity: 0 }}
                transition={{ duration: 0.75 + (i % 4) * 0.08, ease: [0.15, 0.7, 0.3, 1] }} />
            ))}
          </span>
        )}
      </AnimatePresence>
    </button>
  )
}
