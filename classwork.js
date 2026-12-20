// Load teacher-selected plain text in memory only. No storage or network requests.
function mountClasswork(root,minutes){
 root.classList.add('classwork')
 root.innerHTML='<div class="paper-tools"><strong>Самостоятельная работа</strong><time role="timer"></time><label><input type="number" min="1" max="90" value="'+minutes+'"> мин</label><button data-clock>Старт</button><button data-reset>Сброс</button><button data-expand>Развернуть</button></div>'+
 '<div class="paper-select"><label>Выбрать файл с вариантами <input type="file" accept=".txt,text/plain"></label><p>Файл открывается только на этом устройстве. После обновления страницы выбери его снова.</p><output role="status"></output></div>'+
 '<div class="paper-views" hidden><button>Оба варианта</button><button>Вариант 1</button><button>Вариант 2</button><button>Скрыть</button><button>Закрыть работу</button></div><div class="papers" hidden><article></article><article></article></div>'
 const find=s=>root.querySelector(s)
 const file=find('[type=file]'),duration=find('[type=number]'),clock=find('time'),play=find('[data-clock]'),expand=find('[data-expand]')
 const sheets=find('.papers'),views=find('.paper-views'),select=find('.paper-select')
 duration.value=minutes
 let left,deadline=0,interval,loaded=false
 function draw(){
  const s=Math.ceil(left/1000)
  clock.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
  clock.classList.toggle('ending',s<=60)
  play.textContent=deadline?'Пауза':left===0?'Время вышло':duration.disabled?'Продолжить':'Старт'
  play.disabled=left===0||!loaded
 }
 function pause(){
  clearInterval(interval)
  if(deadline)left=Math.max(0,deadline-Date.now())
  deadline=0
  draw()
 }
 function reset(){
  pause()
  duration.disabled=false
  duration.value=Math.max(1,Math.min(90,Math.round(Number(duration.value)||minutes)))
  left=Number(duration.value)*60000
  draw()
 }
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
 function view(i){
  sheets.hidden=i>=3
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
   if(f.size>100000)throw Error()
   const parts=(await f.text()).trim().split(/^Вариант [12][ \t]*\r?$/m)
   if(parts.length!==3||parts[0]||!parts[1].trim()||!parts[2].trim())throw Error()
   ;[...sheets.children].forEach((a,i)=>{
    const h=document.createElement('h2')
    h.textContent='Вариант '+(i+1)
    a.append(h)
    for(const text of parts[i+1].trim().split(/\r?\n\s*\r?\n/)){
     const p=document.createElement('p')
     p.textContent=text
     a.append(p)
    }
   })
   loaded=true
   views.hidden=false
   find('output').textContent=f.name+' загружен. Выбери вариант для показа.'
   draw()
  }catch{find('output').textContent='Выбери текстовый файл с заголовками «Вариант 1» и «Вариант 2» на отдельных строках.'}
 }
 function sync(){expand.textContent=document.fullscreenElement===root?'Свернуть':'Развернуть'}
 expand.hidden=!document.fullscreenEnabled
 expand.onclick=async()=>{
  try{
   if(document.fullscreenElement===root)await document.exitFullscreen()
   else await root.requestFullscreen()
  }catch{expand.title='Полный экран недоступен'}
 }
 document.addEventListener('fullscreenchange',sync)
 close()
 return ()=>{if(deadline)pause();view(3);if(document.fullscreenElement===root)document.exitFullscreen()}
}
