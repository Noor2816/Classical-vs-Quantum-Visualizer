import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import styles from './SchrodingerBox.module.css'

function BoxCanvas({ state, isOpening }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const tRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const W = canvas.width
    const H = canvas.height

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      tRef.current += 0.03

      const cx = W / 2
      const cy = H / 2 + 20
      const bw = 180
      const bh = 130

      // Glow
      if (state === 'superposition') {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 140)
        g.addColorStop(0, 'rgba(191,95,255,0.15)')
        g.addColorStop(0.5, 'rgba(0,170,255,0.08)')
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)

        // Floating question marks
        const qPositions = [
          { x: cx - 60, y: cy - 30 },
          { x: cx + 50, y: cy - 50 },
          { x: cx, y: cy - 20 },
        ]
        qPositions.forEach((p, i) => {
          const float = Math.sin(tRef.current * 1.2 + i * 2) * 8
          ctx.fillStyle = `rgba(191,95,255,${0.4 + Math.sin(tRef.current + i) * 0.2})`
          ctx.font = `bold ${22 + i * 4}px Syne, sans-serif`
          ctx.textAlign = 'center'
          ctx.fillText('?', p.x, p.y + float)
        })
      }

      // Box shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.beginPath()
      ctx.ellipse(cx, cy + bh / 2 + 10, bw * 0.55, 14, 0, 0, Math.PI * 2)
      ctx.fill()

      // Box body
      const bodyGrad = ctx.createLinearGradient(cx - bw / 2, cy, cx + bw / 2, cy + bh)
      if (state === 'alive') {
        bodyGrad.addColorStop(0, '#1a2a1a')
        bodyGrad.addColorStop(1, '#0f1a0f')
      } else if (state === 'dead') {
        bodyGrad.addColorStop(0, '#2a1a1a')
        bodyGrad.addColorStop(1, '#1a0f0f')
      } else {
        bodyGrad.addColorStop(0, '#1a1a2e')
        bodyGrad.addColorStop(1, '#12121a')
      }
      ctx.fillStyle = bodyGrad
      ctx.strokeStyle = state === 'alive' ? '#00ff88' : state === 'dead' ? '#ff4444' : '#2a2a4e'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 8)
      ctx.fill()
      ctx.stroke()

      // Lid
      const lidOpen = isOpening ? Math.min(tRef.current * 0.5, 0.6) : 0
      ctx.save()
      ctx.translate(cx, cy - bh / 2)
      ctx.rotate(-lidOpen)
      const lidGrad = ctx.createLinearGradient(-bw / 2, -22, bw / 2, 0)
      lidGrad.addColorStop(0, '#2a2a4e')
      lidGrad.addColorStop(1, '#1a1a3a')
      ctx.fillStyle = lidGrad
      ctx.strokeStyle = state === 'alive' ? '#00ff88' : state === 'dead' ? '#ff4444' : '#3a3a6e'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-bw / 2 - 4, -22, bw + 8, 26, [6, 6, 0, 0])
      ctx.fill()
      ctx.stroke()
      ctx.restore()

      // Inside content
      if (state === 'alive') {
        // Cat face (alive - happy)
        const catY = cy + 10
        ctx.fillStyle = '#ff9966'
        ctx.beginPath()
        ctx.arc(cx, catY, 28, 0, Math.PI * 2)
        ctx.fill()
        // Eyes
        ctx.fillStyle = '#333'
        ctx.beginPath(); ctx.arc(cx - 10, catY - 5, 4, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(cx + 10, catY - 5, 4, 0, Math.PI * 2); ctx.fill()
        // Smile
        ctx.strokeStyle = '#333'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(cx, catY + 2, 10, 0.1 * Math.PI, 0.9 * Math.PI)
        ctx.stroke()
        // Ears
        ctx.fillStyle = '#ff9966'
        ctx.beginPath(); ctx.moveTo(cx - 22, catY - 20); ctx.lineTo(cx - 14, catY - 32); ctx.lineTo(cx - 6, catY - 20); ctx.fill()
        ctx.beginPath(); ctx.moveTo(cx + 6, catY - 20); ctx.lineTo(cx + 14, catY - 32); ctx.lineTo(cx + 22, catY - 20); ctx.fill()
        // Label
        ctx.fillStyle = '#00ff88'
        ctx.font = 'bold 13px Space Mono, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('ALIVE 😺', cx, cy + bh / 2 - 8)

      } else if (state === 'dead') {
        // Cat face (dead - X eyes)
        const catY = cy + 10
        ctx.fillStyle = '#998877'
        ctx.beginPath()
        ctx.arc(cx, catY, 28, 0, Math.PI * 2)
        ctx.fill()
        // X eyes
        ctx.strokeStyle = '#333'
        ctx.lineWidth = 2.5
        ;[[-10, -5], [10, -5]].forEach(([ex, ey]) => {
          ctx.beginPath(); ctx.moveTo(cx + ex - 4, catY + ey - 4); ctx.lineTo(cx + ex + 4, catY + ey + 4); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(cx + ex + 4, catY + ey - 4); ctx.lineTo(cx + ex - 4, catY + ey + 4); ctx.stroke()
        })
        // Flat mouth
        ctx.beginPath(); ctx.moveTo(cx - 8, catY + 10); ctx.lineTo(cx + 8, catY + 10); ctx.stroke()
        // Ears
        ctx.fillStyle = '#998877'
        ctx.beginPath(); ctx.moveTo(cx - 22, catY - 20); ctx.lineTo(cx - 14, catY - 32); ctx.lineTo(cx - 6, catY - 20); ctx.fill()
        ctx.beginPath(); ctx.moveTo(cx + 6, catY - 20); ctx.lineTo(cx + 14, catY - 32); ctx.lineTo(cx + 22, catY - 20); ctx.fill()
        // Label
        ctx.fillStyle = '#ff4444'
        ctx.font = 'bold 13px Space Mono, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('DEAD 💀', cx, cy + bh / 2 - 8)

      } else {
        // Superposition — wave inside box
        ctx.save()
        ctx.beginPath()
        ctx.rect(cx - bw / 2 + 10, cy - bh / 2 + 10, bw - 20, bh - 20)
        ctx.clip()
        for (let i = 0; i < 2; i++) {
          ctx.beginPath()
          ctx.strokeStyle = i === 0 ? 'rgba(0,170,255,0.5)' : 'rgba(191,95,255,0.5)'
          ctx.lineWidth = 2
          for (let x = cx - bw / 2 + 10; x < cx + bw / 2 - 10; x++) {
            const phase = i * Math.PI
            const y = cy + Math.sin(((x - cx) / 30) + tRef.current + phase) * 18
            x === cx - bw / 2 + 10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
        ctx.restore()
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [state, isOpening])

  return <canvas ref={canvasRef} className={styles.boxCanvas} />
}

export default function SchrodingersBox() {
  const [gameState, setGameState] = useState('idle')
  const [catState, setCatState] = useState('superposition')
  const [isOpening, setIsOpening] = useState(false)
  const [history, setHistory] = useState([])
  const [streak, setStreak] = useState({ alive: 0, dead: 0 })

  const placeAtom = () => {
    setGameState('ready')
    setCatState('superposition')
  }

  const openBox = () => {
    if (gameState !== 'ready') return
    setIsOpening(true)
    setTimeout(() => {
      const result = Math.random() > 0.5 ? 'alive' : 'dead'
      setCatState(result)
      setGameState('revealed')
      setIsOpening(false)
      setHistory(h => [result, ...h].slice(0, 10))
      setStreak(s => result === 'alive'
        ? { alive: s.alive + 1, dead: 0 }
        : { alive: 0, dead: s.dead + 1 }
      )
    }, 800)
  }

  const reset = () => {
    setGameState('idle')
    setCatState('superposition')
    setIsOpening(false)
  }

  const aliveCount = history.filter(h => h === 'alive').length
  const deadCount = history.filter(h => h === 'dead').length

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/quantum-circuit" className={styles.navBack}>← Circuit Builder</Link>
        <span className={styles.navTitle}>Game 02 of 03</span>
        <Link to="/quantum-playground" className={styles.navNext}>Quantum Playground →</Link>
      </nav>

      <section className={styles.hero}>
        <span className={styles.eyebrow}>🎮 Interactive Game</span>
        <h1 className={styles.title}>Schrödinger's <span className={styles.accent}>Box</span></h1>
        <p className={styles.subtitle}>
          The cat is both alive and dead — until you open the box.
          Place the radioactive atom and observe quantum probability in action.
        </p>
      </section>

      <section className={styles.gameSection}>
        <div className={styles.gameCard}>
          {/* Status */}
          <div className={styles.statusRow}>
            <div className={styles.statusItem}>
              <span className={styles.statusDot} data-state={catState} />
              <span className={styles.statusText}>
                {gameState === 'idle' && 'Waiting — place the atom'}
                {gameState === 'ready' && 'Cat in superposition — open the box!'}
                {gameState === 'revealed' && catState === 'alive' && '😺 The cat is ALIVE!'}
                {gameState === 'revealed' && catState === 'dead' && '💀 The cat is DEAD!'}
              </span>
            </div>
            <div className={styles.statsRow}>
              <span className={styles.statBadge} data-type="alive">😺 {aliveCount}</span>
              <span className={styles.statBadge} data-type="dead">💀 {deadCount}</span>
            </div>
          </div>

          {/* Box Canvas */}
          <BoxCanvas state={catState} isOpening={isOpening} />

          {/* Buttons */}
          <div className={styles.btnRow}>
            {gameState === 'idle' && (
              <button className={styles.primaryBtn} onClick={placeAtom}>
                ☢️ Place Radioactive Atom
              </button>
            )}
            {gameState === 'ready' && (
              <button className={styles.openBtn} onClick={openBox}>
                📦 Open the Box
              </button>
            )}
            {gameState === 'revealed' && (
              <div className={styles.revealedBtns}>
                <button className={styles.primaryBtn} onClick={placeAtom}>
                  ↺ Try Again
                </button>
                <button className={styles.resetBtn} onClick={reset}>
                  Reset All
                </button>
              </div>
            )}
          </div>

          {/* Streak */}
          {(streak.alive >= 3 || streak.dead >= 3) && (
            <div className={styles.streakBanner} data-type={streak.alive >= 3 ? 'alive' : 'dead'}>
              {streak.alive >= 3 ? `😺 ${streak.alive} alive in a row! Lucky cat!` : `💀 ${streak.dead} dead in a row! Unlucky...`}
            </div>
          )}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className={styles.historyCard}>
            <h3 className={styles.historyTitle}>Observation History</h3>
            <div className={styles.historyRow}>
              {history.map((h, i) => (
                <span key={i} className={styles.historyItem} data-result={h}>
                  {h === 'alive' ? '😺' : '💀'}
                </span>
              ))}
            </div>
            <p className={styles.historyStats}>
              {aliveCount} alive ({Math.round(aliveCount / history.length * 100)}%) •{' '}
              {deadCount} dead ({Math.round(deadCount / history.length * 100)}%)
              {history.length >= 5 && ' • Approaching 50/50!'}
            </p>
          </div>
        )}
      </section>

      {/* Explanation */}
      <section className={styles.explainSection}>
        <div className={styles.explainGrid}>
          <div className={styles.explainCard}>
            <span className={styles.explainIcon}>☢️</span>
            <h3 className={styles.explainTitle}>The Setup</h3>
            <p className={styles.explainText}>A cat is in a sealed box with a radioactive atom. If the atom decays, it triggers a mechanism that kills the cat. The atom is in quantum superposition — decayed and not decayed simultaneously.</p>
          </div>
          <div className={styles.explainCard}>
            <span className={styles.explainIcon}>📦</span>
            <h3 className={styles.explainTitle}>Before Opening</h3>
            <p className={styles.explainText}>Until observed, the cat exists in a superposition of alive AND dead states. The quantum wave function includes both possibilities with equal probability.</p>
          </div>
          <div className={styles.explainCard}>
            <span className={styles.explainIcon}>👁️</span>
            <h3 className={styles.explainTitle}>After Opening</h3>
            <p className={styles.explainText}>The act of observation collapses the wave function. The cat is now definitively alive OR dead — the superposition is destroyed the moment you look.</p>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Game 02 of 02</span>
      </footer>
    </div>
  )
}