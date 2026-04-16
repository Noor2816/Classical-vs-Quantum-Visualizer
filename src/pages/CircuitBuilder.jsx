import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './CircuitBuilder.module.css'

const GATES = [
  { id: 'H', label: 'H', name: 'Hadamard', desc: 'Superposition', color: '#00aaff' },
  { id: 'X', label: 'X', name: 'Pauli-X', desc: 'Bit Flip (NOT)', color: '#bf5fff' },
  { id: 'Y', label: 'Y', name: 'Pauli-Y', desc: 'Bit+Phase Flip', color: '#ff9500' },
  { id: 'Z', label: 'Z', name: 'Pauli-Z', desc: 'Phase Flip', color: '#00ffaa' },
  { id: 'M', label: '⚡', name: 'Measure', desc: 'Collapse qubit', color: '#ff4466' },
]

function applyGate(state, gate) {
  switch (gate) {
    case 'H':
      if (state === '0') return 'superposition'
      if (state === '1') return 'superposition-'
      return '0'
    case 'X':
      if (state === '0') return '1'
      if (state === '1') return '0'
      if (state === 'superposition') return 'superposition'
      return state
    case 'Y':
      if (state === '0') return '1'
      if (state === '1') return '0'
      return 'superposition'
    case 'Z':
      if (state === 'superposition') return 'superposition-'
      if (state === 'superposition-') return 'superposition'
      return state
    case 'M':
      if (state === 'superposition' || state === 'superposition-')
        return Math.random() > 0.5 ? '0' : '1'
      return state
    default:
      return state
  }
}

function stateLabel(state) {
  if (state === 'superposition') return '|+⟩'
  if (state === 'superposition-') return '|−⟩'
  return `|${state}⟩`
}

function stateColor(state) {
  if (state === '0') return '#00aaff'
  if (state === '1') return '#bf5fff'
  if (state === 'superposition') return '#00ffaa'
  if (state === 'superposition-') return '#ff9500'
  return '#e8e8f0'
}

function QubitWire({ index, gates, onDrop, onRemove, state }) {
  const handleDragOver = (e) => e.preventDefault()

  const handleDrop = (e, slot) => {
    const gateId = e.dataTransfer.getData('gate')
    if (gateId) onDrop(index, slot, gateId)
  }

  return (
    <div className={styles.wire}>
      <div className={styles.wireLabel}>
        <span className={styles.qubitLabel}>q{index}</span>
        <span className={styles.qubitInit}>|0⟩</span>
      </div>

      <div className={styles.wireLine}>
        <div className={styles.lineBar} />
        {Array.from({ length: 6 }).map((_, slot) => (
          <div
            key={slot}
            className={styles.gateSlot}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, slot)}
          >
            {gates[slot] ? (
              <div
                className={styles.placedGate}
                style={{ background: GATES.find(g => g.id === gates[slot])?.color + '22', borderColor: GATES.find(g => g.id === gates[slot])?.color }}
                onClick={() => onRemove(index, slot)}
                title="Click to remove"
              >
                <span style={{ color: GATES.find(g => g.id === gates[slot])?.color }}>
                  {GATES.find(g => g.id === gates[slot])?.label}
                </span>
              </div>
            ) : (
              <div className={styles.emptySlot}>+</div>
            )}
          </div>
        ))}
      </div>

      <div className={styles.wireState}>
        <span className={styles.stateOutput} style={{ color: stateColor(state), borderColor: stateColor(state) + '44' }}>
          {stateLabel(state)}
        </span>
      </div>
    </div>
  )
}

function computeStates(gateRows) {
  return gateRows.map(gates => {
    let state = '0'
    for (let slot = 0; slot < 6; slot++) {
      if (gates[slot]) state = applyGate(state, gates[slot])
    }
    return state
  })
}

export default function QuantumCircuit() {
  const [gateRows, setGateRows] = useState([
    Array(6).fill(null),
    Array(6).fill(null),
  ])
  const [dragging, setDragging] = useState(null)

  const handleDrop = (wireIdx, slot, gateId) => {
    setGateRows(prev => {
      const next = prev.map(row => [...row])
      next[wireIdx][slot] = gateId
      return next
    })
  }

  const handleRemove = (wireIdx, slot) => {
    setGateRows(prev => {
      const next = prev.map(row => [...row])
      next[wireIdx][slot] = null
      return next
    })
  }

  const reset = () => setGateRows([Array(6).fill(null), Array(6).fill(null)])

  const states = computeStates(gateRows)

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        {/* ✅ CHANGED: was "/" now "/interference" */}
        <Link to="/home" className={styles.navBack}>← Home</Link>
        <span className={styles.navTitle}>Game 01 of 03</span>
        <Link to="/schrodingers-box" className={styles.navNext}>Schrödinger's Box →</Link>
      </nav>

      <section className={styles.hero}>
        <span className={styles.eyebrow}>🎮 Interactive Game</span>
        <h1 className={styles.title}>Circuit <span className={styles.accent}>Builder</span></h1>
        <p className={styles.subtitle}>
          Drag quantum gates onto the qubit wires and see how they transform qubit states in real time.
        </p>
      </section>

      <section className={styles.builderSection}>
        <div className={styles.palette}>
          <h3 className={styles.paletteTitle}>Gates — drag onto wire</h3>
          <div className={styles.gateList}>
            {GATES.map(gate => (
              <div
                key={gate.id}
                className={styles.gateCard}
                draggable
                onDragStart={e => {
                  e.dataTransfer.setData('gate', gate.id)
                  setDragging(gate.id)
                }}
                onDragEnd={() => setDragging(null)}
                style={{ borderColor: gate.color + '66' }}
              >
                <span className={styles.gateSymbol} style={{ color: gate.color }}>{gate.label}</span>
                <div className={styles.gateInfo}>
                  <span className={styles.gateName}>{gate.name}</span>
                  <span className={styles.gateDesc}>{gate.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.circuit}>
          <div className={styles.circuitHeader}>
            <h3 className={styles.circuitTitle}>Circuit</h3>
            <button className={styles.resetBtn} onClick={reset}>↺ Reset</button>
          </div>

          <div className={styles.circuitBoard}>
            {gateRows.map((gates, i) => (
              <QubitWire
                key={i}
                index={i}
                gates={gates}
                onDrop={handleDrop}
                onRemove={handleRemove}
                state={states[i]}
              />
            ))}
          </div>

          <div className={styles.slotLabels}>
            <div className={styles.slotLabelSpacer} />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.slotLabel}>t{i + 1}</div>
            ))}
            <div className={styles.slotLabelEnd} />
          </div>
        </div>
      </section>

      <section className={styles.summarySection}>
        <h2 className={styles.sectionTitle}>Output States</h2>
        <div className={styles.summaryGrid}>
          {states.map((state, i) => (
            <div key={i} className={styles.summaryCard} style={{ borderColor: stateColor(state) + '44' }}>
              <span className={styles.summaryQubit}>Qubit q{i}</span>
              <span className={styles.summaryState} style={{ color: stateColor(state) }}>{stateLabel(state)}</span>
              <span className={styles.summaryDesc}>
                {state === 'superposition' ? '50% |0⟩ + 50% |1⟩' :
                 state === 'superposition-' ? '50% |0⟩ − 50% |1⟩' :
                 state === '0' ? 'Definite |0⟩' : 'Definite |1⟩'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.referenceSection}>
        <h2 className={styles.sectionTitle}>Gate Reference</h2>
        <div className={styles.referenceGrid}>
          {[
            { gate: 'H', effect: '|0⟩ → |+⟩', desc: 'Creates equal superposition of |0⟩ and |1⟩' },
            { gate: 'X', effect: '|0⟩ → |1⟩', desc: 'Flips the qubit — quantum NOT gate' },
            { gate: 'Y', effect: '|0⟩ → i|1⟩', desc: 'Bit and phase flip combined' },
            { gate: 'Z', effect: '|+⟩ → |−⟩', desc: 'Flips the phase, leaves |0⟩/|1⟩ unchanged' },
            { gate: '⚡', effect: '|+⟩ → |0⟩ or |1⟩', desc: 'Collapses superposition to a definite state' },
          ].map((r, i) => (
            <div key={i} className={styles.referenceCard}>
              <span className={styles.refGate} style={{ color: GATES.find(g => g.label === r.gate || g.id === r.gate)?.color }}>
                {r.gate}
              </span>
              <span className={styles.refEffect}>{r.effect}</span>
              <span className={styles.refDesc}>{r.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Game 01 of 02</span>
      </footer>
    </div>
  )
}