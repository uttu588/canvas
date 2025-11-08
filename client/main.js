import { Canvas } from './modules/canvas.js'
import { WS } from './modules/websocket.js'

const el = (id) => document.getElementById(id)
const board = el('board')
const usersEl = el('users')
const cursorsEl = el('cursors')
const meEl = el('me')
const fpsEl = el('fps')
const rttEl = el('rtt')

const me = {
  id: null,
  name: 'User-' + Math.random().toString(36).slice(2,6),
  color: '#'+(Math.random()*0xFFFFFF<<0).toString(16).padStart(6,'0')
}
meEl.textContent = me.name
meEl.style.borderColor = me.color

const canvas = new Canvas(board)
canvas.setTool('pen')
canvas.setColor('#111111')
canvas.setSize(4)

const ws = new WS(location.origin)

let room = new URLSearchParams(location.search).get('room') || 'demo'
document.getElementById('room').value = room

const join = () => ws.join(room, me)

document.getElementById('join').onclick = () => { room = el('room').value || 'demo'; history.replaceState({},'',`?room=${encodeURIComponent(room)}`); join() }
el('size').oninput = (e)=>{ canvas.setSize(+e.target.value); el('sizeLabel').textContent = e.target.value+'px' }
el('color').oninput = (e)=> canvas.setColor(e.target.value)
el('tool-pen').onclick = ()=> canvas.setTool('pen')
el('tool-eraser').onclick = ()=> canvas.setTool('eraser')
el('undo').onclick = ()=> ws.emit('undo')
el('redo').onclick = ()=> ws.emit('redo')
el('clear').onclick = ()=> ws.emit('clear')
el('export').onclick = ()=> canvas.exportPNG()

setInterval(()=>ws.ping().then(ms=> rttEl.textContent = ms).catch(()=>{}), 2000)

canvas.onChunk = (chunk)=> ws.emit('stroke:chunk', chunk)
canvas.onStrokeEnd = (id)=> ws.emit('stroke:end', { id })

ws.on('snapshot', ({strokes, users}) => { canvas.reset(); strokes.forEach(s=>canvas.drawStroke(s)); renderUsers(users) })
ws.on('stroke:chunk', (chunk) => canvas.drawChunk(chunk))
ws.on('stroke:end', ({id}) => canvas.finishStroke(id))
ws.on('reset', ({strokes}) => { canvas.reset(); strokes.forEach(s=>canvas.drawStroke(s)) })
ws.on('presence', ({users}) => renderUsers(users))
ws.on('cursor', ({id,x,y,name,color}) => upsertCursor(id,x,y,name,color))

function renderUsers(users){
  usersEl.innerHTML = ''
  users.forEach(u=>{
    const li = document.createElement('li');
    li.innerHTML = `<span class="dot" style="background:${u.color};display:inline-block;width:10px;height:10px;border-radius:999px;margin-right:6px"></span>${u.name}`
    usersEl.appendChild(li)
  })
}
function upsertCursor(id,x,y,name,color){
  let d = document.getElementById('cur-'+id)
  if(!d){ d = document.createElement('div'); d.id = 'cur-'+id; d.className='cursor'; d.innerHTML = `<div class="badge">${name}</div>`; cursorsEl.appendChild(d) }
  d.style.left = x+'px'; d.style.top = y+'px'
}

const wrap = board.parentElement
wrap.addEventListener('pointerdown', (e)=> canvas.pointerDown(e))
wrap.addEventListener('pointermove', (e)=> { canvas.pointerMove(e); ws.emit('cursor', canvas.relativePos(e)) })
wrap.addEventListener('pointerup',   (e)=> canvas.pointerUp(e))
wrap.addEventListener('pointerleave',(e)=> canvas.pointerUp(e))

join()

let last = performance.now(), frames=0
function raf(){
  frames++
  const now = performance.now()
  if(now-last>=1000){ fpsEl.textContent = String(frames); frames=0; last=now }
  requestAnimationFrame(raf)
}
raf()
