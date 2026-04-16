import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProgress, CHAPTERS } from '../../context/ProgressContext'
import styles from './ProgressBar.module.css'

export default function ProgressBar({ chapterId }) {
  const { progress, markChapterVisited, markChapterComplete, overallPercent } = useProgress()
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    if (chapterId) {
      markChapterVisited(chapterId)
      forceUpdate(n => n + 1)
    }
  }, [chapterId])

  const isCompleted   = progress.completedChapters.includes(chapterId)
  const isLastChapter = chapterId === 'quantum-tunneling'

  return (
    <div className={styles.bar}>
      {/* Left — live % */}
      <div className={styles.left}>
        <div className={styles.track}>
          <div className={styles.fill} style={{ width: `${overallPercent}%` }} />
        </div>
        <span className={styles.pct}>{overallPercent}% complete</span>
      </div>

      {/* Center — dots */}
      <div className={styles.dots}>
        {CHAPTERS.map((c) => (
          <Link
            key={c.id}
            to={c.path}
            className={styles.dot}
            data-state={
              progress.completedChapters.includes(c.id) ? 'done'
              : c.id === chapterId                      ? 'active'
              : progress.visitedChapters.includes(c.id) ? 'visited'
              : 'idle'
            }
            title={`${c.num} ${c.title}`}
          />
        ))}
      </div>

      {/* Right — only chapter 06 */}
      <div className={styles.right}>
        {isLastChapter && (
          isCompleted
            ? <span className={styles.completedBadge}>✓ All Done!</span>
            : <button
                className={styles.completeBtn}
                onClick={() => markChapterComplete(chapterId)}
              >
                ✓ Mark Complete
              </button>
        )}
      </div>
    </div>
  )
}