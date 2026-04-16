import { useState, useRef, useEffect, useCallback, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere, Line, Html } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import * as THREE from 'three'
import styles from './QuantumPlayground.module.css'

// ══════════════════════════════════════════════════════
// SHARED — Bloch Sphere
// ══════════════════════════════════════════════════════
function BlochSphere({ theta, phi, color = '#bf5fff', collapsed, collapseResult }) {
  const dotRef = useRef()
  const lineRef = useRef()

  useFrame(() => {
    if (!dotRef.current || !lineRef.current) return
    const x = Math.sin(theta) * Math.cos(phi)
    const y = Math.cos(theta)
    const z = Math.sin(theta) * Math.sin(phi)
    dotRef.current.position.set(x, y, z)
    lineRef.current.geometry.setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(x, y, z)
    ])
  })

  const circle = (axis) => Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    if (axis === 'eq') return new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
    return new THREE.Vector3(Math.cos(a), Math.sin(a), 0)
  })

  const dotColor = collapsed
    ? collapseResult === 0 ? '#00aaff' : '#ff4466'
    : color

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color={color} />
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#080818" transparent opacity={0.18} side={THREE.DoubleSide} />
      </Sphere>
      <Sphere args={[1, 12, 12]}>
        <meshStandardMaterial color="#1a1a3a" transparent opacity={0.2} wireframe />
      </Sphere>
      {[
        [new THREE.Vector3(0, -1.5, 0), new THREE.Vector3(0, 1.5, 0)],
        [new THREE.Vector3(-1.5, 0, 0), new THREE.Vector3(1.5, 0, 0)],
        [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, 1.5)],
      ].map((pts, i) => <Line key={i} points={pts} color="#1e1e4a" lineWidth={1} />)}
      <Line points={circle('eq')} color="#1e1e4a" lineWidth={1} />
      <Line points={circle('mer')} color="#1e1e4a" lineWidth={1} />
      <line ref={lineRef}>
        <bufferGeometry />
        <lineBasicMaterial color={dotColor} linewidth={3} />
      </line>
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color={dotColor} emissive={dotColor} emissiveIntensity={2} />
      </mesh>
      <Html position={[0, 1.65, 0]} center>
        <span style={{ color: '#6a6a9a', fontSize: '10px', fontFamily: 'Space Mono' }}>|0⟩</span>
      </Html>
      <Html position={[0, -1.65, 0]} center>
        <span style={{ color: '#6a6a9a', fontSize: '10px', fontFamily: 'Space Mono' }}>|1⟩</span>
      </Html>
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.8} />
    </>
  )
}

// ══════════════════════════════════════════════════════
// GAME 1 — QUANTUM COIN FLIP
// ══════════════════════════════════════════════════════
function CoinFlip() {
  const [theta, setTheta] = useState(0)        // |0⟩ initially
  const [phi] = useState(0)
  const [hadamard, setHadamard] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [result, setResult] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [history, setHistory] = useState([])
  const [phase, setPhase] = useState('predict') // predict | hadamard | measure | result

  const p0 = Math.pow(Math.cos(theta / 2), 2)
  const p1 = 1 - p0

  const applyHadamard = () => {
    setTheta(Math.PI / 2)
    setHadamard(true)
    setPhase('measure')
    setCollapsed(false)
    setResult(null)
  }

  const measure = () => {
    if (!prediction) return
    const r = Math.random() < p0 ? 0 : 1
    setResult(r)
    setCollapsed(true)
    setPhase('result')
    const correct = r === prediction
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }))
    setHistory(h => [{ r, prediction, correct }, ...h].slice(0, 8))
  }

  const reset = () => {
    setTheta(0); setHadamard(false); setCollapsed(false)
    setResult(null); setPrediction(null); setPhase('predict')
  }

  const entropy = (p) => p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p))

  const barData = [
    { name: '|0⟩', prob: Math.round(p0 * 100) },
    { name: '|1⟩', prob: Math.round(p1 * 100) },
  ]

  return (
    <div className={styles.gameLayout}>
      {/* Left — Instructions */}
      <div className={styles.leftPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🎯 How to Play</h3>
          <ol className={styles.stepList}>
            <li data-active={phase === 'predict'}>1. Predict: will it be |0⟩ or |1⟩?</li>
            <li data-active={phase === 'hadamard'}>2. Click "Apply Hadamard" to put qubit in superposition</li>
            <li data-active={phase === 'measure'}>3. Click "Measure" to collapse the wave function</li>
            <li data-active={phase === 'result'}>4. See if your prediction was right!</li>
          </ol>

          <div className={styles.predRow}>
            <span className={styles.predLabel}>Your Prediction</span>
            <div className={styles.predBtns}>
              <button
                className={`${styles.predBtn} ${prediction === 0 ? styles.predActive : ''}`}
                onClick={() => { setPrediction(0); if (phase === 'predict') setPhase('hadamard') }}
                data-val="0"
              >|0⟩</button>
              <button
                className={`${styles.predBtn} ${prediction === 1 ? styles.predActive : ''}`}
                onClick={() => { setPrediction(1); if (phase === 'predict') setPhase('hadamard') }}
                data-val="1"
              >|1⟩</button>
            </div>
          </div>

          <div className={styles.btnStack}>
            <button
              className={styles.hadamardBtn}
              onClick={applyHadamard}
              disabled={phase !== 'hadamard' || !prediction}
            >
              〈H〉 Apply Hadamard Gate
            </button>
            <button
              className={styles.measureBtn}
              onClick={measure}
              disabled={phase !== 'measure'}
            >
              ⚡ Measure
            </button>
            <button className={styles.resetBtn} onClick={reset}>↺ New Round</button>
          </div>

          {phase === 'result' && result !== null && (
            <motion.div
              className={styles.resultBanner}
              data-correct={result === prediction}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {result === prediction ? '✅ Correct!' : '❌ Wrong!'}
              <span> Measured |{result}⟩</span>
            </motion.div>
          )}
        </div>

        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📊 Score</h3>
          <div className={styles.scoreGrid}>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#00ff88' }}>{score.correct}</span>
              <span className={styles.scoreLabel}>Correct</span>
            </div>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#ff4466' }}>{score.total - score.correct}</span>
              <span className={styles.scoreLabel}>Wrong</span>
            </div>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#bf5fff' }}>
                {score.total > 0 ? Math.round(score.correct / score.total * 100) : 0}%
              </span>
              <span className={styles.scoreLabel}>Accuracy</span>
            </div>
          </div>
          <div className={styles.histDots}>
            {history.map((h, i) => (
              <span key={i} className={styles.histDot} data-correct={h.correct}>
                {h.correct ? '✓' : '✗'}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Center — Bloch Sphere */}
      <div className={styles.centerPanel}>
        <div className={styles.glassCard} style={{ flex: 1 }}>
          <h3 className={styles.cardTitle}>🌐 Qubit State</h3>
          <div className={styles.sphereWrap}>
            <Canvas camera={{ position: [2.5, 1.5, 2.5], fov: 42 }}>
              <Suspense fallback={null}>
                <BlochSphere
                  theta={theta} phi={phi}
                  collapsed={collapsed} collapseResult={result}
                  color={hadamard ? '#00ffaa' : '#bf5fff'}
                />
              </Suspense>
            </Canvas>
          </div>
          <div className={styles.stateTag}>
            {collapsed
              ? <span style={{ color: result === 0 ? '#00aaff' : '#ff4466' }}>Collapsed to |{result}⟩</span>
              : hadamard
                ? <span style={{ color: '#00ffaa' }}>|+⟩ Superposition</span>
                : <span style={{ color: '#bf5fff' }}>|0⟩ Ground state</span>
            }
          </div>
        </div>

        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📈 Amplitudes</h3>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#7a7aaa', fontFamily: 'Space Mono', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#7a7aaa', fontSize: 10 }} tickFormatter={v => v + '%'} />
              <Tooltip contentStyle={{ background: '#0d0d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }} formatter={v => v + '%'} />
              <Bar dataKey="prob" radius={[4, 4, 0, 0]} animationDuration={600}>
                {barData.map((_, i) => (
                  <rect key={i} fill={i === 0 ? '#00aaff' : '#bf5fff'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className={styles.entropyRow}>
            <span className={styles.entropyLabel}>Entropy</span>
            <span className={styles.entropyVal}>{entropy(p0).toFixed(4)} bits</span>
          </div>
        </div>
      </div>

      {/* Right — Explanation */}
      <div className={styles.rightPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>⚛️ Quantum Insight</h3>
          <div className={styles.insightList}>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>🎲</span>
              <div>
                <strong>Classical coin:</strong> Deterministic — it's already heads or tails, you just don't know.
              </div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>⚛️</span>
              <div>
                <strong>Quantum coin:</strong> Genuinely both — the outcome doesn't exist until measured!
              </div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>〈H〉</span>
              <div>
                <strong>Hadamard gate</strong> creates equal superposition: P(0) = P(1) = 50%.
              </div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>👁️</span>
              <div>
                <strong>Measurement</strong> collapses the wave function — the qubit "chooses" a state.
              </div>
            </div>
          </div>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🧮 State Vector</h3>
          <div className={styles.mathBox}>
            <div className={styles.mathEq}>
              {!hadamard ? (
                <><span style={{ color: '#00aaff' }}>1</span><span>|0⟩ + </span><span style={{ color: '#bf5fff' }}>0</span><span>|1⟩<br />= |0⟩</span></>
              ) : collapsed ? (
                result === 0
                  ? <><span style={{ color: '#00aaff' }}>1</span><span>|0⟩</span></>
                  : <><span style={{ color: '#ff4466' }}>1</span><span>|1⟩</span></>
              ) : (
                <><span style={{ color: '#00aaff' }}>1/√2</span><span>|0⟩ + </span><span style={{ color: '#bf5fff' }}>1/√2</span><span>|1⟩<br />= |+⟩</span></>
              )}
            </div>
          </div>
          <div className={styles.probDisplay}>
            <div className={styles.probBar}>
              <span style={{ color: '#00aaff' }}>|0⟩</span>
              <div className={styles.probTrack}>
                <motion.div className={styles.probFillBlue}
                  animate={{ width: `${p0 * 100}%` }} transition={{ duration: 0.5 }} />
              </div>
              <span style={{ color: '#00aaff' }}>{Math.round(p0 * 100)}%</span>
            </div>
            <div className={styles.probBar}>
              <span style={{ color: '#bf5fff' }}>|1⟩</span>
              <div className={styles.probTrack}>
                <motion.div className={styles.probFillPurple}
                  animate={{ width: `${p1 * 100}%` }} transition={{ duration: 0.5 }} />
              </div>
              <span style={{ color: '#bf5fff' }}>{Math.round(p1 * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// GAME 2 — ENTANGLEMENT MEMORY
// ══════════════════════════════════════════════════════
const SYMBOLS = ['⚛️', '🌊', '🔮', '💫', '🌀', '🎯', '⚡', '🔬']

function EntanglementMemory() {
  const makeCards = () => {
    const pairs = SYMBOLS.slice(0, 6).flatMap((sym, i) => [
      { id: i * 2, pairId: i, sym, entangledWith: i * 2 + 1, measured: false, flipped: false },
      { id: i * 2 + 1, pairId: i, sym, entangledWith: i * 2, measured: false, flipped: false },
    ])
    return pairs.sort(() => Math.random() - 0.5)
  }

  const [cards, setCards] = useState(makeCards)
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)
  const [entangledFlash, setEntangledFlash] = useState(null)

  useEffect(() => {
    let t
    if (running) t = setInterval(() => setTime(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [running])

  const flip = (card) => {
    if (flipped.length === 2 || matched.includes(card.pairId) || flipped.find(c => c.id === card.id)) return
    if (!running) setRunning(true)

    const newFlipped = [...flipped, card]
    setFlipped(newFlipped)

    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      if (newFlipped[0].pairId === newFlipped[1].pairId) {
        // Match — entanglement collapse animation
        setEntangledFlash(newFlipped[0].pairId)
        setTimeout(() => setEntangledFlash(null), 800)
        setMatched(m => [...m, newFlipped[0].pairId])
        setScore(s => s + 10)
        setFlipped([])
        if (matched.length + 1 === SYMBOLS.slice(0, 6).length) setRunning(false)
      } else {
        setTimeout(() => setFlipped([]), 1000)
      }
    }
  }

  const reset = () => {
    setCards(makeCards()); setFlipped([]); setMatched([])
    setScore(0); setMoves(0); setTime(0); setRunning(false)
  }

  const isFlipped = (card) => flipped.find(c => c.id === card.id) || matched.includes(card.pairId)

  return (
    <div className={styles.gameLayout}>
      <div className={styles.leftPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🔗 How to Play</h3>
          <ol className={styles.stepList}>
            <li>Flip two cards to find entangled pairs</li>
            <li>Entangled particles share the same quantum state</li>
            <li>When one is measured, its partner collapses too!</li>
            <li>Match all 6 pairs to win</li>
          </ol>
          <button className={styles.resetBtn} onClick={reset} style={{ marginTop: 12 }}>↺ New Game</button>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📊 Stats</h3>
          <div className={styles.scoreGrid}>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#00ff88' }}>{score}</span>
              <span className={styles.scoreLabel}>Score</span>
            </div>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#00aaff' }}>{moves}</span>
              <span className={styles.scoreLabel}>Moves</span>
            </div>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#bf5fff' }}>{time}s</span>
              <span className={styles.scoreLabel}>Time</span>
            </div>
          </div>
          <div className={styles.matchProgress}>
            <span className={styles.entropyLabel}>Pairs found: {matched.length} / 6</span>
            <div className={styles.progressTrack}>
              <motion.div className={styles.progressFill}
                animate={{ width: `${matched.length / 6 * 100}%` }} />
            </div>
          </div>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>⚛️ Insight</h3>
          <p className={styles.insightText}>
            Entangled particles are like magic twins — measuring one instantly tells you the state of the other, no matter how far apart they are!
          </p>
          <p className={styles.insightText} style={{ marginTop: 8 }}>
            Einstein called this <em>"spooky action at a distance"</em> 👻
          </p>
        </div>
      </div>

      <div className={styles.memoryCenter}>
        {matched.length === 6 ? (
          <motion.div className={styles.winBanner}
            initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>
            🏆 All pairs entangled!<br />
            <span>Score: {score} • Moves: {moves} • Time: {time}s</span>
            <button className={styles.resetBtn} onClick={reset}>Play Again</button>
          </motion.div>
        ) : (
          <div className={styles.memoryGrid}>
            {cards.map(card => (
              <motion.div
                key={card.id}
                className={`${styles.memCard} ${isFlipped(card) ? styles.memCardFlipped : ''} ${matched.includes(card.pairId) ? styles.memCardMatched : ''} ${entangledFlash === card.pairId ? styles.memCardFlash : ''}`}
                onClick={() => flip(card)}
                whileHover={!isFlipped(card) ? { scale: 1.05 } : {}}
                whileTap={{ scale: 0.95 }}
              >
                <div className={styles.memCardInner}>
                  <div className={styles.memCardBack}>⚛</div>
                  <div className={styles.memCardFront}>{card.sym}</div>
                </div>
                {matched.includes(card.pairId) && (
                  <div className={styles.entangleGlow} />
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🔗 Bell States</h3>
          <div className={styles.bellList}>
            {[
              { label: '|Φ+⟩', desc: '|00⟩ + |11⟩', note: 'Same state' },
              { label: '|Φ-⟩', desc: '|00⟩ - |11⟩', note: 'Phase flip' },
              { label: '|Ψ+⟩', desc: '|01⟩ + |10⟩', note: 'Opposite' },
              { label: '|Ψ-⟩', desc: '|01⟩ - |10⟩', note: 'Anti-phase' },
            ].map((b, i) => (
              <div key={i} className={styles.bellItem}>
                <span className={styles.bellLabel}>{b.label}</span>
                <span className={styles.bellDesc}>{b.desc}</span>
                <span className={styles.bellNote}>{b.note}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📡 Correlation</h3>
          <div className={styles.corrDisplay}>
            <div className={styles.corrItem} data-type="matched">
              <span>Matched Pairs</span>
              <span style={{ color: '#00ff88', fontFamily: 'Space Mono' }}>{matched.length}</span>
            </div>
            <div className={styles.corrItem} data-type="remaining">
              <span>Remaining</span>
              <span style={{ color: '#bf5fff', fontFamily: 'Space Mono' }}>{6 - matched.length}</span>
            </div>
            <div className={styles.corrItem}>
              <span>Efficiency</span>
              <span style={{ color: '#00aaff', fontFamily: 'Space Mono' }}>
                {moves > 0 ? Math.round(matched.length / moves * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// GAME 3 — QUANTUM MAZE
// ══════════════════════════════════════════════════════
const MAZE = [
  [0, 0, 1, 0, 0, 0, 0],
  [0, 1, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 1, 0, 0],
  [1, 1, 0, 1, 1, 0, 1],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 2],
]
const START = { x: 0, y: 0 }
const END = { x: 6, y: 6 }

function QuantumMaze() {
  const [pos, setPos] = useState(START)
  const [mode, setMode] = useState('quantum')
  const [tunnelProb, setTunnelProb] = useState(0.4)
  const [steps, setSteps] = useState(0)
  const [classicSteps, setClassicSteps] = useState(0)
  const [tunnelLog, setTunnelLog] = useState([])
  const [won, setWon] = useState(false)
  const [trail, setTrail] = useState([START])
  const [tunnelFlash, setTunnelFlash] = useState(null)

  const isWall = (x, y) => {
    if (x < 0 || y < 0 || x > 6 || y > 6) return true
    return MAZE[y][x] === 1
  }

  const move = useCallback((dx, dy) => {
    if (won) return
    const nx = pos.x + dx
    const ny = pos.y + dy
    if (nx < 0 || ny < 0 || nx > 6 || ny > 6) return

    const wall = isWall(nx, ny)

    if (!wall) {
      const newPos = { x: nx, y: ny }
      setPos(newPos)
      setSteps(s => s + 1)
      setClassicSteps(s => s + 1)
      setTrail(t => [...t, newPos])
      if (nx === END.x && ny === END.y) setWon(true)
    } else if (mode === 'quantum' && Math.random() < tunnelProb) {
      // Tunnel through!
      const newPos = { x: nx, y: ny }
      setTunnelFlash({ x: nx, y: ny })
      setTimeout(() => setTunnelFlash(null), 600)
      setPos(newPos)
      setSteps(s => s + 1)
      setTunnelLog(l => [`Tunneled through (${nx},${ny})!`, ...l].slice(0, 4))
      setTrail(t => [...t, newPos])
      if (nx === END.x && ny === END.y) setWon(true)
    } else {
      setClassicSteps(s => s + 1)
    }
  }, [pos, won, mode, tunnelProb])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowUp') move(0, -1)
      if (e.key === 'ArrowDown') move(0, 1)
      if (e.key === 'ArrowLeft') move(-1, 0)
      if (e.key === 'ArrowRight') move(1, 0)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [move])

  const reset = () => {
    setPos(START); setSteps(0); setClassicSteps(0)
    setTunnelLog([]); setWon(false); setTrail([START])
  }

  const getCellType = (x, y) => {
    if (x === pos.x && y === pos.y) return 'player'
    if (x === END.x && y === END.y) return 'exit'
    if (x === START.x && y === START.y) return 'start'
    if (MAZE[y][x] === 1) return 'wall'
    if (trail.some(t => t.x === x && t.y === y)) return 'trail'
    if (tunnelFlash && tunnelFlash.x === x && tunnelFlash.y === y) return 'tunnel'
    return 'empty'
  }

  return (
    <div className={styles.gameLayout}>
      <div className={styles.leftPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🧱 Controls</h3>
          <div className={styles.modeToggle}>
            <button className={`${styles.modeBtn} ${mode === 'classical' ? styles.modeBtnActive : ''}`}
              onClick={() => { setMode('classical'); reset() }} data-type="classical">
              💻 Classical
            </button>
            <button className={`${styles.modeBtn} ${mode === 'quantum' ? styles.modeBtnActive : ''}`}
              onClick={() => { setMode('quantum'); reset() }} data-type="quantum">
              ⚛️ Quantum
            </button>
          </div>

          {mode === 'quantum' && (
            <div className={styles.controlGroup} style={{ marginTop: 12 }}>
              <label className={styles.controlLabel}>
                Tunneling Probability: {Math.round(tunnelProb * 100)}%
              </label>
              <input type="range" min="0.1" max="0.9" step="0.05" value={tunnelProb}
                onChange={e => setTunnelProb(parseFloat(e.target.value))}
                className={styles.slider} />
            </div>
          )}

          <div className={styles.dpadWrap}>
            <button className={styles.dpadBtn} onClick={() => move(0, -1)}>▲</button>
            <div className={styles.dpadRow}>
              <button className={styles.dpadBtn} onClick={() => move(-1, 0)}>◀</button>
              <div className={styles.dpadCenter}>⊕</div>
              <button className={styles.dpadBtn} onClick={() => move(1, 0)}>▶</button>
            </div>
            <button className={styles.dpadBtn} onClick={() => move(0, 1)}>▼</button>
          </div>
          <p className={styles.keyHint}>Or use arrow keys ↑↓←→</p>
          <button className={styles.resetBtn} onClick={reset}>↺ Reset Maze</button>
        </div>

        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📊 Stats</h3>
          <div className={styles.scoreGrid}>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#00aaff' }}>{steps}</span>
              <span className={styles.scoreLabel}>Total Steps</span>
            </div>
            <div className={styles.scoreStat}>
              <span className={styles.scoreNum} style={{ color: '#bf5fff' }}>{tunnelLog.length}</span>
              <span className={styles.scoreLabel}>Tunnels</span>
            </div>
          </div>
          {tunnelLog.length > 0 && (
            <div className={styles.tunnelLog}>
              {tunnelLog.map((l, i) => (
                <div key={i} className={styles.tunnelLogItem}>👻 {l}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.mazeCenter}>
        {won ? (
          <motion.div className={styles.winBanner}
            initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>
            🏆 {mode === 'quantum' ? 'Quantum tunneled to freedom!' : 'Classical path complete!'}<br />
            <span>Steps: {steps} • Tunnels: {tunnelLog.length}</span>
            <button className={styles.resetBtn} onClick={reset}>Play Again</button>
          </motion.div>
        ) : (
          <div className={styles.mazeGrid}>
            {MAZE.map((row, y) =>
              row.map((_, x) => {
                const type = getCellType(x, y)
                return (
                  <motion.div
                    key={`${x}-${y}`}
                    className={`${styles.mazeCell} ${styles['maze_' + type]}`}
                    animate={type === 'tunnel' ? { opacity: [1, 0.2, 1], scale: [1, 1.3, 1] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    {type === 'player' && <span className={styles.playerDot}>●</span>}
                    {type === 'exit' && '🏁'}
                    {type === 'start' && ''}
                  </motion.div>
                )
              })
            )}
          </div>
        )}
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>👻 Tunneling</h3>
          <div className={styles.insightList}>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>💻</span>
              <div><strong>Classical:</strong> Particles always bounce off walls — no exceptions.</div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>⚛️</span>
              <div><strong>Quantum:</strong> Wave function leaks through thin barriers — particle can appear on the other side!</div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>💡</span>
              <div>This powers your <strong>phone's transistors</strong> — electrons tunnel through oxide layers!</div>
            </div>
          </div>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📍 Legend</h3>
          <div className={styles.legendList}>
            {[
              { color: '#00aaff', label: 'Player ●' },
              { color: '#00ff88', label: 'Exit 🏁' },
              { color: '#ff4466', label: 'Wall ▪' },
              { color: '#bf5fff', label: 'Tunnel 👻' },
              { color: 'rgba(0,170,255,0.2)', label: 'Trail' },
            ].map((l, i) => (
              <div key={i} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: l.color }} />
                <span>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// GAME 4 — QUANTUM ORACLE
// ══════════════════════════════════════════════════════
const HIDDEN_STATES = [
  { name: '|0⟩', theta: 0, phi: 0, hint: 'North Pole' },
  { name: '|1⟩', theta: Math.PI, phi: 0, hint: 'South Pole' },
  { name: '|+⟩', theta: Math.PI / 2, phi: 0, hint: 'Equator (X+)' },
  { name: '|-⟩', theta: Math.PI / 2, phi: Math.PI, hint: 'Equator (X-)' },
  { name: '|i⟩', theta: Math.PI / 2, phi: Math.PI / 2, hint: 'Equator (Y+)' },
  { name: '|+i⟩', theta: Math.PI / 4, phi: Math.PI / 4, hint: 'Mixed state' },
]

function QuantumOracle() {
  const [target] = useState(() => HIDDEN_STATES[Math.floor(Math.random() * HIDDEN_STATES.length)])
  const [currentTarget, setCurrentTarget] = useState(() => HIDDEN_STATES[Math.floor(Math.random() * HIDDEN_STATES.length)])
  const [measurements, setMeasurements] = useState(0)
  const [maxMeasurements] = useState(5)
  const [guesses, setGuesses] = useState([])
  const [selectedGuess, setSelectedGuess] = useState(null)
  const [phase, setPhase] = useState('play') // play | won | lost
  const [results, setResults] = useState([])
  const [theta, setTheta] = useState(Math.PI / 4)
  const [score, setScore] = useState(null)

  const axes = [
    { label: 'Z-basis', basis: 'Z', measure: (t) => Math.random() < Math.pow(Math.cos(t / 2), 2) ? '|0⟩' : '|1⟩' },
    { label: 'X-basis', basis: 'X', measure: (t, p) => Math.random() < Math.pow(Math.cos(p / 2), 2) ? '|+⟩' : '|-⟩' },
    { label: 'Y-basis', basis: 'Y', measure: (t, p) => Math.random() < 0.5 ? '|i⟩' : '|-i⟩' },
  ]

  const measureInBasis = (axis) => {
    if (measurements >= maxMeasurements || phase !== 'play') return
    const result = axis.measure(currentTarget.theta, currentTarget.phi)
    setResults(r => [...r, { basis: axis.basis, result }])
    setMeasurements(m => m + 1)
    // Partially collapse — update theta
    setTheta(t => t + (Math.random() - 0.5) * 0.3)
    if (measurements + 1 >= maxMeasurements && !selectedGuess) {
      setPhase('lost')
    }
  }

  const submitGuess = () => {
    if (!selectedGuess) return
    const correct = selectedGuess === currentTarget.name
    const remaining = maxMeasurements - measurements
    const s = correct ? Math.max(10, remaining * 20) : 0
    setScore(s)
    setPhase(correct ? 'won' : 'lost')
  }

  const restart = () => {
    setCurrentTarget(HIDDEN_STATES[Math.floor(Math.random() * HIDDEN_STATES.length)])
    setMeasurements(0); setGuesses([]); setSelectedGuess(null)
    setPhase('play'); setResults([]); setScore(null)
    setTheta(Math.PI / 4)
  }

  const radarData = HIDDEN_STATES.map(s => ({
    state: s.name,
    probability: results.filter(r => r.result === s.name).length /
      Math.max(1, results.length) * 100
  }))

  return (
    <div className={styles.gameLayout}>
      <div className={styles.leftPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🧠 Oracle Challenge</h3>
          <p className={styles.insightText}>
            A hidden quantum state is encoded in the Bloch sphere.
            Use limited measurements to figure out what it is!
          </p>
          <div className={styles.measureBudget}>
            <span className={styles.controlLabel}>Measurements left</span>
            <div className={styles.budgetDots}>
              {Array.from({ length: maxMeasurements }).map((_, i) => (
                <span key={i} className={styles.budgetDot}
                  data-used={i < measurements} />
              ))}
            </div>
          </div>

          <div className={styles.basisBtns}>
            {axes.map(axis => (
              <button key={axis.basis} className={styles.basisBtn}
                onClick={() => measureInBasis(axis)}
                disabled={measurements >= maxMeasurements || phase !== 'play'}>
                Measure {axis.label}
              </button>
            ))}
          </div>

          {results.length > 0 && (
            <div className={styles.resultLog}>
              {results.map((r, i) => (
                <div key={i} className={styles.resultLogItem}>
                  <span style={{ color: '#7a7aaa' }}>{r.basis}:</span>
                  <span style={{ color: '#bf5fff' }}>{r.result}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>🎯 Make Your Guess</h3>
          <div className={styles.guessGrid}>
            {HIDDEN_STATES.map(s => (
              <button key={s.name}
                className={`${styles.guessBtn} ${selectedGuess === s.name ? styles.guessBtnActive : ''}`}
                onClick={() => setSelectedGuess(s.name)}
                disabled={phase !== 'play'}>
                {s.name}
              </button>
            ))}
          </div>
          <button className={styles.submitBtn}
            onClick={submitGuess}
            disabled={!selectedGuess || phase !== 'play'}>
            Submit Guess →
          </button>
        </div>
      </div>

      <div className={styles.centerPanel}>
        <div className={styles.glassCard} style={{ flex: 1 }}>
          <h3 className={styles.cardTitle}>🌐 Quantum State (Unknown)</h3>
          {phase !== 'play' && (
            <div className={styles.revealTag} data-correct={phase === 'won'}>
              Hidden state was: <strong>{currentTarget.name}</strong>
              {phase === 'won' ? ' ✅ You got it!' : ' ❌ Better luck next time!'}
            </div>
          )}
          <div className={styles.sphereWrap}>
            <Canvas camera={{ position: [2.5, 1.5, 2.5], fov: 42 }}>
              <Suspense fallback={null}>
                <BlochSphere theta={theta} phi={0.5} color="#bf5fff" />
              </Suspense>
            </Canvas>
          </div>
          {phase !== 'play' && (
            <div className={styles.scoreReveal} data-won={phase === 'won'}>
              {phase === 'won'
                ? `🏆 Score: ${score} pts (${maxMeasurements - measurements} measurements saved!)`
                : `💀 Game over — used all ${maxMeasurements} measurements`}
              <button className={styles.resetBtn} onClick={restart} style={{ marginTop: 10 }}>
                ↺ Try Again
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>📡 Measurement History</h3>
          <div className={styles.radarWrap}>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="state" tick={{ fill: '#7a7aaa', fontSize: 10, fontFamily: 'Space Mono' }} />
                <Radar name="Probability" dataKey="probability" stroke="#bf5fff" fill="#bf5fff" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={styles.glassCard}>
          <h3 className={styles.cardTitle}>💡 Oracle Hint</h3>
          <div className={styles.hintList}>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>🧠</span>
              <div>Z-basis measures between north/south pole (|0⟩ vs |1⟩)</div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>↔️</span>
              <div>X-basis measures along the equator (|+⟩ vs |-⟩)</div>
            </div>
            <div className={styles.insightItem}>
              <span className={styles.insightIcon}>🔄</span>
              <div>Each measurement partially collapses the state — use wisely!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// MAIN PAGE
// ══════════════════════════════════════════════════════
const TABS = [
  { id: 'coin', label: '🪙 Quantum Coin Flip', short: 'Coin Flip' },
  { id: 'memory', label: '🔗 Entanglement Memory', short: 'Memory' },
  { id: 'maze', label: '🧱 Quantum Maze', short: 'Maze' },
  { id: 'oracle', label: '🧠 Quantum Oracle', short: 'Oracle' },
]

export default function QuantumPlayground() {
  const [tab, setTab] = useState('coin')

  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.scanline} />

      <nav className={styles.nav}>
        <Link to="/schrodingers-box" className={styles.navBack}>← Schrodinger's Box</Link>
        <div className={styles.navCenter}>
          <span className={styles.navDot} />
          <span className={styles.navTitle}>Quantum Playground</span>
          <span className={styles.navDot} />
        </div>
        <Link to="/home" className={styles.navBack}>← Home</Link>
      </nav>

      <section className={styles.hero}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className={styles.eyebrow}>🎮 Interactive Games</span>
          <h1 className={styles.title}>Quantum <span className={styles.accent}>Playground</span></h1>
          <p className={styles.subtitle}>
            Learn quantum mechanics by playing! Four games — each one teaches a core quantum concept through hands-on interaction.
          </p>
        </motion.div>
      </section>

      <div className={styles.tabBar}>
        {TABS.map(t => (
          <button key={t.id}
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
            onClick={() => setTab(t.id)}>
            <span className={styles.tabFull}>{t.label}</span>
            <span className={styles.tabShort}>{t.short}</span>
            {tab === t.id && <motion.div className={styles.tabUnderline} layoutId="pg-underline" />}
          </button>
        ))}
      </div>

      <div className={styles.content}>
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28 }}>
            {tab === 'coin' && <CoinFlip />}
            {tab === 'memory' && <EntanglementMemory />}
            {tab === 'maze' && <QuantumMaze />}
            {tab === 'oracle' && <QuantumOracle />}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Quantum Playground</span>
      </footer>
    </div>
  )
}