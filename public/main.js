const cards=[...document.querySelectorAll('[data-project]')]
const homeTitle='Colby Dobson | Software Engineer & Researcher'
const slugFromURL=()=>location.pathname.split('/projects/')[1]

for(const scene of document.querySelectorAll('main [data-art]'))paintArt(scene,+scene.dataset.art)

function restorePage(){
  if(location.hash==='#tools'){
    history.replaceState(null,'','#featured')
    document.querySelector('#featured').scrollIntoView()
  }
  const slug=slugFromURL()
  const selected=cards.find(a=>a.dataset.project===slug)
  const dialog=selected && document.getElementById('project-'+slug)
  const open=document.querySelector('dialog[open]')
  if(open && open!==dialog)open.close()
  if(!dialog){document.title=homeTitle;return}
  if(!dialog.open){
    const scene=dialog.querySelector('[data-art]')
    paintArt(scene,+scene.dataset.art)
    dialog.querySelector('.feedback').replaceChildren()
    document.title=dialog.querySelector('h2').textContent+' | Colby Dobson'
    dialog.showModal()
    dialog.scrollTop=0
  }
}
for(const card of cards){
  const dialog=document.getElementById('project-'+card.dataset.project)
  card.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return
    event.preventDefault()
    history.pushState({fromGrid:true},'',card.href)
    restorePage()
  })
  function dismiss(){
    if(history.state?.fromGrid){history.back();return}
    history.replaceState(null,'','/#projects')
    restorePage()
    card.focus({preventScroll:true})
    document.querySelector('#projects').scrollIntoView()
  }
  dialog.querySelector('.close').onclick=dismiss
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
  }
}
window.addEventListener('popstate',restorePage)
window.addEventListener('hashchange',restorePage)
restorePage()

for(const button of document.querySelectorAll('[data-copy]')){
  const status=button.nextElementSibling
  let timer
  button.onclick=async()=>{
    const email=button.dataset.copy==='email'
    const text=email?document.querySelector('.email').textContent.trim():
      location.href
    clearTimeout(timer)
    try{
      await navigator.clipboard.writeText(text)
      status.textContent=email?'Email copied':'Link copied'
      timer=setTimeout(()=>status.replaceChildren(),2300)
    }catch{
      const input=document.createElement('input')
      input.value=text
      input.readOnly=true
      input.className='copy-fallback'
      status.replaceChildren('Select and copy',input)
      input.select()
    }
  }
}
