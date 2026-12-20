import { useEffect, useRef } from 'react'
import { splitSentences } from '../lib/speech.js'
import knight from '../assets/pieces/ln.svg'
import { SpeakerIcon } from './SpeakerIcon.jsx'

/**
 * The coach "Pal": an avatar and a caption bubble. While the coach talks, the avatar
 * pulses and the sentence being spoken is highlighted.
 */
export default function Coach({ title, text, sentence = -1, speaking, voiceOn, onToggleVoice, onReplay }) {
  const sentences = text ? splitSentences(text) : []
  const textRef = useRef(null)

  // Keep the sentence being spoken in view inside the bubble (without scrolling the page).
  useEffect(() => {
    const box = textRef.current
    const el = box?.querySelector('.is-current')
    if (box && el) box.scrollTop = Math.max(0, el.offsetTop - 8)
    else if (box && sentence <= 0) box.scrollTop = 0
  }, [sentence, text, speaking])
  return (
    <div className={`coach-card ${speaking ? 'is-speaking' : ''}`}>
      <div className="coach-avatar" aria-hidden="true">
        <img src={knight} alt="" />
        <span className="coach-wave" />
      </div>
      <div className="coach-bubble">
        <div className="coach-title">
          <strong>Pal</strong>
          {title && <span className="muted"> · {title}</span>}
          <span className="coach-actions">
            {onReplay && (
              <button type="button" className="icon-btn" onClick={onReplay} title="Say it again" aria-label="Say it again">
                ↻
              </button>
            )}
            <button
              type="button"
              className={`voice-pill ${voiceOn ? '' : 'is-muted'}`}
              onClick={onToggleVoice}
              title={voiceOn ? 'Mute Pal’s voice. Captions keep going. (M)' : 'Turn Pal’s voice back on (M)'}
              aria-label={voiceOn ? 'Mute Pal’s voice' : 'Unmute Pal’s voice'}
              aria-pressed={!voiceOn}
            >
              <SpeakerIcon on={voiceOn} size={16} />
              <span>{voiceOn ? 'Voice on' : 'Muted'}</span>
            </button>
          </span>
        </div>
        <p className="coach-text" aria-live="polite" ref={textRef}>
          {sentences.map((s, i) => (
            <span key={i} className={i === sentence && speaking ? 'is-current' : undefined}>
              {s}{' '}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}
