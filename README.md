# Real‑Time Collaborative Drawing Canvas (Vanilla JS + Socket.io)

Multi‑user canvas with real‑time streamed strokes, global undo/redo, eraser, colors, brush width, live cursors, and presence. No frontend frameworks or drawing libraries.

## Run locally
```bash
npm install
npm start
# open http://localhost:3000
```
Open a second tab at the same URL (e.g., `http://localhost:3000/?room=demo`) to test collaboration.

## Features
- Pen & eraser, color picker, brush size
- Streamed drawing (points sent once per animation frame)
- Live cursors + online users with colors
- **Global undo/redo** (authoritative server history) and clear
- PNG export, FPS + RTT display
- Responsive HiDPI canvas; pointer/mouse/touch support

## Known limitations
- In‑memory state only (no persistence)
- Global undo/redo by design (per assignment)
- Simple line segments; can extend with smoothing/Bezier

## Time spent
~6–7 hours including docs.
