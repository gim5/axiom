// Load teacher-selected plain text in memory only. No storage or network requests.
async function readClasswork(file){
 if(!file || file.size>100000)throw Error()
 const parts=(await file.text()).trim().split(/^Вариант [12][ \t]*\r?$/m)
 if(parts.length!==3||parts[0]||!parts[1].trim()||!parts[2].trim())throw Error()
 return parts.slice(1).map(text=>text.trim())
}
function mountClasswork(root,minutes,{title,format,allowPaper=false}={}){
 root.classList.add('classwork')
 const timerTools=minutes ? '<time role="timer"></time><label><input type="number" min="1" max="90" value="'+minutes+'"> мин</label><button data-clock>Старт</button><button data-reset>Сброс</button>' : ''
 root.innerHTML='<div class="paper-tools"><strong>Самостоятельная работа</strong>'+timerTools+'<button data-expand>Развернуть</button><div class="paper-zoom" hidden><button data-less aria-label="Уменьшить текст">А−</button><button data-fit title="Автоматический размер текста">Авто</button><button data-more aria-label="Увеличить текст">А+</button></div></div>'+
 '<div class="paper-select"><label>Выбрать файл с вариантами <input type="file" accept=".txt,text/plain"></label><p>Файл открывается только на этом устройстве. После обновления страницы выбери его снова.</p><output role="status"></output></div>'+
 '<div class="paper-views" hidden><button>Оба варианта</button><button>Вариант 1</button><button>Вариант 2</button><button>Скрыть</button><button>Закрыть работу</button></div><div class="papers" hidden><article></article><article></article></div>'
 const find=s=>root.querySelector(s)
 if(title)find('.paper-tools strong').textContent=title
 const file=find('[type=file]'),duration=find('[type=number]'),clock=find('time'),play=find('[data-clock]'),expand=find('[data-expand]')
 const sheets=find('.papers'),views=find('.paper-views'),select=find('.paper-select')
 let left,deadline=0,interval,loaded=false
 function draw(){
  if(!clock)return
  const s=Math.ceil(left/1000)
  clock.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
  clock.classList.toggle('ending',s<=60)
  play.textContent=deadline?'Пауза':left===0?'Время вышло':duration.disabled?'Продолжить':'Старт'
  play.disabled=left===0||(!loaded&&!allowPaper)
  if(!sheets.hidden&&clock.dataset.phase!==play.textContent){clock.dataset.phase=play.textContent;schedule()}
 }
 function pause(){
  clearInterval(interval)
  if(deadline)left=Math.max(0,deadline-Date.now())
  deadline=0
  draw()
 }
 function reset(){
  if(!clock)return
  pause()
  duration.disabled=false
  duration.value=Math.max(1,Math.min(90,Math.round(Number(duration.value)||minutes)))
  left=Number(duration.value)*60000
  draw()
 }
 if(clock){
  duration.value=minutes
  duration.onchange=reset
  find('[data-reset]').onclick=reset
  play.onclick=()=>{
   if(deadline)return pause()
   duration.disabled=true
   deadline=Date.now()+left
   interval=setInterval(()=>{
    left=Math.max(0,deadline-Date.now())
    if(!left)pause()
    else draw()
   },200)
   draw()
  }
 }
 const zoom=find('.paper-zoom'),auto=find('[data-fit]')
 let manual=false,frame
 function applySize(size){
  sheets.style.fontSize=size+'px'
  find('[data-less]').disabled=size<=14
  find('[data-more]').disabled=size>=96
 }
 function fit(){
  if(sheets.hidden||manual)return
  if(document.fullscreenElement!==root){
   sheets.style.fontSize=''
   find('[data-less]').disabled=find('[data-more]').disabled=false
   return
  }
  if(!root.clientHeight)return
  // Measure both visible papers at the same size, including wrapped toolbars.
  root.scrollTop=0
  let low=16,high=96
  while(low<high){
   const size=Math.ceil((low+high)/2)
   sheets.style.fontSize=size+'px'
   if(root.scrollHeight<=root.clientHeight && root.scrollWidth<=root.clientWidth)low=size
   else high=size-1
  }
  applySize(low)
 }
 function schedule(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(fit)
 }
 function resetZoom(){
  manual=false
  auto.setAttribute('aria-pressed','true')
  schedule()
 }
 function adjust(delta){
  const current=parseFloat(getComputedStyle(sheets).fontSize)
  manual=true
  auto.setAttribute('aria-pressed','false')
  applySize(Math.max(14,Math.min(96,Math.round(current)+delta)))
 }
 find('[data-less]').onclick=()=>adjust(-2)
 find('[data-more]').onclick=()=>adjust(2)
 auto.onclick=resetZoom
 window.addEventListener('resize',schedule)
 document.fonts?.addEventListener('loadingdone',schedule)
 function view(i){
  sheets.hidden=zoom.hidden=i>=3
  if(!sheets.hidden)resetZoom()
  select.hidden=i<3
  ;[...sheets.children].forEach((a,j)=>a.hidden=i>0&&i!==j+1)
  ;[...views.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 function close(){
  loaded=false
  file.value=''
  find('output').textContent=''
  for(const a of sheets.children)a.replaceChildren()
  views.hidden=true
  view(3)
  reset()
 }
 ;[...views.children].forEach((b,i)=>b.onclick=()=>i===4?close():view(i))
 file.onchange=async()=>{
  const f=file.files[0]
  if(!f)return
  close()
  try{
   const parts=await readClasswork(f)
   ;[...sheets.children].forEach((a,i)=>{
    const h=document.createElement('h2')
    h.textContent='Вариант '+(i+1)
    a.append(h)
    for(const text of parts[i].split(/\r?\n\s*\r?\n/)){
     const p=document.createElement('p')
     if(format)p.append(format(text))
     else p.textContent=text
     a.append(p)
    }
   })
   loaded=true
   views.hidden=false
   find('output').textContent=f.name+' загружен. Выбери вариант для показа.'
   draw()
  }catch{find('output').textContent='Выбери текстовый файл с заголовками «Вариант 1» и «Вариант 2» на отдельных строках.'}
 }
 function sync(){expand.textContent=document.fullscreenElement===root?'Свернуть':'Развернуть';resetZoom()}
 expand.hidden=!document.fullscreenEnabled
 expand.onclick=async()=>{
  try{
   if(document.fullscreenElement===root)await document.exitFullscreen()
   else await root.requestFullscreen()
  }catch{expand.title='Полный экран недоступен'}
 }
 document.addEventListener('fullscreenchange',sync)
 close()
 return ()=>{
  if(deadline)pause()
  view(3)
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',schedule)
  document.fonts?.removeEventListener('loadingdone',schedule)
  document.removeEventListener('fullscreenchange',sync)
  if(document.fullscreenElement===root)document.exitFullscreen()
 }
}
