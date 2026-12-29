# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

Vanilla JS + Canvas Tetris. No dependencies, build, lint or tests (no `package.json`). Verify changes by playing in a browser.

```powershell
start index.html              # open directly
python -m http.server 8000    # or serve, then http://localhost:8000
```

## Architecture

All logic is in `game.js`, a classic script (not a module) loaded at the end of `<body>`. It grabs DOM elements by id at top level and calls `init()` immediately. State is a set of module-level `let`s; `init()` resets all of them and is also the restart handler, so new per-game state must be reset there. Exception: `startLevel` (chosen in the pause menu) survives `init()`, which copies it into `baseLevel` for the game being started; `level = baseLevel + floor(lines/10)`.

- **Color index is the piece identity.** The integer 1–8 indexes both `PIECES` and `COLORS`, is the nonzero value inside each shape matrix, and is what `merge()` writes into `board[r][c]` (`0` = empty). Adding or reordering pieces means changing all of these together (`randomPiece()` derives the count from `PIECES.length`).
- **Two drivers mutate state:** `loop()` (gravity via `requestAnimationFrame` and `dropAccum`) and the `keydown` handler. Both reach `lockPiece()` → `merge()` → `clearLines()` → `spawn()`, and `spawn()` detects game over. Only `loop()` calls `draw()`.
- **HUD** is updated separately from the canvas, through `updateHUD()`; the next-piece preview is redrawn only in `spawn()`.
- **Two overlays**, toggled by the `hidden` class: `#pause-menu` (pause, opened with `P`/`Escape`) and `#overlay` (game over only). While paused the `keydown` handler ignores game keys; `closePauseMenu()` blurs the focused control so `Space` can't activate it mid-game.

## Constraints

- Changing `COLS`, `ROWS` or `BLOCK` requires updating `width`/`height` of `<canvas id="board">` in `index.html` (`COLS × BLOCK` by `ROWS × BLOCK`). The preview canvas assumes a 4×4 grid of 30px (`drawNext()`).
- UI strings and `README.md` are in Spanish. `README.md` also documents controls, scoring and tunable constants; keep it in sync when those change.
