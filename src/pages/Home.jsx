import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useProgress, CHAPTERS } from '../context/ProgressContext'
import Navbar from '../components/layout/Navbar'
import QuantumUniverse from '../components/three/QuantumUniverse'
import BlochSphere from '../components/three/BlochSphere'
import {
  FadeUp, Rise3D, StaggerGrid, StaggerItem,
  SlideIn, FloatLoop, GlowPulse
} from '../components/three/ScrollAnimations'
import styles from './Home.module.css'

// ── Speed Chart ──────────────────────────────────────────────────────────────
function SpeedChart() {
  const ref = useRef(null)
  const inView = useRef(false)
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !inView.current) {
        inView.current = true
        setTimeout(() => setAnimated(true), 200)
      }
    }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  const data = [
    { label: 'Classical (1000 items)', value: 100, color: '#00aaff', unit: '1000 steps' },
    { label: 'Quantum (1000 items)',   value: 3.2,  color: '#bf5fff', unit: '32 steps' },
  ]
  return (
    <div className={styles.chartWrap} ref={ref}>
      <h3 className={styles.chartTitle}>🔍 Searching 1000 items</h3>
      <p className={styles.chartSubtitle}>How many steps does each computer need?</p>
      <div className={styles.chartBars}>
        {data.map((d, i) => (
          <div key={i} className={styles.chartBarGroup}>
            <div className={styles.chartBarTrack}>
              <div className={styles.chartBar} style={{
                width: animated ? `${d.value}%` : '0%',
                background: d.color, transitionDelay: `${i * 0.25}s`,
                boxShadow: animated ? `0 0 12px ${d.color}88` : 'none',
              }} />
            </div>
            <div className={styles.chartBarMeta}>
              <span className={styles.chartBarLabel} style={{ color: d.color }}>{d.label}</span>
              <span className={styles.chartBarValue} style={{ color: d.color }}>{d.unit}</span>
            </div>
          </div>
        ))}
      </div>
      <p className={styles.chartNote}>
        ⚡ Quantum uses √N steps vs Classical's N steps — that's{' '}
        <strong style={{ color: '#bf5fff' }}>31x faster</strong> here!
      </p>
    </div>
  )
}

// ── State Counter ────────────────────────────────────────────────────────────
function StateCounter() {
  const [qubits, setQubits] = useState(1)
  const classical = Math.pow(2, qubits)
  const quantum   = Math.pow(2, qubits)
  return (
    <div className={styles.counterWrap}>
      <h3 className={styles.chartTitle}>🧮 States at the same time</h3>
      <p className={styles.chartSubtitle}>Drag the slider — watch the difference explode!</p>
      <div className={styles.sliderRow}>
        <span className={styles.sliderLabel}>Bits / Qubits:</span>
        <input type="range" min="1" max="10" value={qubits}
          onChange={e => setQubits(parseInt(e.target.value))}
          className={styles.slider} />
        <span className={styles.sliderValue}>{qubits}</span>
      </div>
      <div className={styles.counterCards}>
        <div className={styles.counterCard} data-type="classical">
          <span className={styles.counterEmoji}>💻</span>
          <span className={styles.counterLabel}>Classical</span>
          <motion.span
            className={styles.counterNum}
            style={{ color: '#00aaff' }}
            key={qubits + 'c'}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >1</motion.span>
          <span className={styles.counterDesc}>state at a time<br />(out of {classical.toLocaleString()})</span>
        </div>
        <div className={styles.counterVs}>VS</div>
        <div className={styles.counterCard} data-type="quantum">
          <span className={styles.counterEmoji}>⚛️</span>
          <span className={styles.counterLabel}>Quantum</span>
          <motion.span
            className={styles.counterNum}
            style={{ color: '#bf5fff' }}
            key={qubits + 'q'}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >{quantum.toLocaleString()}</motion.span>
          <span className={styles.counterDesc}>states ALL at once!<br />(superposition)</span>
        </div>
      </div>
      {qubits >= 8 && (
        <motion.p
          className={styles.counterWow}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          🤯 That's more than the pixels on your screen!
        </motion.p>
      )}
    </div>
  )
}

// ── Data ─────────────────────────────────────────────────────────────────────
const concepts = [
  { num: '01', title: 'Bits vs Qubits',    emoji: '🔵', path: '/bits-vs-qubits',    color: 'classical', simple: 'A bit is like a light switch — ON or OFF. A qubit is like a spinning coin — both at once!' },
  { num: '02', title: 'Superposition',     emoji: '🌊', path: '/superposition',     color: 'quantum',   simple: 'Imagine being in two rooms at the same time. A qubit does exactly that — until you look!' },
  { num: '03', title: 'Entanglement',      emoji: '🔗', path: '/entanglement',      color: 'quantum',   simple: 'Two magic dice that always show opposite numbers — no matter how far apart they are!' },
  { num: '04', title: 'Interference',      emoji: '🌊', path: '/interference',      color: 'classical', simple: 'Like noise-cancelling headphones — wrong answers cancel out, right answers get louder!' },
  { num: '05', title: 'Quantum Gates',     emoji: '🔬', path: '/quantum-gates',     color: 'quantum',   simple: 'The ON/OFF switches of a quantum computer — but they can create magic in-between states!' },
  { num: '06', title: 'Quantum Tunneling', emoji: '👻', path: '/quantum-tunneling', color: 'classical', simple: "A particle walks through a wall like a ghost! This is how your phone's chips work!" },
]

const games = [
  { emoji: '🎮', title: 'Circuit Builder',    simple: 'Drag and drop quantum gates onto wires — like LEGO blocks for qubits!',             path: '/quantum-circuit',    badge: 'Game 01', color: '#00aaff' },
  { emoji: '🐱', title: "Schrödinger's Box",  simple: 'Open the box and find out — is the cat alive or dead? You decide by looking!',        path: '/schrodingers-box',   badge: 'Game 02', color: '#bf5fff' },
  { emoji: '🎮', title: 'Quantum Playground', simple: 'Coin flip, memory cards, maze tunneling, and the Oracle challenge — all in one!',     path: '/quantum-playground', badge: 'Game 03', color: '#ff9500' },
]

const lab = {
  emoji: '⚗️', title: 'Classical vs Quantum Lab', color: '#00ffaa',
  path: '/quantum-lab',
  simple: 'Run real experiments side-by-side — test randomness, search speed, superposition and entanglement with live graphs.',
  features: ['🧪 Randomness Test', '🔍 Search Speed', '⚛️ Superposition', '🔗 Entanglement'],
}

// ── Floating particle ─────────────────────────────────────────────────────────
function Particle({ style }) { return <div className={styles.particle} style={style} /> }

// ── Quantum gate icon ─────────────────────────────────────────────────────────
function GateIcon({ symbol, color, delay = 0 }) {
  return (
    <FloatLoop amplitude={10} duration={3 + delay} style={{ display: 'inline-block' }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10,
        background: `${color}18`, border: `1px solid ${color}44`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Share Tech Mono, monospace', fontSize: 13, fontWeight: 700,
        color, boxShadow: `0 0 16px ${color}33`,
      }}>{symbol}</div>
    </FloatLoop>
  )
}

// ══ MAIN HOME ════════════════════════════════════════════════════════════════
export default function Home() {
  const { user } = useAuth()
  const { progress, overallPercent } = useProgress()
  const [heroVisible, setHeroVisible] = useState(false)
  const heroRef = useRef(null)
  const { scrollY } = useScroll()
  const heroParallax = useTransform(scrollY, [0, 500], [0, -80])
  const heroOpacity  = useTransform(scrollY, [0, 400], [1, 0.3])

  useEffect(() => { setTimeout(() => setHeroVisible(true), 100) }, [])

  const particles = Array.from({ length: 12 }, (_, i) => ({
    left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
    animationDelay: `${i * 0.4}s`, animationDuration: `${3 + Math.random() * 4}s`,
    width: `${4 + Math.random() * 8}px`, height: `${4 + Math.random() * 8}px`,
    opacity: 0.2 + Math.random() * 0.4,
  }))

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className={styles.page}>
      {/* ── Global particle universe background ── */}
      <QuantumUniverse />
      <div className={styles.grid} />
      {particles.map((p, i) => <Particle key={i} style={p} />)}

      <Navbar />

      {/* ══ HERO ══════════════════════════════════════════════════════════ */}
      <motion.section
        className={`${styles.hero} ${heroVisible ? styles.heroVisible : ''}`}
        ref={heroRef}
        style={{ y: heroParallax, opacity: heroOpacity }}
      >
        <div className={styles.heroOrb} data-color="classical" />
        <div className={styles.heroOrb} data-color="quantum" />

        {/* Two-column hero: text left, Bloch sphere right */}
        <div className={styles.heroInner}>
          <SlideIn from="left" className={styles.heroContent}>
            <div className={styles.heroBadge}>
              <span className={styles.badgeDot} data-color="classical" />
              <span>Classical</span>
              <span className={styles.badgeSep} />
              <span className={styles.badgeDot} data-color="quantum" />
              <span>Quantum</span>
            </div>
            <h1 className={styles.title}>
              Classical
              <span className={styles.vs}> vs </span>
              Quantum
            </h1>
            <p className={styles.subtitle}>
              Explore quantum mechanics through interactive 3D visualizations,
              games and real experiments. No physics degree required — just curiosity. 🚀
            </p>
            <div className={styles.ctaRow}>
              <motion.button
                className={styles.ctaPrimary}
                onClick={() => scrollTo('concepts-section')}
                whileHover={{ scale: 1.04, boxShadow: '0 8px 36px rgba(0,80,255,0.5)' }}
                whileTap={{ scale: 0.97 }}
              >Start Learning →</motion.button>
              <motion.button
                className={styles.ctaSecondary}
                onClick={() => scrollTo('games-section')}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >Play Games 🎮</motion.button>
            </div>

            {/* Floating gate icons */}
            <div className={styles.gateRow}>
              <GateIcon symbol="H"    color="#00aaff" delay={0}   />
              <GateIcon symbol="X"    color="#bf5fff" delay={0.5} />
              <GateIcon symbol="CNOT" color="#00ffaa" delay={1}   />
              <GateIcon symbol="Z"    color="#ff9500" delay={1.5} />
            </div>
          </SlideIn>

          {/* 3D Bloch Sphere */}
          <SlideIn from="right" delay={0.15}>
            <div className={styles.blochWrap}>
              <GlowPulse>
                <div className={styles.blochGlowRing} />
              </GlowPulse>
              <Suspense fallback={<div className={styles.blochFallback}>⚛</div>}>
                <BlochSphere size={320} animate interactive />
              </Suspense>
              <div className={styles.blochLabel}>
                <span className={styles.blochLabelText}>|ψ⟩ = α|0⟩ + β|1⟩</span>
              </div>
            </div>
          </SlideIn>
        </div>
      </motion.section>

      {/* ══ PROGRESS DASHBOARD ════════════════════════════════════════════ */}
      {user && (
        <FadeUp>
          <section className={styles.dashSection}>
            <div className={styles.dashCard}>
              <div className={styles.dashLeft}>
                <div className={styles.dashGreet}>
                  <div className={styles.dashAvatar}>{user.avatar}</div>
                  <div>
                    <h2 className={styles.dashName}>Welcome back, {user.name}! 👋</h2>
                    <p className={styles.dashSub}>Keep going — you're making great progress.</p>
                  </div>
                </div>
                <div className={styles.dashProgress}>
                  <div className={styles.dashProgressHeader}>
                    <span className={styles.dashProgressLabel}>Overall Progress</span>
                    <span className={styles.dashProgressPct}>{overallPercent}%</span>
                  </div>
                  <div className={styles.dashProgressTrack}>
                    <motion.div
                      className={styles.dashProgressFill}
                      initial={{ width: 0 }}
                      animate={{ width: `${overallPercent}%` }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              </div>
              <div className={styles.dashStats}>
                {[
                  { num: progress.visitedChapters.length,                                 label: 'Chapters Visited', color: '#00ff88' },
                  { num: 6 - progress.visitedChapters.length,                             label: 'Chapters Left',    color: '#00aaff' },
                  { num: Object.keys(progress.gameScores).length,                         label: 'Games Played',     color: '#bf5fff' },
                  { num: Object.values(progress.gameScores).reduce((a,b) => a+b, 0),      label: 'Total Score',      color: '#ff9500' },
                ].map((s, i) => (
                  <motion.div
                    key={i}
                    className={styles.dashStat}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
                  >
                    <span className={styles.dashStatNum} style={{ color: s.color }}>{s.num}</span>
                    <span className={styles.dashStatLabel}>{s.label}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className={styles.dashChapters}>
              {CHAPTERS.map((c, i) => {
                const done    = progress.completedChapters.includes(c.id)
                const visited = progress.visitedChapters.includes(c.id)
                return (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 * i }}
                    whileHover={{ y: -4, scale: 1.02 }}
                  >
                    <Link
                      to={c.path}
                      className={styles.dashChapter}
                      data-state={done ? 'done' : visited ? 'visited' : 'idle'}
                    >
                      <span className={styles.dashChapterDot} />
                      <span className={styles.dashChapterNum}>{c.num}</span>
                      <span className={styles.dashChapterTitle}>{c.title}</span>
                      <span className={styles.dashChapterStatus}>{done ? '✓' : visited ? '○' : '·'}</span>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </section>
        </FadeUp>
      )}

      {/* ══ WHY IT MATTERS ════════════════════════════════════════════════ */}
      <Rise3D>
        <section className={styles.whySection}>
          <div className={styles.whyCard}>
            <span className={styles.whyEmoji}>🤔</span>
            <div>
              <h2 className={styles.whyTitle}>Why should I care?</h2>
              <p className={styles.whyText}>
                Classical computers are like doing homework one question at a time.
                Quantum computers are like doing <strong>ALL questions at once</strong>!
                They can crack codes, discover medicines, and solve problems that
                would take normal computers longer than the age of the universe. 🌌
              </p>
            </div>
          </div>
        </section>
      </Rise3D>

      {/* ══ LIVE GRAPHS ═══════════════════════════════════════════════════ */}
      <FadeUp>
        <section className={styles.graphSection}>
          <h2 className={styles.sectionTitle}>📊 See the Difference — Live!</h2>
          <p className={styles.sectionSub}>Play with the graphs to feel how much faster quantum really is</p>
          <div className={styles.graphGrid}>
            <Rise3D delay={0}>   <SpeedChart />   </Rise3D>
            <Rise3D delay={0.15}><StateCounter /></Rise3D>
          </div>
        </section>
      </FadeUp>

      {/* ══ CONCEPTS ══════════════════════════════════════════════════════ */}
      <section className={styles.topicsSection} id="concepts-section">
        <FadeUp>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>📚 LEARN</span>
            <h2 className={styles.sectionTitle}>Concepts</h2>
            <p className={styles.sectionSub}>6 bite-sized chapters — from basics to quantum magic</p>
          </div>
        </FadeUp>
        <StaggerGrid className={styles.conceptsGrid} stagger={0.08}>
          {concepts.map((topic) => (
            <StaggerItem key={topic.path}>
              <motion.div whileHover={{ y: -6, scale: 1.02 }} transition={{ duration: 0.25 }}>
                <Link
                  to={topic.path}
                  className={styles.conceptCard}
                  data-color={topic.color}
                >
                  <div className={styles.conceptTop}>
                    <span className={styles.conceptNum}>{topic.num}</span>
                    <span className={styles.conceptEmoji}>{topic.emoji}</span>
                  </div>
                  <h3 className={styles.conceptTitle}>{topic.title}</h3>
                  <p className={styles.conceptSimple}>{topic.simple}</p>
                  <span className={styles.conceptArrow}>Explore →</span>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ══ GAMES ═════════════════════════════════════════════════════════ */}
      <section className={styles.gamesSection} id="games-section">
        <FadeUp>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>🎮 PLAY</span>
            <h2 className={styles.sectionTitle}>Interactive Games</h2>
            <p className={styles.sectionSub}>Learn by doing — hands-on quantum experiments!</p>
          </div>
        </FadeUp>
        <StaggerGrid className={styles.gamesGrid} stagger={0.12}>
          {games.map((game) => (
            <StaggerItem key={game.path}>
              <motion.div
                whileHover={{ y: -8, scale: 1.03,
                  boxShadow: `0 20px 60px ${game.color}22`
                }}
                transition={{ duration: 0.25 }}
              >
                <Link
                  to={game.path}
                  className={styles.gameCard}
                  style={{ '--game-color': game.color }}
                >
                  <div className={styles.gameGlow} style={{ background: game.color }} />
                  <div className={styles.gameTop}>
                    <span className={styles.gameEmoji}>{game.emoji}</span>
                    <span className={styles.gameBadge} style={{
                      color: game.color,
                      borderColor: game.color + '44',
                      background: game.color + '11',
                    }}>{game.badge}</span>
                  </div>
                  <h3 className={styles.gameTitle} style={{ color: game.color }}>{game.title}</h3>
                  <p className={styles.gameSimple}>{game.simple}</p>
                  <span className={styles.gamePlay} style={{ background: game.color }}>Play Now →</span>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ══ LAB ═══════════════════════════════════════════════════════════ */}
      <section className={styles.labSection} id="lab-section">
        <FadeUp>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>⚗️ EXPERIMENT</span>
            <h2 className={styles.sectionTitle}>Research Lab</h2>
            <p className={styles.sectionSub}>Not a game — a real interactive experiment dashboard</p>
          </div>
        </FadeUp>
        <Rise3D delay={0.1}>
          <motion.div whileHover={{ scale: 1.01 }} transition={{ duration: 0.3 }}>
            <Link to={lab.path} className={styles.labCard}>
              <div className={styles.labGlow} />
              <div className={styles.labLeft}>
                <span className={styles.labEmoji}>{lab.emoji}</span>
                <div>
                  <h3 className={styles.labTitle}>{lab.title}</h3>
                  <p className={styles.labDesc}>{lab.simple}</p>
                </div>
              </div>
              <div className={styles.labFeatures}>
                {lab.features.map((f, i) => (
                  <span key={i} className={styles.labFeature}>{f}</span>
                ))}
              </div>
              <span className={styles.labCta} style={{ background: lab.color }}>Open Lab →</span>
            </Link>
          </motion.div>
        </Rise3D>
      </section>

      {/* ══ FACTS ═════════════════════════════════════════════════════════ */}
      <FadeUp>
        <section className={styles.factsSection}>
          <h2 className={styles.sectionTitle}>🤯 Mind-Blowing Facts</h2>
          <StaggerGrid className={styles.factsGrid} stagger={0.1}>
            {[
              { icon: '⚛️', fact: 'A 300-qubit computer can process more states than atoms in the observable universe!' },
              { icon: '💊', fact: 'Quantum computers could design new medicines by simulating molecules in minutes.' },
              { icon: '🔐', fact: 'Quantum encryption is theoretically unbreakable — it detects any eavesdropper!' },
              { icon: '🌡️', fact: 'Quantum computers must be cooled to -273°C — colder than outer space!' },
            ].map((f, i) => (
              <StaggerItem key={i}>
                <motion.div
                  className={styles.factCard}
                  whileHover={{ y: -5, boxShadow: '0 12px 40px rgba(0,150,255,0.12)' }}
                >
                  <span className={styles.factIcon}>{f.icon}</span>
                  <p className={styles.factText}>{f.fact}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </FadeUp>

      <footer className={styles.footer}>
        <span>Built with React + Three.js</span>
        <span className={styles.footerDot} />
        <span>Classical vs Quantum Visualizer</span>
      </footer>
    </div>
  )
}