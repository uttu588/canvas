import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { Rooms } from './rooms.js'

const app = express()
app.use(cors())
app.use(express.static('client'))

const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

const rooms = new Rooms()

io.on('connection', (socket) => {
  let roomId = null

  socket.on('join', ({ room, name, color }) => {
    roomId = room || 'lobby'
    socket.join(roomId)
    const snapshot = rooms.addUser(roomId, socket.id, name, color)

    socket.emit('snapshot', snapshot)
    io.to(roomId).emit('presence', rooms.getPresence(roomId))
  })

  socket.on('cursor', (p) => {
    if (!roomId) return
    socket.to(roomId).emit('cursor', { id: socket.id, ...p })
  })

  socket.on('stroke:chunk', (chunk) => {
    if (!roomId) return
    rooms.appendChunk(roomId, chunk)
    socket.to(roomId).emit('stroke:chunk', chunk)
  })

  socket.on('stroke:end', (meta) => {
    if (!roomId) return
    rooms.endStroke(roomId, meta.id)
    socket.to(roomId).emit('stroke:end', meta)
  })

  socket.on('undo', () => {
    if (!roomId) return
    const { strokes } = rooms.undo(roomId)
    io.to(roomId).emit('reset', { strokes })
  })

  socket.on('redo', () => {
    if (!roomId) return
    const { strokes } = rooms.redo(roomId)
    io.to(roomId).emit('reset', { strokes })
  })

  socket.on('clear', () => {
    if (!roomId) return
    rooms.clear(roomId)
    io.to(roomId).emit('reset', { strokes: [] })
  })

  socket.on('disconnect', () => {
    if (!roomId) return
    rooms.removeUser(roomId, socket.id)
    io.to(roomId).emit('presence', rooms.getPresence(roomId))
  })
})

const PORT = process.env.PORT || 3000
server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`))
