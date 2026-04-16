import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import styles from './Navbar.module.css'

const NAV_ITEMS = [
  { label: 'Home',  icon: '⌂',  id: null,              path: '/home'  },
  { label: 'Learn', icon: '📚', id: 'concepts-section', path: '/home'  },
  { label: 'Lab',   icon: '🧪', id: 'lab-section',      path: '/home'  },
  { label: 'Games', icon: '🎮', id: 'games-section',    path: '/home'  },
  { label: 'Quiz',  icon: '⚡', id: null,               path: '/quiz'  },
  
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const { overallPercent } = useProgress()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen]       = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [scrollPct, setScrollPct]     = useState(0)
  const [activeId, setActiveId]       = useState(null)
  const [scrolled, setScrolled]       = useState(false)
  const tickRef = useRef(false)

  // ── Scroll progress + navbar shadow ──────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      if (tickRef.current) return
      tickRef.current = true
      requestAnimationFrame(() => {
        const el  = document.documentElement
        const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100
        setScrollPct(isNaN(pct) ? 0 : pct)
        setScrolled(el.scrollTop > 20)
        tickRef.current = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ── Active section detection ──────────────────────────────────────────────
  useEffect(() => {
    if (location.pathname !== '/home') { setActiveId(null); return }
    const ids = NAV_ITEMS.map(n => n.id).filter(Boolean)
    const obs = new IntersectionObserver(
      entries => {
        entries.forEach(e => { if (e.isIntersecting) setActiveId(e.target.id) })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [location.pathname])

  if (!user) return null

  const handleNav = (item) => {
  setMenuOpen(false)
  if (item.label === 'Home') {
    if (location.pathname === '/home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('/home')
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 400)
    }
    return
  }
  if (item.id) {
    if (location.pathname === '/home') {
      document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/home')
      setTimeout(() => {
        document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })
      }, 400)
    }
  } else {
    navigate(item.path)
  }
}

  const isItemActive = (item) => {
    if (item.id) return activeId === item.id
    return location.pathname === item.path && !activeId
  }

  const handleLogout = () => {
    logout(); navigate('/'); setProfileOpen(false)
  }

  return (
    <>
      {/* ── Scroll progress bar ── */}
      <div className={styles.scrollProgress}>
        <div className={styles.scrollFill} style={{ width: `${scrollPct}%` }} />
      </div>

      <nav className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}>
        {/* Animated background grid */}
        <div className={styles.navGrid} />

        {/* ── Logo ── */}
        <button className={styles.logo} onClick={() => navigate('/home')}>
          <div className={styles.logoOrb}>
            <span className={styles.logoOrbInner}>⚛</span>
            <div className={styles.logoOrbRing} />
          </div>
          <div className={styles.logoText}>
            <span className={styles.logoMain}>CvQ</span>
            <span className={styles.logoSub}>Lab</span>
          </div>
        </button>

        {/* ── Desktop nav items ── */}
        <div className={styles.navItems}>
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item)
            return (
              <button
                key={item.label}
                className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
                onClick={() => handleNav(item)}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
                {active && <span className={styles.activeGlow} />}
                {active && <span className={styles.activeLine} />}
              </button>
            )
          })}
        </div>

        {/* ── Right side ── */}
        <div className={styles.navRight}>
          {/* Progress pill */}
          <div className={styles.progressPill} title={`${overallPercent}% complete`}>
            <svg className={styles.progressRing} viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" className={styles.progressRingBg} />
              <circle
                cx="18" cy="18" r="15"
                className={styles.progressRingFill}
                strokeDasharray={`${(overallPercent / 100) * 94.2} 94.2`}
              />
            </svg>
            <span className={styles.progressPct}>{overallPercent}%</span>
          </div>

          {/* Avatar dropdown */}
          <div className={styles.avatarWrap}>
            <button
              className={styles.avatar}
              onClick={() => setProfileOpen(o => !o)}
            >
              <span>{user.avatar}</span>
              <div className={styles.avatarRing} />
            </button>

            {profileOpen && (
              <>
                <div className={styles.backdrop} onClick={() => setProfileOpen(false)} />
                <div className={styles.dropdown}>
                  <div className={styles.dropHeader}>
                    <div className={styles.dropAvatar}>{user.avatar}</div>
                    <div>
                      <p className={styles.dropName}>{user.name}</p>
                      <p className={styles.dropEmail}>{user.email}</p>
                    </div>
                  </div>
                  <div className={styles.dropDivider} />
                  <Link to="/profile" className={styles.dropItem} onClick={() => setProfileOpen(false)}>
                    <span>👤</span> View Profile
                  </Link>
                  <button className={styles.dropItem} onClick={() => { navigate('/home'); setProfileOpen(false) }}>
                    <span>🏠</span> Dashboard
                  </button>
                  <div className={styles.dropDivider} />
                  <button className={`${styles.dropItem} ${styles.dropLogout}`} onClick={handleLogout}>
                    <span>🚪</span> Log Out
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button
            className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ''}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        </div>

        {/* ── Mobile menu ── */}
        {menuOpen && (
          <div className={styles.mobileMenu}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                className={`${styles.mobileItem} ${isItemActive(item) ? styles.mobileItemActive : ''}`}
                onClick={() => handleNav(item)}
              >
                <span className={styles.mobileIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
            <div className={styles.mobileDivider} />
            <Link to="/profile" className={styles.mobileItem} onClick={() => setMenuOpen(false)}>
              <span className={styles.mobileIcon}>👤</span> Profile
            </Link>
            <button className={`${styles.mobileItem} ${styles.mobileLogout}`} onClick={handleLogout}>
              <span className={styles.mobileIcon}>🚪</span> Log Out
            </button>
          </div>
        )}
      </nav>
    </>
  )
}