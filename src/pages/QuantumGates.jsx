import { useState } from "react";
import { Link } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sphere, Line, Html } from "@react-three/drei";
import * as THREE from "three";
import styles from "./QuantumGates.module.css";
import ProgressBar from '../components/layout/ProgressBar'

const GATES = [
  {
    id: "H",
    name: "Hadamard",
    symbol: "H",
    color: "#00aaff",
    desc: "Creates superposition. Turns |0⟩ into equal mix of |0⟩ and |1⟩.",
    matrix: [
      ["1/√2", "1/√2"],
      ["1/√2", "-1/√2"],
    ],
    inputState: "|0⟩",
    outputState: "|+⟩",
    effect: "superposition",
    uses: "Used at the start of almost every quantum algorithm to create superposition.",
  },
  {
    id: "X",
    name: "Pauli-X",
    symbol: "X",
    color: "#bf5fff",
    desc: "Quantum NOT gate. Flips |0⟩ to |1⟩ and vice versa.",
    matrix: [
      ["0", "1"],
      ["1", "0"],
    ],
    inputState: "|0⟩",
    outputState: "|1⟩",
    effect: "flip",
    uses: "Used to flip qubit states, like a classical NOT gate.",
  },
  {
    id: "Y",
    name: "Pauli-Y",
    symbol: "Y",
    color: "#ff9500",
    desc: "Combines bit flip and phase flip with imaginary unit.",
    matrix: [
      ["0", "-i"],
      ["i", "0"],
    ],
    inputState: "|0⟩",
    outputState: "i|1⟩",
    effect: "flip",
    uses: "Used in error correction and quantum simulations.",
  },
  {
    id: "Z",
    name: "Pauli-Z",
    symbol: "Z",
    color: "#00ffaa",
    desc: "Phase flip. Leaves |0⟩ unchanged but flips the sign of |1⟩.",
    matrix: [
      ["1", "0"],
      ["0", "-1"],
    ],
    inputState: "|+⟩",
    outputState: "|−⟩",
    effect: "phase",
    uses: "Used to flip the phase of a qubit in superposition.",
  },
  {
    id: "S",
    name: "S Gate",
    symbol: "S",
    color: "#ff4466",
    desc: "Phase gate. Rotates the phase by 90° (π/2).",
    matrix: [
      ["1", "0"],
      ["0", "i"],
    ],
    inputState: "|+⟩",
    outputState: "|i⟩",
    effect: "phase",
    uses: "Used in quantum Fourier transform and phase estimation.",
  },
  {
    id: "T",
    name: "T Gate",
    symbol: "T",
    color: "#ffdd00",
    desc: "π/8 gate. Rotates phase by 45° — essential for universal quantum computing.",
    matrix: [
      ["1", "0"],
      ["0", "e^(iπ/4)"],
    ],
    inputState: "|+⟩",
    outputState: "rotated",
    effect: "phase",
    uses: "One of the gates needed for universal quantum computation.",
  },
  {
    id: "CNOT",
    name: "CNOT",
    symbol: "⊕",
    color: "#ff6b6b",
    desc: "Controlled-NOT. Flips target qubit only if control qubit is |1⟩.",
    matrix: [
      ["1", "0", "0", "0"],
      ["0", "1", "0", "0"],
      ["0", "0", "0", "1"],
      ["0", "0", "1", "0"],
    ],
    inputState: "|10⟩",
    outputState: "|11⟩",
    effect: "entangle",
    uses: "Essential for creating entanglement between qubits.",
    twoQubit: true,
  },
];

function BlochSphereViz({ effect }) {
  const getVectorPos = () => {
    switch (effect) {
      case "superposition":
        return [1, 0, 0];
      case "flip":
        return [0, -1, 0];
      case "phase":
        return [-1, 0, 0];
      default:
        return [0, 1, 0];
    }
  };
  const [vx, vy, vz] = getVectorPos();

  const equatorPoints = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
  });
  const meridianPoints = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#00aaff" />
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial
          color="#12121a"
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </Sphere>
      <Sphere args={[1, 16, 16]}>
        <meshStandardMaterial
          color="#2a2a4e"
          transparent
          opacity={0.25}
          wireframe
        />
      </Sphere>
      <Line
        points={[new THREE.Vector3(0, -1.4, 0), new THREE.Vector3(0, 1.4, 0)]}
        color="#2a2a6e"
        lineWidth={1}
      />
      <Line
        points={[new THREE.Vector3(-1.4, 0, 0), new THREE.Vector3(1.4, 0, 0)]}
        color="#2a2a6e"
        lineWidth={1}
      />
      <Line points={equatorPoints} color="#2a2a6e" lineWidth={1} />
      <Line points={meridianPoints} color="#2a2a6e" lineWidth={1} />
      {/* Initial vector |0⟩ */}
      <line>
        <bufferGeometry
          setFromPoints={[
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 1, 0),
          ]}
        />
        <lineBasicMaterial color="#444466" />
      </line>
      <mesh position={[0, 1, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#444466" />
      </mesh>
      {/* Output vector */}
      <line>
        <bufferGeometry
          setFromPoints={[
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(vx, vy, vz),
          ]}
        />
        <lineBasicMaterial color="#bf5fff" />
      </line>
      <mesh position={[vx, vy, vz]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#bf5fff"
          emissive="#bf5fff"
          emissiveIntensity={1}
        />
      </mesh>
      <Html position={[0, 1.5, 0]} center>
        <span
          style={{
            color: "#7a7a9a",
            fontSize: "10px",
            fontFamily: "Space Mono",
          }}
        >
          |0⟩
        </span>
      </Html>
      <Html position={[0, -1.5, 0]} center>
        <span
          style={{
            color: "#7a7a9a",
            fontSize: "10px",
            fontFamily: "Space Mono",
          }}
        >
          |1⟩
        </span>
      </Html>
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1} />
    </>
  );
}

export default function QuantumGates() {
  const [selected, setSelected] = useState(GATES[0]);

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/interference" className={styles.navBack}>
          ← Interference
        </Link>
        <span className={styles.navTitle}>Quantum Gates</span>
        <Link to="/quantum-tunneling" className={styles.navNext}>
          Quantum Tunneling →
        </Link>
      </nav>
      <ProgressBar chapterId="quantum-gates" />
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Chapter 05</span>
        <h1 className={styles.title}>
          Quantum <span className={styles.accent}>Gates</span>
        </h1>
        <p className={styles.subtitle}>
          Quantum gates manipulate qubits like classical logic gates — but they
          operate on superpositions and can create entanglement.
        </p>
      </section>

      <section className={styles.mainSection}>
        {/* Gate Selector */}
        <div className={styles.gateSelector}>
          <h3 className={styles.selectorTitle}>Select a Gate</h3>
          <div className={styles.gateGrid}>
            {GATES.map((gate) => (
              <button
                key={gate.id}
                className={`${styles.gatePill} ${selected.id === gate.id ? styles.gatePillActive : ""}`}
                style={
                  selected.id === gate.id
                    ? { borderColor: gate.color, background: gate.color + "15" }
                    : {}
                }
                onClick={() => setSelected(gate)}
              >
                <span
                  className={styles.gatePillSymbol}
                  style={{ color: gate.color }}
                >
                  {gate.symbol}
                </span>
                <span className={styles.gatePillName}>{gate.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Gate Detail */}
        <div className={styles.gateDetail}>
          {/* Header */}
          <div
            className={styles.detailHeader}
            style={{ borderTopColor: selected.color }}
          >
            <div className={styles.detailTitleRow}>
              <span
                className={styles.detailSymbol}
                style={{ color: selected.color }}
              >
                {selected.symbol}
              </span>
              <div>
                <h2 className={styles.detailName}>{selected.name} Gate</h2>
                <p className={styles.detailDesc}>{selected.desc}</p>
              </div>
            </div>
          </div>

          {/* Transform */}
          <div className={styles.transformRow}>
            <div className={styles.transformState}>
              <span className={styles.transformLabel}>Input</span>
              <span
                className={styles.transformValue}
                style={{ color: "#00aaff" }}
              >
                {selected.inputState}
              </span>
            </div>
            <div
              className={styles.transformArrow}
              style={{ color: selected.color }}
            >
              <span
                className={styles.gateBox}
                style={{ borderColor: selected.color, color: selected.color }}
              >
                {selected.symbol}
              </span>
              <span>→</span>
            </div>
            <div className={styles.transformState}>
              <span className={styles.transformLabel}>Output</span>
              <span
                className={styles.transformValue}
                style={{ color: selected.color }}
              >
                {selected.outputState}
              </span>
            </div>
          </div>

          {/* Matrix + Bloch */}
          <div className={styles.matrixBlochRow}>
            <div className={styles.matrixSection}>
              <h4 className={styles.subTitle}>Matrix</h4>
              <div className={styles.matrix}>
                <span className={styles.matrixBracket}>[</span>
                <div
                  className={styles.matrixGrid}
                  style={{
                    gridTemplateColumns: selected.twoQubit
                      ? "repeat(4,1fr)"
                      : "repeat(2,1fr)",
                  }}
                >
                  {selected.matrix.flat().map((val, i) => (
                    <span
                      key={i}
                      className={styles.matrixCell}
                      style={{
                        color:
                          val === "0"
                            ? "var(--color-text-muted)"
                            : selected.color,
                      }}
                    >
                      {val}
                    </span>
                  ))}
                </div>
                <span className={styles.matrixBracket}>]</span>
              </div>
            </div>

            {!selected.twoQubit && (
              <div className={styles.blochSection}>
                <h4 className={styles.subTitle}>Bloch Sphere</h4>
                <div className={styles.blochWrap}>
                  <Canvas camera={{ position: [2.2, 1.2, 2.2], fov: 45 }}>
                    <BlochSphereViz effect={selected.effect} />
                  </Canvas>
                  <p className={styles.blochNote}>
                    Gray = |0⟩ input • Purple = output
                  </p>
                </div>
              </div>
            )}

            {selected.twoQubit && (
              <div className={styles.cnotSection}>
                <h4 className={styles.subTitle}>Circuit Symbol</h4>
                <div className={styles.cnotViz}>
                  <div className={styles.cnotWire}>
                    <span className={styles.cnotLabel}>control</span>
                    <div className={styles.cnotLine} />
                    <div className={styles.cnotDot} />
                    <div className={styles.cnotLine} />
                  </div>
                  <div className={styles.cnotWire}>
                    <span className={styles.cnotLabel}>target</span>
                    <div className={styles.cnotLine} />
                    <div className={styles.cnotPlus}>⊕</div>
                    <div className={styles.cnotLine} />
                  </div>
                  <div className={styles.cnotConnector} />
                </div>
              </div>
            )}
          </div>

          {/* Use case */}
          <div className={styles.useCase}>
            <span className={styles.useCaseIcon}>💡</span>
            <p className={styles.useCaseText}>{selected.uses}</p>
          </div>
        </div>
      </section>

      {/* All gates quick reference */}
      <section className={styles.refSection}>
        <h2 className={styles.sectionTitle}>Quick Reference</h2>
        <div className={styles.refTable}>
          <div className={styles.refHeader}>
            <span>Gate</span>
            <span>Name</span>
            <span>Effect</span>
            <span>Input → Output</span>
          </div>
          {GATES.map((g) => (
            <div
              key={g.id}
              className={styles.refRow}
              onClick={() => setSelected(g)}
            >
              <span className={styles.refSymbol} style={{ color: g.color }}>
                {g.symbol}
              </span>
              <span className={styles.refName}>{g.name}</span>
              <span className={styles.refEffect}>{g.desc.split(".")[0]}</span>
              <span className={styles.refTransform} style={{ color: g.color }}>
                {g.inputState} → {g.outputState}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className={styles.tableSection}>
        <h2 className={styles.sectionTitle}>Classical vs Quantum — Gates</h2>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span></span>
            <span className={styles.colClassical}>Classical Logic Gates</span>
            <span className={styles.colQuantum}>Quantum Gates</span>
          </div>
          {[
            {
              label: "Input",
              classical: "Definite 0 or 1",
              quantum: "Superposition of 0 and 1",
            },
            {
              label: "Reversible",
              classical: "No (AND, OR lose info)",
              quantum: "Yes — always reversible",
            },
            {
              label: "Operations",
              classical: "AND, OR, NOT, XOR",
              quantum: "H, X, Y, Z, CNOT, T, S",
            },
            {
              label: "Output",
              classical: "Single definite bit",
              quantum: "Transformed qubit state",
            },
            {
              label: "Entanglement",
              classical: "Not possible",
              quantum: "CNOT creates entanglement",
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
        <Link to="/quantum-tunneling" className={styles.nextCard}>
          <div>
            <h3 className={styles.nextTitle}>Quantum Tunneling</h3>
            <p className={styles.nextDesc}>
              How particles pass through walls — the magic behind transistors
              and nuclear fusion.
            </p>
          </div>
          <span className={styles.nextArrow}>→</span>
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>Classical vs Quantum</span>
        <span className={styles.footerDot} />
        <span>Chapter 05 of 06</span>
      </footer>
    </div>
  );
}