import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProgress, CHAPTERS } from '../context/ProgressContext'
import styles from './Profile.module.css'

export default function Profile() {
  const { user, logout } = useAuth()
  const { progress, overallPercent, resetProgress } = useProgress()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }
  const handleReset = () => {
    if (window.confirm('Reset all progress? This cannot be undone.')) resetProgress()
  }

  const joinDate = user?.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Today'

  return (
    <div className={styles.page}>
      <div className={styles.grid} />

      <nav className={styles.nav}>
        <Link to="/home" className={styles.navBack}>← Home</Link>
        <span className={styles.navTitle}>Profile</span>
        <button className={styles.logoutBtn} onClick={handleLogout}>Log Out</button>
      </nav>

      <div className={styles.content}>
        {/* ── Avatar Card ── */}
        <div className={styles.profileCard}>
          <div className={styles.avatar}>{user?.avatar}</div>
          <h1 className={styles.name}>{user?.name}</h1>
          <p className={styles.email}>{user?.email}</p>
          <p className={styles.joinDate}>Member since {joinDate}</p>
          <div className={styles.bigProgress}>
            <div className={styles.bigProgressTrack}>
              <div className={styles.bigProgressFill} style={{ width: `${overallPercent}%` }} />
            </div>
            <span className={styles.bigProgressLabel}>{overallPercent}% of course complete</span>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className={styles.statsRow}>
          {[
            { icon: '📚', num: progress.visitedChapters.length, label: 'Chapters Visited', color: '#00aaff' },
            { icon: '✅', num: progress.completedChapters.length, label: 'Chapters Done', color: '#00ff88' },
            { icon: '🎮', num: Object.keys(progress.gameScores).length, label: 'Games Played', color: '#bf5fff' },
            { icon: '⭐', num: Object.values(progress.gameScores).reduce((a, b) => a + b, 0), label: 'Total Score', color: '#ff9500' },
          ].map((s, i) => (
            <div key={i} className={styles.statCard}>
              <span className={styles.statIcon}>{s.icon}</span>
              <span className={styles.statNum} style={{ color: s.color }}>{s.num}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* ── Chapter Progress ── */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>📚 Chapter Progress</h2>
          <div className={styles.chapterList}>
            {CHAPTERS.map(c => {
              const done = progress.completedChapters.includes(c.id)
              const visited = progress.visitedChapters.includes(c.id)
              return (
                <Link key={c.id} to={c.path} className={styles.chapterRow}>
                  <span className={styles.chapterNum}>{c.num}</span>
                  <span className={styles.chapterTitle}>{c.title}</span>
                  <span className={styles.chapterStatus}
                    data-state={done ? 'done' : visited ? 'visited' : 'idle'}>
                    {done ? '✓ Complete' : visited ? '○ Visited' : '· Not started'}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        

        {/* ── Danger Zone ── */}
        <div className={styles.dangerZone}>
          <h3 className={styles.dangerTitle}>⚠️ Danger Zone</h3>
          <p className={styles.dangerText}>Reset all progress and start from scratch.</p>
          <button className={styles.resetBtn} onClick={handleReset}>Reset All Progress</button>
        </div>
      </div>
    </div>
  )
}