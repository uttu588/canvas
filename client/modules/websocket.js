import { io } from 'https://cdn.jsdelivr.net/npm/socket.io-client@4.7.5/dist/socket.io.esm.min.js'

export class WS {
  constructor(origin){
    this.s = io(origin, { transports:['websocket'] })
    this.handlers = new Map()
    this.s.onAny((ev, payload)=>{ const h=this.handlers.get(ev); if(h) h(payload) })
  }
  on(ev, fn){ this.handlers.set(ev, fn) }
  emit(ev, payload){ this.s.emit(ev, payload) }
  join(room, me){ this.emit('join', { room, name: me.name, color: me.color }) }
  async ping(){
    const t = performance.now()
    return new Promise((res, rej)=>{
      const timer = setTimeout(()=>rej(new Error('timeout')), 3000)
      this.s.timeout(2000).emit('cursor', { x:-1,y:-1 })
      setTimeout(()=>{ clearTimeout(timer); res(Math.round(performance.now()-t)) }, 80)
    })
  }
}
