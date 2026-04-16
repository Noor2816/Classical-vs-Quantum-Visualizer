import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('quser')
    return saved ? JSON.parse(saved) : null
  })

  const login = (name, email) => {
    const u = { name, email, avatar: name[0].toUpperCase(), joinedAt: Date.now() }
    localStorage.setItem('quser', JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem('quser')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)