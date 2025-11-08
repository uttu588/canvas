# Architecture

## Data Flow
Pointer events → client batches points (≤ 1 frame) → `stroke:chunk {id,tool,color,size,points[]}` → server appends to active stroke and broadcasts → peers render segments immediately. On pointer up, client sends `stroke:end {id}`; server commits stroke to history and clears active buffer.

```
Client(Canvas) --stroke:chunk--> Server(State) --broadcast--> Peers(Canvas)
Client(Canvas) --stroke:end----> Server(State) --broadcast--> Peers
```

## WebSocket Protocol
- `join { room, name, color }` → join + `snapshot { strokes[], users[] }`
- `cursor { x,y,name,color }` → live cursors
- `stroke:chunk { id, tool, color, size, points[] }` → stream data
- `stroke:end { id }` → finalize stroke
- `undo` / `redo` → server mutates history → `reset { strokes[] }`
- `clear` → wipe → `reset { strokes: [] }`
- `presence { users[] }` → roster updates

## Global Undo/Redo
Server holds canonical arrays: `strokes[]`, `redoStack[]`. `undo` pops from `strokes` to `redoStack`, broadcasts full `reset`. `redo` reverses it. Clients always repaint from `strokes` to maintain deterministic convergence.

## Conflict Resolution
- Overlap: last‑writer wins by draw order; eraser uses `destination-out` for transparency.
- Simultaneity: chunk interleaving okay; authoritative order established at `stroke:end`. Any divergence corrected on next `reset`.

## Performance
- Frame‑batched chunks (≤60 Hz)
- HiDPI scaling via `devicePixelRatio`
- Minimal work per event (draw only segments)
- Full replay only on `reset`

## Scaling
- Redis for room state + Socket.io adapter for multi‑node
- Binary serialization (Float32Array) for points
- CRDTs (e.g., Yjs) for offline edits if needed
