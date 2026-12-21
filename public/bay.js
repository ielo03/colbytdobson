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

// Short glints in the exposed water below the moon, between the deck and shore.
for (const [x,y,width] of [[1198,766,4],[1206,772,3],[1193,778,6],[1201,784,4],
  [1188,790,3],[1197,796,8],[1204,805,4],[1192,811,5],[1198,820,3]]) {
  sky.fillStyle = '#fff1cb99'
  sky.fillRect(nightX(x)-Math.floor(width/2),nightY(y),width,1)
}

// A faint cool reflection from the distant tower crown.
sky.fillStyle = '#86dcf792'
for (const [x,y,w] of [[258,742,3],[252,748,5],[261,754,2],[255,763,4],[250,772,3]]) {
  sky.fillRect(nightX(x),nightY(y),w,1)
}
