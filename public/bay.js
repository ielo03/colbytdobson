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
