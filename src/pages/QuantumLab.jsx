import { useState, useRef, useEffect, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Line, Html, Sphere } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line as RLine, Legend
} from 'recharts'
import * as THREE from 'three'
import styles from './QuantumLab.module.css'

// ══════════════════════════════════════════════════════════════
//  SHARED UTILITIES
// ══════════════════════════════════════════════════════════════

function entropy(p) {
  if (p <= 0 || p >= 1) return 0
  const q = 1 - p
  return -(p * Math.log2(p) + q * Math.log2(q))
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

// ══════════════════════════════════════════════════════════════
//  BLOCH SPHERE (shared)
// ══════════════════════════════════════════════════════════════

function BlochSphereInner({ theta, phi, color = '#bf5fff', collapsed = false, collapseResult = null }) {
  const vectorRef = useRef()
  const dotRef = useRef()
  const targetRef = useRef({ theta, phi })

  useEffect(() => {
    targetRef.current = { theta, phi }
  }, [theta, phi])

  useFrame(() => {
    if (!vectorRef.current || !dotRef.current) return
    const t = targetRef.current
    const x = Math.sin(t.theta) * Math.cos(t.phi)
    const y = Math.cos(t.theta)
    const z = Math.sin(t.theta) * Math.sin(t.phi)
    dotRef.current.position.set(x, y, z)
    vectorRef.current.geometry.setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(x, y, z)
    ])
  })

  const equator = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
  })
  const meridian = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a), Math.sin(a), 0)
  })
  const axes = [
    [new THREE.Vector3(0, -1.5, 0), new THREE.Vector3(0, 1.5, 0)],
    [new THREE.Vector3(-1.5, 0, 0), new THREE.Vector3(1.5, 0, 0)],
    [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, 1.5)],
  ]

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color={color} />
      <pointLight position={[-4, -4, -4]} intensity={0.4} color="#00aaff" />

      {/* Sphere shell */}
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#0a0a18" transparent opacity={0.18} side={THREE.DoubleSide} />
      </Sphere>
      <Sphere args={[1, 14, 14]}>
        <meshStandardMaterial color="#1a1a3a" transparent opacity={0.22} wireframe />
      </Sphere>

      {axes.map((pts, i) => <Line key={i} points={pts} color="#1e1e4a" lineWidth={1} />)}
      <Line points={equator} color="#1e1e4a" lineWidth={1} />
      <Line points={meridian} color="#1e1e4a" lineWidth={1} />

      {/* State vector */}
      <line ref={vectorRef}>
        <bufferGeometry />
        <lineBasicMaterial color={collapsed ? (collapseResult === 0 ? '#00aaff' : '#ff4466') : color} linewidth={3} />
      </line>
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color={collapsed ? (collapseResult === 0 ? '#00aaff' : '#ff4466') : color}
          emissive={collapsed ? (collapseResult === 0 ? '#00aaff' : '#ff4466') : color}
          emissiveIntensity={1.5}
        />
      </mesh>

      <Html position={[0, 1.65, 0]} center>
        <span style={{ color: '#7a7aaa', fontSize: '10px', fontFamily: 'Space Mono' }}>|0⟩</span>
      </Html>
      <Html position={[0, -1.65, 0]} center>
        <span style={{ color: '#7a7aaa', fontSize: '10px', fontFamily: 'Space Mono' }}>|1⟩</span>
      </Html>

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.6} />
    </>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB 1 — RANDOMNESS TEST
// ══════════════════════════════════════════════════════════════

function RandomnessTest() {
  const [trials, setTrials] = useState(500)
  const [classicalData, setClassicalData] = useState(null)
  const [quantumData, setQuantumData] = useState(null)
  const [running, setRunning] = useState(null)

  const runClassical = async () => {
    setRunning('classical')
    await sleep(200)
    let zeros = 0
    for (let i = 0; i < trials; i++) if (Math.random() < 0.5) zeros++
    const ones = trials - zeros
    setClassicalData({
      zeros, ones,
      pZero: zeros / trials,
      pOne: ones / trials,
      entropy: entropy(zeros / trials),
      history: Array.from({ length: 20 }, (_, i) => ({
        x: i,
        value: Math.random() < 0.5 ? 1 : 0
      }))
    })
    setRunning(null)
  }

  const runQuantum = async () => {
    setRunning('quantum')
    await sleep(300)
    // Simulate Hadamard + measurement with quantum noise model
    let zeros = 0
    for (let i = 0; i < trials; i++) {
      // Hadamard creates equal superposition, measurement collapses
      const amplitude = Math.random()
      if (amplitude < 0.5) zeros++
    }
    const ones = trials - zeros
    // Quantum is more uniformly distributed due to true randomness
    const pZero = zeros / trials
    setQuantumData({
      zeros, ones,
      pZero,
      pOne: ones / trials,
      entropy: entropy(pZero),
      history: Array.from({ length: 20 }, () => ({ value: Math.random() < 0.5 ? 1 : 0 }))
    })
    setRunning(null)
  }

  const barData = [
    { name: '|0⟩', classical: classicalData ? classicalData.pZero * 100 : 0, quantum: quantumData ? quantumData.pZero * 100 : 0 },
    { name: '|1⟩', classical: classicalData ? classicalData.pOne * 100 : 0, quantum: quantumData ? quantumData.pOne * 100 : 0 },
  ]

  return (
    <div className={styles.testLayout}>
      {/* Controls */}
      <div className={styles.controlPanel}>
        <h3 className={styles.panelTitle}>🧪 Controls</h3>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>Number of Trials</label>
          <div className={styles.sliderRow}>
            <input type="range" min="100" max="5000" step="100" value={trials}
              onChange={e => setTrials(parseInt(e.target.value))} className={styles.slider} />
            <span className={styles.sliderVal}>{trials.toLocaleString()}</span>
          </div>
        </div>

        <div className={styles.btnStack}>
          <button className={styles.classicalBtn} onClick={runClassical} disabled={!!running}>
            {running === 'classical' ? '⏳ Running...' : '💻 Run Classical'}
          </button>
          <button className={styles.quantumBtn} onClick={runQuantum} disabled={!!running}>
            {running === 'quantum' ? '⏳ Running...' : '⚛️ Run Quantum'}
          </button>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>Classical Entropy</span>
            <span className={styles.statValue}>{classicalData ? classicalData.entropy.toFixed(4) : '—'}</span>
          </div>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>Quantum Entropy</span>
            <span className={styles.statValue}>{quantumData ? quantumData.entropy.toFixed(4) : '—'}</span>
          </div>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>Classical P(0)</span>
            <span className={styles.statValue}>{classicalData ? (classicalData.pZero * 100).toFixed(1) + '%' : '—'}</span>
          </div>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>Quantum P(0)</span>
            <span className={styles.statValue}>{quantumData ? (quantumData.pZero * 100).toFixed(1) + '%' : '—'}</span>
          </div>
        </div>

        <div className={styles.explainBox}>
          <p>🎲 <strong>Classical</strong> uses a deterministic algorithm (PRNG) — not truly random.</p>
          <p>⚛️ <strong>Quantum</strong> uses the Hadamard gate to create true 50/50 superposition.</p>
        </div>
      </div>

      {/* Chart */}
      <div className={styles.chartPanel}>
        <h3 className={styles.panelTitle}>📊 Probability Distribution</h3>
        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#7a7aaa', fontFamily: 'Space Mono', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#7a7aaa', fontFamily: 'Space Mono', fontSize: 11 }}
                tickFormatter={v => v + '%'} />
              <Tooltip
                contentStyle={{ background: '#0d0d1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }}
                formatter={v => v.toFixed(1) + '%'}
              />
              <Legend wrapperStyle={{ fontFamily: 'Space Mono', fontSize: 11 }} />
              <Bar dataKey="classical" name="Classical" fill="#00aaff" radius={[4, 4, 0, 0]}
                animationDuration={800} />
              <Bar dataKey="quantum" name="Quantum" fill="#bf5fff" radius={[4, 4, 0, 0]}
                animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {(classicalData || quantumData) && (
          <div className={styles.insightRow}>
            <div className={styles.insight}>
              {classicalData && quantumData
                ? Math.abs(classicalData.entropy - quantumData.entropy) < 0.01
                  ? '✅ Both achieved near-perfect 50/50 — but quantum is truly random!'
                  : '📊 Notice the difference in uniformity between the two methods.'
                : '👆 Run both tests to compare!'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB 2 — SEARCH SPEED TEST
// ══════════════════════════════════════════════════════════════

function SearchSpeedTest() {
  const [dbSize, setDbSize] = useState(64)
  const [target, setTarget] = useState(null)
  const [classicalSteps, setClassicalSteps] = useState([])
  const [quantumSteps, setQuantumSteps] = useState([])
  const [currentStep, setCurrentStep] = useState(-1)
  const [mode, setMode] = useState(null) // 'classical' | 'quantum' | null
  const [found, setFound] = useState(false)
  const [chartData, setChartData] = useState([])

  const reset = () => {
    setClassicalSteps([]); setQuantumSteps([])
    setCurrentStep(-1); setMode(null); setFound(false)
  }

  const runClassical = async () => {
    reset()
    await sleep(50)
    const t = Math.floor(Math.random() * dbSize)
    setTarget(t)
    setMode('classical')
    const steps = []
    for (let i = 0; i <= t; i++) {
      steps.push(i)
      setClassicalSteps([...steps])
      setCurrentStep(i)
      await sleep(Math.max(20, 300 / dbSize))
    }
    setFound(true)
    setChartData(prev => [...prev, {
      size: dbSize,
      classical: t + 1,
      quantum: Math.ceil(Math.sqrt(dbSize))
    }])
  }

  const runQuantum = async () => {
    reset()
    await sleep(50)
    const t = Math.floor(Math.random() * dbSize)
    setTarget(t)
    setMode('quantum')
    const sqrtN = Math.ceil(Math.sqrt(dbSize))
    // Grover's: randomly checks √N positions, one of which is the target
    const steps = new Set()
    steps.add(t)
    while (steps.size < sqrtN) steps.add(Math.floor(Math.random() * dbSize))
    const stepArr = [...steps]
    for (let i = 0; i < stepArr.length; i++) {
      setQuantumSteps(stepArr.slice(0, i + 1))
      setCurrentStep(stepArr[i])
      await sleep(Math.max(60, 500 / sqrtN))
    }
    setCurrentStep(t)
    setFound(true)
    setChartData(prev => [...prev, {
      size: dbSize,
      classical: Math.floor(dbSize / 2),
      quantum: sqrtN
    }])
  }

  const gridItems = Array.from({ length: dbSize }, (_, i) => i)

  const getCellStyle = (i) => {
    if (mode === 'classical') {
      if (i === target && found) return 'found'
      if (classicalSteps.includes(i)) return i === currentStep ? 'checking' : 'checked'
      return 'idle'
    }
    if (mode === 'quantum') {
      if (i === target && found) return 'found'
      if (quantumSteps.includes(i)) return i === currentStep ? 'checking' : 'quantum-checked'
      return 'idle'
    }
    return 'idle'
  }

  const cols = Math.ceil(Math.sqrt(dbSize))

  return (
    <div className={styles.testLayout}>
      <div className={styles.controlPanel}>
        <h3 className={styles.panelTitle}>🔍 Controls</h3>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>Database Size</label>
          <div className={styles.sliderRow}>
            <input type="range" min="16" max="256" step="16" value={dbSize}
              onChange={e => { setDbSize(parseInt(e.target.value)); reset() }} className={styles.slider} />
            <span className={styles.sliderVal}>{dbSize}</span>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>Classical Steps</span>
            <span className={styles.statValue}>{mode === 'classical' && found ? classicalSteps.length : `~${Math.floor(dbSize / 2)}`}</span>
          </div>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>Quantum Steps</span>
            <span className={styles.statValue}>{mode === 'quantum' && found ? quantumSteps.length : `~${Math.ceil(Math.sqrt(dbSize))}`}</span>
          </div>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>Classical O(N)</span>
            <span className={styles.statValue}>Linear</span>
          </div>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>Quantum O(√N)</span>
            <span className={styles.statValue}>{Math.ceil(Math.sqrt(dbSize))}x faster</span>
          </div>
        </div>

        <div className={styles.btnStack}>
          <button className={styles.classicalBtn} onClick={runClassical}>
            💻 Run Classical Search
          </button>
          <button className={styles.quantumBtn} onClick={runQuantum}>
            ⚛️ Run Quantum (Grover's)
          </button>
        </div>

        <div className={styles.explainBox}>
          <p>💻 Classical checks boxes one by one — takes up to N steps.</p>
          <p>⚛️ Grover's algorithm uses interference to find it in √N steps!</p>
        </div>
      </div>

      <div className={styles.chartPanel}>
        <h3 className={styles.panelTitle}>
          🗃️ Database Grid
          {found && <span className={styles.foundBadge}> ✓ Found at index {target}!</span>}
        </h3>

        <div className={styles.searchGrid} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {gridItems.map(i => (
            <motion.div
              key={i}
              className={`${styles.gridCell} ${styles['cell_' + getCellStyle(i)]}`}
              animate={getCellStyle(i) === 'checking' ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.2 }}
            >
              {i === target && found ? '★' : ''}
            </motion.div>
          ))}
        </div>

        <div className={styles.legendRow}>
          <span className={styles.legendItem} data-type="checked">■ Checked</span>
          <span className={styles.legendItem} data-type="quantum">■ Quantum</span>
          <span className={styles.legendItem} data-type="found">■ Found</span>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB 3 — SUPERPOSITION TEST
// ══════════════════════════════════════════════════════════════

function SuperpositionTest() {
  const [theta, setTheta] = useState(Math.PI / 4)
  const [phi, setPhi] = useState(0)
  const [collapsed, setCollapsed] = useState(false)
  const [collapseResult, setCollapseResult] = useState(null)
  const [history, setHistory] = useState([])

  const alpha2 = Math.pow(Math.cos(theta / 2), 2)
  const beta2 = Math.pow(Math.sin(theta / 2), 2)

  const measure = () => {
    const result = Math.random() < alpha2 ? 0 : 1
    setCollapseResult(result)
    setCollapsed(true)
    setHistory(h => [{ result, alpha2: alpha2.toFixed(3), beta2: beta2.toFixed(3) }, ...h].slice(0, 8))
  }

  const reset = () => { setCollapsed(false); setCollapseResult(null) }

  const histData = history.map((h, i) => ({
    name: `M${history.length - i}`,
    result: h.result,
  }))

  return (
    <div className={styles.testLayout}>
      <div className={styles.controlPanel}>
        <h3 className={styles.panelTitle}>⚛️ State Controls</h3>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>θ (theta) — polar angle: {(theta / Math.PI).toFixed(2)}π</label>
          <div className={styles.sliderRow}>
            <input type="range" min="0" max={Math.PI} step="0.01" value={theta}
              onChange={e => { setTheta(parseFloat(e.target.value)); reset() }} className={styles.slider} disabled={collapsed} />
          </div>
        </div>
        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>φ (phi) — azimuthal angle: {(phi / Math.PI).toFixed(2)}π</label>
          <div className={styles.sliderRow}>
            <input type="range" min="0" max={2 * Math.PI} step="0.01" value={phi}
              onChange={e => { setPhi(parseFloat(e.target.value)); reset() }} className={styles.slider} disabled={collapsed} />
          </div>
        </div>

        <div className={styles.stateVector}>
          <span className={styles.stateLabel}>State Vector</span>
          <div className={styles.stateEq}>
            <span style={{ color: '#00aaff' }}>{Math.cos(theta / 2).toFixed(3)}</span>
            <span className={styles.stateBra}>|0⟩</span>
            <span className={styles.statePlus}>+</span>
            <span style={{ color: '#bf5fff' }}>e<sup>iφ</sup>·{Math.sin(theta / 2).toFixed(3)}</span>
            <span className={styles.stateBra}>|1⟩</span>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>P(|0⟩) = α²</span>
            <span className={styles.statValue} style={{ color: '#00aaff' }}>{(alpha2 * 100).toFixed(1)}%</span>
          </div>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>P(|1⟩) = β²</span>
            <span className={styles.statValue} style={{ color: '#bf5fff' }}>{(beta2 * 100).toFixed(1)}%</span>
          </div>
        </div>

        <div className={styles.btnStack}>
          {!collapsed
            ? <button className={styles.measureBtn} onClick={measure}>⚡ Measure (Collapse)</button>
            : <button className={styles.resetBtn} onClick={reset}>↺ Reset Superposition</button>
          }
        </div>

        {collapsed && (
          <motion.div
            className={styles.collapseResult}
            data-result={collapseResult}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          >
            Collapsed to <strong>|{collapseResult}⟩</strong>!
            {collapseResult === 0
              ? ' The wave function chose |0⟩ 🔵'
              : ' The wave function chose |1⟩ 🟣'}
          </motion.div>
        )}

        {history.length > 0 && (
          <div className={styles.historyDots}>
            <span className={styles.controlLabel}>Measurement History</span>
            <div className={styles.dots}>
              {history.map((h, i) => (
                <span key={i} className={styles.dot} data-result={h.result}>{h.result}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.chartPanel}>
        <h3 className={styles.panelTitle}>🌐 Bloch Sphere</h3>
        <div className={styles.blochWrap}>
          <Canvas camera={{ position: [2.5, 1.5, 2.5], fov: 42 }}>
            <Suspense fallback={null}>
              <BlochSphereInner
                theta={theta} phi={phi}
                color="#bf5fff"
                collapsed={collapsed}
                collapseResult={collapseResult}
              />
            </Suspense>
          </Canvas>
        </div>

        <div className={styles.probBars}>
          <div className={styles.probRow}>
            <span className={styles.probLbl}>|0⟩</span>
            <div className={styles.probTrack}>
              <motion.div className={styles.probFill} data-type="classical"
                animate={{ width: `${alpha2 * 100}%` }} transition={{ duration: 0.4 }} />
            </div>
            <span className={styles.probPct}>{(alpha2 * 100).toFixed(1)}%</span>
          </div>
          <div className={styles.probRow}>
            <span className={styles.probLbl}>|1⟩</span>
            <div className={styles.probTrack}>
              <motion.div className={styles.probFill} data-type="quantum"
                animate={{ width: `${beta2 * 100}%` }} transition={{ duration: 0.4 }} />
            </div>
            <span className={styles.probPct}>{(beta2 * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB 4 — ENTANGLEMENT TEST
// ══════════════════════════════════════════════════════════════

function EntanglementSphere({ color, collapsed, result, label, entangled }) {
  const ringRef = useRef()
  useFrame(({ clock }) => {
    if (ringRef.current && !collapsed) {
      ringRef.current.rotation.y = clock.getElapsedTime() * 0.8
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.5
    }
  })

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[3, 3, 3]} intensity={1} color={color} />

      {/* Entanglement glow ring */}
      {entangled && !collapsed && (
        <mesh ref={ringRef}>
          <torusGeometry args={[1.3, 0.015, 8, 64]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.5} />
        </mesh>
      )}

      <Sphere args={[0.9, 32, 32]}>
        <meshStandardMaterial color="#0a0a18" transparent opacity={0.2} side={THREE.DoubleSide} />
      </Sphere>
      <Sphere args={[0.9, 12, 12]}>
        <meshStandardMaterial color="#1a1a3a" transparent opacity={0.25} wireframe />
      </Sphere>

      {/* State indicator */}
      <mesh position={[0, collapsed ? (result === 0 ? 0.9 : -0.9) : 0, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color={collapsed ? (result === 0 ? '#00aaff' : '#ff4466') : color}
          emissive={collapsed ? (result === 0 ? '#00aaff' : '#ff4466') : color}
          emissiveIntensity={1.5}
        />
      </mesh>

      <Html position={[0, 1.3, 0]} center>
        <span style={{ color: '#7a7aaa', fontSize: '10px', fontFamily: 'Space Mono' }}>{label}</span>
      </Html>
      {collapsed && (
        <Html position={[0, -1.5, 0]} center>
          <span style={{ color: result === 0 ? '#00aaff' : '#ff4466', fontSize: '13px', fontFamily: 'Space Mono', fontWeight: 700 }}>
            |{result}⟩
          </span>
        </Html>
      )}

      <OrbitControls enableZoom={false} autoRotate={!collapsed} autoRotateSpeed={1} />
    </>
  )
}

function EntanglementTest() {
  const [entangled, setEntangled] = useState(false)
  const [measuredA, setMeasuredA] = useState(false)
  const [resultA, setResultA] = useState(null)
  const [resultB, setResultB] = useState(null)
  const [correlation, setCorrelation] = useState([])
  const [history, setHistory] = useState([])

  const createBellState = () => {
    setEntangled(true)
    setMeasuredA(false)
    setResultA(null)
    setResultB(null)
  }

  const measureA = async () => {
    if (!entangled) return
    const a = Math.random() > 0.5 ? 0 : 1
    const b = 1 - a  // Bell state |Φ+⟩: always opposite
    setResultA(a)
    await sleep(400)
    setResultB(b)
    setMeasuredA(true)
    const entry = { trial: history.length + 1, a, b, corr: a !== b ? '✓ Anti' : '✗ Same' }
    setHistory(h => [entry, ...h].slice(0, 6))
    setCorrelation(c => [...c, { name: `T${c.length + 1}`, A: a, B: b }].slice(-10))
  }

  const reset = () => {
    setEntangled(false); setMeasuredA(false)
    setResultA(null); setResultB(null)
  }

  const antiCorr = history.length > 0
    ? (history.filter(h => h.a !== h.b).length / history.length * 100).toFixed(0)
    : null

  return (
    <div className={styles.testLayout}>
      <div className={styles.controlPanel}>
        <h3 className={styles.panelTitle}>🔗 Entanglement Controls</h3>

        <div className={styles.btnStack}>
          <button className={styles.quantumBtn} onClick={createBellState} disabled={entangled && !measuredA}>
            {entangled ? '✓ Bell State |Φ+⟩ Created' : '⚛️ Create Bell State'}
          </button>
          <button className={styles.measureBtn} onClick={measureA} disabled={!entangled || measuredA}>
            ⚡ Measure Qubit A
          </button>
          <button className={styles.resetBtn} onClick={reset}>
            ↺ Reset
          </button>
        </div>

        {measuredA && (
          <motion.div className={styles.entangleResult}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className={styles.entangleRow}>
              <span style={{ color: '#00aaff' }}>Qubit A → |{resultA}⟩</span>
              <span className={styles.entangleArrow}>⚡</span>
              <span style={{ color: '#bf5fff' }}>Qubit B → |{resultB}⟩</span>
            </div>
            <p className={styles.entangleNote}>
              Measuring A instantly determined B — no signal traveled!
              This is "spooky action at a distance" 👻
            </p>
          </motion.div>
        )}

        <div className={styles.statsGrid}>
          <div className={styles.statBox} data-type="quantum">
            <span className={styles.statLabel}>Measurements</span>
            <span className={styles.statValue}>{history.length}</span>
          </div>
          <div className={styles.statBox} data-type="classical">
            <span className={styles.statLabel}>Anti-Correlation</span>
            <span className={styles.statValue}>{antiCorr !== null ? antiCorr + '%' : '—'}</span>
          </div>
        </div>

        {history.length > 0 && (
          <div className={styles.histTable}>
            <div className={styles.histHeader}>
              <span>Trial</span><span>A</span><span>B</span><span>Result</span>
            </div>
            {history.map((h, i) => (
              <div key={i} className={styles.histRow}>
                <span>T{h.trial}</span>
                <span style={{ color: '#00aaff' }}>|{h.a}⟩</span>
                <span style={{ color: '#bf5fff' }}>|{h.b}⟩</span>
                <span style={{ color: h.a !== h.b ? '#00ff88' : '#ff4466' }}>{h.corr}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.explainBox}>
          <p>🔗 <strong>Bell State |Φ+⟩:</strong> Two qubits perfectly entangled — measuring one instantly collapses the other.</p>
          <p>📡 No information travels — Einstein called this "spooky!"</p>
        </div>
      </div>

      <div className={styles.chartPanel}>
        <h3 className={styles.panelTitle}>🌐 Entangled Pair</h3>
        <div className={styles.dualSphere}>
          <div className={styles.sphereHalf}>
            <Canvas camera={{ position: [2.2, 1.2, 2.2], fov: 45 }}>
              <Suspense fallback={null}>
                <EntanglementSphere
                  color="#00aaff" collapsed={measuredA}
                  result={resultA} label="Qubit A" entangled={entangled} />
              </Suspense>
            </Canvas>
          </div>

          {/* Connection line */}
          <div className={styles.entangleLine}>
            {entangled && (
              <motion.div className={styles.entangleBeam}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }} />
            )}
          </div>

          <div className={styles.sphereHalf}>
            <Canvas camera={{ position: [2.2, 1.2, 2.2], fov: 45 }}>
              <Suspense fallback={null}>
                <EntanglementSphere
                  color="#bf5fff" collapsed={measuredA}
                  result={resultB} label="Qubit B" entangled={entangled} />
              </Suspense>
            </Canvas>
          </div>
        </div>

        {correlation.length > 0 && (
          <div className={styles.corrChart}>
            <h4 className={styles.corrTitle}>Measurement Correlation</h4>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={correlation} barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#7a7aaa', fontSize: 10, fontFamily: 'Space Mono' }} />
                <YAxis domain={[0, 1]} tick={{ fill: '#7a7aaa', fontSize: 10 }} />
                <Bar dataKey="A" name="Qubit A" fill="#00aaff" radius={[3, 3, 0, 0]} />
                <Bar dataKey="B" name="Qubit B" fill="#bf5fff" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
//  MAIN PAGE
// ══════════════════════════════════════════════════════════════

const TABS = [
  { id: 'random',   label: '🧪 Randomness',   short: 'Randomness' },
  { id: 'search',   label: '🔍 Search Speed',  short: 'Search' },
  { id: 'super',    label: '⚛️ Superposition', short: 'Superposition' },
  { id: 'entangle', label: '🔗 Entanglement',  short: 'Entanglement' },
]

export default function QuantumLab() {
  const [activeTab, setActiveTab] = useState('random')

  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.scanline} />

      {/* Nav */}
      <nav className={styles.nav}>
        <Link to="/" className={styles.navBack}>← Home</Link>
        <div className={styles.navCenter}>
          <span className={styles.navDot} />
          <span className={styles.navTitle}>Classical vs Quantum Lab</span>
          <span className={styles.navDot} />
        </div>
        <span className={styles.navBadge}>LIVE</span>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className={styles.eyebrow}>⚗️ Interactive Research Lab</span>
          <h1 className={styles.title}>
            Quantum <span className={styles.accent}>Lab</span>
          </h1>
          <p className={styles.subtitle}>
            Run real experiments side-by-side. Compare classical algorithms against quantum ones —
            live, interactive, and visualized in 3D.
          </p>
        </motion.div>
      </section>

      {/* Tab Bar */}
      <div className={styles.tabBar}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className={styles.tabFull}>{tab.label}</span>
            <span className={styles.tabShort}>{tab.short}</span>
            {activeTab === tab.id && (
              <motion.div className={styles.tabUnderline} layoutId="tab-underline" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className={styles.labContent}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'random'   && <RandomnessTest />}
            {activeTab === 'search'   && <SearchSpeedTest />}
            {activeTab === 'super'    && <SuperpositionTest />}
            {activeTab === 'entangle' && <EntanglementTest />}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Quantum Lab</span>
      </footer>
    </div>
  )
}