import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere, Line, Html } from '@react-three/drei'
import * as THREE from 'three'
import ProgressBar from '../components/layout/ProgressBar'
import styles from './BitsVsQubits.module.css'

// ─── Classical Bit Visualizer ───────────────────────────────────────────────
function ClassicalBit() {
  const [value, setValue] = useState(0)
  const [flipping, setFlipping] = useState(false)

  const flip = () => {
    if (flipping) return
    setFlipping(true)
    setTimeout(() => {
      setValue(v => (v === 0 ? 1 : 0))
      setFlipping(false)
    }, 300)
  }

  useEffect(() => {
    const interval = setInterval(flip, 2000)
    return () => clearInterval(interval)
  }, [flipping])

  return (
    <div className={styles.bitVisual}>
      <div className={`${styles.bitCircle} ${flipping ? styles.flipping : ''}`} data-value={value}>
        <span className={styles.bitValue}>{value}</span>
      </div>
      <p className={styles.bitLabel}>Always <strong>{value === 0 ? 'OFF' : 'ON'}</strong></p>
      <p className={styles.bitSub}>Definite state — either 0 or 1</p>
      <button className={styles.flipBtn} onClick={flip}>Flip Bit</button>
    </div>
  )
}

// ─── Bloch Sphere (Three.js) ─────────────────────────────────────────────────
function BlochSphereScene() {
  const arrowRef = useRef()
  const angleRef = useRef(0)

  useFrame((state) => {
    angleRef.current += 0.008
    const t = angleRef.current
    if (arrowRef.current) {
      arrowRef.current.position.set(
        Math.sin(t) * Math.cos(t * 0.5),
        Math.cos(t),
        Math.sin(t) * Math.sin(t * 0.5)
      )
    }
  })

  const axisPoints = [
    [new THREE.Vector3(0, -1.4, 0), new THREE.Vector3(0, 1.4, 0)],
    [new THREE.Vector3(-1.4, 0, 0), new THREE.Vector3(1.4, 0, 0)],
    [new THREE.Vector3(0, 0, -1.4), new THREE.Vector3(0, 0, 1.4)],
  ]

  // Equator circle points
  const equatorPoints = Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
  })

  const meridianPoints = Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0)
  })

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#00aaff" />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#bf5fff" />

      {/* Sphere shell */}
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial
          color="#12121a"
          transparent
          opacity={0.15}
          wireframe={false}
          side={THREE.DoubleSide}
        />
      </Sphere>

      {/* Wireframe overlay */}
      <Sphere args={[1, 16, 16]}>
        <meshStandardMaterial
          color="#2a2a4e"
          transparent
          opacity={0.3}
          wireframe={true}
        />
      </Sphere>

      {/* Axes */}
      {axisPoints.map((pts, i) => (
        <Line key={i} points={pts} color="#2a2a6e" lineWidth={1} />
      ))}

      {/* Equator */}
      <Line points={equatorPoints} color="#2a2a6e" lineWidth={1} />
      <Line points={meridianPoints} color="#2a2a6e" lineWidth={1} />

      {/* State vector arrow */}
      <group>
        <mesh ref={arrowRef}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="#bf5fff" emissive="#bf5fff" emissiveIntensity={1} />
        </mesh>
        {/* Arrow line from origin */}
        <ArrowLine arrowRef={arrowRef} />
      </group>

      {/* Labels */}
      <Html position={[0, 1.55, 0]} center>
        <span style={{ color: '#e8e8f0', fontSize: '11px', fontFamily: 'Space Mono, monospace' }}>|0⟩</span>
      </Html>
      <Html position={[0, -1.55, 0]} center>
        <span style={{ color: '#e8e8f0', fontSize: '11px', fontFamily: 'Space Mono, monospace' }}>|1⟩</span>
      </Html>

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
    </>
  )
}

function ArrowLine({ arrowRef }) {
  const lineRef = useRef()

  useFrame(() => {
    if (arrowRef.current && lineRef.current) {
      const pos = arrowRef.current.position
      const points = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(pos.x, pos.y, pos.z),
      ]
      lineRef.current.geometry.setFromPoints(points)
    }
  })

  return (
    <line ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial color="#bf5fff" linewidth={2} />
    </line>
  )
}

// ─── Comparison Table ────────────────────────────────────────────────────────
const rows = [
  { label: 'States',     classical: '0 or 1',            quantum: '|0⟩, |1⟩, or both' },
  { label: 'Nature',     classical: 'Definite',           quantum: 'Probabilistic' },
  { label: 'Measured',   classical: 'Unchanged',          quantum: 'Collapses to 0 or 1' },
  { label: 'Operations', classical: 'Logic gates (AND, OR)', quantum: 'Quantum gates (H, X, CNOT)' },
  { label: 'Parallelism',classical: 'Sequential',         quantum: 'Exponential (2ⁿ states)' },
]

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function BitsVsQubits() {
  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      {/* Nav */}
      <nav className={styles.nav}>
        <Link to="/home" className={styles.navBack}>← Home</Link>
        <span className={styles.navTitle}>Bits vs Qubits</span>
        <Link to="/superposition" className={styles.navNext}>Superposition →</Link>
      </nav>
      <ProgressBar chapterId="bits-vs-qubits" />
      {/* Hero */}
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 01</span>
        <h1 className={styles.title}>Bits <span className={styles.vs}>vs</span> Qubits</h1>
        <p className={styles.subtitle}>
          A classical bit is like a light switch — on or off. A qubit is like a coin spinning in the air —
          it's heads AND tails until it lands.
        </p>
      </section>

      {/* Side by side visualizers */}
      <section className={styles.visualSection}>
        {/* Classical */}
        <div className={styles.visualCard} data-type="classical">
          <div className={styles.visualHeader}>
            <span className={styles.chip} data-type="classical">Classical</span>
            <h2 className={styles.visualTitle}>The Bit</h2>
            <p className={styles.visualDesc}>
              A binary digit — always exactly 0 or 1. No ambiguity, no in-between.
              The foundation of all classical computers.
            </p>
          </div>
          <ClassicalBit />
        </div>

        {/* Divider */}
        <div className={styles.divider}>
          <span className={styles.dividerText}>VS</span>
        </div>

        {/* Quantum */}
        <div className={styles.visualCard} data-type="quantum">
          <div className={styles.visualHeader}>
            <span className={styles.chip} data-type="quantum">Quantum</span>
            <h2 className={styles.visualTitle}>The Qubit</h2>
            <p className={styles.visualDesc}>
              A quantum bit — exists as a superposition of 0 and 1 simultaneously.
              The Bloch sphere shows all possible qubit states.
            </p>
          </div>
          <div className={styles.blochContainer}>
            <Canvas camera={{ position: [2.5, 1.5, 2.5], fov: 45 }}>
              <BlochSphereScene />
            </Canvas>
            <p className={styles.blochLabel}>Drag to rotate • Vector shows qubit state</p>
          </div>
        </div>
      </section>

      {/* Key insight */}
      <section className={styles.insightSection}>
        <div className={styles.insightCard}>
          <span className={styles.insightIcon}>💡</span>
          <div>
            <h3 className={styles.insightTitle}>Why does this matter?</h3>
            <p className={styles.insightText}>
              With <strong>n classical bits</strong>, you can represent <strong>1 of 2ⁿ</strong> states at a time.
              With <strong>n qubits</strong>, you can represent <strong>all 2ⁿ states simultaneously</strong>.
              That's why a 300-qubit quantum computer can process more states than there are atoms in the observable universe.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>Side-by-Side Comparison</h2>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span></span>
            <span className={styles.colClassical}>Classical Bit</span>
            <span className={styles.colQuantum}>Qubit</span>
          </div>
          {rows.map((row, i) => (
            <div key={i} className={styles.tableRow}>
              <span className={styles.rowLabel}>{row.label}</span>
              <span className={styles.rowClassical}>{row.classical}</span>
              <span className={styles.rowQuantum}>{row.quantum}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Next */}
      <section className={styles.nextSection}>
        <p className={styles.nextLabel}>Up Next</p>
        <Link to="/superposition" className={styles.nextCard}>
          <div>
            <h3 className={styles.nextTitle}>Superposition</h3>
            <p className={styles.nextDesc}>How can a qubit be 0 and 1 at the same time? Explore the wave nature of qubits.</p>
          </div>
          <span className={styles.nextArrow}>→</span>
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Chapter 01 of 06</span>
      </footer>
    </div>
  )
}