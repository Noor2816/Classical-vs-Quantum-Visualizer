import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProgress } from '../context/ProgressContext'
import Navbar from '../components/layout/Navbar'
import styles from './Quiz.module.css'

// ── Sound effects using Web Audio API ────────────────────────────────────────
const playSound = (type) => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()

  if (type === 'correct') {
    // Sci-fi ascending chime
    const frequencies = [523, 659, 784, 1047]
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08)
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.08)
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + i * 0.08 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25)
      osc.start(ctx.currentTime + i * 0.08)
      osc.stop(ctx.currentTime + i * 0.08 + 0.25)
    })

    // Add a sparkle layer on top
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    osc2.connect(gain2)
    gain2.connect(ctx.destination)
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(1200, ctx.currentTime + 0.1)
    osc2.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.4)
    gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.1)
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc2.start(ctx.currentTime + 0.1)
    osc2.stop(ctx.currentTime + 0.5)

  } else if (type === 'wrong') {
    // Sci-fi error buzz
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const distort = ctx.createWaveShaper()

    // Add distortion for harsh buzz
    const curve = new Float32Array(256)
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1
      curve[i] = (Math.PI + 200) * x / (Math.PI + 200 * Math.abs(x))
    }
    distort.curve = curve

    osc.connect(distort)
    distort.connect(gain)
    gain.connect(ctx.destination)

    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(220, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3)
    gain.gain.setValueAtTime(0.4, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.35)

    // Second descending beep
    const osc3 = ctx.createOscillator()
    const gain3 = ctx.createGain()
    osc3.connect(gain3)
    gain3.connect(ctx.destination)
    osc3.type = 'square'
    osc3.frequency.setValueAtTime(300, ctx.currentTime + 0.1)
    osc3.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3)
    gain3.gain.setValueAtTime(0.2, ctx.currentTime + 0.1)
    gain3.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc3.start(ctx.currentTime + 0.1)
    osc3.stop(ctx.currentTime + 0.35)
  }
}

const QUESTION_BANK = {
  basics: [
    { q: "What is a qubit?", options: ["A type of classical bit", "The basic unit of quantum information", "A quantum error", "A measurement device"], answer: 1, explanation: "A qubit is the basic unit of quantum information, analogous to a classical bit but able to exist in superposition." },
    { q: "How many states can a classical bit hold at one time?", options: ["Infinite", "2", "1", "4"], answer: 2, explanation: "A classical bit holds exactly 1 state at a time — either 0 or 1." },
    { q: "What is quantum decoherence?", options: ["A quantum speedup", "Loss of quantum behavior due to environment interaction", "A type of quantum gate", "Entanglement between qubits"], answer: 1, explanation: "Decoherence is when quantum systems lose their quantum properties by interacting with the environment." },
    { q: "What does the Bloch sphere represent?", options: ["A quantum computer chip", "All possible states of a single qubit", "A type of quantum error", "The speed of quantum computation"], answer: 1, explanation: "The Bloch sphere is a geometric representation of all possible pure states of a single qubit." },
    { q: "How many states can n qubits represent simultaneously?", options: ["n", "2n", "2^n", "n^2"], answer: 2, explanation: "n qubits can represent 2^n states simultaneously due to superposition — exponentially more than classical bits." },
  ],
  superposition: [
    { q: "What is quantum superposition?", options: ["A qubit being 0 only", "A qubit being in multiple states simultaneously", "Two qubits being equal", "A measurement outcome"], answer: 1, explanation: "Superposition allows a qubit to exist as a combination of |0⟩ and |1⟩ simultaneously until measured." },
    { q: "What happens when you measure a qubit in superposition?", options: ["It stays in superposition", "It collapses to a definite state", "It becomes entangled", "Nothing changes"], answer: 1, explanation: "Measurement collapses the superposition — the qubit 'chooses' a definite value (0 or 1) probabilistically." },
    { q: "Which gate puts a qubit into equal superposition?", options: ["Pauli-X", "CNOT", "Hadamard (H)", "Toffoli"], answer: 2, explanation: "The Hadamard gate creates an equal superposition: H|0⟩ = |+⟩ = (|0⟩+|1⟩)/√2" },
    { q: "The state |+⟩ = (|0⟩ + |1⟩)/√2 represents:", options: ["Pure |0⟩", "Pure |1⟩", "Equal superposition", "An entangled state"], answer: 2, explanation: "|+⟩ is the equal superposition state — equal probability of measuring 0 or 1." },
    { q: "Schrödinger's cat is an analogy for:", options: ["Quantum tunneling", "Quantum superposition", "Quantum entanglement", "Quantum teleportation"], answer: 1, explanation: "Schrödinger's cat illustrates superposition — the cat is both alive and dead until observed." },
  ],
  entanglement: [
    { q: "What is quantum entanglement?", options: ["Two qubits in the same location", "A correlated quantum state between two or more qubits", "Two classical bits linked", "A measurement error"], answer: 1, explanation: "Entanglement is a quantum correlation where measuring one particle instantly affects the other, regardless of distance." },
    { q: "A Bell state is an example of:", options: ["A single qubit state", "A maximally entangled two-qubit state", "A classical state", "A quantum error"], answer: 1, explanation: "Bell states are the four maximally entangled two-qubit states, named after physicist John Bell." },
    { q: "Einstein called entanglement:", options: ["A brilliant discovery", "Spooky action at a distance", "Quantum teleportation", "Wave-particle duality"], answer: 1, explanation: "Einstein famously called entanglement 'spooky action at a distance' — he was skeptical of its implications." },
    { q: "Can entanglement be used to send information faster than light?", options: ["Yes always", "No, it cannot", "Only for small data", "Only in vacuum"], answer: 1, explanation: "No — while entanglement is instant, it cannot be used to transmit information faster than light (no-communication theorem)." },
    { q: "The CNOT gate can create entanglement when:", options: ["Applied to |00⟩", "The control qubit is in superposition", "Applied to |11⟩", "The target is |1⟩"], answer: 1, explanation: "Applying CNOT when the control qubit is in superposition (|+⟩) creates an entangled Bell state." },
  ],
  gates: [
    { q: "What does the Pauli-X gate do?", options: ["Creates superposition", "Flips |0⟩ to |1⟩ and vice versa", "Entangles two qubits", "Measures the qubit"], answer: 1, explanation: "The Pauli-X gate is the quantum NOT gate — it flips |0⟩ to |1⟩ and |1⟩ to |0⟩." },
    { q: "How many qubits does the CNOT gate operate on?", options: ["1", "2", "3", "4"], answer: 1, explanation: "CNOT (Controlled-NOT) is a two-qubit gate — it flips the target qubit if and only if the control qubit is |1⟩." },
    { q: "Which property makes quantum gates different from classical logic gates?", options: ["Speed", "Reversibility", "Cost", "Size"], answer: 1, explanation: "Quantum gates are unitary and therefore reversible — classical gates like AND/OR are not reversible." },
    { q: "The Toffoli gate is controlled by:", options: ["0 qubits", "1 qubit", "2 qubits", "3 qubits"], answer: 2, explanation: "The Toffoli (CCNOT) gate has 2 control qubits — it flips the target only when both controls are |1⟩." },
    { q: "What is the Pauli-Z gate's effect on |+⟩?", options: ["No effect", "Converts to |−⟩", "Converts to |0⟩", "Creates entanglement"], answer: 1, explanation: "Z gate maps |+⟩ to |−⟩ = (|0⟩−|1⟩)/√2 — it introduces a phase flip." },
  ],
  interference: [
    { q: "What is quantum interference?", options: ["Noise in quantum circuits", "Amplifying correct paths and cancelling wrong ones", "Entanglement between two qubits", "A measurement error"], answer: 1, explanation: "Quantum interference amplifies probability amplitudes leading to correct answers and cancels those leading to wrong ones." },
    { q: "Which famous experiment demonstrates wave interference?", options: ["Stern-Gerlach", "Double-slit experiment", "Bell test", "Photoelectric effect"], answer: 1, explanation: "The double-slit experiment shows particles creating interference patterns — behaving like waves when not observed." },
    { q: "Constructive interference means:", options: ["Amplitudes cancel out", "Amplitudes add together to become stronger", "Qubits become entangled", "Measurement collapses the state"], answer: 1, explanation: "Constructive interference is when probability amplitudes add together, increasing the chance of that outcome." },
    { q: "Grover's algorithm uses interference to:", options: ["Create entanglement", "Amplify the probability of the correct answer", "Teleport quantum states", "Measure qubits faster"], answer: 1, explanation: "Grover's search algorithm uses destructive interference on wrong answers and constructive interference on the correct one." },
    { q: "Destructive interference in quantum computing:", options: ["Increases error rates", "Reduces probability of wrong answers", "Collapses superposition", "Creates Bell states"], answer: 1, explanation: "Destructive interference cancels out probability amplitudes for wrong answers, making them less likely to be measured." },
  ],
  tunneling: [
    { q: "What is quantum tunneling?", options: ["A particle moving through a tunnel", "A particle passing through a barrier it classically shouldn't", "A qubit changing state", "An error in quantum circuits"], answer: 1, explanation: "Quantum tunneling is when a particle passes through an energy barrier that classical physics says it cannot cross." },
    { q: "Quantum tunneling is possible because:", options: ["Particles move very fast", "Particles have a wave-like probability distribution", "Energy barriers don't exist at quantum scales", "Particles have no mass"], answer: 1, explanation: "Because quantum particles are described by wave functions, there is a non-zero probability of finding them on the other side of a barrier." },
    { q: "Which real-world technology relies on quantum tunneling?", options: ["Hard disk drives", "Flash memory / tunnel diodes", "Optical fiber", "RAM modules"], answer: 1, explanation: "Flash memory (SSDs), tunnel diodes, and scanning tunneling microscopes all rely on quantum tunneling to function." },
    { q: "As a barrier gets thicker, tunneling probability:", options: ["Increases", "Stays the same", "Decreases exponentially", "Becomes 100%"], answer: 2, explanation: "Tunneling probability decreases exponentially as barrier thickness increases — thicker barriers are much harder to tunnel through." },
    { q: "The Sun's nuclear fusion is powered partly by:", options: ["Classical collisions only", "Quantum tunneling allowing protons to fuse", "Electromagnetic repulsion", "Gravitational collapse alone"], answer: 1, explanation: "Protons in the Sun don't have enough energy classically to overcome repulsion — quantum tunneling allows them to fuse anyway." },
  ],
}

const TOPICS = [
  { id: 'basics', label: 'Quantum Basics', icon: '⚛️', color: '#00aaff' },
  { id: 'superposition', label: 'Superposition', icon: '🌊', color: '#bf5fff' },
  { id: 'entanglement', label: 'Entanglement', icon: '🔗', color: '#00ffaa' },
  { id: 'gates', label: 'Quantum Gates', icon: '🔬', color: '#ff9500' },
  { id: 'interference', label: 'Interference', icon: '🌀', color: '#ff4488' },
  { id: 'tunneling', label: 'Tunneling', icon: '👻', color: '#44ddff' },
]

const MESSAGES = [
  { min: 90, emoji: '🌟', title: 'Quantum Mastery!', msg: 'Your wavefunction of knowledge has collapsed into pure brilliance.' },
  { min: 70, emoji: '⚛️', title: 'Strong Intuition!', msg: 'Your understanding of qubits and superposition is expanding rapidly.' },
  { min: 50, emoji: '🧠', title: 'Good Progress!', msg: 'Continue exploring the quantum realm and strengthen your probability amplitudes.' },
  { min: 0, emoji: '🚀', title: 'Keep Experimenting!', msg: 'Every measurement improves your quantum knowledge. The universe rewards curiosity.' },
]

function Particles() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const c = canvasRef.current
    const ctx = c.getContext('2d')
    c.width = window.innerWidth; c.height = window.innerHeight
    const pts = Array.from({ length: 80 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.2 + 0.3,
      s: Math.random() * 0.4 + 0.05,
      o: Math.random(),
    }))
    let frame
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      pts.forEach(p => {
        p.o = 0.1 + 0.4 * (Math.sin(Date.now() * p.s * 0.001) * 0.5 + 0.5)
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(100,170,255,${p.o})`; ctx.fill()
      })
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])
  return <canvas ref={canvasRef} className={styles.particles} />
}

function Confetti() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const c = canvasRef.current
    c.width = window.innerWidth; c.height = window.innerHeight
    const ctx = c.getContext('2d')
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * c.width, y: -20,
      w: Math.random() * 10 + 4, h: Math.random() * 6 + 3,
      color: ['#00aaff', '#bf5fff', '#00ffaa', '#ff9500', '#ff4488'][Math.floor(Math.random() * 5)],
      vy: Math.random() * 3 + 2, vx: (Math.random() - 0.5) * 2,
      rot: Math.random() * 360, rotV: (Math.random() - 0.5) * 6,
    }))
    let frame
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      pieces.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.rot += p.rotV
        if (p.y > c.height) { p.y = -20; p.x = Math.random() * c.width }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180)
        ctx.fillStyle = p.color; ctx.globalAlpha = 0.8
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      })
      frame = requestAnimationFrame(draw)
    }
    draw()
    setTimeout(() => cancelAnimationFrame(frame), 4000)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <canvas ref={canvasRef} className={styles.confetti} />
}

function CircleProgress({ pct, color }) {
  const r = 54, circ = 2 * Math.PI * r
  const [animPct, setAnimPct] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setAnimPct(pct), 200)
    return () => clearTimeout(t)
  }, [pct])
  return (
    <svg width="130" height="130" viewBox="0 0 130 130">
      <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
      <circle cx="65" cy="65" r={r} fill="none"
        stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${(animPct / 100) * circ} ${circ}`}
        strokeDashoffset={circ * 0.25}
        style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.16,1,0.3,1)', filter: `drop-shadow(0 0 8px ${color})` }}
      />
      <text x="65" y="60" textAnchor="middle" fill={color}
        style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 22, fontWeight: 700 }}>
        {animPct}%
      </text>
      <text x="65" y="80" textAnchor="middle" fill="rgba(180,210,255,0.4)"
        style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 11 }}>
        SCORE
      </text>
    </svg>
  )
}

export default function Quiz() {
  const { user } = useAuth()
  const { progress, saveGameScore } = useProgress()
  const navigate = useNavigate()

  const [phase, setPhase] = useState('setup')
  const [topics, setTopics] = useState(['basics'])
  const [numQ, setNumQ] = useState(5)
  const [difficulty, setDifficulty] = useState('medium')
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState([])
  const [timer, setTimer] = useState(30)
  const [timerOn, setTimerOn] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const timerRef = useRef(null)

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('qquizHistory') || '[]') }
    catch { return [] }
  })

  useEffect(() => {
    if (!timerOn || revealed) return
    if (timer <= 0) { handleNext(); return }
    timerRef.current = setTimeout(() => setTimer(t => t - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [timer, timerOn, revealed])

  const startQuiz = () => {
  const bank = topics.flatMap(t => QUESTION_BANK[t] || [])
  const shuffled = bank.sort(() => Math.random() - 0.5).slice(0, Math.min(numQ, bank.length))

  setQuestions(shuffled)

  setCurrent(0)
  setSelected(null)
  setRevealed(false)
  setAnswers([])

  setTimer(30)
  setTimerOn(true)   // ✅ START TIMER

  setPhase('quiz')
}

  const handleSelect = (idx) => {
    if (revealed) return
    setSelected(idx)
    setRevealed(true)
    clearTimeout(timerRef.current)
    // Play sound based on answer
    const isCorrect = idx === questions[current].answer
    playSound(isCorrect ? 'correct' : 'wrong')
  }

  const handleNext = () => {
    const correct = selected === questions[current].answer
    const newAnswers = [...answers, { selected, correct }]
    setAnswers(newAnswers)

    if (current + 1 >= questions.length) {
      const score = newAnswers.filter(a => a.correct).length
      const pct = Math.round((score / questions.length) * 100)
      const entry = {
        topic: topics.map(t => TOPICS.find(x => x.id === t)?.label).join(', '),
        score, total: questions.length, pct,
        date: new Date().toLocaleDateString(),
        difficulty,
      }
      const newHistory = [entry, ...history].slice(0, 20)
      setHistory(newHistory)
      localStorage.setItem('qquizHistory', JSON.stringify(newHistory))
      saveGameScore('quiz', pct)
      if (pct >= 70) setShowConfetti(true)
      setPhase('result')
    } else {
      setCurrent(c => c + 1)
      setSelected(null); setRevealed(false); setTimer(30)
    }
  }

  const score = answers.filter(a => a.correct).length
  const pct = questions.length ? Math.round((score / questions.length) * 100) : 0
  const message = MESSAGES.find(m => pct >= m.min)
  const topicInfo = TOPICS.find(t => t.id === topics[0])

  return (
    <div className={styles.page}>
      <Particles />
      <div className={styles.bg1} /><div className={styles.bg2} />
      {showConfetti && <Confetti />}
      <Navbar />

      <div className={styles.content}>

        {/* ══ SETUP ══════════════════════════════════════════════════════════ */}
        {phase === 'setup' && (
          <div className={styles.setupWrap}>
            <div className={styles.setupCard}>
              <div className={styles.setupGlow} />
              <div className={styles.setupHeader}>
                <div className={styles.setupIcon}>⚡</div>
                <h1 className={styles.setupTitle}>Quantum Quiz</h1>
                <p className={styles.setupSub}>Test your quantum knowledge</p>
              </div>

              <div className={styles.setupSection}>
                <label className={styles.setupLabel}>Select Topics</label>
                <div className={styles.topicGrid}>
                  {TOPICS.map(t => (
                    <button key={t.id}
                      className={`${styles.topicBtn} ${topics.includes(t.id) ? styles.topicBtnActive : ''}`}
                      style={{ '--tc': t.color }}
                      onClick={() => {
                        setTopics(prev =>
                          prev.includes(t.id)
                            ? prev.length === 1 ? prev
                              : prev.filter(x => x !== t.id)
                            : [...prev, t.id]
                        )
                      }}
                    >
                      <span className={styles.topicIcon}>{t.icon}</span>
                      <span className={styles.topicLabel}>{t.label}</span>
                      {topics.includes(t.id) && <div className={styles.topicCheck}>✓</div>}
                    </button>
                  ))}
                </div>
                <p style={{
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: 10, color: 'rgba(140,170,255,0.4)',
                  marginTop: 8, letterSpacing: '0.05em'
                }}>
                  ✓ Select one or more topics
                </p>
              </div>

              <div className={styles.setupRow}>
                <div className={styles.setupSection} style={{ flex: 1 }}>
                  <label className={styles.setupLabel}>Questions</label>
                  <div className={styles.numBtns}>
                    {[3, 5].map(n => (
                      <button key={n}
                        className={`${styles.numBtn} ${numQ === n ? styles.numBtnActive : ''}`}
                        onClick={() => setNumQ(n)}
                      >{n}</button>
                    ))}
                  </div>
                </div>
                <div className={styles.setupSection} style={{ flex: 1 }}>
                  <label className={styles.setupLabel}>Difficulty</label>
                  <div className={styles.numBtns}>
                    {['easy', 'medium', 'hard'].map(d => (
                      <button key={d}
                        className={`${styles.numBtn} ${difficulty === d ? styles.numBtnActive : ''}`}
                        onClick={() => setDifficulty(d)}
                      >{d}</button>
                    ))}
                  </div>
                </div>
              </div>

              {history.length > 0 && (
                <div className={styles.historyWrap}>
                  <p className={styles.setupLabel}>Recent Results</p>
                  <div className={styles.historyList}>
                    {history.slice(0, 3).map((h, i) => (
                      <div key={i} className={styles.historyItem}>
                        <span className={styles.historyTopic}>{h.topic}</span>
                        <span className={styles.historyScore}
                          style={{ color: h.pct >= 70 ? '#00ff88' : h.pct >= 50 ? '#ff9500' : '#ff4466' }}>
                          {h.pct}%
                        </span>
                        <span className={styles.historyDate}>{h.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button className={styles.startBtn} onClick={startQuiz}>
                <span>Launch Quiz</span>
                <span className={styles.startArrow}>→</span>
              </button>
            </div>
          </div>
        )}

        {/* ══ QUIZ ═══════════════════════════════════════════════════════════ */}
        {phase === 'quiz' && questions.length > 0 && (
          <div className={styles.quizWrap}>
            <div className={styles.quizProgress}>
              <div className={styles.quizProgressFill}
                style={{ width: `${(current / questions.length) * 100}%` }} />
            </div>

            <div className={styles.quizMeta}>
              <span className={styles.quizCounter}>
                Question {current + 1}/ {questions.length}
              </span>
              <span className={styles.quizTopic} style={{ color: topicInfo?.color }}>
                {topicInfo?.icon} {topics.length > 1 ? `${topics.length} Topics` : topicInfo?.label}
              </span>
              <span className={styles.quizTimer}
                style={{ color: timer <= 10 ? '#ff4466' : 'rgba(5, 5, 5, 0.5)' }}>
                ⏱ {timer}s
              </span>
            </div>

            <div className={styles.questionCard} key={current}>
              <div className={styles.questionGlow} style={{ background: topicInfo?.color }} />
              <p className={styles.questionText}>{questions[current].q}</p>

              <div className={styles.options}>
                {questions[current].options.map((opt, i) => {
                  let state = 'idle'
                  if (revealed) {
                    if (i === questions[current].answer) state = 'correct'
                    else if (i === selected) state = 'wrong'
                  } else if (i === selected) state = 'selected'
                  return (
                    <button key={i}
                      className={`${styles.option} ${styles[`option_${state}`]}`}
                      onClick={() => handleSelect(i)}
                      disabled={revealed}
                    >
                      <span className={styles.optionLetter}>{['A', 'B', 'C', 'D'][i]}</span>
                      <span className={styles.optionText}>{opt}</span>
                      {revealed && i === questions[current].answer &&
                        <span className={styles.optionCheck}>✓</span>}
                      {revealed && i === selected && i !== questions[current].answer &&
                        <span className={styles.optionX}>✗</span>}
                    </button>
                  )
                })}
              </div>

              {revealed && (
                <div className={styles.explanation}>
                  <span className={styles.explanationIcon}>💡</span>
                  <p>{questions[current].explanation}</p>
                </div>
              )}
            </div>

            {revealed && (
              <button className={styles.nextBtn} onClick={handleNext}>
                {current + 1 >= questions.length ? '🏁 See Results' : 'Next →'}
              </button>
            )}
          </div>
        )}

        {/* ══ RESULT ═════════════════════════════════════════════════════════ */}
        {phase === 'result' && (
          <div className={styles.resultWrap}>
            <div className={styles.resultCard}>
              <div className={styles.resultGlow} />
              <div className={styles.resultEmoji}>{message.emoji}</div>
              <h2 className={styles.resultTitle}>{message.title}</h2>
              <p className={styles.resultMsg}>{message.msg}</p>

              <CircleProgress
                pct={pct}
                color={pct >= 70 ? '#00ff88' : pct >= 50 ? '#ff9500' : '#ff4466'}
              />

              <div className={styles.resultStats}>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatNum} style={{ color: '#00ff88' }}>{score}</span>
                  <span className={styles.resultStatLabel}>Correct</span>
                </div>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatNum} style={{ color: '#ff4466' }}>
                    {questions.length - score}
                  </span>
                  <span className={styles.resultStatLabel}>Wrong</span>
                </div>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatNum} style={{ color: '#00aaff' }}>
                    {questions.length}
                  </span>
                  <span className={styles.resultStatLabel}>Total</span>
                </div>
              </div>

              <div className={styles.reviewWrap}>
                <p className={styles.reviewTitle}>Question Review</p>
                {questions.map((q, i) => (
                  <div key={i} className={`${styles.reviewItem} ${answers[i]?.correct ? styles.reviewCorrect : styles.reviewWrong}`}>
                    <span className={styles.reviewIcon}>{answers[i]?.correct ? '✓' : '✗'}</span>
                    <span className={styles.reviewQ}>{q.q}</span>
                  </div>
                ))}
              </div>

              <div className={styles.resultBtns}>
                <button className={styles.replayBtn} onClick={() => {
                  setPhase('setup'); setAnswers([]); setShowConfetti(false)
                }}>
                  🔄 Try Again
                </button>
                <button className={styles.continueBtn} onClick={() => navigate('/home')}>
                  📚 Keep Learning
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}