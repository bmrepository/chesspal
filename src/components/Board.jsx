import { useId, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { THEMES } from '../lib/themes.js'

import wk from '../assets/pieces/lk.svg'
import wq from '../assets/pieces/lq.svg'
import wr from '../assets/pieces/lr.svg'
import wb from '../assets/pieces/lb.svg'
import wn from '../assets/pieces/ln.svg'
import wp from '../assets/pieces/lp.svg'
import bk from '../assets/pieces/dk.svg'
import bq from '../assets/pieces/dq.svg'
import br from '../assets/pieces/dr.svg'
import bb from '../assets/pieces/db.svg'
import bn from '../assets/pieces/dn.svg'
import bp from '../assets/pieces/dp.svg'

const PIECE_IMG = { wk, wq, wr, wb, wn, wp, bk, bq, br, bb, bn, bp }
const PIECE_NAME = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

/**
 * Chess board with rank and file coordinates.
 *
 * Props:
 *   fen          position to show
 *   orientation  'w' or 'b' (which side is at the bottom)
 *   theme        key of THEMES
 *   showCoords   draw a–h and 1–8 on the board edge
 *   dests        Map<square, square[]> of moves the user may try; empty = not interactive
 *   onMove       (from, to) => void, called when the user drops or clicks a piece on a destination
 *   lastMove     { from, to, animate? } to highlight; animate slides the piece from `from` to `to`
 *   arrows       [{ from, to }] arrows drawn over the board (used by the coach)
 *   hint         { from, to? } to highlight as a hint
 *   size         'full' (default) or 'mini' (thumbnails, no interaction)
 */
export default function Board({
  fen,
  orientation = 'w',
  theme = 'green',
  showCoords = true,
  dests,
  onMove,
  lastMove,
  hint,
  arrows = [],
  size = 'full',
  label,
}) {
  const t = THEMES[theme] ?? THEMES.green
  const boardRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const [drag, setDrag] = useState(null) // { from, x, y, wasSelected }
  const markerId = 'arrowhead-' + useId().replace(/[^\w-]/g, '')

  const { squares, checkSquare } = useMemo(() => {
    const chess = new Chess(fen)
    const grid = chess.board() // rank 8 first
    let check = null
    if (chess.inCheck()) {
      const turn = chess.turn()
      for (const row of grid) for (const p of row) if (p && p.type === 'k' && p.color === turn) check = p.square
    }
    const list = []
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const rank = 8 - r
        const square = FILES[f] + rank
        list.push({ square, file: f, rank, piece: grid[r][f] })
      }
    }
    return { squares: list, checkSquare: check }
  }, [fen])

  const ordered = orientation === 'w' ? squares : [...squares].reverse()
  const interactive = size === 'full' && dests && dests.size > 0
  const activeFrom = drag?.from ?? selected
  const targets = new Set(interactive && activeFrom ? dests.get(activeFrom) ?? [] : [])

  function squareAt(clientX, clientY) {
    const rect = boardRef.current.getBoundingClientRect()
    const col = Math.floor(((clientX - rect.left) / rect.width) * 8)
    const row = Math.floor(((clientY - rect.top) / rect.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    const file = orientation === 'w' ? col : 7 - col
    const rank = orientation === 'w' ? 8 - row : row + 1
    return FILES[file] + rank
  }

  function tryMove(from, to) {
    if ((dests.get(from) ?? []).includes(to)) {
      onMove?.(from, to)
      setSelected(null)
      return true
    }
    return false
  }

  function onPointerDown(e) {
    if (!interactive || (e.pointerType === 'mouse' && e.button !== 0)) return
    const sq = squareAt(e.clientX, e.clientY)
    if (!sq) return
    if (selected && selected !== sq && tryMove(selected, sq)) return
    if (dests.has(sq)) {
      e.preventDefault()
      boardRef.current.setPointerCapture?.(e.pointerId)
      const rect = boardRef.current.getBoundingClientRect()
      setDrag({ from: sq, x: e.clientX - rect.left, y: e.clientY - rect.top, wasSelected: selected === sq, moved: false })
      setSelected(sq)
    } else {
      setSelected(null)
    }
  }

  function onPointerMove(e) {
    if (!drag) return
    const rect = boardRef.current.getBoundingClientRect()
    setDrag((d) => d && { ...d, x: e.clientX - rect.left, y: e.clientY - rect.top, moved: true })
  }

  function onPointerUp(e) {
    if (!drag) return
    const sq = squareAt(e.clientX, e.clientY)
    if (sq && sq !== drag.from) {
      if (!tryMove(drag.from, sq)) setSelected(null)
    } else if (sq === drag.from && drag.wasSelected && !drag.moved) {
      setSelected(null) // second click on the same piece deselects it
    }
    setDrag(null)
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') setSelected(null)
  }

  const sqSize = 100 / 8

  // Display column/row (0–7, top-left origin) for a square, given the orientation.
  function displayPos(square) {
    const f = FILES.indexOf(square[0])
    const r = Number(square[1])
    return orientation === 'w' ? { col: f, row: 8 - r } : { col: 7 - f, row: r - 1 }
  }
  let slide = null
  if (lastMove?.animate) {
    const a = displayPos(lastMove.from)
    const b = displayPos(lastMove.to)
    slide = { square: lastMove.to, dx: a.col - b.col, dy: a.row - b.row }
  }

  return (
    <div
      ref={boardRef}
      className={`board board-${size}`}
      role="grid"
      aria-label={label ?? 'Chess board'}
      tabIndex={interactive ? 0 : -1}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}
      onKeyDown={onKeyDown}
      style={{ '--light': t.light, '--dark': t.dark }}
    >
      {ordered.map(({ square, file, rank, piece }, i) => {
        const isLight = (file + rank) % 2 === 1
        const highlighted =
          square === activeFrom || (lastMove && (square === lastMove.from || square === lastMove.to))
        let bg = isLight ? t.light : t.dark
        if (highlighted) bg = isLight ? t.lightHighlight : t.darkHighlight
        const col = i % 8
        const row = Math.floor(i / 8)
        const isHint = hint && (square === hint.from || square === hint.to)
        const isTarget = targets.has(square)
        const dragging = drag && drag.moved && drag.from === square
        const coordColor = isLight ? t.dark : t.light
        return (
          <div
            key={square}
            className="sq"
            role="gridcell"
            data-square={square}
            aria-label={piece ? `${square}, ${piece.color === 'w' ? 'white' : 'black'} ${PIECE_NAME[piece.type]}` : square}
            style={{ background: bg }}
          >
            {square === checkSquare && <div className="sq-check" />}
            {isHint && <div className="sq-hint" style={{ boxShadow: `inset 0 0 0 4px ${t.hint}` }} />}
            {showCoords && col === 0 && (
              <span className="coord coord-rank" style={{ color: coordColor }}>
                {rank}
              </span>
            )}
            {showCoords && row === 7 && (
              <span className="coord coord-file" style={{ color: coordColor }}>
                {FILES[file]}
              </span>
            )}
            {piece && (
              <img
                key={slide?.square === square ? fen : 'still'}
                className={`piece ${slide?.square === square ? 'piece-slide' : ''}`}
                src={PIECE_IMG[piece.color + piece.type]}
                alt=""
                draggable={false}
                style={
                  dragging
                    ? { opacity: 0.35 }
                    : slide?.square === square
                      ? { '--dx': slide.dx, '--dy': slide.dy }
                      : undefined
                }
              />
            )}
            {isTarget && <div className={piece ? 'sq-capture' : 'sq-dot'} />}
          </div>
        )
      })}
      {arrows.length > 0 && (
        <svg className="arrows" viewBox="0 0 8 8" aria-hidden="true">
          <defs>
            <marker id={markerId} markerWidth="3" markerHeight="3" refX="1.6" refY="1.5" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L3,1.5 L0,3 z" fill="currentColor" />
            </marker>
          </defs>
          {arrows.map(({ from, to }) => {
            const a = displayPos(from)
            const b = displayPos(to)
            const x1 = a.col + 0.5
            const y1 = a.row + 0.5
            const len = Math.hypot(b.col - a.col, b.row - a.row)
            const k = (len - 0.35) / len
            const x2 = x1 + (b.col - a.col) * k
            const y2 = y1 + (b.row - a.row) * k
            return (
              <line key={from + to} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="0.2" stroke="currentColor" strokeLinecap="round" markerEnd={`url(#${markerId})`} />
            )
          })}
        </svg>
      )}
      {drag && drag.moved && (() => {
        const p = squares.find((s) => s.square === drag.from)?.piece
        if (!p) return null
        return (
          <img
            className="piece piece-drag"
            src={PIECE_IMG[p.color + p.type]}
            alt=""
            draggable={false}
            style={{
              width: `${sqSize}%`,
              height: `${sqSize}%`,
              left: drag.x,
              top: drag.y,
            }}
          />
        )
      })()}
    </div>
  )
}
