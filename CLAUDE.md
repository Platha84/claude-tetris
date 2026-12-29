# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

Vanilla JS + Canvas Tetris. No dependencies, build, lint or tests (no `package.json`). Verify changes by playing in a browser.

```powershell
start index.html              # open directly
python -m http.server 8000    # or serve, then http://localhost:8000
```

## Architecture

Game logic is in `game.js`; records persistence and table rendering are in `records.js`. Both are classic scripts (not modules) loaded at the end of `<body>`, `records.js` first. `game.js` grabs DOM elements by id at top level and calls `init()` immediately. State is a set of module-level `let`s; `init()` resets all of them and is also the restart handler, so new state must be reset there.

- **Color index is the piece identity.** The integer 1–8 indexes both `PIECES` and `COLORS`, is the nonzero value inside each shape matrix, and is what `merge()` writes into `board[r][c]` (`0` = empty). Adding or reordering pieces means changing all of these together (`randomPiece()` derives the count from `PIECES.length`).
- **Two drivers mutate state:** `loop()` (gravity via `requestAnimationFrame` and `dropAccum`) and the `keydown` handler. Both reach `lockPiece()` → `merge()` → `clearLines()` → `spawn()`, and `spawn()` detects game over. Only `loop()` calls `draw()`.
- **HUD** is updated separately from the canvas, through `updateHUD()`; the next-piece preview is redrawn only in `spawn()`.
- **Overlays:** `#overlay` serves both pause and game over; `#start-screen` is the initial one. Both are toggled by the `hidden` class. While `started` is `false`, `init()` draws once without scheduling `loop()` and game keys are ignored.
- **Records** (`localStorage` key `tetris-records`): `pendingRecord` marks an unsaved top-5 score; `init()` calls `commitRecord()` first, so any restart path saves it. Combo and max lines are persisted in `lockPiece()`. Player names must be rendered with `textContent`.

## Constraints

- Changing `COLS`, `ROWS` or `BLOCK` requires updating `width`/`height` of `<canvas id="board">` in `index.html` (`COLS × BLOCK` by `ROWS × BLOCK`). The preview canvas assumes a 4×4 grid of 30px (`drawNext()`).
- UI strings and `README.md` are in Spanish. `README.md` also documents controls, scoring and tunable constants; keep it in sync when those change.
