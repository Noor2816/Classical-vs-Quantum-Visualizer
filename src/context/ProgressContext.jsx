import { createContext, useContext, useState } from 'react'

const ProgressContext = createContext(null)

export const CHAPTERS = [
  { id: 'bits-vs-qubits',    title: 'Bits vs Qubits',    num: '01', path: '/bits-vs-qubits' },
  { id: 'superposition',     title: 'Superposition',     num: '02', path: '/superposition' },
  { id: 'entanglement',      title: 'Entanglement',      num: '03', path: '/entanglement' },
  { id: 'interference',      title: 'Interference',      num: '04', path: '/interference' },
  { id: 'quantum-gates',     title: 'Quantum Gates',     num: '05', path: '/quantum-gates' },
  { id: 'quantum-tunneling', title: 'Quantum Tunneling', num: '06', path: '/quantum-tunneling' },
]

export const GAMES = [
  { id: 'quantum-circuit',    title: 'Circuit Builder' },
  { id: 'schrodingers-box',   title: "Schrödinger's Box" },
  { id: 'quantum-playground', title: 'Quantum Playground' },
  { id: 'quantum-lab',        title: 'Quantum Lab' },
]

const EMPTY = {
  completedChapters: [],
  visitedChapters: [],
  gameScores: {},
  totalTimeSpent: 0,
  lastVisited: null,
}

function load() {
  try {
    const s = localStorage.getItem('qprogress')
    return s ? JSON.parse(s) : { ...EMPTY }
  } catch { return { ...EMPTY } }
}

function persist(data) {
  localStorage.setItem('qprogress', JSON.stringify(data))
}

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(load)

  const markChapterVisited = (chapterId) => {
    setProgress(prev => {
      if (prev.visitedChapters.includes(chapterId)) return prev
      const next = {
        ...prev,
        visitedChapters: [...prev.visitedChapters, chapterId],
        lastVisited: chapterId,
      }
      persist(next)
      return next
    })
  }

  const markChapterComplete = (chapterId) => {
    setProgress(prev => {
      if (prev.completedChapters.includes(chapterId)) return prev
      const next = {
        ...prev,
        completedChapters: [...prev.completedChapters, chapterId],
        visitedChapters: prev.visitedChapters.includes(chapterId)
          ? prev.visitedChapters
          : [...prev.visitedChapters, chapterId],
      }
      persist(next)
      return next
    })
  }

  // ✅ Fixed — uses functional update so score is never stale
  const saveGameScore = (gameId, score) => {
    setProgress(prev => {
      const prevScore = prev.gameScores[gameId] || 0
      if (score <= prevScore) return prev
      const next = {
        ...prev,
        gameScores: { ...prev.gameScores, [gameId]: score },
      }
      persist(next)
      return next
    })
  }

  const resetProgress = () => {
    const fresh = { ...EMPTY }
    persist(fresh)
    setProgress(fresh)
  }

  // visited = overall learning progress (changes as you read chapters)
  const overallPercent = Math.round(
    (progress.visitedChapters.length / CHAPTERS.length) * 100
  )

  return (
    <ProgressContext.Provider value={{
      progress,
      markChapterVisited,
      markChapterComplete,
      saveGameScore,
      resetProgress,
      overallPercent,
      CHAPTERS,
      GAMES,
    }}>
      {children}
    </ProgressContext.Provider>
  )
}

export const useProgress = () => useContext(ProgressContext)