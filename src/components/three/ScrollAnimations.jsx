import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

// ── Custom High-Tech Easing ───────────────────────────────────────────────────
// A sharper, more precise easing curve that feels modern and instantaneous
const quantumEase = [0.22, 1, 0.36, 1] 

// ── Fade up when entering viewport (Crisper) ──────────────────────────────────
export function FadeUp({ children, delay = 0, className = '', style = {} }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      // Reduced the y-distance and blur for a sharper snap into place
      initial={{ opacity: 0, y: 24, filter: 'blur(2px)' }}
      animate={inView
        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
        : { opacity: 0, y: 24, filter: 'blur(2px)' }
      }
      transition={{ duration: 0.6, delay, ease: quantumEase }}
    >
      {children}
    </motion.div>
  )
}

// ── Rise with 3D perspective (Holographic feel) ───────────────────────────────
export function Rise3D({ children, delay = 0, className = '', style = {} }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ perspective: 1200, ...style }}
      // Increased the rotateX slightly to mimic a holographic panel booting up
      initial={{ opacity: 0, y: 30, rotateX: 18, filter: 'blur(3px)' }}
      animate={inView
        ? { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }
        : { opacity: 0, y: 30, rotateX: 18, filter: 'blur(3px)' }
      }
      transition={{ duration: 0.7, delay, ease: quantumEase }}
    >
      {children}
    </motion.div>
  )
}

// ── Staggered children (Faster sequence) ──────────────────────────────────────
export function StaggerGrid({ children, className = '', style = {}, stagger = 0.08 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } }
      }}
    >
      {children}
    </motion.div>
  )
}

// ── Card item for stagger (Tighter scale) ─────────────────────────────────────
export function StaggerItem({ children, className = '', style = {} }) {
  return (
    <motion.div
      className={className}
      style={style}
      variants={{
        hidden:  { opacity: 0, y: 20, scale: 0.98, filter: 'blur(2px)' },
        visible: { opacity: 1, y: 0,  scale: 1,    filter: 'blur(0px)',
          transition: { duration: 0.55, ease: quantumEase }
        }
      }}
    >
      {children}
    </motion.div>
  )
}

// ── Float animation (Slightly more rigid/controlled) ──────────────────────────
export function FloatLoop({ children, amplitude = 6, duration = 5, className = '', style = {} }) {
  return (
    <motion.div
      className={className}
      style={style}
      animate={{ y: [-amplitude/2, amplitude/2, -amplitude/2] }}
      transition={{ duration, ease: 'easeInOut', repeat: Infinity }}
    >
      {children}
    </motion.div>
  )
}

// ── Glow pulse (Subtle light emission) ────────────────────────────────────────
export function GlowPulse({ children, className = '', style = {} }) {
  return (
    <motion.div
      className={className}
      style={style}
      // Adjusted for a more subtle, high-frequency energy pulse
      animate={{ scale: [1, 1.02, 1], opacity: [0.9, 1, 0.9] }}
      transition={{ duration: 2.5, ease: 'easeInOut', repeat: Infinity }}
    >
      {children}
    </motion.div>
  )
}

// ── Slide in from side (Clean sweeping motion) ────────────────────────────────
export function SlideIn({ children, from = 'left', delay = 0, className = '', style = {} }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  const x = from === 'left' ? -40 : 40
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial={{ opacity: 0, x, filter: 'blur(3px)' }}
      animate={inView
        ? { opacity: 1, x: 0, filter: 'blur(0px)' }
        : { opacity: 0, x, filter: 'blur(3px)' }
      }
      transition={{ duration: 0.7, delay, ease: quantumEase }}
    >
      {children}
    </motion.div>
  )
}

// ── Counter animate (Fast data calculation feel) ──────────────────────────────
export function CountUp({ from = 0, to, duration = 1.2, suffix = '', className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      // Faster fade in for the text container
      transition={{ duration: 0.4 }}
    >
      <motion.span
        initial={{ }}
        animate={inView ? { } : {}}
      >
        {inView
          ? <AnimatedNumber from={from} to={to} duration={duration} suffix={suffix} />
          : `${from}${suffix}`}
      </motion.span>
    </motion.span>
  )
}

function AnimatedNumber({ from, to, duration, suffix }) {
  const { useState: useS, useEffect: useE } = require('react')
  const [val, setVal] = useS(from)
  useE(() => {
    const start = performance.now()
    const step = (now) => {
      const p = Math.min((now - start) / (duration * 1000), 1)
      // Slightly more aggressive ease-out for the number tick
      const eased = 1 - Math.pow(1 - p, 4) 
      setVal(Math.round(from + (to - from) * eased))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [])
  return <>{val}{suffix}</>
}