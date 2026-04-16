import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Login.module.css'

function Stars() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      o: Math.random() * 0.7 + 0.2,
      speed: Math.random() * 0.3 + 0.05,
    }))

    let frame
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      stars.forEach(s => {
        s.o += Math.sin(Date.now() * s.speed * 0.001) * 0.008
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(180,200,255,${Math.max(0.1, s.o)})`
        ctx.fill()
      })
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvasRef} className={styles.stars} />
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)

  useEffect(()=>{

  const formulas = document.querySelectorAll(`.${styles.formula}`)

  const move = e => {

    formulas.forEach(el=>{

      const rect = el.getBoundingClientRect()

      const x = rect.left + rect.width/2
      const y = rect.top + rect.height/2

      const dx = e.clientX - x
      const dy = e.clientY - y

      const dist = Math.sqrt(dx*dx + dy*dy)

      if(dist < 120){

        const angle = Math.atan2(dy,dx)

        const repel = 40

        const rx = Math.cos(angle)*repel
        const ry = Math.sin(angle)*repel

        el.style.transform =
          `translate(${-rx}px,${-ry}px) scale(1.1)`
      }

      else{
        el.style.transform =
          `translate(0,0)`
      }

    })

  }

  window.addEventListener("mousemove",move)

  return ()=>window.removeEventListener("mousemove",move)

},[])
  const handle = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) return setError('Please fill all fields.')
    if (mode === 'signup' && !form.name) return setError('Please enter your name.')
    if (form.password.length < 4) return setError('Password must be at least 4 characters.')
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    const name = mode === 'signup' ? form.name : form.email.split('@')[0]
    login(name, form.email)
    navigate('/home')
    


  }

  return (
    <div className={styles.page}>
      <Stars />

      {/* Deep layered background */}
      <div className={styles.bgLayer1} />
      <div className={styles.bgLayer2} />
      <div className={styles.bgLayer3} />

      {/* Navbar */}
      <nav className={styles.nav}>
        <Link to="/" className={styles.logo}>
          <div className={styles.logoIcon}>⚛</div>
          <span className={styles.logoText}>QuantumLearn</span>
        </Link>
        <div className={styles.navLinks}>
          <Link to="/" className={styles.navLink}>Home</Link>
          
        </div>
      </nav>
      {/* Floating Quantum Formulas */}
<div className={styles.quantumField}>

  {[
    "|ψ⟩ = α|0⟩ + β|1⟩",
    "H|0⟩ = (|0⟩+|1⟩)/√2",
    "⟨ψ|ψ⟩ = 1",
    "U|ψ⟩ = |ψ′⟩",
    "e^{iπ} + 1 = 0",
    "P(0)=|α|²",
    "P(1)=|β|²",
    "|Φ+⟩ = (|00⟩+|11⟩)/√2",
    "ZX = -XZ",
    "E = hν"
  ].map((text,i)=>(
    <span key={i} className={styles.formula}>
      {text}
    </span>
  ))}

</div>

      {/* Main layout — left content + right card */}
      <div className={styles.main}>

        {/* Left side — hero text */}
        <div className={styles.leftSide}>
          <div className={styles.leftBadge}>
            <span className={styles.badgeDot} />
            Quantum Learning Platform
          </div>
          <h1 className={styles.leftTitle}>
            Explore the<br />
            <span className={styles.leftAccent}>Quantum</span><br />
            Universe
          </h1>
          <p className={styles.leftSub}>
            Interactive 3D visualizations, hands-on games,
            and real quantum experiments — all in one place.
          </p>

          <div className={styles.leftStats}>
            {[
              { num: '6', label: 'Core Chapters' },
              { num: '4', label: 'Games' },
              { num: '∞', label: 'Curiosity' },
            ].map((s, i) => (
              <div key={i} className={styles.leftStat}>
                <span className={styles.leftStatNum}>{s.num}</span>
                <span className={styles.leftStatLabel}>{s.label}</span>
              </div>
            ))}
          </div>

          {/* Floating quantum cards */}
          <div className={styles.floatCards}>
            <div className={styles.floatCard} style={{ animationDelay: '0s' }}>
              <span>⚛️</span>
              <span>|+⟩ = 1/√2(|0⟩+|1⟩)</span>
            </div>
            <div className={styles.floatCard} style={{ animationDelay: '-1.5s' }}>
              <span>🔗</span>
              <span>Bell State |Φ+⟩</span>
            </div>
          </div>
        </div>

        {/* Right side — glass card */}
        <div className={styles.rightSide}>
          <div className={styles.card}>
            {/* Card glow */}
            <div className={styles.cardGlow} />

            <div className={styles.cardHeader}>
              <div className={styles.cardIcon}>⚛</div>
              <h2 className={styles.cardTitle}>
                {mode === 'login' ? 'Welcome Back' : 'Join QuantumLearn'}
              </h2>
              <p className={styles.cardSub}>
                {mode === 'login'
                  ? 'Log in to continue your quantum journey'
                  : 'Create your free account today'}
              </p>
            </div>

            {/* Mode tabs */}
            <div className={styles.tabs}>
              <button
                className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}
                onClick={() => { setMode('login'); setError('') }}
              >Log In</button>
              <button
                className={`${styles.tab} ${mode === 'signup' ? styles.tabActive : ''}`}
                onClick={() => { setMode('signup'); setError('') }}
              >Sign Up</button>
            </div>

            <form className={styles.form} onSubmit={handle}>
              {mode === 'signup' && (
                <div className={`${styles.field} ${focused === 'name' ? styles.fieldFocused : ''}`}>
                  <label className={styles.label}>Full Name</label>
                  <div className={styles.inputWrap}>
                    <span className={styles.inputIcon}>👤</span>
                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      onFocus={() => setFocused('name')}
                      onBlur={() => setFocused(null)}
                    />
                  </div>
                </div>
              )}

              <div className={`${styles.field} ${focused === 'email' ? styles.fieldFocused : ''}`}>
                <label className={styles.label}>Email Address</label>
                <div className={styles.inputWrap}>
                  <span className={styles.inputIcon}>✉</span>
                  <input
                    className={styles.input}
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                  />
                </div>
              </div>

              <div className={`${styles.field} ${focused === 'pass' ? styles.fieldFocused : ''}`}>
                <label className={styles.label}>Password</label>
                <div className={styles.inputWrap}>
                  <span className={styles.inputIcon}>🔒</span>
                  <input
                    className={styles.input}
                    type="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    onFocus={() => setFocused('pass')}
                    onBlur={() => setFocused(null)}
                  />
                </div>
              </div>

              {error && (
                <div className={styles.error}>
                  <span>⚠</span> {error}
                </div>
              )}

              <button className={styles.submitBtn} type="submit" disabled={loading}>
                {loading ? (
                  <span className={styles.spinner} />
                ) : (
                  <>{mode === 'login' ? 'Log In' : 'Create Account'} <span className={styles.btnArrow}>→</span></>
                )}
              </button>
            </form>

            <div className={styles.divider}>
              <span className={styles.dividerLine} />
              <span className={styles.dividerText}>or</span>
              <span className={styles.dividerLine} />
            </div>

            <button
              className={styles.guestBtn}
              onClick={() => { login('Guest', 'guest@quantumlearn.app'); navigate('/home') }}
            >
              <span>👤</span> Continue as Guest
            </button>

            <p className={styles.switchText}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                className={styles.switchBtn}
                onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}
              >
                {mode === 'login' ? 'Sign up free →' : 'Log in →'}
              </button>
            </p>

            {/* Quantum formulas dancing */}
<div className={styles.quantumFormulas}>

  <div className={styles.formula}>|ψ⟩ = α|0⟩ + β|1⟩</div>

  <div className={styles.formula}>
    H|0⟩ = (|0⟩ + |1⟩)/√2
  </div>

  <div className={styles.formula}>
    e<sup>iπ</sup> + 1 = 0
  </div>

  <div className={styles.formula}>
    U|ψ⟩ = |ψ′⟩
  </div>

  <div className={styles.formula}>
    ⟨ψ|ψ⟩ = 1
  </div>

</div>
          </div>
        </div>
      </div>
    </div>
  )
}