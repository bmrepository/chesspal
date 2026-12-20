import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import Board from './Board.jsx'
import { OPENINGS } from '../data/openings.js'

function finalFen(opening) {
  const chess = new Chess()
  for (const m of opening.moves) chess.move(m.san)
  return chess.fen()
}

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'w', label: 'Play as White' },
  { id: 'b', label: 'Play as Black' },
]

export default function LessonList({ settings, completed }) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const fens = useMemo(() => Object.fromEntries(OPENINGS.map((o) => [o.id, finalFen(o)])), [])

  const q = query.trim().toLowerCase()
  const shown = OPENINGS.filter(
    (o) =>
      (filter === 'all' || o.side === filter) &&
      (!q || `${o.name} ${o.aka} ${o.family}`.toLowerCase().includes(q)),
  )
  const doneCount = OPENINGS.filter((o) => completed[o.id]).length

  return (
    <section className="page">
      <header className="page-head">
        <h1>Opening lessons</h1>
        <p className="muted">
          Pick an opening and play through it move by move. Your coach explains every move and corrects you when you go
          off track. {doneCount} of {OPENINGS.length} completed.
        </p>
      </header>

      <div className="filters">
        <div className="seg" role="tablist" aria-label="Filter lessons">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={filter === f.id ? 'active' : ''}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Search openings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search openings"
        />
      </div>

      <ul className="lesson-grid">
        {shown.map((o) => (
          <li key={o.id}>
            <a className="lesson-card" href={`#/lessons/${o.id}`}>
              <Board fen={fens[o.id]} orientation={o.side} theme={settings.theme} showCoords={false} size="mini" label={`${o.name} position`} />
              <div className="lesson-card-body">
                <h2>
                  {o.name}
                  {completed[o.id] && <span className="badge badge-done" title="Completed">✓</span>}
                </h2>
                <p className="muted small">{o.aka}</p>
                <p className="small">{o.summary}</p>
                <div className="tags">
                  <span className={`tag tag-${o.side}`}>{o.side === 'w' ? 'White' : 'Black'}</span>
                  <span className="tag">{o.eco}</span>
                </div>
              </div>
            </a>
          </li>
        ))}
        {shown.length === 0 && <li className="muted">No openings match your search.</li>}
      </ul>
    </section>
  )
}
