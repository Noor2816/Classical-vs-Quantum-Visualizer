import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Interference.module.css";
import ProgressBar from '../components/layout/ProgressBar'

function InterferenceCanvas({ type }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = 220;
    const W = canvas.width;
    const H = canvas.height;
    const cy = H / 2;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      tRef.current += 0.04;

      ctx.beginPath();
      ctx.strokeStyle = "rgba(0,170,255,0.6)";
      ctx.lineWidth = 2;
      for (let x = 0; x < W; x++) {
        const y = cy + Math.sin((x / W) * Math.PI * 4 + tRef.current) * 35;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = "rgba(191,95,255,0.6)";
      ctx.lineWidth = 2;
      for (let x = 0; x < W; x++) {
        const phase = type === "constructive" ? 0 : Math.PI;
        const y =
          cy + Math.sin((x / W) * Math.PI * 4 + tRef.current + phase) * 35;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle =
        type === "constructive" ? "#00ffaa" : "rgba(255,100,100,0.8)";
      ctx.lineWidth = 3;
      for (let x = 0; x < W; x++) {
        const waveA = Math.sin((x / W) * Math.PI * 4 + tRef.current) * 35;
        const phase = type === "constructive" ? 0 : Math.PI;
        const waveB =
          Math.sin((x / W) * Math.PI * 4 + tRef.current + phase) * 35;
        const y = cy + (waveA + waveB) / (type === "constructive" ? 1 : 1);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = "rgba(42,42,62,0.8)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.moveTo(0, cy);
      ctx.lineTo(W, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [type]);

  return <canvas ref={canvasRef} className={styles.wave} />;
}

function AlgorithmViz() {
  const [step, setStep] = useState(0);
  const steps = [
    {
      label: "Initialize",
      desc: "Start with all qubits in superposition — all possible answers exist simultaneously.",
      states: [0.25, 0.25, 0.25, 0.25],
    },
    {
      label: "Oracle",
      desc: "The oracle marks the correct answer by flipping its phase (negative amplitude).",
      states: [0.25, 0.25, -0.25, 0.25],
    },
    {
      label: "Amplify",
      desc: "Interference amplifies the correct answer and cancels out wrong ones.",
      states: [0.05, 0.05, 0.8, 0.05],
    },
    {
      label: "Measure",
      desc: "Measurement collapses to the correct answer with high probability!",
      states: [0, 0, 1, 0],
    },
  ];

  const current = steps[step];

  return (
    <div className={styles.algoViz}>
      <div className={styles.algoSteps}>
        {steps.map((s, i) => (
          <button
            key={i}
            className={`${styles.algoStep} ${i === step ? styles.algoStepActive : ""} ${i < step ? styles.algoStepDone : ""}`}
            onClick={() => setStep(i)}
          >
            <span className={styles.algoStepNum}>{i + 1}</span>
            <span className={styles.algoStepLabel}>{s.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.algoContent}>
        <p className={styles.algoDesc}>{current.desc}</p>
        <div className={styles.algoBars}>
          {current.states.map((val, i) => (
            <div key={i} className={styles.algoBarGroup}>
              <div className={styles.algoBarWrap}>
                <div
                  className={styles.algoBar}
                  data-negative={val < 0}
                  style={{ height: `${Math.abs(val) * 100}%` }}
                />
              </div>
              <span className={styles.algoBarLabel}>
                |{i.toString(2).padStart(2, "0")}⟩
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.algoNav}>
        <button
          className={styles.algoBtn}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          ← Prev
        </button>
        <span className={styles.algoProgress}>
          {step + 1} / {steps.length}
        </span>
        <button
          className={styles.algoBtn}
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          disabled={step === steps.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default function Interference() {
  const [interferenceType, setInterferenceType] = useState("constructive");

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/entanglement" className={styles.navBack}>
          ← Entanglement
        </Link>
        <span className={styles.navTitle}>Interference</span>
        {/* ✅ CHANGED: was "/" now "/quantum-circuit" */}
        <Link to="/quantum-gates" className={styles.navNext}>
          Quantum Gates →
        </Link>
      </nav>
      <ProgressBar chapterId="interference" />
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 04</span>
        <h1 className={styles.title}>
          Inter<span className={styles.accent}>ference</span>
        </h1>
        <p className={styles.subtitle}>
          Quantum algorithms use interference to amplify correct answers and
          cancel out wrong ones — like noise-cancelling headphones for
          computation.
        </p>
      </section>

      <section className={styles.demoSection}>
        <div className={styles.demoCard}>
          <div className={styles.demoHeader}>
            <h2 className={styles.demoTitle}>Wave Interference</h2>
            <div className={styles.toggleRow}>
              <button
                className={styles.toggleBtn}
                data-active={interferenceType === "constructive"}
                onClick={() => setInterferenceType("constructive")}
              >
                Constructive
              </button>
              <button
                className={styles.toggleBtn}
                data-active={interferenceType === "destructive"}
                onClick={() => setInterferenceType("destructive")}
              >
                Destructive
              </button>
            </div>
          </div>

          <InterferenceCanvas type={interferenceType} />

          <div className={styles.legend}>
            <span className={styles.legendItem} data-type="classical">
              — Wave A
            </span>
            <span className={styles.legendItem} data-type="quantum">
              — Wave B
            </span>
            <span className={styles.legendItem} data-type={interferenceType}>
              — Result (
              {interferenceType === "constructive" ? "amplified" : "cancelled"})
            </span>
          </div>

          <div className={styles.typeExplain} data-type={interferenceType}>
            {interferenceType === "constructive"
              ? "✅ Constructive — waves in phase, amplitudes add up. Correct answers get stronger."
              : "❌ Destructive — waves out of phase, amplitudes cancel. Wrong answers disappear."}
          </div>
        </div>
      </section>

      <section className={styles.algoSection}>
        <h2 className={styles.sectionTitle}>How Grover's Algorithm Works</h2>
        <p className={styles.algoSubtitle}>
          Step through the quantum search algorithm — finds the answer in √N
          steps instead of N
        </p>
        <AlgorithmViz />
      </section>

      <section className={styles.insightSection}>
        <div className={styles.insightCard}>
          <span className={styles.insightIcon}>⚡</span>
          <div>
            <h3 className={styles.insightTitle}>
              The secret weapon of quantum computing
            </h3>
            <p className={styles.insightText}>
              Classical computers must check answers one by one. Quantum
              computers use interference to make wrong answers cancel themselves
              out — leaving only the correct answer standing tall. This is why
              Grover's algorithm searches N items in just √N steps, and Shor's
              algorithm factors numbers exponentially faster than any classical
              method.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.conceptsSection}>
        <h2 className={styles.sectionTitle}>Key Concepts</h2>
        <div className={styles.conceptsGrid}>
          {[
            {
              icon: "📈",
              title: "Constructive Interference",
              desc: "When wave amplitudes add together — the correct answer path gets reinforced and its probability increases.",
            },
            {
              icon: "📉",
              title: "Destructive Interference",
              desc: "When wave amplitudes cancel — wrong answer paths are suppressed and their probability drops to near zero.",
            },
            {
              icon: "🔍",
              title: "Grover's Algorithm",
              desc: "Uses interference to search an unsorted database of N items in √N steps — a quadratic speedup over classical.",
            },
            {
              icon: "🔢",
              title: "Shor's Algorithm",
              desc: "Factors large numbers exponentially faster using quantum Fourier transform — threatens RSA encryption.",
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

      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>
          Classical vs Quantum — Interference
        </h2>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span></span>
            <span className={styles.colClassical}>Classical Computing</span>
            <span className={styles.colQuantum}>Quantum Interference</span>
          </div>
          {[
            {
              label: "Search",
              classical: "Check one answer at a time",
              quantum: "All answers checked simultaneously",
            },
            {
              label: "Wrong answers",
              classical: "Must check and discard",
              quantum: "Cancelled by destructive interference",
            },
            {
              label: "Right answer",
              classical: "Found after N checks",
              quantum: "Amplified to near certainty",
            },
            {
              label: "Speed",
              classical: "O(N) — linear time",
              quantum: "O(√N) — quadratic speedup",
            },
            {
              label: "Example",
              classical: "Linear search",
              quantum: "Grover's Algorithm",
            },
          ].map((row, i) => (
            <div key={i} className={styles.tableRow}>
              <span className={styles.rowLabel}>{row.label}</span>
              <span className={styles.rowClassical}>{row.classical}</span>
              <span className={styles.rowQuantum}>{row.quantum}</span>
            </div>
          ))}
        </div>
      </section>
      <section className={styles.nextSection}>
        <p className={styles.nextLabel}>Up Next</p>
        <Link to="/quantum-gates" className={styles.nextCard}>
          <div>
            <h3 className={styles.nextTitle}>Quantum Gates</h3>
            <p className={styles.nextDesc}>
              Quantum gates manipulate qubits like classical logic gates — but they
          operate on superpositions and can create entanglement.
            </p>
          </div>
          <span className={styles.nextArrow}>→</span>
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        {/* ✅ CHANGED: was "04 of 04" now "04 of 06" */}
        <span>Chapter 04 of 06</span>
      </footer>
    </div>
  );
}