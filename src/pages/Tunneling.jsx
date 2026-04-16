import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import styles from './Tunneling.module.css'
import ProgressBar from '../components/layout/ProgressBar'

function TunnelingCanvas({ mode, barrierHeight, particleEnergy }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const tRef = useRef(0)
  const particleXRef = useRef(50)
  const tunnelledRef = useRef(false)
  const reflectedRef = useRef(false)
  const opacityRef = useRef(1)

  useEffect(() => {
    particleXRef.current = 50
    tunnelledRef.current = false
    reflectedRef.current = false
    opacityRef.current = 1
    tRef.current = 0
  }, [mode, barrierHeight, particleEnergy])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const W = canvas.width
    const H = canvas.height

    const barrierX = W * 0.55
    const barrierW = 40
    const groundY = H * 0.72

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      tRef.current += 0.035

      // Ground
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, groundY, W, H - groundY)
      ctx.strokeStyle = '#2a2a4e'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, groundY)
      ctx.lineTo(W, groundY)
      ctx.stroke()

      // Barrier
      const bColor = barrierHeight > particleEnergy ? '#ff4466' : '#ff9500'
      const bGrad = ctx.createLinearGradient(barrierX, groundY - barrierHeight * 2.5, barrierX, groundY)
      bGrad.addColorStop(0, bColor + '33')
      bGrad.addColorStop(1, bColor + '88')
      ctx.fillStyle = bGrad
      ctx.fillRect(barrierX, groundY - barrierHeight * 2.5, barrierW, barrierHeight * 2.5)
      ctx.strokeStyle = bColor
      ctx.lineWidth = 2
      ctx.strokeRect(barrierX, groundY - barrierHeight * 2.5, barrierW, barrierHeight * 2.5)

      // Barrier label
      ctx.fillStyle = bColor
      ctx.font = '11px Space Mono, monospace'
      ctx.textAlign = 'center'
      ctx.fillText('barrier', barrierX + barrierW / 2, groundY - barrierHeight * 2.5 - 8)

      // Energy levels
      const energyY = groundY - particleEnergy * 2.5
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(0,170,255,0.4)'
      ctx.lineWidth = 1
      ctx.setLineDash([6, 4])
      ctx.moveTo(0, energyY)
      ctx.lineTo(W, energyY)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(0,170,255,0.6)'
      ctx.font = '10px Space Mono, monospace'
      ctx.textAlign = 'left'
      ctx.fillText(`E = ${particleEnergy}`, 8, energyY - 4)

      if (mode === 'classical') {
        // Classical — particle moves and bounces off barrier
        particleXRef.current += 2
        if (particleXRef.current >= barrierX - 18) {
          particleXRef.current = 50
        }
        const px = particleXRef.current
        const py = groundY - 18

        // Classical wave trail
        ctx.beginPath()
        ctx.strokeStyle = 'rgba(0,170,255,0.3)'
        ctx.lineWidth = 1.5
        for (let x = 50; x < px; x++) {
          const y = py + Math.sin((x / 20) - tRef.current * 3) * 6
          x === 50 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()

        // Particle
        const glow = ctx.createRadialGradient(px, py, 2, px, py, 16)
        glow.addColorStop(0, 'rgba(0,170,255,0.8)')
        glow.addColorStop(1, 'transparent')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(px, py, 16, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fillStyle = '#00aaff'
        ctx.fill()

        // Bounce label
        ctx.fillStyle = '#ff4466'
        ctx.font = 'bold 11px Space Mono, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('BLOCKED', barrierX + barrierW / 2, H - 10)

      } else {
        // Quantum — particle tunnels through
        const speed = 1.5
        if (!tunnelledRef.current && !reflectedRef.current) {
          particleXRef.current += speed
        }

        const px = particleXRef.current
        const py = groundY - 18

        // Wave function spreading through barrier
        if (px > barrierX - 20 && px < barrierX + barrierW + 20) {
          // Draw evanescent wave inside barrier
          ctx.save()
          ctx.beginPath()
          ctx.rect(barrierX, 0, barrierW, H)
          ctx.clip()
          ctx.beginPath()
          ctx.strokeStyle = 'rgba(191,95,255,0.6)'
          ctx.lineWidth = 2
          for (let x = barrierX; x < barrierX + barrierW; x++) {
            const decay = (x - barrierX) / barrierW
            const amp = 20 * Math.exp(-decay * 3)
            const y = py + Math.sin((x / 15) - tRef.current * 3) * amp
            x === barrierX ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          }
          ctx.stroke()
          ctx.restore()
        }

        // Decide tunnelled or reflected when reaching barrier
        if (px >= barrierX + barrierW / 2 && !tunnelledRef.current && !reflectedRef.current) {
          const tunnelProb = Math.max(0.1, 1 - (barrierHeight - particleEnergy) / 80)
          if (barrierHeight <= particleEnergy || Math.random() < tunnelProb) {
            tunnelledRef.current = true
          } else {
            reflectedRef.current = true
          }
        }

        if (reflectedRef.current) {
          particleXRef.current -= speed * 1.5
          if (particleXRef.current < 30) {
            reflectedRef.current = false
            particleXRef.current = 50
          }
        }

        if (tunnelledRef.current && px > W + 20) {
          tunnelledRef.current = false
          particleXRef.current = 50
        }

        // Wave trail
        ctx.beginPath()
        ctx.strokeStyle = tunnelledRef.current ? 'rgba(191,95,255,0.4)' : 'rgba(0,170,255,0.4)'
        ctx.lineWidth = 1.5
        const startX = reflectedRef.current ? px : 50
        const endX = reflectedRef.current ? barrierX : Math.min(px, barrierX)
        for (let x = startX; x < endX; x++) {
          const y = py + Math.sin((x / 20) - tRef.current * 3) * 8
          x === startX ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()

        if (tunnelledRef.current) {
          ctx.beginPath()
          ctx.strokeStyle = 'rgba(191,95,255,0.5)'
          ctx.lineWidth = 1.5
          for (let x = barrierX + barrierW; x < px; x++) {
            const y = py + Math.sin((x / 20) - tRef.current * 3) * 8
            x === barrierX + barrierW ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          }
          ctx.stroke()
        }

        // Particle
        const color = tunnelledRef.current ? '#bf5fff' : '#00aaff'
        const glow2 = ctx.createRadialGradient(px, py, 2, px, py, 18)
        glow2.addColorStop(0, color + 'cc')
        glow2.addColorStop(1, 'transparent')
        ctx.fillStyle = glow2
        ctx.beginPath()
        ctx.arc(px, py, 18, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()

        // Status label
        ctx.fillStyle = tunnelledRef.current ? '#bf5fff' : reflectedRef.current ? '#ff4466' : '#00aaff'
        ctx.font = 'bold 11px Space Mono, monospace'
        ctx.textAlign = 'center'
        ctx.fillText(
          tunnelledRef.current ? 'TUNNELLED! ✓' : reflectedRef.current ? 'REFLECTED' : 'APPROACHING...',
          barrierX + barrierW / 2, H - 10
        )
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [mode, barrierHeight, particleEnergy])

  return <canvas ref={canvasRef} className={styles.tunnelCanvas} />
}

const realWorldApps = [
  { icon: '💻', title: 'Transistors', desc: 'Modern CPUs rely on quantum tunneling — electrons tunnel through thin oxide layers in MOSFETs at nanoscale.' },
  { icon: '☀️', title: 'Nuclear Fusion', desc: 'The Sun fuses hydrogen atoms via tunneling — without it, the temperature would need to be 1000x hotter.' },
  { icon: '🔬', title: 'Scanning Tunneling Microscope', desc: 'Uses tunneling current between tip and surface to image individual atoms — Nobel Prize 1986.' },
  { icon: '🧬', title: 'DNA Mutations', desc: 'Proton tunneling in hydrogen bonds may cause spontaneous DNA mutations and drive biological evolution.' },
]

export default function QuantumTunneling() {
  const [mode, setMode] = useState('quantum')
  const [barrierHeight, setBarrierHeight] = useState(50)
  const [particleEnergy, setParticleEnergy] = useState(30)

  const tunnelProb = Math.max(0, Math.min(99,
    barrierHeight <= particleEnergy
      ? 99
      : Math.round((1 - (barrierHeight - particleEnergy) / 80) * 100)
  ))

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/quantum-gates" className={styles.navBack}>← Quantum Gates</Link>
        <span className={styles.navTitle}>Quantum Tunneling</span>
        <Link to="/home" className={styles.navBack}>← Home</Link>
      </nav>
      <ProgressBar chapterId="quantum-tunneling" />
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 06</span>
        <h1 className={styles.title}>Quantum <span className={styles.accent}>Tunneling</span></h1>
        <p className={styles.subtitle}>
          A particle without enough energy to climb over a barrier can still
          pass right through it — like a ghost walking through a wall.
        </p>
      </section>

      {/* Interactive Demo */}
      <section className={styles.demoSection}>
        <div className={styles.demoCard}>
          <div className={styles.demoHeader}>
            <h2 className={styles.demoTitle}>Particle vs Barrier</h2>
            <div className={styles.modeToggle}>
              <button
                className={styles.modeBtn}
                data-active={mode === 'classical'}
                onClick={() => setMode('classical')}
              >Classical</button>
              <button
                className={styles.modeBtn}
                data-active={mode === 'quantum'}
                onClick={() => setMode('quantum')}
              >Quantum</button>
            </div>
          </div>

          <TunnelingCanvas
            mode={mode}
            barrierHeight={barrierHeight}
            particleEnergy={particleEnergy}
          />

          <div className={styles.controls}>
            <div className={styles.controlRow}>
              <span className={styles.controlLabel}>Barrier Height</span>
              <input
                type="range" min="20" max="90" value={barrierHeight}
                onChange={e => setBarrierHeight(parseInt(e.target.value))}
                className={styles.slider}
              />
              <span className={styles.controlValue} style={{ color: '#ff4466' }}>{barrierHeight}</span>
            </div>
            <div className={styles.controlRow}>
              <span className={styles.controlLabel}>Particle Energy</span>
              <input
                type="range" min="10" max="90" value={particleEnergy}
                onChange={e => setParticleEnergy(parseInt(e.target.value))}
                className={styles.slider}
              />
              <span className={styles.controlValue} style={{ color: '#00aaff' }}>{particleEnergy}</span>
            </div>
          </div>

          {mode === 'quantum' && (
            <div className={styles.probDisplay}>
              <span className={styles.probLabel}>Tunneling Probability</span>
              <div className={styles.probTrack}>
                <div
                  className={styles.probFill}
                  style={{ width: `${tunnelProb}%`, background: tunnelProb > 50 ? '#00ffaa' : tunnelProb > 20 ? '#ff9500' : '#ff4466' }}
                />
              </div>
              <span className={styles.probValue} style={{ color: tunnelProb > 50 ? '#00ffaa' : tunnelProb > 20 ? '#ff9500' : '#ff4466' }}>
                {tunnelProb}%
              </span>
            </div>
          )}

          {mode === 'classical' && (
            <div className={styles.classicalNote}>
              ❌ Classical particle always bounces back — it needs MORE energy than the barrier to pass.
            </div>
          )}
        </div>
      </section>

      {/* Insight */}
      <section className={styles.insightSection}>
        <div className={styles.insightCard}>
          <span className={styles.insightIcon}>👻</span>
          <div>
            <h3 className={styles.insightTitle}>How is this possible?</h3>
            <p className={styles.insightText}>
              In quantum mechanics, particles are described by wave functions — not definite positions.
              The wave function doesn't stop at a barrier; it decays exponentially inside it.
              If the barrier is thin enough, the wave function emerges on the other side with
              non-zero probability. The particle "borrows" energy from the vacuum briefly —
              allowed by Heisenberg's uncertainty principle.
            </p>
          </div>
        </div>
      </section>

      {/* Real world */}
      <section className={styles.appsSection}>
        <h2 className={styles.sectionTitle}>Real World Applications</h2>
        <div className={styles.appsGrid}>
          {realWorldApps.map((app, i) => (
            <div key={i} className={styles.appCard}>
              <span className={styles.appIcon}>{app.icon}</span>
              <h3 className={styles.appTitle}>{app.title}</h3>
              <p className={styles.appDesc}>{app.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Completion */}
      <section className={styles.completeSection}>
        <div className={styles.completeCard}>
          <span className={styles.completeIcon}>🏆</span>
          <h2 className={styles.completeTitle}>Project Complete!</h2>
          <p className={styles.completeDesc}>
            You've built a full quantum computing learning platform with
            interactive visualizations, games, and simulations. Ready for the expo!
          </p>
          <Link to="/" className={styles.completeBtn}>← Back to Home</Link>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Chapter 06 of 06</span>
      </footer>
    </div>
  )
}