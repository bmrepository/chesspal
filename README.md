# The Chess Pal

The Chess Pal is a free, open-source chess web app that runs in any modern desktop or mobile browser.
It is a progressive web app (PWA), so you can install it to your home screen or desktop and use it offline.

## Version 1

- **Lessons with a voice coach**: 20 of the most well-known chess openings, each in three steps led by Pal, the coach:
  1. **Welcome**: a spoken introduction with the opening's background and the ideas to focus on.
  2. **Watch**: Pal plays the main line on the board with arrows and sliding pieces, explaining every move.
     Pause, step back and forward, or jump straight to practice.
  3. **Practice**: you play your side, Pal plays the other side, prompts each move and corrects mistakes.
     After two wrong tries the piece to move is highlighted, and **Show move** reveals the full move.
     **Quiz mode** hides the prompts so you can test yourself.

  Pal's voice is pre-recorded with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open-source
  (Apache 2.0) text-to-speech model, using its British English voice `bf_emma`. The clips ship with the app in
  `public/voice/emma/` and are cached for offline use once played. Lines that would include the player's name
  are recorded without it (the caption still shows the name). Settings can switch to the device's own voices
  (Web Speech API), change the speed and preview the voice. Captions highlight the sentence being spoken, and the
  coach can be muted at any time.
- **Light and dark mode**: follows your system by default; switch with the sun/moon button or in Settings.
- **Board** with rank and file coordinates (a–h, 1–8), drag-and-drop or click-to-move, legal-move dots and
  last-move highlights.
- **Two board themes**: Green (green and cream) and Brown wood (brown and tan).
- **No account**: you get a random name like `SwiftKnight482` on your first visit and can change it any time in
  Settings. Your name, settings and lesson progress are stored only in your browser (`localStorage`).

### Openings

Ruy Lopez · Italian Game · Sicilian Defense (Najdorf) · French Defense (Advance) · Caro-Kann Defense ·
Queen's Gambit (Declined) · King's Indian Defense · English Opening · Scandinavian Defense · Pirc Defense ·
Nimzo-Indian Defense · Slav Defense · Petrov Defense · Four Knights Game · Scotch Game · Vienna Game ·
King's Gambit · London System · Benko Opening (1.g3, the King's Fianchetto, not the Benko Gambit) · Bird's Opening

Lesson lines live in [`src/data/openings.js`](src/data/openings.js). Adding a lesson is a matter of adding an entry
there; the test suite checks that every line is legal and that every move has an explanation.

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm test          # run the tests (Vitest)
npm run build     # production build in dist/
npm run preview   # serve the production build (the service worker only runs here, not in dev)
```

### Re-recording Pal's voice

Everything the coach says comes from [`src/lib/script.js`](src/lib/script.js) and the lesson notes in
[`src/data/openings.js`](src/data/openings.js). After changing any of that text, record the new lines:

```bash
npm install --no-save kokoro-js   # the TTS model runtime, kept out of the normal install
npm run voice                     # needs ffmpeg; only new or changed sentences are recorded
```

The test suite fails if a line has no recording, so it is hard to forget.

Built with [React](https://react.dev), [Vite](https://vite.dev), [chess.js](https://github.com/jhlywa/chess.js)
for move legality, and [vite-plugin-pwa](https://vite-pwa-org.netlify.app) for the service worker and manifest.

The output in `dist/` is a static site, so it can be hosted on any static host (GitHub Pages, Netlify, Vercel,
Cloudflare Pages, …).

## License

[MIT](LICENSE).

Chess piece images are by Colin M.L. Burnett ([Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces)),
used under the BSD license.
