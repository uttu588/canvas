export class Canvas {
  constructor(canvas){
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.dpr = Math.max(1, window.devicePixelRatio || 1)
    this._resize()
    new ResizeObserver(()=>this._resize()).observe(canvas.parentElement)

    this.tool='pen'; this.color='#111'; this.size=4
    this.down=false; this.points=[]; this.currentId=null

    this.onChunk = ()=>{}
    this.onStrokeEnd = ()=>{}
  }
  _resize(){
    const { clientWidth:w, clientHeight:h } = this.canvas
    this.canvas.width = Math.round(w*this.dpr)
    this.canvas.height = Math.round(h*this.dpr)
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0)
    this.redraw && this.redraw()
  }
  setTool(t){ this.tool=t }
  setColor(c){ this.color=c }
  setSize(s){ this.size=s }

  relativePos(e){
    const r = this.canvas.getBoundingClientRect()
    return { x:(e.clientX - r.left), y:(e.clientY - r.top) }
  }

  pointerDown(e){
    e.preventDefault(); this.down=true
    this.currentId = crypto.randomUUID()
    this.points=[ this.relativePos(e) ]
    this._flushChunk()
  }
  pointerMove(e){
    if(!this.down) return
    const p = this.relativePos(e)
    const last = this.points[this.points.length-1]
    if(!last || Math.hypot(p.x-last.x, p.y-last.y) > 0.5){
      this.points.push(p)
    }
    if(!this._scheduled){
      this._scheduled = true
      requestAnimationFrame(()=>{ this._flushChunk(); this._scheduled=false })
    }
    this._drawSegment(last, p, this.tool, this.color, this.size)
  }
  pointerUp(e){
    if(!this.down) return
    this.down=false
    this._flushChunk()
    this.onStrokeEnd(this.currentId)
    this.currentId=null; this.points=[]
  }

  _flushChunk(){
    if(!this.currentId || this.points.length===0) return
    const pts = this.points.splice(0)
    this.onChunk({ id:this.currentId, tool:this.tool, color:this.color, size:this.size, points:pts })
  }

  _drawSegment(a,b,tool,color,size){
    if(!a||!b) return
    const ctx = this.ctx
    ctx.save()
    if(tool==='eraser') { ctx.globalCompositeOperation='destination-out'; ctx.strokeStyle='rgba(0,0,0,1)' }
    else { ctx.globalCompositeOperation='source-over'; ctx.strokeStyle=color }
    ctx.lineWidth=size; ctx.lineCap='round'; ctx.lineJoin='round'
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); ctx.restore()
  }

  drawChunk(chunk){
    const pts = chunk.points
    for(let i=1;i<pts.length;i++) this._drawSegment(pts[i-1], pts[i], chunk.tool, chunk.color, chunk.size)
  }
  drawStroke(st){ this.drawChunk(st) }
  finishStroke(_id){}

  reset(){
    const { width:w, height:h } = this.canvas
    this.ctx.clearRect(0,0,w/this.dpr,h/this.dpr)
    this.redraw = null
  }

  exportPNG(){
    const a = document.createElement('a')
    a.download = `canvas-${Date.now()}.png`
    a.href = this.canvas.toDataURL('image/png')
    a.click()
  }
}
