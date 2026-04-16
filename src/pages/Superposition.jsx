import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Superposition.module.css'
import ProgressBar from '../components/layout/ProgressBar'

function WaveCanvas({ collapsed, probability }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const tRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = 200

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2
      const cy = H / 2

      if (collapsed) {
        ctx.beginPath()
        ctx.strokeStyle = probability > 0.5 ? '#00aaff' : '#bf5fff'
        ctx.lineWidth = 2
        ctx.moveTo(cx, H)
        ctx.lineTo(cx, cy - 70)
        ctx.stroke()
        ctx.fillStyle = probability > 0.5 ? '#00aaff' : '#bf5fff'
        ctx.font = '14px Space Mono, monospace'
        ctx.textAlign = 'center'
        ctx.fillText(probability > 0.5 ? '|0⟩' : '|1⟩', cx, cy - 85)
        return
      }

      tRef.current += 0.04

      ctx.beginPath()
      ctx.strokeStyle = `rgba(0, 170, 255, ${probability})`
      ctx.lineWidth = 2.5
      for (let x = 0; x < W; x++) {
        const y = cy + Math.sin((x / W) * Math.PI * 4 + tRef.current) * 50 * probability
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()

      ctx.beginPath()
      ctx.strokeStyle = `rgba(191, 95, 255, ${1 - probability})`
      ctx.lineWidth = 2.5
      for (let x = 0; x < W; x++) {
        const y = cy + Math.sin((x / W) * Math.PI * 4 + tRef.current + Math.PI) * 50 * (1 - probability)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()

      ctx.beginPath()
      ctx.strokeStyle = 'rgba(42,42,62,0.8)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.moveTo(0, cy)
      ctx.lineTo(W, cy)
      ctx.stroke()
      ctx.setLineDash([])

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [collapsed, probability])

  return <canvas ref={canvasRef} className={styles.wave} />
}

function ProbabilityBar({ probability }) {
  return (
    <div className={styles.probBar}>
      <div className={styles.probRow}>
        <span className={styles.probLabel} data-type="classical">|0⟩</span>
        <div className={styles.probTrack}>
          <div className={styles.probFill} data-type="classical" style={{ width: `${probability * 100}%` }} />
        </div>
        <span className={styles.probValue}>{Math.round(probability * 100)}%</span>
      </div>
      <div className={styles.probRow}>
        <span className={styles.probLabel} data-type="quantum">|1⟩</span>
        <div className={styles.probTrack}>
          <div className={styles.probFill} data-type="quantum" style={{ width: `${(1 - probability) * 100}%` }} />
        </div>
        <span className={styles.probValue}>{Math.round((1 - probability) * 100)}%</span>
      </div>
    </div>
  )
}

const comparisonRows = [
  { label: 'State',      classical: 'Always 0 or 1',         quantum: 'Both 0 and 1 at once' },
  { label: 'Nature',     classical: 'Definite',               quantum: 'Probabilistic wave' },
  { label: 'Measured',   classical: 'Unchanged',              quantum: 'Collapses to 0 or 1' },
  { label: 'Analogy',    classical: 'Light switch (on/off)',  quantum: 'Coin spinning in air' },
  { label: 'Formula',    classical: 'bit = 0 or 1',           quantum: '|ψ⟩ = α|0⟩ + β|1⟩' },
]

export default function Superposition() {
  const [probability, setProbability] = useState(0.5)
  const [collapsed, setCollapsed] = useState(false)
  const [result, setResult] = useState(null)
  const [measureCount, setMeasureCount] = useState(0)

  const measure = () => {
    const outcome = Math.random() < probability ? 0 : 1
    setResult(outcome)
    setCollapsed(true)
    setMeasureCount(c => c + 1)
  }

  const reset = () => {
    setCollapsed(false)
    setResult(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/bits-vs-qubits" className={styles.navBack}>← Bits vs Qubits</Link>
        <span className={styles.navTitle}>Superposition</span>
        <Link to="/entanglement" className={styles.navNext}>Entanglement →</Link>
      </nav>
      <ProgressBar chapterId="superposition" />
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 02</span>
        <h1 className={styles.title}>Super<span className={styles.accent}>position</span></h1>
        <p className={styles.subtitle}>
          A qubit exists in multiple states at once — until you look at it.
          The act of measurement forces it to "choose" a definite state.
        </p>
      </section>

      <section className={styles.demoSection}>
        <div className={styles.demoCard}>
          <div className={styles.demoHeader}>
            <h2 className={styles.demoTitle}>Interactive Qubit</h2>
            <span className={styles.demoStatus} data-collapsed={collapsed}>
              {collapsed ? `Collapsed → |${result}⟩` : 'In Superposition'}
            </span>
          </div>
          <WaveCanvas collapsed={collapsed} probability={probability} />
          <ProbabilityBar probability={probability} />
          {!collapsed && (
            <div className={styles.sliderRow}>
              <span className={styles.sliderLabel}>Adjust α (|0⟩ amplitude)</span>
              <input type="range" min="0.1" max="0.9" step="0.01" value={probability}
                onChange={e => setProbability(parseFloat(e.target.value))} className={styles.slider} />
            </div>
          )}
          <div className={styles.btnRow}>
            {!collapsed ? (
              <button className={styles.measureBtn} onClick={measure}>⚡ Measure Qubit</button>
            ) : (
              <button className={styles.resetBtn} onClick={reset}>↺ Reset to Superposition</button>
            )}
          </div>
          {collapsed && result !== null && (
            <div className={styles.resultBanner} data-result={result}>
              Measured <strong>|{result}⟩</strong> — wave function collapsed!
              {measureCount > 1 && <span className={styles.countNote}> (measured {measureCount} times)</span>}
            </div>
          )}
        </div>
      </section>

      <section className={styles.formulaSection}>
        <h2 className={styles.sectionTitle}>The Math</h2>
        <div className={styles.formulaCard}>
          <div className={styles.formula}>
            <span className={styles.formulaText}>|ψ⟩ = α|0⟩ + β|1⟩</span>
          </div>
          <div className={styles.formulaExplain}>
            <div className={styles.formulaTerm}>
              <span className={styles.termSymbol} data-type="classical">α</span>
              <span className={styles.termDesc}>Amplitude of |0⟩ state. Probability = α²</span>
            </div>
            <div className={styles.formulaTerm}>
              <span className={styles.termSymbol} data-type="quantum">β</span>
              <span className={styles.termDesc}>Amplitude of |1⟩ state. Probability = β²</span>
            </div>
            <div className={styles.formulaTerm}>
              <span className={styles.termSymbol}>α²+β²</span>
              <span className={styles.termDesc}>Always equals 1 — probabilities must sum to 100%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Classical vs Quantum Comparison */}
      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>Classical vs Quantum — Superposition</h2>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span></span>
            <span className={styles.colClassical}>Classical Bit</span>
            <span className={styles.colQuantum}>Qubit in Superposition</span>
          </div>
          {comparisonRows.map((row, i) => (
            <div key={i} className={styles.tableRow}>
              <span className={styles.rowLabel}>{row.label}</span>
              <span className={styles.rowClassical}>{row.classical}</span>
              <span className={styles.rowQuantum}>{row.quantum}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.conceptsSection}>
        <h2 className={styles.sectionTitle}>Key Concepts</h2>
        <div className={styles.conceptsGrid}>
          {[
            { icon: '🌊', title: 'Wave Nature', desc: 'Before measurement, a qubit behaves like a wave — existing in all states simultaneously with different probabilities.' },
            { icon: '👁️', title: 'Observation Collapse', desc: 'The moment you measure a qubit, it collapses to a definite 0 or 1. You can never observe the superposition directly.' },
            { icon: '🎲', title: 'Born Rule', desc: 'The probability of measuring |0⟩ is α² and measuring |1⟩ is β². This is known as the Born rule in quantum mechanics.' },
            { icon: '⚡', title: 'Hadamard Gate', desc: 'The H gate puts a qubit into equal superposition — exactly 50% chance of |0⟩ or |1⟩ when measured.' },
          ].map((c, i) => (
            <div key={i} className={styles.conceptCard}>
              <span className={styles.conceptIcon}>{c.icon}</span>
              <h3 className={styles.conceptTitle}>{c.title}</h3>
              <p className={styles.conceptDesc}>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.nextSection}>
        <p className={styles.nextLabel}>Up Next</p>
        <Link to="/entanglement" className={styles.nextCard}>
          <div>
            <h3 className={styles.nextTitle}>Entanglement</h3>
            <p className={styles.nextDesc}>Two qubits linked across any distance — measuring one instantly affects the other.</p>
          </div>
          <span className={styles.nextArrow}>→</span>
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Chapter 02 of 06</span>
      </footer>
    </div>
  )
}