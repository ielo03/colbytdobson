// Sparse single pixels and a few four-point glints in the open part of the sky.
const stars = document.querySelector('#stars')
const sky = stars.getContext('2d')
let seed = 659
function nextStar() {
  seed = seed * 16807 % 2147483647
  return seed / 2147483647
}
for(let i=0;i<220;i++){
  const x=Math.floor(nextStar()*600)
  const y=Math.floor(nextStar()*167)
  if(y>40 && x>33 && x<306 && nextStar()>.18)continue
  if(x>440 && y>38 || x>378 && x<433 && y>67 && y<120)continue
  sky.fillStyle=['#fff1cba6','#c4c3ff85','#e8dbff66','#fff2dd'][i%4]
  sky.fillRect(x,y,1,1)
}
for(const [x,y] of [[78,48],[301,83],[355,135],[567,60],[22,118]]){
  sky.fillStyle='#fff0c8'
  sky.fillRect(x-1,y,3,1)
  sky.fillRect(x,y-2,1,5)
}

// Pair the far cable markers with the lights on the nearer cable.
// Positions are in the original night illustration's coordinates.
const nightX = x => Math.round(x * stars.width / 1774)
const nightY = y => Math.round(y * stars.height / 887)
for (const [x,y,r] of [[1401,305,2],[1251,484,2],[1127,590,1],[925,614,1]]) {
  const cx = nightX(x), cy = nightY(y)
  sky.fillStyle = '#ff1f3960'
  sky.fillRect(cx-r,cy-r,2*r+1,2*r+1)
  sky.fillStyle = '#ff2137'
  sky.fillRect(cx-1,cy-1,3,3)
  sky.fillStyle = '#fff4da'
  sky.fillRect(cx,cy,1,1)
}

// Both themes have the same tower positions. Draw the cable segments shared
// by the two illustrations on their native pixel grid so they stay registered.
const cables = document.querySelector('#bridge-cables').getContext('2d')
function cable(x1,y1,x2,y2,width,highlight,shadow) {
  const steps = Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))/width)
  for (const [offset,color] of [[width,shadow],[0,highlight]]) {
    cables.fillStyle = color
    for(let i=0;i<=steps;i++) {
      const x = Math.round(x1+(x2-x1)*i/steps)
      const y = Math.round(y1+(y2-y1)*i/steps)
      cables.fillRect(x,y+offset,width+1,width)
    }
  }
}

// The back cable rises from the span toward the right saddle. The left
// upright and top crossbeam occlude it except in the opening between them.
cable(1446,251,1471,222,3,'#d64720','#6a1427')
// The near cable crosses the face of the distant tower before the low point.
cable(874,532,903,586,2,'#f45c2b','#601126')
// Short glints in the exposed water below the moon, between the deck and shore.
for (const [x,y,width] of [[1198,766,4],[1206,772,3],[1193,778,6],[1201,784,4],
  [1188,790,3],[1197,796,5],[1204,805,4],[1192,811,5],[1198,820,3]]) {
  sky.fillStyle = '#fff1cb66'
  sky.fillRect(nightX(x)-Math.floor(width/2),nightY(y),width,1)
}

// Hanger stations follow the perspective of each rail. Each tuple gives the
// horizontal position, attachment height and deck (or foreground) height.
// Draw the recessed row first, stopping at the back edge of the road.
function hanger(x,top,bottom,width,front) {
  cables.fillStyle = front ? '#711b31' : '#862339'
  cables.fillRect(x,top,width,bottom-top)
  cables.fillStyle = front ? '#ff6539' : '#c83b32'
  cables.fillRect(x,top,front && width>=4 ? 2 : 1,bottom-top)
}
const recessed = [
  [911,596,672],[920,609,672],[930,620,671],[940,627,671],[951,633,671],
  [963,639,670],[976,643,671],[990,644,672],[1005,645,674],[1021,644,676],
  [1038,640,677],[1056,634,681],[1076,628,682],[1089,619,686],
  [1111,605,689],[1129,593,694],[1147,580,696],[1164,565,700],[1181,552,702],
  [1202,533,706],[1224,513,709],[1246,490,714],[1268,467,719],[1291,444,722],
  [1315,416,727],[1338,389,732],[1361,361,736],[1385,331,741],
  [1554,179,774],[1588,197,781],[1624,215,776],[1664,236,747],
  [1699,253,727],[1742,275,721]
]
for (const [x,y,end] of recessed) hanger(x,y,end,x<1100?1:2,false)

// Carry the front row uninterrupted across the rear cable and tower braces.
const frontSpan = [
  [1100,574,697],[1119,557,702],[1138,540,706],[1155,522,709],
  [1172,504,712],[1190,484,716],[1213,458,720],[1235,433,725],
  [1257,402,729],[1280,373,734],[1303,342,739],[1326,307,744],
  [1349,273,749],[1373,238,754],[1397,202,759]
]
for (const [x,y,end] of frontSpan) hanger(x-1,y,end,3,true)
for (const [x,end] of [[1450,778],[1480,785],[1512,792],[1544,798],[1578,805],
  [1613,786],[1650,765],[1689,727],[1730,717],[1772,732]]) {
  hanger(x-2,Math.round(158+(x-1428)*.475),end,4,true)
}
// This strand runs in front of the crossbeam and the opposite rail's hangers.
cable(1428,157,1550,211,3,'#fd612a','#6d1520')
cable(1550,211,1774,322,3,'#fd612a','#6d1520')

// Tint only the blue land behind the bridge. Keep the ridgeline, shadows,
// skyline and bridge details on the original pixel grid.
const sunrise = document.querySelector('#bay img.daylight')
function greenSlopes() {
  const land = document.createElement('canvas')
  land.className = 'daylight slopes'
  land.width = 762
  land.height = 100
  const ctx = land.getContext('2d')
  ctx.drawImage(sunrise,508,638,762,100,0,0,762,100)
  const strip = ctx.getImageData(0,0,762,100)
  const pixels = strip.data
  for(let i=0;i<pixels.length;i+=4) {
    const r=pixels[i], g=pixels[i+1], b=pixels[i+2]
    const x=i/4%land.width+508
    if(b<127 || b-g<48 || g-r<12 || (x>1150 && i/4>=land.width*90)) {
      pixels[i+3]=0
      continue
    }
    const light=Math.max(0,Math.min(1,(b-145)/54))
    pixels[i]=28+67*light
    pixels[i+1]=87+62*light
    pixels[i+2]=102+28*light
    pixels[i+3]=Math.min(220,(x-508)*1.4)
  }
  ctx.putImageData(strip,0,0)
  sunrise.after(land)
}
if(sunrise.naturalWidth) greenSlopes()
else sunrise.addEventListener('load',greenSlopes,{once:true})
