import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Home from './pages/Home'
import Profile from './pages/Profile'
import BitsVsQubits from './pages/BitsVsQubits'
import Superposition from './pages/Superposition'
import Entanglement from './pages/Entanglement'
import Interference from './pages/Interference'
import QuantumCircuit from './pages/CircuitBuilder'
import SchrodingersBox from './pages/SchrodingerBox'
import QuantumGates from './pages/QuantumGates'
import QuantumTunneling from './pages/Tunneling'
import QuantumLab from './pages/QuantumLab'
import QuantumPlayground from './pages/QuantumPlayground'
import Quiz from './pages/Quiz'

// inside routes, add:
import './styles/globals.css'

function Protected({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function PublicOnly({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/home" replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* "/" → Landing page ALWAYS */}
        <Route path="/"      element={<PublicOnly><Landing /></PublicOnly>} />
        <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />

        <Route path="/home"    element={<Protected><Home /></Protected>} />
        <Route path="/profile" element={<Protected><Profile /></Protected>} />
        <Route path="/bits-vs-qubits"     element={<Protected><BitsVsQubits /></Protected>} />
        <Route path="/superposition"      element={<Protected><Superposition /></Protected>} />
        <Route path="/entanglement"       element={<Protected><Entanglement /></Protected>} />
        <Route path="/interference"       element={<Protected><Interference /></Protected>} />
        <Route path="/quantum-circuit"    element={<Protected><QuantumCircuit /></Protected>} />
        <Route path="/schrodingers-box"   element={<Protected><SchrodingersBox /></Protected>} />
        <Route path="/quantum-gates"      element={<Protected><QuantumGates /></Protected>} />
        <Route path="/quantum-tunneling"  element={<Protected><QuantumTunneling /></Protected>} />
        <Route path="/quantum-lab"        element={<Protected><QuantumLab /></Protected>} />
        <Route path="/quantum-playground" element={<Protected><QuantumPlayground /></Protected>} />
        <Route path="/quiz" element={<Protected><Quiz /></Protected>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}