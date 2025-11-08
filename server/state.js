export class DrawingState {
  constructor(){
    this.strokes = []        // committed strokes
    this.redoStack = []
    this._active = new Map() // strokeId -> partial stroke
  }
  appendChunk(chunk){
    const s = this._active.get(chunk.id) || { id: chunk.id, tool: chunk.tool, color: chunk.color, size: chunk.size, points: [] }
    s.points.push(...chunk.points)
    this._active.set(chunk.id, s)
  }
  endStroke(strokeId){
    const s = this._active.get(strokeId)
    if(!s || !s.points.length) return
    this._active.delete(strokeId)
    this.strokes.push(s)
    this.redoStack.length = 0
  }
  undo(){
    if(!this.strokes.length) return
    const last = this.strokes.pop()
    this.redoStack.push(last)
  }
  redo(){
    if(!this.redoStack.length) return
    const s = this.redoStack.pop()
    this.strokes.push(s)
  }
  clear(){
    this.strokes = []
    this.redoStack = []
    this._active.clear()
  }
}
