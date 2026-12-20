import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import Board from './Board.jsx'
import { LESSONS, SECTIONS } from '../data/lessons/index.js'

// Thumbnail: the position at the end of the lesson's first exercise.
function thumbnail(lesson) {
  const ex = lesson.exercises[0]
  const chess = new Chess(ex.fen)
  for (const m of ex.moves) chess.move(m.san)
  return { fen: chess.fen(), side: ex.side }
}

export default function LessonList({ settings, completed }) {
  const [section, setSection] = useState('all')
  const [query, setQuery] = useState('')
  const thumbs = useMemo(() => Object.fromEntries(LESSONS.map((l) => [l.id, thumbnail(l)])), [])

  const q = query.trim().toLowerCase()
  const matches = (l) => !q || `${l.name} ${l.subtitle} ${l.summary}`.toLowerCase().includes(q)
  const doneCount = LESSONS.filter((l) => completed[l.id]).length
  const shownSections = SECTIONS.filter((s) => section === 'all' || s.id === section)
    .map((s) => ({ ...s, lessons: LESSONS.filter((l) => l.section === s.id && matches(l)) }))
    .filter((s) => s.lessons.length > 0)

  return (
    <section className="page">
      <header className="page-head">
        <h1>Lessons</h1>
        <p className="muted">
          Start with the basics and work your way up, or jump to any topic. Pal explains every move, then lets you
          practise. {doneCount} of {LESSONS.length} completed.
        </p>
      </header>

      <div className="filters">
        <div className="chips" role="tablist" aria-label="Sections">
          {[{ id: 'all', name: 'All' }, ...SECTIONS].map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              className={`chip ${section === s.id ? 'active' : ''}`}
              onClick={() => setSection(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Search lessons"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search lessons"
        />
      </div>

      {shownSections.map((s) => {
        const all = LESSONS.filter((l) => l.section === s.id)
        const done = all.filter((l) => completed[l.id]).length
        return (
          <section key={s.id} className="lesson-section">
            <header className="section-head">
              <h2>{s.name}</h2>
              <span className="muted small">
                {done} of {all.length} done
              </span>
              <p className="muted small">{s.description}</p>
            </header>
            <ul className="lesson-grid">
              {s.lessons.map((l) => (
                <li key={l.id}>
                  <a className="lesson-card" href={`#/lessons/${l.id}`}>
                    <Board
                      fen={thumbs[l.id].fen}
                      orientation={thumbs[l.id].side}
                      theme={settings.theme}
                      showCoords={false}
                      size="mini"
                      label={`${l.name} position`}
                    />
                    <div className="lesson-card-body">
                      <h3>
                        {l.name}
                        {completed[l.id] && <span className="badge badge-done" title="Completed">✓</span>}
                      </h3>
                      <p className="muted small">{l.subtitle}</p>
                      <p className="small">{l.summary}</p>
                      {l.section === 'openings' && (
                        <div className="tags">
                          <span className={`tag tag-${l.side}`}>{l.side === 'w' ? 'White' : 'Black'}</span>
                          <span className="tag">{l.eco}</span>
                        </div>
                      )}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {shownSections.length === 0 && <p className="muted">No lessons match your search.</p>}
    </section>
  )
}
