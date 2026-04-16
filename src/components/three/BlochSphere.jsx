import { useRef, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Line } from '@react-three/drei'
import * as THREE from 'three'

// ── State vector arrow ────────────────────────────────────────────────────────
function StateVector({ theta, phi, color = '#00f7ff' }) {
  const ref = useRef()
  const x = Math.sin(theta) * Math.cos(phi)
  const y = Math.cos(theta)
  const z = Math.sin(theta) * Math.sin(phi)

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.3
  })

  const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, z)]

  return (
    <group ref={ref}>
      <Line points={points} color={color} lineWidth={3} />
      <mesh position={[x, y, z]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[x * 0.98, y * 0.98, z * 0.98]}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

// ── Equatorial & Meridian rings ───────────────────────────────────────────────
function EquatorialRing({ color = '#b92b27', opacity = 0.6 }) { // Added a punchy warm contrast
  const points = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
  })
  return <Line points={points} color="#ff007f" lineWidth={1.5} transparent opacity={opacity} />
}

function MeridianRing({ rotY = 0, color = '#00f7ff', opacity = 0.4 }) {
  const points = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a), Math.sin(a), 0)
  })
  return (
    <group rotation={[0, rotY, 0]}>
      <Line points={points} color={color} lineWidth={1} transparent opacity={opacity} />
    </group>
  )
}

// ── Orbiting qubit particles ──────────────────────────────────────────────────
function OrbitingQubits({ count = 8 }) {
  const groupRef = useRef()
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.35
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1
    }
  })
  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => {
        const angle  = (i / count) * Math.PI * 2
        const radius = 1.55 + (i % 2) * 0.2
        const y      = Math.sin(angle * 0.7) * 0.3
        // Vibrant neon palette without relying on dark contrast
        const colors = ['#00f7ff', '#ff007f', '#b026ff', '#4361ee']
        return (
          <mesh key={i} position={[
            Math.cos(angle) * radius, y, Math.sin(angle) * radius
          ]}>
            <sphereGeometry args={[0.04 + (i % 3) * 0.015, 16, 16]} />
            <meshBasicMaterial color={colors[i % colors.length]} />
          </mesh>
        )
      })}
    </group>
  )
}

// ── Glow ring ─────────────────────────────────────────────────────────────────
function GlowRing() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.1
      ref.current.rotation.x = state.clock.elapsedTime * 0.05
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.0) * 0.02
      ref.current.scale.set(s, s, s)
    }
  })
  const points = Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0)
  })
  return (
    <group ref={ref} rotation={[Math.PI / 3, 0, 0]}>
      <Line points={points} color="#b026ff" lineWidth={2} transparent opacity={0.6} />
    </group>
  )
}

// ── Main Bloch sphere mesh (Realistic Physical Glass) ─────────────────────────
function BlochMesh({ isHovered }) {
  const meshRef = useRef()
  const wireRef = useRef()

  useFrame((state, dt) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += dt * (isHovered ? 0.15 : 0.4)
    }
  })

  return (
    <group>
      {/* REALISTIC GLASS SHADER - Tinted deep violet instead of black */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color="#5a189a" 
          transmission={0.9}     
          opacity={1}
          metalness={0.2}
          roughness={0.05}       
          ior={1.4}              
          thickness={0.8}        
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
      <mesh ref={wireRef}>
        <sphereGeometry args={[0.999, 24, 24]} />
        <meshBasicMaterial
          color="#00f7ff"
          transparent
          opacity={0.2}
          wireframe
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial color="#00f7ff" />
      </mesh>
      <mesh position={[0, -1.25, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial color="#ff007f" />
      </mesh>
    </group>
  )
}

// ── Full scene ────────────────────────────────────────────────────────────────
function Scene({ theta, phi, interactive }) {
  const [hovered, setHovered] = useState(false)

  return (
    <>
      <ambientLight intensity={0.8} color="#b026ff" />
      <directionalLight position={[5, 5, 5]} intensity={2.5} color="#4361ee" />
      <pointLight position={[-3, -2, -3]} intensity={3.5} color="#00f7ff" distance={10} />

      <BlochMesh isHovered={hovered} />
      <EquatorialRing />
      <MeridianRing rotY={0} />
      <MeridianRing rotY={Math.PI / 2} />
      <StateVector theta={theta} phi={phi} color="#00f7ff" />
      <GlowRing />
      <OrbitingQubits count={8} />

      <Line points={[new THREE.Vector3(0,-1.4,0), new THREE.Vector3(0,1.4,0)]}
        color="#ff007f" lineWidth={1} transparent opacity={0.6} />
      <Line points={[new THREE.Vector3(-1.4,0,0), new THREE.Vector3(1.4,0,0)]}
        color="#00f7ff" lineWidth={1} transparent opacity={0.5} />

      {interactive && <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.5} />}
    </>
  )
}

// ── Exported component ────────────────────────────────────────────────────────
export default function BlochSphere({
  size    = 320,
  animate = true,
  interactive = true,
  className = '',
  style = {},
}) {
  const [theta, setTheta] = useState(Math.PI / 4)
  const [phi, setPhi]     = useState(0)

  useEffect(() => {
    if (!animate) return
    let af
    const tick = () => {
      setTheta(t => {
        const n = t + 0.004
        return n > Math.PI ? 0.1 : n
      })
      setPhi(p => p + 0.006)
      af = requestAnimationFrame(tick)
    }
    af = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(af)
  }, [animate])

  return (
    <div
      className={className}
      style={{
        width: size, height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        position: 'relative',
        // NO BLACK: Vibrant Violet -> Indigo -> Deep Blue gradient
        background: 'linear-gradient(145deg, #480ca8 0%, #3f37c9 45%, #0077b6 100%)',
        boxShadow: '0 10px 40px rgba(63, 55, 201, 0.6), inset 0 0 40px rgba(72, 12, 168, 0.4)',
        ...style,
      }}
    >
      <div style={{
        position: 'absolute', inset: -20,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,247,255,0.2) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 1,
      }} />
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 42 }}
        style={{ background: 'transparent' }}
        gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <Suspense fallback={null}>
          <Scene theta={theta} phi={phi} interactive={interactive} />
        </Suspense>
      </Canvas>
    </div>
  )
}