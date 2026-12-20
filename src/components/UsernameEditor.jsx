import { useState } from 'react'
import { randomUsername, validateUsername, USERNAME_MAX } from '../lib/username.js'

export default function UsernameEditor({ username, onChange }) {
  const [draft, setDraft] = useState(username)
  const [saved, setSaved] = useState(false)
  const error = validateUsername(draft)
  const dirty = draft.trim() !== username

  function save(e) {
    e.preventDefault()
    if (error) return
    onChange(draft.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <form className="username-form" onSubmit={save}>
      <label htmlFor="username">Your name</label>
      <div className="row">
        <input
          id="username"
          className="input"
          value={draft}
          maxLength={USERNAME_MAX + 5}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setDraft(e.target.value)}
          aria-invalid={!!error}
          aria-describedby="username-help"
        />
        <button type="button" className="btn btn-ghost" onClick={() => setDraft(randomUsername())} title="Pick a random name">
          🎲 Random
        </button>
        <button type="submit" className="btn btn-primary" disabled={!!error || !dirty}>
          {saved ? 'Saved ✓' : 'Save'}
        </button>
      </div>
      <p id="username-help" className={`small ${error ? 'error' : 'muted'}`}>
        {error ?? 'No account needed. Your name is kept only in this browser.'}
      </p>
    </form>
  )
}
