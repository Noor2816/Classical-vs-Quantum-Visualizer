import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Landing.module.css'

function QubitBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resize()
    window.addEventListener("resize", resize)

    const qubits = Array.from({ length: 8 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 20 + Math.random() * 30,
      speed: 0.01 + Math.random() * 0.02,
      angle: Math.random() * Math.PI * 2
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      qubits.forEach(q => {
        q.angle += q.speed

        const px = q.x + Math.cos(q.angle) * 20
        const py = q.y + Math.sin(q.angle) * 20

        ctx.beginPath()
        ctx.arc(px, py, q.r, 0, Math.PI * 2)
        ctx.strokeStyle = "rgba(37,99,235,0.25)"
        ctx.lineWidth = 2
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(px, py, 4, 0, Math.PI * 2)
        ctx.fillStyle = "#2563eb"
        ctx.fill()
      })

      requestAnimationFrame(draw)
    }

    draw()

    return () => window.removeEventListener("resize", resize)
  }, [])

  return <canvas ref={canvasRef} className={styles.qubitCanvas} />
}

function StarField() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)
    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.2,
      o: Math.random() * 0.8 + 0.1,
      speed: Math.random() * 0.4 + 0.05,
    }))
    let frame
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      stars.forEach(s => {
        s.o = 0.15 + 0.5 * (Math.sin(Date.now() * s.speed * 0.0008) * 0.5 + 0.5)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(160,200,255,${s.o})`
        ctx.fill()
      })
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])
  return <canvas ref={canvasRef} className={styles.starCanvas} />
}

const features = [
  { icon: '⚛️', color: '#00aaff', title: 'Interactive 3D Bloch Spheres',  desc: 'Rotate and explore qubit states in real-time with Three.js visualizations.' },
  { icon: '🎮', color: '#bf5fff', title: 'Learn by Playing Games',         desc: 'Quantum coin flip, maze tunneling, entanglement memory and the Oracle challenge.' },
  { icon: '🧪', color: '#00ffaa', title: 'Research Lab Experiments',       desc: 'Run side-by-side classical vs quantum experiments with live animated graphs.' },
  { icon: '📚', color: '#ff9500', title: '6 Core Learning Chapters',       desc: 'From bits to qubits, superposition to tunneling — explained simply for everyone.' },
  { icon: '📊', color: '#ff4466', title: 'Personal Progress Dashboard',    desc: 'Track completed chapters, game scores and overall learning progress.' },
  { icon: '🔬', color: '#00ccff', title: 'Scientifically Accurate',        desc: "Real quantum gates, Bell states, Hadamard transforms and Grover's algorithm." },
]

const stats = [
  { num: '6',  label: 'Core Chapters',       icon: '📚' },
  { num: '4',  label: 'Interactive Games',   icon: '🎮' },
  { num: '4',  label: 'Lab Experiments',     icon: '🧪' },
  { num: '∞',  label: 'Things to Discover',  icon: '⚛️' },
]

const timeline = [
  { step: '01', title: 'Create Free Account', desc: 'Sign up in seconds — no credit card needed.' },
  { step: '02', title: 'Start with Basics',   desc: 'Learn bits vs qubits with interactive visualizations.' },
  { step: '03', title: 'Play & Experiment',   desc: 'Solidify concepts through games and lab experiments.' },
  { step: '04', title: 'Track Progress',      desc: 'Watch your quantum knowledge grow on your dashboard.' },
]


export default function Landing() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => { if (user) navigate('/home') }, [user])
  useEffect(() => { setTimeout(() => setVisible(true), 80) }, [])

  return (
    <div className={styles.page}>
      <StarField />
      <div className={styles.bgGlow1} />
      <div className={styles.bgGlow2} />
      <div className={styles.bgGlow3} />

      {/* ── Navbar ── */}
      <nav className={styles.nav}>
  <div className={styles.navLogo}>
    <div className={styles.logoOrb}>⚛</div>

    <div>
      <div className={styles.logoTitle}>Classical vs Quantum</div>
      <div className={styles.logoSub}>Visualizer</div>
    </div>
  </div>

  <div className={styles.navLinks}>
    <a href="#features" className={styles.navLink}>Features</a>
    <a href="#how" className={styles.navLink}>How it Works</a>
    <a href="#about" className={styles.navLink}>About</a>
  </div>

  <div className={styles.navActions}>
    <Link to="/login" className={styles.navLoginBtn}>Log In</Link>

    <Link to="/login" className={styles.navGetStarted}>
      Get Started →
    </Link>
  </div>
</nav>

      {/* ── Hero ── */}
      <section className={`${styles.hero} ${visible ? styles.heroIn : ''}`}>
        <div className={styles.heroBadge}>
          <span className={styles.heroBadgeDot} />
          <span>Free Interactive Learning Platform</span>
        </div>

        <h1 className={styles.heroTitle}>
  <span className={styles.heroTitleClassical}>CLASSICAL</span>
  <span className={styles.heroTitleVs}> ⟷ </span>
  <span className={styles.heroTitleQuantum}>QUANTUM</span>

  <span className={styles.heroTitleSub}>
    Interactive Computational Reality Visualizer
  </span>

  <span className={styles.heroTitleEquation}>
    |ψ⟩ = α|0⟩ + β|1⟩
  </span>
</h1>

        <p className={styles.heroDesc}>
          The most interactive way to understand quantum computing.
          Explore 3D simulations, play quantum games, run live experiments
          and track your journey — all in one platform.
        </p>

        <div className={styles.heroBtns}>
          <Link to="/login" className={styles.btnPrimary}>Get Started Free →</Link>
          <a href="#features" className={styles.btnOutline}>Explore Features</a>
        </div>

        <div className={styles.heroStats}>
          {stats.map((s, i) => (
            <div key={i} className={styles.heroStat}>
              <span className={styles.heroStatIcon}>{s.icon}</span>
              <span className={styles.heroStatNum}>{s.num}</span>
              <span className={styles.heroStatLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.floatGroup}>
          <div className={styles.floatCard} style={{ animationDelay: '0s' }}>
            <span>⚛️</span><span>|+⟩ = 1/√2 (|0⟩ + |1⟩)</span>
          </div>
          <div className={styles.floatCard} style={{ animationDelay: '-1.8s' }}>
            <span>🔗</span><span>Bell State |Φ+⟩</span>
          </div>
          <div className={styles.floatCard} style={{ animationDelay: '-3.5s' }}>
            <span>👻</span><span>Quantum Tunneling</span>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className={styles.featuresSection} id="features">
        <div className={styles.sectionHead}>
          <span className={styles.sectionTag}>✨ FEATURES</span>
          <h2 className={styles.sectionTitle}>Everything in one platform</h2>
          <p className={styles.sectionSub}>Built for students, curious minds, and future quantum engineers</p>
        </div>
        <div className={styles.featuresGrid}>
          {features.map((f, i) => (
            <div key={i} className={styles.featureCard}>
              <div className={styles.featureIconWrap} style={{ background: f.color + '18', border: `1px solid ${f.color}30` }}>
                <span className={styles.featureIcon}>{f.icon}</span>
              </div>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className={styles.howSection} id="how">
        <div className={styles.sectionHead}>
          <span className={styles.sectionTag}>🚀 HOW IT WORKS</span>
          <h2 className={styles.sectionTitle}>Start learning in minutes</h2>
        </div>
        <div className={styles.timelineGrid}>
          {timeline.map((t, i) => (
            <div key={i} className={styles.timelineItem}>
              <div className={styles.timelineStep}>{t.step}</div>
              {i < timeline.length - 1 && <div className={styles.timelineLine} />}
              <h3 className={styles.timelineTitle}>{t.title}</h3>
              <p className={styles.timelineDesc}>{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── About ── */}
      <section className={styles.aboutSection} id="about">
        <div className={styles.aboutCard}>
          <div className={styles.aboutLeft}>
            <span className={styles.sectionTag}>🔬 ABOUT</span>
            <h2 className={styles.aboutTitle}>Why quantum computing matters</h2>
            <p className={styles.aboutText}>
              Quantum computers aren't just faster — they're fundamentally different.
              They can solve problems in minutes that would take classical computers
              longer than the age of the universe.
            </p>
            <p className={styles.aboutText}>
              This platform makes quantum mechanics accessible to everyone —
              no physics degree required. Just curiosity.
            </p>
            <Link to="/login" className={styles.btnPrimary} style={{ display: 'inline-flex', marginTop: 24 }}>
              Start Learning Free →
            </Link>
          </div>
          <div className={styles.aboutRight}>
            {[
              { icon: '💊', color: '#00ff88', title: 'Drug Discovery',         desc: 'Simulate molecules in minutes instead of years' },
              { icon: '🔐', color: '#00aaff', title: 'Unbreakable Encryption', desc: 'Quantum keys that detect any eavesdropper instantly' },
              { icon: '🌍', color: '#ff9500', title: 'Climate Modeling',        desc: 'Optimize energy grids and model carbon capture' },
              { icon: '🤖', color: '#bf5fff', title: 'AI Acceleration',         desc: 'Train machine learning models exponentially faster' },
            ].map((a, i) => (
              <div key={i} className={styles.aboutItem}>
                <div className={styles.aboutItemIcon} style={{ background: a.color + '18', border: `1px solid ${a.color}30` }}>
                  {a.icon}
                </div>
                <div>
                  <h4 className={styles.aboutItemTitle} style={{ color: a.color }}>{a.title}</h4>
                  <p className={styles.aboutItemDesc}>{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaGlow} />
        <h2 className={styles.ctaTitle}>Ready to explore the quantum world?</h2>
        <p className={styles.ctaSub}>Free forever · No credit card · Just curiosity 🚀</p>
        <Link to="/login" className={styles.btnPrimary}>Get Started Free →</Link>
      </section>

      {/* ── Footer ── */}
      <footer className={styles.footer}>
        <div className={styles.footerLogo}>
          <div className={styles.logoOrb} style={{ width: 28, height: 28, fontSize: 14 }}>⚛</div>
          <div>
            <div className={styles.logoTitle} style={{ fontSize: 13 }}>Classical vs Quantum</div>
            <div className={styles.logoSub}>Visualizer</div>
          </div>
        </div>
        <p className={styles.footerText}>Built with React + Three.js · An interactive quantum learning platform</p>
      </footer>
    </div>
  )
}