import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Entanglement.module.css";
import ProgressBar from '../components/layout/ProgressBar'

function ParticleCanvas({ stateA, stateB, measured, measuredSide }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;

    const drawParticle = (x, y, color, spin, collapsed, label) => {
      if (!collapsed) {
        const gradient = ctx.createRadialGradient(x, y, 10, x, y, 50);
        gradient.addColorStop(0, color + "40");
        gradient.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(x, y, 50, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 28, tRef.current * spin, tRef.current * spin + Math.PI * 1.4);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, 28, tRef.current * spin + Math.PI, tRef.current * spin + Math.PI * 2.4);
        ctx.strokeStyle = color + "40";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.fillStyle = color + "20";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.fillStyle = color;
      ctx.font = `bold 13px Space Mono, monospace`;
      ctx.textAlign = "center";
      ctx.fillText(label, x, y + 52);

      if (collapsed) {
        ctx.fillStyle = "#e8e8f0";
        ctx.font = `bold 16px Space Mono, monospace`;
        ctx.fillText(spin > 0 ? "|0⟩" : "|1⟩", x, y - 45);
      }
    };

    const drawConnection = (x1, x2, y, active) => {
      if (active) {
        const gradient = ctx.createLinearGradient(x1, y, x2, y);
        gradient.addColorStop(0, "#00aaff");
        gradient.addColorStop(0.5, "#bf5fff");
        gradient.addColorStop(1, "#00aaff");
        ctx.beginPath();
        ctx.moveTo(x1 + 30, y);
        ctx.lineTo(x2 - 30, y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.beginPath();
        ctx.moveTo(x1 + 30, y);
        ctx.lineTo(x2 - 30, y);
        ctx.strokeStyle = "rgba(42,42,62,0.8)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    const pAx = W * 0.25;
    const pBx = W * 0.75;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      tRef.current += 0.04;

      drawConnection(pAx, pBx, cy, !measured);
      drawParticle(pAx, cy, "#00aaff", stateA, measured, "Particle A");
      drawParticle(pBx, cy, "#bf5fff", stateB, measured, "Particle B");

      if (measured && measuredSide) {
        ctx.fillStyle = "rgba(0,170,255,0.05)";
        ctx.fillRect(0, 0, W / 2, H);
        ctx.fillStyle = "rgba(191,95,255,0.05)";
        ctx.fillRect(W / 2, 0, W / 2, H);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [stateA, stateB, measured, measuredSide]);

  return <canvas ref={canvasRef} className={styles.particleCanvas} />;
}

const bellStates = [
  { label: "Φ⁺", desc: "|00⟩ + |11⟩", note: "Both same — both 0 or both 1" },
  { label: "Φ⁻", desc: "|00⟩ − |11⟩", note: "Both same with phase flip" },
  { label: "Ψ⁺", desc: "|01⟩ + |10⟩", note: "Always opposite states" },
  { label: "Ψ⁻", desc: "|01⟩ − |10⟩", note: "Opposite with phase flip" },
];

export default function Entanglement() {
  const [measured, setMeasured] = useState(false);
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState(-1);
  const [measuredSide, setMeasuredSide] = useState(null);
  const [result, setResult] = useState(null);
  const [measureCount, setMeasureCount] = useState(0);

  const measure = () => {
    const outcomeA = Math.random() > 0.5 ? 1 : -1;
    const outcomeB = -outcomeA;
    setStateA(outcomeA);
    setStateB(outcomeB);
    setMeasured(true);
    setMeasuredSide("A");
    setResult({
      a: outcomeA > 0 ? "|0⟩" : "|1⟩",
      b: outcomeB > 0 ? "|0⟩" : "|1⟩",
    });
    setMeasureCount((c) => c + 1);
  };

  const reset = () => {
    setMeasured(false);
    setMeasuredSide(null);
    setResult(null);
    setStateA(1);
    setStateB(-1);
  };

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      {/* ── Nav — FIRST ── */}
      <nav className={styles.nav}>
        <Link to="/superposition" className={styles.navBack}>← Superposition</Link>
        <span className={styles.navTitle}>Entanglement</span>
        <Link to="/interference" className={styles.navNext}>Interference →</Link>
      </nav>
      <ProgressBar chapterId="entanglement" />
      {/* ── Hero ── */}
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 03</span>
        <h1 className={styles.title}>
          Entangle<span className={styles.accent}>ment</span>
        </h1>
        <p className={styles.subtitle}>
          Two particles linked by quantum mechanics — no matter how far apart,
          measuring one instantly determines the state of the other.
        </p>
      </section>

      {/* ── Interactive Demo ── */}
      <section className={styles.demoSection}>
        <div className={styles.demoCard}>
          <div className={styles.demoHeader}>
            <h2 className={styles.demoTitle}>Entangled Particle Pair</h2>
            <span className={styles.demoStatus} data-measured={measured}>
              {measured ? "Wave functions collapsed" : "Entangled • Superposition"}
            </span>
          </div>

          <ParticleCanvas
            stateA={stateA}
            stateB={stateB}
            measured={measured}
            measuredSide={measuredSide}
          />

          <div className={styles.btnRow}>
            {!measured ? (
              <button className={styles.measureBtn} onClick={measure}>
                ⚡ Measure Particle A
              </button>
            ) : (
              <button className={styles.resetBtn} onClick={reset}>
                ↺ Re-entangle Particles
              </button>
            )}
          </div>

          {result && (
            <div className={styles.resultGrid}>
              <div className={styles.resultItem} data-type="classical">
                <span className={styles.resultLabel}>Particle A</span>
                <span className={styles.resultValue}>{result.a}</span>
                <span className={styles.resultNote}>Measured directly</span>
              </div>
              <div className={styles.resultDivider}>→</div>
              <div className={styles.resultItem} data-type="quantum">
                <span className={styles.resultLabel}>Particle B</span>
                <span className={styles.resultValue}>{result.b}</span>
                <span className={styles.resultNote}>Collapsed instantly</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Einstein Quote ── */}
      <section className={styles.insightSection}>
        <div className={styles.insightCard}>
          <span className={styles.insightIcon}>🔗</span>
          <div>
            <h3 className={styles.insightTitle}>
              Einstein called it "spooky action at a distance"
            </h3>
            <p className={styles.insightText}>
              He refused to believe entanglement was real — it seemed to violate
              the speed of light. But Bell's theorem (1964) and experiments
              since have proven entanglement is real. No information travels
              between the particles — the correlation is built into the quantum
              state itself.
            </p>
          </div>
        </div>
      </section>

      {/* ── Classical vs Quantum Table — MOVED DOWN ── */}
      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>Classical vs Quantum — Entanglement</h2>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span></span>
            <span className={styles.colClassical}>Classical Correlation</span>
            <span className={styles.colQuantum}>Quantum Entanglement</span>
          </div>
          {[
            { label: "Link",     classical: "Physical connection needed",  quantum: "No physical link required" },
            { label: "Distance", classical: "Signal takes time to travel", quantum: "Instant — regardless of distance" },
            { label: "Info",     classical: "Can transmit information",    quantum: "No info transmitted (no FTL)" },
            { label: "Measured", classical: "Independent outcomes",        quantum: "Always correlated outcomes" },
            { label: "Example",  classical: "Two coins flipped separately",quantum: "Bell state |Φ⁺⟩" },
          ].map((row, i) => (
            <div key={i} className={styles.tableRow}>
              <span className={styles.rowLabel}>{row.label}</span>
              <span className={styles.rowClassical}>{row.classical}</span>
              <span className={styles.rowQuantum}>{row.quantum}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Bell States ── */}
      <section className={styles.bellSection}>
        <h2 className={styles.sectionTitle}>The 4 Bell States</h2>
        <p className={styles.bellSubtitle}>The four maximally entangled two-qubit states</p>
        <div className={styles.bellGrid}>
          {bellStates.map((s, i) => (
            <div key={i} className={styles.bellCard}>
              <span className={styles.bellLabel}>{s.label}</span>
              <span className={styles.bellDesc}>{s.desc}</span>
              <span className={styles.bellNote}>{s.note}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Key Concepts ── */}
      <section className={styles.conceptsSection}>
        <h2 className={styles.sectionTitle}>Key Concepts</h2>
        <div className={styles.conceptsGrid}>
          {[
            {
              icon: "🔗", title: "Non-local Correlation",
              desc: "Entangled particles share a quantum state — measuring one collapses both, regardless of distance.",
            },
            {
              icon: "🚫", title: "No Faster-than-light",
              desc: "While the correlation is instant, no usable information travels — so relativity is not violated.",
            },
            {
              icon: "🔐", title: "Quantum Cryptography",
              desc: "Entanglement is used in quantum key distribution — any eavesdropping collapses the state and is detectable.",
            },
            {
              icon: "💻", title: "Quantum Computing",
              desc: "Entanglement lets qubits work together exponentially — 2 entangled qubits encode 4 states simultaneously.",
            },
          ].map((c, i) => (
            <div key={i} className={styles.conceptCard}>
              <span className={styles.conceptIcon}>{c.icon}</span>
              <h3 className={styles.conceptTitle}>{c.title}</h3>
              <p className={styles.conceptDesc}>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Next Section ── */}
      <section className={styles.nextSection}>
        <p className={styles.nextLabel}>Up Next</p>
        <Link to="/interference" className={styles.nextCard}>
          <div>
            <h3 className={styles.nextTitle}>Interference</h3>
            <p className={styles.nextDesc}>
              How quantum algorithms amplify correct answers and cancel wrong ones.
            </p>
          </div>
          <span className={styles.nextArrow}>→</span>
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Chapter 03 of 08</span>
      </footer>
    </div>
  );
}