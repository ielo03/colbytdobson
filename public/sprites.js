/* Project illustrations drawn directly on a 180 × 85 pixel grid. */
(() => {
  const width = 180
  const height = 85
  const tones = [
    ['#090c25', '#2b2661', '#8482e8', '#d7d5ff'],
    ['#210e22', '#57223e', '#c65d69', '#ffb89b'],
    ['#081a25', '#164943', '#57a79d', '#9ee9c5'],
    ['#20151d', '#513423', '#bf8153', '#ffdb99'],
    ['#0b142c', '#233e71', '#86acf8', '#cde5ff'],
    ['#21112e', '#522858', '#bf79af', '#ffe0f1'],
  ]
  const dayTones = [
    ['#ada9e7','#f4dbef','#665bb8','#fff6ce'],
    ['#f6ac94','#ffdfaf','#b54c54','#fff6dd'],
    ['#88c9c6','#def6cb','#23736c','#ffffed'],
    ['#e6b07f','#ffe5c2','#97623e','#fffbea'],
    ['#83b3ed','#deedff','#3564af','#ffffff'],
    ['#e6a1bc','#ffe1cf','#ad5284','#fff8df'],
  ]
  const stars = [
    [13,45],[21,19],[25,63],[31,36],[42,13],[43,71],[51,28],[57,53],[64,12],
    [68,68],[74,21],[110,15],[121,68],[127,22],[138,56],[140,29],[144,71],
    [154,17],[156,45],[165,64],[169,29],[15,76],[115,74],[161,9],[12,30],
  ]

  function painter(ctx) {
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }

    function poly(points, color) {
      const ys = points.map(([, y]) => y)
      for (let y = Math.ceil(Math.min(...ys) - .5); y < Math.max(...ys); y++) {
        const row = y + .5
        const crossings = []
        for (let i = 0; i < points.length; i++) {
          const [ax, ay] = points[i]
          const [bx, by] = points[(i + 1) % points.length]
          if ((ay <= row && by > row) || (by <= row && ay > row)) {
            crossings.push(ax + (row - ay) * (bx - ax) / (by - ay))
          }
        }
        crossings.sort((a, b) => a - b)
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const left = Math.ceil(crossings[i] - .5)
          const right = Math.ceil(crossings[i + 1] - .5)
          rect(left, y, right - left, 1, color)
        }
      }
    }

    function oval(cx, cy, rx, ry, color) {
      for (let y = Math.ceil(cy - ry - .5); y < cy + ry; y++) {
        const half = rx * Math.sqrt(Math.max(0, 1 - ((y + .5 - cy) / ry) ** 2))
        const left = Math.ceil(cx - half - .5)
        const right = Math.ceil(cx + half - .5)
        rect(left, y, right - left, 1, color)
      }
    }

    function line(x1, y1, x2, y2, color) {
      const dx = Math.abs(x2 - x1), dy = -Math.abs(y2 - y1)
      const sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1
      let error = dx + dy
      while (true) {
        rect(x1, y1, 1, 1, color)
        if (x1 === x2 && y1 === y2) break
        const step = 2 * error
        if (step >= dy) {
          error += dy
          x1 += sx
        }
        if (step <= dx) {
          error += dx
          y1 += sy
        }
      }
    }

    function stroke(points, color) {
      for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], color)
    }

    function glint(x, y, color) {
      rect(x - 2, y, 5, 1, color)
      rect(x, y - 2, 1, 5, color)
    }

    return { rect, poly, oval, line, stroke, glint }
  }

  function backdrop(ctx, p, index, day) {
    const [edge, center, faint, light] = (day ? dayTones : tones)[index]
    const halo = ctx.createRadialGradient(90, 39, 7, 90, 42, 91)
    halo.addColorStop(0, center)
    halo.addColorStop(1, edge)
    ctx.fillStyle = halo
    if (index < 4 || !ctx.canvas.closest(".tool, [data-sprite]")) ctx.fillRect(0, 0, width, height)
    for (const [i, [x, y]] of stars.entries()) {
      const sx = x + (i * index % 9) - index
      const sy = y + (i * index % 5) - 2
      if ((i + 2 * index) % 12 === 2) {
        p.glint(sx, sy, faint)
        p.rect(sx, sy, 1, 1, light)
      } else {
        ctx.globalAlpha = .32 + (i % 5) * .085
        p.rect(sx, sy, 1, 1, faint)
        ctx.globalAlpha = 1
      }
    }
  }

  function saturn({ rect }) {
    const ringColors = ['#fff1bf','#e7cb98','#a18985','#493752','#746075','#cfaa90','#f5e1ad']
    const planetColors = ['#31264d','#4c3c69','#685585','#8773a5','#a391c3','#bfadd8','#e5d0eb','#f7e6ee']
    const bands = [0, 0, 1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 0, -1, -1, 0]
    function rings(front) {
      for (let y = 13; y < 70; y++) {
        for (let x = 26; x < 155; x++) {
          const dx = x - 90, dy = y - 42
          const u = dx * .994 - dy * .109, v = dx * .109 + dy * .994
          if ((v >= 0) !== front) continue
          const r = Math.hypot(u / 62, v / 17)
          if (r > 1.025 || r < .49) continue
          const band = r > 1 || r < .507 ? '#201633' :
            ringColors[Math.min(6, Math.floor((1 - r) / .07))]
          rect(x, y, 1, 1, !front && r > .79 && (x + y) % 7 < 2 ? '#917b81' : band)
        }
      }
    }
    rings(false)
    for (let y = 11; y < 73; y++) {
      for (let x = 60; x < 122; x++) {
        const nx = (x - 90) / 29, ny = (y - 42) / 30
        const r = nx * nx + ny * ny
        if (r > 1) continue
        const nz = Math.sqrt(1 - r)
        const light = .65 * nz + .49 * nx - .30 * ny
        const latitude = Math.floor((ny + .145 * nx + .20 * nz + 1) * 8)
        const tint = bands[latitude] || 0
        const shade = Math.max(0, Math.min(7, Math.floor((light + .22) * 7.3 + tint * .57)))
        rect(x, y, 1, 1, r > .935 ? '#241837' : planetColors[shade])
      }
    }
    rings(true)
  }

  function arcade({rect,poly,oval,stroke,line,glint}) {
    const ink='#160f30', shell='#442155', rim='#fc586c', light='#ffce87'
    // Cabinet in three-quarter view. The control deck projects beyond the screen.
    oval(91,77,38,4,'#211130')
    poly([[59,6],[110,6],[124,13],[124,72],[108,80],[58,80],[58,59],[52,55],[52,49],[59,43],[59,21],[56,17],[56,9]],ink)
    poly([[109,8],[122,14],[122,71],[109,77],[109,58],[114,54],[114,48],[108,43],[108,22],[112,18],[112,10]],shell)
    stroke([[114,11],[122,15],[122,70],[110,76]],'#a44682')
    stroke([[117,16],[117,41],[121,45]],'#f4678a')
    stroke([[114,23],[114,37],[120,43]],'#a74683')
    for(let i=0;i<3;i++)line(114,62+i*3,119,60+i*3,ink)
    rect(58,8,51,9,rim)
    rect(60,9,47,7,'#7a265e')
    rect(60,8,47,1,light)
    for(const x of [64,72,80,88,96]){
      poly([[x,10],[x+6,10],[x+2,15],[x-4,15]],x===80?'#fff9c4':'#ffab46')
    }
    glint(103,12,'#fff1a2')
    rect(60,19,47,26,shell)
    rect(60,19,2,25,rim)
    rect(105,19,2,25,'#b73972')
    rect(64,20,39,23,ink)
    // Sunset and receding neon road on the CRT.
    rect(66,22,35,19,'#453392')
    rect(66,27,35,9,'#ac449d')
    rect(66,31,35,5,'#ff6d73')
    oval(84,30,6,6,'#ffb643')
    rect(80,26,8,2,'#fff191')
    for(const y of [30,33])rect(78,y,12,1,'#ff7958')
    poly([[66,29],[70,31],[73,28],[81,35],[88,35],[96,27],[101,32],[101,41],[66,41]],'#201640')
    stroke([[66,30],[70,32],[73,29],[79,34]],'#85e2fc')
    stroke([[89,34],[96,28],[100,32]],'#d881fd')
    line(82,35,71,40,'#f169ae')
    line(86,35,96,40,'#f169ae')
    rect(82,39,4,1,light)
    rect(83,36,2,1,light)
    for(const x of [69,76,94,98])rect(x,23+x%3,1,1,'#fcfbda')
    poly([[60,44],[106,44],[112,50],[54,50]],'#c24a81')
    rect(54,50,58,4,'#702656')
    rect(54,50,58,1,light)
    rect(56,53,54,1,rim)
    oval(70,48,6,1,ink)
    rect(69,42,3,6,ink)
    rect(70,42,1,5,'#e3d2f5')
    oval(70,42,4,4,ink)
    oval(70,42,3,3,'#ff3555')
    rect(68,40,3,2,'#ffd798')
    for(const [x,y,c] of [[87,48,'#5de5e7'],[94,47,light],[101,47,'#ff4657']]){
      oval(x,y,4,2,ink);rect(x-2,y-2,5,2,c);rect(x-1,y-2,2,1,'#fffbd6')
    }
    rect(60,56,47,22,shell)
    rect(61,56,45,3,'#2e163f')
    rect(60,56,2,22,rim)
    rect(105,56,2,22,'#a74683')
    rect(63,76,42,1,'#8c396b')
    rect(76,60,15,14,ink)
    rect(78,62,11,10,'#602952')
    for(const x of [79,85]){
      rect(x,63,3,5,'#ff464e');rect(x,63,3,1,light);rect(x+1,64,1,3,ink)
    }
    for(const x of [65,98])for(let i=0;i<3;i++)rect(x,66+i*2,4,1,ink)
  }

  function chip({rect,oval,stroke,line},ctx) {
    const ink='#081928',mint='#86ffda'
    // Mirror the contact pads and traces about the centre of the package.
    for(let side=0;side<4;side++){
      const turn=([x,y])=>[[x,y],[132-y,x-48],[180-x,84-y],[48+y,132-x]][side]
      for(let i=-3;i<=3;i++){
        const x=90+i*6, reach=side%2?22:2
        const end=[x+i*4,6-reach+Math.abs(i)*2]
        if(side%2){
          const bend=11-Math.abs(i)*2
          stroke([[x,16],[x,bend],[end[0],bend-Math.abs(i)*4],end].map(turn),'#389d96')
        }else line(...turn([x,16]),...turn([x,7]),'#45b8a1')
        const [px,py]=side%2?turn(end):turn([x,7])
        oval(px,py,2,2,'#135560')
        rect(px-1,py-1,2,2,i%2?'#4fc6b3':mint)
        const [a,b]=turn([x,20]),[c,d]=turn([x,11])
        const pin=(w,color)=>rect(Math.min(a,c)-(a===c?w:0),Math.min(b,d)-(b===d?w:0),Math.abs(a-c)+1+(a===c?2*w:0),Math.abs(b-d)+1+(b===d?2*w:0),color)
        pin(2,ink);pin(1,'#d8914b')
        line(a,b,c,d,'#ffed9d')
      }
    }
    function caseLayer(x,y,w,h,c){
      rect(x+3,y,w-6,h,c);rect(x+1,y+1,w-2,h-2,c);rect(x,y+3,w,h-6,c)
    }
    caseLayer(63,15,55,55,ink)
    caseLayer(65,17,51,50,'#197172')
    caseLayer(66,18,49,47,'#52cfad')
    caseLayer(67,19,48,46,'#243e53')
    caseLayer(70,22,41,40,ink)
    caseLayer(71,23,39,38,'#12333e')
    rect(68,20,2,2,'#ffe3a2')
    // Rasterize the project's own CerberOS mark at sprite resolution.
    const logo=new Path2D('M156 43 A80 80 0 1 0 156 157 M100 50 A50 50 0 0 0 100 150 A50 50 0 0 0 100 50 A25 25 0 0 0 100 100 A25 25 0 0 1 100 150')
    ctx.save()
    ctx.lineWidth=18;ctx.lineCap='round'
    for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
      if(ctx.isPointInStroke(logo,92+x*5.7,100+y*5.7))rect(90+x,42+y,1,1,y<-6?'#e1fff2':y>8?'#43dbbb':mint)
    }
    ctx.restore()
  }

  function go({rect,oval,poly,line,stroke}) {
    // A nine-line goban. Both stones and grid use the same projected intersections.
    const point=(u,v)=>[90+(u-v)*7,37+(u+v)*3.5]
    const corners=r=>[[90,37-r],[90+2*r,37],[90,37+r],[90-2*r,37]]
    const ink='#321a26'
    oval(90,70,35,5,'#311b26')
    const [,right,,left]=corners(34)
    poly([left,right,[158,46],[90,80],[22,46]],ink)
    poly([[24,37],[90,69],[90,77],[24,45]],'#b86636')
    poly([[90,69],[156,37],[156,45],[90,77]],'#804032')
    for(const h of [3,6]){
      line(28,39+h,87,68+h,'#de8a45')
      line(93,68+h,153,38+h,'#9b5231')
    }
    poly(corners(34),ink)
    poly(corners(33),'#ffdc8d')
    poly(corners(32),'#efac55')
    for(let i=-4;i<=4;i++){
      line(...point(i,-4),...point(i,4),'#8f4926')
      line(...point(-4,i),...point(4,i),'#8f4926')
    }
    for(const [u,v] of [[-2,-2],[2,-2],[0,0],[-2,2],[2,2]]){
      const [x,y]=point(u,v);oval(x,y,2,1.5,ink)
    }
    const stones=[
      [-2,-2,0],[-1,-2,0],[-2,-1,1],[-3,-1,1],
      [2,-3,0],[2,-2,1],[1,-2,1],[2,0,0],
      [-3,2,1],[-2,2,0],[-1,2,0],[0,2,1],
      [2,1,0],[2,2,1]
    ]
    for(const [u,v,white] of stones.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){
      const [x,yy]=point(u,v),y=Math.round(yy)
      oval(x+1,y+1,5.5,2.7,'#a75d31')
      oval(x,y-1,5.9,3.6,ink)
      oval(x,y-1,5,2.7,white?'#c69e89':'#151326')
      oval(x,y-2,4.9,2.3,white?'#fff0ce':'#31314a')
      oval(x-1,y-3,3.1,1.2,white?'#fffef0':'#535773')
      rect(x-3,y-3,2,1,white?'#ffffff':'#a0a2bd')
    }
    stroke([[25,38],[90,70],[155,38]],'#ffc36a')
  }

  function volleyball({ rect }, ctx) {
    // Front view of the V5M5000, traced in the reference image's coordinates.
    const red=new Path2D('M199 154 Q365 119 548 152 L558 172 C504 280 296 180 206 302 Q137 407 197 506 L211 524 H563 L553 616 L475 652 Q347 584 191 546 L189 524 C79 391 113 239 199 154Z M468 73 L565 115 L565 145Z M592 170 L603 160 Q730 243 665 489 Q709 255 592 170')
    const green=new Path2D('M199 155 L207 99 L290 68 Q404 74 565 143 L565 159 C663 246 666 418 563 524 H211 L197 505 C256 375 423 459 521 372 Q631 268 553 163 Q507 124 199 155Z M191 546 L211 551 L299 647 L201 611Z M97 256 Q58 463 167 515 L154 546 L73 487 L65 306Z')
    const ramps=[
      ['#78809e','#98a2bb','#b8c4d7','#d7dfea','#f0f2f4','#fffdf4'],
      ['#7d1732','#ab203a','#ce3042','#e53f4c','#f7555e','#ff7371'],
      ['#064936','#076349','#087b59','#12926d','#22ab82','#52c39c']
    ]
    for(let y=-32;y<=32;y++)for(let x=-32;x<=32;x++){
      const r=(x*x+y*y)/1024
      if(r>1)continue
      const u=380+x*9.36,v=357+y*9.36
      const panel=ctx.isPointInPath(green,u,v)?2:ctx.isPointInPath(red,u,v)?1:0
      const light=.76*Math.sqrt(1-r)-.31*x/32-.50*y/32
      const grain=(x*3+y*7)%11===0?.12:0
      const shade=Math.min(5,Math.max(0,Math.floor((light+.25-grain)*4.9)))
      rect(90+x,42+y,1,1,r>.94?'#131e34':ramps[panel][shade])
    }
  }

  function cocktail({ rect, oval, poly, line, stroke, glint }) {
    const outline = '#351d3e'
    oval(90, 74, 30, 5, '#301833')
    oval(90, 72, 24, 6, outline)
    oval(90, 71, 22, 5, '#8d648c')
    oval(90, 70, 19, 4, '#542f5e')
    oval(90, 70, 13, 2, '#754872')
    stroke([[73,70],[77,73],[84,74],[96,74],[105,72]], '#c899bb')
    rect(86,44,8,25,outline)
    rect(88,45,4,23,'#ae7ca3')
    rect(88,49,1,17,'#e5b6d1')
    rect(90,48,1,17,'#754c78')
    oval(90,68,6,2,'#9c6d96')
    oval(89,67,4,1,'#e6b1cb')
    poly([[55,25],[125,25],[123,38],[116,45],[105,49],[96,51],[83,51],[74,49],[64,45],[58,38]],outline)
    poly([[57,25],[123,25],[120,37],[114,43],[104,47],[96,49],[83,49],[74,47],[65,43],[60,37]],'#cf547c')
    poly([[58,28],[121,28],[118,36],[112,41],[101,45],[86,46],[73,43],[65,39],[61,34]], '#f47897')
    poly([[60,30],[118,30],[115,35],[104,40],[85,42],[74,40],[65,36]], '#ff9aa8')
    oval(90,25,35,11,outline)
    oval(90,25,33,9,'#ffc6c5')
    oval(90,26,31,7,'#eb8b9d')
    oval(90,27,28,5,'#fca4af')
    stroke([[62,25],[66,21],[79,18],[90,18]],'#fbe1d9')
    stroke([[67,32],[80,34],[98,34],[110,32]],'#ffdbcb')
    stroke([[63,34],[66,39],[72,43],[81,45]],'#ffb5bc')
    rect(92,44,6,1,'#ff9cad')
    glint(62,22,'#ffe4df')

    // The inside half of the cut is behind the glass, the rind overlaps its outside.
    const cx=119,cy=20
    oval(cx+1,cy,13,14,'#23372b')
    oval(cx+1,cy,12,13,'#427333')
    oval(cx-1,cy,11,13,'#83b63e')
    oval(cx-1,cy,10,11,'#f5f0a4')
    oval(cx-1,cy,9,10,'#bdd848')
    for(const [x,y] of [[113,12],[119,10],[125,14],[127,21],[123,28],[116,30],[110,24],[110,17]]){
      line(118,20,x,y,'#f4f1a0')
    }
    stroke([[110,16],[112,12],[116,9],[120,9]],'#ffffbe')
    oval(118,20,2,2,'#fff6bf')
    poly([[118,20],[115,35],[105,32],[111,28]],outline)
    poly([[117,23],[114,33],[104,33],[104,31],[110,28]],'#ffc6c5')
    poly([[116,26],[113,31],[105,32],[101,29],[108,27]],'#fca4af')
    stroke([[102,33],[110,31],[116,25]],'#fff1db')
    stroke([[117,22],[115,31],[114,33]],'#354628')
    stroke([[117,24],[117,31],[116,32]],'#e4ed79')
  }

  const artwork = [saturn, arcade, chip, go, volleyball, cocktail]
  window.drawSprite = (canvas, index, day = false) => {
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    const pen = painter(context)
    backdrop(context, pen, index, day)
    artwork[index](pen,context)
  }
})()
