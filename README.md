# The Chess Pal

The Chess Pal is a free, open-source chess web app that runs in any modern desktop or mobile browser.
It is a progressive web app (PWA), so you can install it to your home screen or desktop and use it offline.

## Version 1

- **Lessons with a voice coach**: 51 lessons in eight sections, from how the pieces move to famous games. Each
  lesson runs in up to three steps led by Pal, the coach:
  1. **Welcome**: a spoken introduction with the opening's background and the ideas to focus on.
  2. **Watch**: Pal plays the line on the board with arrows and sliding pieces, explaining every move.
     Pause, step back and forward, or jump straight to practice.
  3. **Practice**: you play your side, Pal plays the other side, prompts each move and corrects mistakes.
     After two wrong tries the piece to move is highlighted, and **Show move** reveals the full move.
     **Quiz mode** hides the prompts so you can test yourself.

  Pal's voice is pre-recorded with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open-source
  (Apache 2.0) text-to-speech model, using its full-quality American English voice `af_heart` (British voices
  pronounce "pawn" exactly like "porn"). The clips ship with the app in `public/voice/heart/` and are cached for
  offline use once played. Lines that would include the player's name
  are recorded without it (the caption still shows the name). Settings can switch to the device's own voices
  (Web Speech API), change the speed and preview the voice. Captions highlight the sentence being spoken, and the
  coach can be muted at any time with the speaker button in the top bar or in Pal's bubble (or the M key). The
  choice is saved, and captions keep working while Pal is muted.
- **Light and dark mode**: follows your system by default; switch with the sun/moon button or in Settings.
- **Board** with rank and file coordinates (a–h, 1–8), drag-and-drop or click-to-move, move dots and
  last-move highlights.
- **Two board themes**: Green (green and cream) and Brown wood (brown and tan).
- **No account**: you get a random name like `SwiftKnight482` on your first visit and can change it any time in
  Settings. Your name, settings and lesson progress are stored only in your browser (`localStorage`).

### Lesson sections

| Section | Lessons |
| --- | --- |
| Chess basics | Rook and bishop · Queen and king · Knight · Pawns and promotion · Castling · En passant · Check and checkmate |
| Basic checkmates | Back-rank mate (with puzzles) · King and queen · King and rook · Two-rook ladder · Scholar's mate and how to stop it |
| Tactics | Fork · Pin · Skewer · Discovered attack · Double attack · Removing the defender (each with puzzles) |
| Opening principles | Control the centre · Develop your pieces · Castle early |
| Openings | The 20 openings listed below |
| Middlegame strategy | Open files · Outposts · Passed pawns |
| Endgames | Opposition · The square rule · Lucena position · Philidor position |
| Famous games | Légal's mate · The Opera Game (Morphy, 1858) · The Immortal Game (Anderssen, 1851) |

Puzzle and endgame positions were checked with Stockfish while writing them.

### Openings

Ruy Lopez · Italian Game · Sicilian Defense (Najdorf) · French Defense (Advance) · Caro-Kann Defense ·
Queen's Gambit (Declined) · King's Indian Defense · English Opening · Scandinavian Defense · Pirc Defense ·
Nimzo-Indian Defense · Slav Defense · Petrov Defense · Four Knights Game · Scotch Game · Vienna Game ·
King's Gambit · London System · Benko Opening (1.g3, the King's Fianchetto, not the Benko Gambit) · Bird's Opening

Opening lines live in [`src/data/openings.js`](src/data/openings.js) and the other sections in
[`src/data/lessons/`](src/data/lessons/). A lesson is a list of exercises, each with a starting position (FEN or
moves from the start), the side the student plays and the moves with Pal's notes. The test suite checks that every
line is legal, that every move has an explanation, that every line Pal speaks has a recording, and that the
narration matches the board: every piece Pal names must really be there, on the square and side it says
([`tests/narration.js`](tests/narration.js)).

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
[`src/data/openings.js`](src/data/openings.js) and [`src/data/lessons/`](src/data/lessons/). After changing any of that text, record the new lines:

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
