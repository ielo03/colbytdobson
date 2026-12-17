if (!document.querySelector('#time')) {
  document.body.insertAdjacentHTML('afterbegin',`<nav class="tool-nav wrap" aria-label="Main">
    <a class="logo" href="/" aria-label="Colby Dobson home"><img src="assets/cd.svg" alt=""></a>
    <a href="/#featured">← Featured</a>
    <label class="switch">
<input type="checkbox" role="switch" id="time" aria-label="Dark mode">
<span class="track" aria-hidden="true">
<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>
<svg viewBox="0 0 24 24"><path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/></svg>
</span>
</label>
  </nav>`)
}
const time=document.querySelector('#time')
function syncTheme(){
  const dark=applyTheme()
  time.checked=dark
  time.title=dark?'Switch to light mode':'Switch to dark mode'
  document.querySelector('#bay')?.setAttribute('aria-label','Pixel art of San Francisco and the Golden Gate Bridge '+(dark?'at twilight':'in daylight'))
}
syncTheme()
deviceDark.addEventListener('change',syncTheme)
time.onchange=()=>{
  themeChoice=time.checked?'dark':'light'
  try { localStorage.setItem('portfolio-theme',themeChoice) } catch {}
  syncTheme()
}
function paintArt(container,index){
  const layers=container.querySelectorAll('.art')
  drawSprite(layers[0],index)
  drawSprite(layers[1],index,true)
}

const art='<span class="scene" aria-hidden="true"><canvas class="art"></canvas><canvas class="art daylight"></canvas></span>'
document.querySelectorAll('[data-sprite]').forEach(el=>{
  el.innerHTML=art
  paintArt(el,Number(el.dataset.sprite))
})
window.addEventListener('pageshow',()=>{
  try { themeChoice=localStorage.getItem('portfolio-theme') } catch {}
  syncTheme()
})
