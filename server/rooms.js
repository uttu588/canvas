import { DrawingState } from './state.js'

export class Rooms {
  constructor(){ this.rooms = new Map() }
  ensure(id){
    if(!this.rooms.has(id)) this.rooms.set(id, { users:new Map(), state:new DrawingState() })
    return this.rooms.get(id)
  }
  addUser(id, socketId, name, color){
    const r = this.ensure(id)
    const user = { id: socketId, name, color }
    r.users.set(socketId, user)
    return { strokes: r.state.strokes, users: [...r.users.values()] }
  }
  removeUser(id, socketId){
    const r = this.ensure(id)
    r.users.delete(socketId)
  }
  getPresence(id){
    const r = this.ensure(id)
    return { users: [...r.users.values()] }
  }
  appendChunk(id, chunk){
    const r = this.ensure(id)
    r.state.appendChunk(chunk)
  }
  endStroke(id, strokeId){
    const r = this.ensure(id)
    r.state.endStroke(strokeId)
  }
  undo(id){
    const r = this.ensure(id)
    r.state.undo()
    return { strokes: r.state.strokes }
  }
  redo(id){
    const r = this.ensure(id)
    r.state.redo()
    return { strokes: r.state.strokes }
  }
  clear(id){
    const r = this.ensure(id)
    r.state.clear()
  }
}
