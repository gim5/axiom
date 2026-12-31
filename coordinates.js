import {startStudio} from './coordinates-studio.js?v=1'

const $=id=>document.getElementById(id)
const num=n=>String(n).replaceAll('-','−')
const pt=p=>'('+p.map(num).join('; ')+')'
const term=n=>n<0?'('+num(n)+')':String(n)
const root=s=>`<span class="root"><svg viewBox="0 0 18 32" preserveAspectRatio="none" aria-label="корень из"><path d="M1 18L5 16L10 30L17 1H18" stroke="currentColor" stroke-width="2" fill="none"/></svg><span>${s}</span></span>`
function length(n){
  if(!n)return '0'
  let d=Math.floor(Math.sqrt(n))
  while(n%(d*d))d--
  return d*d===n?String(d):(d===1?'':d)+root(n/(d*d))
}
const xColor='#175ab5',yColor='#ad4b04',green='#00785b'
const start=[[-2,1],[2,4]], initial=[[-4,3],[2,5],[4,-2],[-3,-4]]
let warm=structuredClone(initial), points=structuredClone(start), selected=-1, mode=2, step=0
function plane(id,P,{focus=-1,legs=false,values=false,symbol=false,limit=6}={}){
  const host=$(id), w=520,h=440, unit=190/limit
  const xy=([x,y])=>[260+x*unit,220-y*unit]
  const line=([x,y],[a,b],color='#dce2f1',width=1,dash='')=>
    `<path d="M${x} ${y}L${a} ${b}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
  const label=(x,y,t,c='',style='')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="middle" style="${style}">${t}</text>`
  let s=''
  for(let i=-limit;i<=limit;i++){
    const [x,y]=xy([i,i])
    s+=line([x,12],[x,h-12])+line([12,y],[w-12,y])
    if(!symbol && i%(limit>10?3:1)===0){
      const onSegment=P.length===2
      const coversX=onSegment&&P[0][0]===i&&P[1][0]===i&&P[0][1]*P[1][1]<=0
      const coversY=onSegment&&P[0][1]===i&&P[1][1]===i&&P[0][0]*P[1][0]<=0
      if(!coversX&&(focus<0||P[focus][0]!==i))s+=label(x-(i?0:10),239,num(i))
      if(i && !coversY && (focus<0||P[focus][1]!==i) && !(legs && y===xy(P[1])[1]))s+=label(242,y+5,num(i))
    }
  }
  s+=line([10,220],[509,220],'#5f6581',2)+line([260,430],[260,9],'#5f6581',2)
  s+='<path d="M498 214l11 6-11 6M254 20l6-11 6 11" fill="none" stroke="#5f6581" stroke-width="2"/>'
  s+=label(502,205,'x','label')+label(280,21,'y','label')
  const [A,B]=P.map(xy),[a,b]=A,[c,d]=B
  if(symbol){
    s+=label(a-17,243,'x<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>','label')+label(c,243,'x<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan>','label')+label(240,b+6,'y<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>','label')+label(240,d-9,'y<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan>','label')
    for(const [x,y] of [A,B])s+=line([x,220],[x,y],'#8c93ae',1.5,'5 4')+line([260,y],[x,y],'#8c93ae',1.5,'5 4')
  }
  if(focus>=0){
    const [x,y]=xy(P[focus])
    s+=line([x,220],[x,y],yColor,2,'6 4')+line([260,y],[x,y],xColor,2,'6 4')
    if(P[focus][0])s+=label(x,240,num(P[focus][0]),'label','--tone:'+xColor)
    if(P[focus][1])s+=label(241,y+5,num(P[focus][1]),'label','--tone:'+yColor)
  }
  if(legs&&a!==c&&b!==d){
    const C=[a,d],u=Math.sign(c-a),v=Math.sign(b-d)
    s+='<g class="draw">'+line(B,C,xColor,4)+line(C,A,yColor,4,'9 4')
    s+=`<path d="M${a+12*u} ${d}v${12*v}h${-12*u}" stroke="#535c75" fill="none" stroke-width="2"/>`
    s+=label(a-15*u,d-17*v+5,'C','label')
    if(values){
      s+=label((a+c)/2+(Math.abs((a+c)/2-260)<15?(symbol?63:24):0),d-22*v+6,symbol?'|x<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan> − x<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>|':Math.abs(P[0][0]-P[1][0]),'label','--tone:'+xColor)
      s+=label(a-(symbol?57:22)*u,(b+d)/2+6,symbol?'|y<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan> − y<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>|':Math.abs(P[0][1]-P[1][1]),'label','--tone:'+yColor)
    }
    s+='</g>'
  }
  if(P.length===2)s+=line(A,B,green,5)
  P.forEach((p,i)=>{
    const [x,y]=xy(p),name=(id==='warm'?'ABCD':'AB')[i],interactive=id==='warm'||id==='lab'
    const dx=P.length===2?(i?1:-1)*(c<a?-1:1)*17:(x<260?-17:17)
    s+=label(x+dx,y+(symbol&&i?29:y<45?26:-13),symbol?['A (x<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>; y<tspan dy="5" font-size="13">1</tspan><tspan dy="-5">&#8203;</tspan>)','B (x<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan>; y<tspan dy="5" font-size="13">2</tspan><tspan dy="-5">&#8203;</tspan>)'][i]:name,'label')
    s+=`<g ${interactive?'class="handle" tabindex="0" role="button" aria-label="'+name+' '+pt(p)+'" data-i="'+i+'"':''}><circle cx="${x}" cy="${y}" r="8" fill="${i===focus?'#ad4b04':'#6633b8'}" stroke="white" stroke-width="2"/><circle cx="${x}" cy="${y}" r="20" fill="transparent"/></g>`
  })
  host.innerHTML=`<svg class="board" viewBox="0 0 520 440" aria-label="Координатная плоскость">${s}</svg>`
}
function drawWarm(){
  plane('warm',warm,{focus:selected})
  $('readout').textContent=selected<0?'':'ABCD'[selected]+pt(warm[selected])
}
function bind(id){
  const el=$(id)
  let drag=null
  function move(i,x,y){
    const p=id==='warm'?warm:points
    const clamp=v=>Math.max(-6,Math.min(6,v))
    p[i]=[clamp(x),clamp(y)]
    if(id==='warm'){selected=i;drawWarm();return}
    if(mode<2)p[1-i][1-mode]=p[i][1-mode]
    drawLab()
  }
  el.onpointerdown=e=>{
    const g=e.target.closest('.handle')
    if(!g)return
    drag=+g.dataset.i
    el.setPointerCapture(e.pointerId)
    if(id==='warm'){selected=drag;drawWarm()}
  }
  el.onpointermove=e=>{
    if(drag===null||!el.hasPointerCapture(e.pointerId))return
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.firstChild.getScreenCTM().inverse())
    const scale=6/190
    move(drag,Math.round((pos.x-260)*scale),Math.round((220-pos.y)*scale))
  }
  el.onlostpointercapture=()=>drag=null
  el.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],Enter:[0,0],' ':[0,0]}[e.key]
    if(!delta)return
    e.preventDefault()
    const i=+e.target.dataset.i,[x,y]=(id==='warm'?warm:points)[i]
    move(i,x+delta[0],y+delta[1])
    el.querySelectorAll('.handle')[i].focus()
  }
}
function resetWarm(P){
  warm=structuredClone(P)
  selected=-1
  drawWarm()
}
$('shuffle').onclick=()=>resetWarm(initial.map(p=>p.map(v=>Math.sign(v)*(1+Math.floor(Math.random()*5)))))
document.querySelector('[data-reset=warm]').onclick=()=>resetWarm(initial)
$('triangles').innerHTML=[[3,4],[6,8],[2,3]].map(([a,b],i)=>`<div><svg viewBox="0 0 180 130" aria-label="Катеты ${a} и ${b}"><path d="M35 100V${100-112*a/b}L147 100Z" fill="#e8e4ff" stroke="#5742c4" stroke-width="3"/><path d="M35 88h12v12" fill="none" stroke="#5742c4"/><g font-size="21" fill="#272443"><text x="12" y="68">${a}</text><text x="85" y="123">${b}</text><text x="99" y="47">?</text></g></svg><button>${i+1}) Ответ</button><output hidden>c = ${length(a*a+b*b)}</output></div>`).join('')
$('triangles').querySelectorAll('button').forEach(b=>b.onclick=()=>b.nextElementSibling.hidden=!b.nextElementSibling.hidden)
const cases=[...$('cases').querySelectorAll('button:not([data-reset])')]
function setMode(m){
  $('cases').dataset.item=m+1
  mode=m;step=0;points=structuredClone(start)
  if(m<2)points[1][1-m]=points[0][1-m]
  drawLab()
}
function drawLab(){
  const [[a,b],[c,d]]=points,x=Math.abs(c-a),y=Math.abs(d-b)
  cases.forEach((btn,i)=>btn.setAttribute('aria-pressed',mode===i))
  plane('lab',points,{legs:step>=1,values:step>=2})
  $('coords').textContent='A'+pt(points[0])+', B'+pt(points[1])
  const straight=!x||!y
  const rows=straight?[
    x||y?'AB = ?':'AB = 0',
    x?'AB = |'+num(c)+' − '+term(a)+'| = '+x:'AB = |'+num(d)+' − '+term(b)+'| = '+y,
    x?'AB = |x<sub>2</sub> − x<sub>1</sub>|':y?'AB = |y<sub>2</sub> − y<sub>1</sub>|':'AB = 0'
  ]:[
    'AB = ?',
    'C '+pt([a,d]),
    `<span class="x">BC = |${num(c)} − ${term(a)}| = ${x}</span><br><span class="y">AC = |${num(d)} − ${term(b)}| = ${y}</span>`,
    `AB² = BC² + AC²<br>AB² = <span class="x">${x}²</span> + <span class="y">${y}²</span>`,
    '<b class="z">AB = '+length(x*x+y*y)+'</b>'
  ]
  if(!x&&!y)rows.length=1
  const visible=Math.min(step,rows.length-1)
  $('steps').innerHTML=rows.slice(visible?1:0,visible+1).map(r=>'<div class="math">'+r+'</div>').join('')
  $('prev').disabled=!step
  $('next').textContent=(straight?['Найти длину','Обобщить']:['Достроить треугольник','Найти катеты','Теорема Пифагора','Найти длину'])[visible]||'Сначала'
  if(visible===rows.length-1){
    $('next').textContent=['По вертикали →','Произвольно →','Сначала'][mode]
    $('next').onclick=()=>setMode(Math.min(2,mode+1))
  }else $('next').onclick=()=>{step=visible+1;drawLab()}
}
cases.forEach((btn,i)=>btn.onclick=()=>setMode(i))
$('prev').onclick=()=>{step--;drawLab()}
document.querySelector('[data-reset=lab]').onclick=()=>setMode(mode)
drawWarm();bind('warm');bind('lab');setMode(0)
let stage=0
function proof(){
  plane('symbol',[[-4,4],[4,-2]],{legs:stage>0,values:stage>0,symbol:true})
  const sum='<span class="x">(x<sub>2</sub> − x<sub>1</sub>)²</span> + <span class="y">(y<sub>2</sub> − y<sub>1</sub>)²</span>'
  const rows=[
    '<div class="math"><span class="x">BC = |x<sub>2</sub> − x<sub>1</sub>|</span>, <span class="y">AC = |y<sub>2</sub> − y<sub>1</sub>|</span>.</div>',
    '<div class="math">AB² = BC² + AC²</div>',
    '<div class="math">= |x<sub>2</sub> − x<sub>1</sub>|² + |y<sub>2</sub> − y<sub>1</sub>|²<br>= '+sum+'.</div>',
    '<h4>В тетрадь</h4>Тогда формулу расстояния между точками A (x<sub>1</sub>; y<sub>1</sub>) и B (x<sub>2</sub>; y<sub>2</sub>) можно записать так:<div class="math final">AB = '+root(sum)+'</div>'
  ]
  $('proof').innerHTML=rows.slice(0,stage).join('')
  $('derive').textContent=['Показать катеты','Теорема Пифагора','Подставить','Записать формулу'][stage]||'Готово'
  $('derive').disabled=stage===4
}
$('derive').onclick=()=>{stage++;proof()}
$('restart').onclick=()=>{stage=0;proof()}
proof()
const examples=[[2,4,5,8],[-3,1,4,1],[3,-7,6,-3],[5,-2,-2,-2]]
let example=0, nums=examples[0], slots, chosen, order
function reset(shuffle=false){
  if(shuffle)order=[2,1,0,3].sort(()=>Math.random()-.5)
  slots=[null,null,null,null];chosen=null;render()
}
function place(i,j){
  slots=slots.map(n=>n===i?null:n)
  slots[j]=i;chosen=null;render()
}
function render(){
  $('given').dataset.item=example+1
  $('feedback').textContent=''
  $('given').textContent=(example%2+1)+') A '+pt(nums.slice(0,2))+', B '+pt(nums.slice(2))+(example%2?'.':';')
  const box=j=>`<button aria-label="Ячейка ${j+1}, ${slots[j]===null?'пусто':nums[slots[j]]}" data-j="${j}">${slots[j]===null?'?':term(nums[slots[j]])}</button>`
  $('slots').innerHTML='AB = '+root('('+box(0)+'−'+box(1)+')² + ('+box(2)+'−'+box(3)+')²')
  $('tiles').innerHTML=order.map(i=>`<button data-t="${i}" aria-pressed="${chosen===i}" ${slots.includes(i)?'disabled':''}>${num(nums[i])}</button>`).join('')
  $('slots').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>place(chosen,j))
  $('tiles').querySelectorAll('button').forEach(b=>{
    const i=+b.dataset.t
    b.onclick=()=>{chosen=chosen===i?null:i;render();$('tiles').querySelector('[data-t="'+i+'"]').focus({preventScroll:true})}
    b.onpointerdown=e=>{
      if(b.disabled)return
      b.setPointerCapture(e.pointerId)
      let ghost
      b.onpointermove=f=>{
        if(!b.hasPointerCapture(e.pointerId)||Math.hypot(f.clientX-e.clientX,f.clientY-e.clientY)<6)return
        if(!ghost){ghost=b.cloneNode(true);ghost.className='ghost';document.body.append(ghost)}
        ghost.style.left=f.clientX+'px';ghost.style.top=f.clientY+'px'
      }
      b.onpointercancel=()=>ghost?.remove()
      b.onpointerup=f=>{
        if(!ghost)return
        ghost.remove()
        const target=document.elementFromPoint(f.clientX,f.clientY)?.closest('[data-j]')
        if(target)place(i,+target.dataset.j)
      }
    }
  })
}
$('check').onclick=()=>{
  if(slots.includes(null)){$('feedback').textContent='Заполните все четыре ячейки.';return}
  const pair=(a,b)=>[a,b].sort((x,y)=>x-y).join(',')
  const good=pair(nums[slots[0]],nums[slots[1]])===pair(nums[0],nums[2])||
    pair(nums[slots[0]],nums[slots[1]])===pair(nums[1],nums[3])
  $('slots').querySelectorAll('button').forEach(b=>b.className=good?'correct':'wrong')
  $('feedback').innerHTML=good?'Верно! Вычислите длину.<details><summary>Ответ</summary>AB = '+length((nums[0]-nums[2])**2+(nums[1]-nums[3])**2)+'</details>':'В каждой скобке должны быть две абсциссы или две ординаты. Нажмите на ячейку, чтобы освободить её.'
}
$('more').onclick=()=>{
  example=(example+1)%examples.length
  nums=examples[example]
  reset(true)
}
$('clear').onclick=()=>reset()
reset(true)
function exercises(id,items){
  items.forEach(([a,b,c,d],i)=>{
    const task=document.createElement('div')
    task.className='task'
    task.innerHTML=`<div class="math">${i+1}) A ${pt([a,b])}, B ${pt([c,d])}${i?'.':';'}</div><div class="row"><button>Чертёж</button><button>Ответ</button></div><div id="${id+i}" hidden></div><output hidden>AB = ${length((a-c)**2+(b-d)**2)}</output>`
    $(id).append(task)
    plane(id+i,[[a,b],[c,d]],{limit:Math.max(6,Math.abs(a),Math.abs(b),Math.abs(c),Math.abs(d))})
    task.querySelectorAll('button').forEach((btn,j)=>{
      const el=task.children[j+2]
      btn.onclick=()=>{el.hidden=!el.hidden;btn.setAttribute('aria-expanded',!el.hidden)}
    })
  })
}
exercises('book',[[10,14,5,2],[-1,2,4,-3]])
const attempts=['(1 − 2)² + (2 − 1)²','(1 − 2)² + (2 − (−1))²','(1 − (−1))² + (2 − 2)²']
let index=0
function quiz(){
  const q=$('quiz')
  q.dataset.item=index+1
  q.innerHTML='<div class="math">'+(index+1)+') MK = '+root(attempts[index])+'</div><div class="row"><button>Верно</button><button>Неверно</button></div><output></output>'
  q.querySelectorAll('button').forEach((btn,j)=>btn.onclick=()=>{
    const ok=(j===0)===(index===1)
    const out=q.querySelector('output')
    out.className=ok?'correct':'wrong'
    out.textContent=(ok?'Правильно! ':'Проверьте ещё раз. ')+['Ордината M равна −1. Нужно вычесть отрицательное число.','В обеих скобках вычитаются одноимённые координаты.','В каждой скобке смешаны x и y.'][index]
    if(ok){
      q.querySelectorAll('button').forEach(b=>b.disabled=true)
      if(index!==1)q.querySelector('.root>span').className='wrong'
      const next=document.createElement('button')
      next.textContent=index===2?'Повторить':'Следующее решение'
      next.onclick=()=>{index=(index+1)%3;quiz()}
      q.append(next)
    }
  })
}
quiz()

// Для доски используем тот же загрузчик двух вариантов, что и на уроках Бернулли.
const workLessons=new Set([3,6,8,10])
let stopWork
function openLesson(){
  const route=location.hash.match(/^#lesson-([1-9]|1[0-2])(-work)?$/)
  const number=Number(route?.[1]||1)
  const work=Boolean(route?.[2] && workLessons.has(number))
  const lesson=$('lesson-'+number)
  const target='#'+lesson.id
  const panel=$('work-panel')
  if(stopWork&&!$('work-view').hidden){
    stopWork()
    panel.querySelector('.paper-views button:last-child').click()
  }
  document.querySelectorAll('main > article').forEach(el=>el.hidden=work||el!==lesson)
  document.querySelectorAll('.chapters a').forEach(a=>{
    if(a.hash===target)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  $('to-top').hidden=work
  $('work-view').hidden=!work
  if(work){
    $('return-lesson').href=target
    $('return-lesson').textContent='← Урок '+number+'. '+lesson.querySelector('h2').textContent
    if(!stopWork)stopWork=mountClasswork(panel)
  }
  document.title=(work?'Самостоятельная работа. Урок '+number:lesson.querySelector('h2').textContent)+' | Аксиома'
  requestAnimationFrame(()=>window.scrollTo(0,0))
}
window.addEventListener('hashchange',openLesson)
$('to-top').onclick=()=>window.scrollTo(0,0)
openLesson()
document.querySelectorAll('[data-root]').forEach(el=>el.innerHTML=root(el.dataset.root))
document.querySelectorAll('.mid-table button').forEach(btn=>{
  const label=btn.getAttribute('aria-label')
  btn.onclick=()=>{
    const reveal=btn.textContent==='?'
    btn.textContent=reveal?btn.dataset.value:'?'
    btn.setAttribute('aria-label',reveal?'Скрыть '+btn.dataset.value:label)
    btn.setAttribute('aria-pressed',reveal)
  }
})

const decimal=v=>num(v).replace('.',',')
const pairText=p=>'('+p.map(decimal).join('; ')+')'
const middle=(a,b)=>a.map((v,i)=>(v+b[i])/2)
const fraction=s=>'<span class="frac"><span>'+s+'</span><span>2</span></span>'
const purple='#6633b8'
function grid(xMin=-6,yMax=5,scale=1){
  const X=x=>28+(x-xMin)*36,Y=y=>30+(yMax-y)*36
  const lines=[],ticks=[],dots=[]
  function segment(a,b,color='#dce2f1',width=1,dash=''){
    lines.push(`<path d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" fill="none" stroke-linecap="round"/>`)
  }
  function textAt(x,y,value,color){
    ticks.push(`<text class="${color?'label':'tick'}" x="${x}" y="${y}" text-anchor="middle" style="--tone:${color||purple}">${value}</text>`)
  }
  for(let i=0;i<=12;i++)segment([xMin+i,yMax],[xMin+i,yMax-10])
  for(let i=0;i<=10;i++)segment([xMin,yMax-i],[xMin+12,yMax-i])
  segment([xMin-.4,0],[xMin+12.5,0],'#5f6581',2)
  segment([0,yMax-10.4],[0,yMax+.5],'#5f6581',2)
  lines.push(`<path d="M468 ${Y(0)-5}l10 5-10 5M${X(0)-5} 22l5-10 5 10" fill="none" stroke="#5f6581" stroke-width="2"/>`)
  for(let x=xMin;x<=xMin+12;x++)textAt(X(x)-(x?0:12),Y(0)+19,num(x*scale))
  for(let y=yMax-10;y<=yMax;y++)if(y)textAt(X(0)+(xMin===-7&&scale===2?17:-16),Y(y)+5,num(y*scale))
  textAt(476,Y(0)-12,'x',purple);textAt(X(0)+17,21,'y',purple)
  function point(name,p,color=purple,dx=14,dy=-12,movable=false){
    dots.push(`<g ${movable?'class="handle" data-drag="'+name+'"':''}><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="${color}" stroke="white" stroke-width="2"/><text class="label" x="${X(p[0])+dx}" y="${Y(p[1])+dy}" text-anchor="middle" style="--tone:${color}">${name}</text>${movable?'<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="20" fill="transparent"/>':''}</g>`)
  }
  function circle([x,y],r){
    lines.push(`<circle cx="${X(x/scale)}" cy="${Y(y/scale)}" r="${r*36/scale}" stroke="${purple}" stroke-width="3.5" fill="#6048d409"/>`)
  }
  const scaled=p=>p.map(v=>v/scale)
  return {circle,segment:(a,b,...rest)=>segment(scaled(a),scaled(b),...rest),
    point:(name,p,...rest)=>point(name,scaled(p),...rest),svg:()=>lines.concat(ticks,dots).join(''),read:p=>[Math.round(scale*(xMin+(p.x-28)/36)),Math.round(scale*(yMax-(p.y-30)/36))]}
}

function lab(id,title,initial,buttons,paint,range){
  const host=$(id)
  host.innerHTML=`<svg class="board" viewBox="0 0 490 420" role="img" aria-label="${title}"></svg>
    <div><div class="facts math" aria-live="polite"></div>
    ${range?'<input type="range" min="'+range[0]+'" max="'+range[1]+'" step="1" aria-label="Абсцисса подвижной точки">':''}
    <div class="row"><button class="primary advance"></button><button class="previous" aria-label="На шаг назад">←</button><button class="reset" aria-label="Сбросить чертёж">↺</button></div></div>`
  const svg=host.querySelector('svg'),slider=host.querySelector('input')
  const advance=host.querySelector('.advance'),previous=host.querySelector('.previous')
  let data=structuredClone(initial),level=0,chart,drag
  if(id==='mid'){
    const swap=document.createElement('button')
    swap.textContent='Другой отрезок'
    const examples=[{A:[-3,-2],B:[4,3]},{A:[-4,2],B:[4,2]},{A:[2,-3],B:[2,4]},initial]
    let next=0
    swap.onclick=()=>{
      host.dataset.item=next===3?'':next+1
      data=structuredClone(examples[next])
      next=(next+1)%examples.length
      level=0
      redraw()
    }
    host.querySelector('.row').append(swap)
  }
  function redraw(){
    chart=grid(...(initial.bounds||[]))
    const facts=paint(chart,data,level)
    svg.innerHTML=chart.svg()
    if(id==='mid')for(const handle of svg.querySelectorAll('[data-drag]')){
      const name=handle.dataset.drag
      handle.setAttribute('tabindex','0')
      handle.setAttribute('role','button')
      handle.setAttribute('aria-label',name+' '+pt(data[name]))
    }
    host.querySelector('.facts').innerHTML=facts.filter(Boolean).map(s=>'<div>'+s+'</div>').join('')
    if(slider)slider.value=data.x
    previous.disabled=!level
    advance.textContent=buttons[level]||'Сначала'
  }
  advance.onclick=()=>{level=(level+1)%(buttons.length+1);redraw()}
  previous.onclick=()=>{level=Math.max(0,level-1);redraw()}
  host.querySelector('.reset').onclick=()=>{delete host.dataset.item;data=structuredClone(initial);level=0;redraw()}
  if(slider)slider.oninput=()=>{data.x=+slider.value;redraw()}
  svg.onpointerdown=e=>{
    drag=e.target.closest('[data-drag]')?.dataset.drag
    if(drag)svg.setPointerCapture(e.pointerId)
  }
  svg.onpointermove=e=>{
    if(!drag||!svg.hasPointerCapture(e.pointerId))return
    const [x,y]=chart.read(new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()))
    if(slider)data.x=Math.max(range[0],Math.min(range[1],x))
    else{
      if(Math.abs(x)>5||Math.abs(y)>4)return
      const other=data[drag==='A'?'B':'A']
      if(x===other[0]&&y===other[1])return
      data[drag]=[x,y]
    }
    redraw()
  }
  svg.onlostpointercapture=()=>drag=null
  if(id==='mid'){
    svg.addEventListener('keydown',e=>{
      const name=e.target.dataset.drag
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
      if(!name||!delta)return
      e.preventDefault()
      const [x,y]=data[name].map((v,i)=>v+delta[i])
      const other=data[name==='A'?'B':'A']
      if(Math.abs(x)>5||Math.abs(y)>4||(x===other[0]&&y===other[1]))return
      data[name]=[x,y]
      redraw()
      svg.querySelector('[data-drag="'+name+'"]').focus()
    })
  }
  redraw()
}

lab('mid','Середина отрезка и проекции на оси',{A:[-4,4],B:[2,-2]},
  ['Показать середину','Абсцисса','Ордината','Проверить'],(g,{A,B},k)=>{
    const M=middle(A,B)
    for(const P of [A,B,M]){
      if(k>=2)g.segment(P,[P[0],0],xColor,2,'5 5')
      if(k>=3)g.segment(P,[0,P[1]],yColor,2,'5 5')
    }
    g.segment(A,B,green,4)
    g.point('A',A,purple,-14,-12,true);g.point('B',B,purple,14,-12,true)
    if(k)g.point('M',M,green,(A[0]-B[0])*(A[1]-B[1])<0?-18:18,19)
    return ['A '+pairText(A)+', B '+pairText(B),k?'AM = MB':'M (?; ?)',
      k>=2&&'<span class="x">x<sub>0</sub> = '+fraction(num(A[0])+' + '+term(B[0]))+' = '+decimal(M[0])+'</span>',
      k>=3&&'<span class="y">y<sub>0</sub> = '+fraction(num(A[1])+' + '+term(B[1]))+' = '+decimal(M[1])+'</span>',
      k===4&&'<b class="z">M '+pairText(M)+'</b>']
  })
lab('reverse','Восстановление точки B по A и M',{},['Продлить AM','Показать координаты','Обобщить'],(g,_,k)=>{
  const A=[-4,-3],M=[0,1],B=[4,5]
  g.segment(A,M,xColor,4)
  if(k){g.segment(M,B,yColor,4);g.point('B',B,yColor,16,6)}
  g.point('A',A,xColor);g.point('M',M,green,-17,-10)
  return ['A (−4; −3), M (0; 1)','AM = MB',k>=2?'B (4; 5)':'B (?; ?)',
    k===3&&'x<sub>2</sub> = 2x<sub>0</sub> − x<sub>1</sub>',k===3&&'y<sub>2</sub> = 2y<sub>0</sub> − y<sub>1</sub>']
})
lab('median','Медиана BM',{bounds:[-2,6]},['Отметить середину AC','Провести медиану','Сверить ответ'],(g,_,k)=>{
  const A=[3,-2],B=[2,3],C=[7,4],M=middle(A,C)
  g.segment(A,B,purple,3);g.segment(B,C,purple,3);g.segment(A,C,xColor,4)
  if(k>=2)g.segment(B,M,green,4)
  g.point('A',A,purple,0,26);g.point('B',B,purple,-15,-12);g.point('C',C)
  if(k)g.point('M',M,green,18,4)
  return [k?'AM = MC':'BM = ?',k>=2&&'M (5; 1)',k===3&&'BM = '+root(13)]
})
lab('two','Положения D на прямой y = −1',{bounds:[-3,5],x:2},['Записать уравнение','Показать обе точки'],(g,{x},k)=>{
  const C=[3,2],D=[x,-1],s=(x-3)**2+9
  g.segment([-3,-1],[9,-1],xColor,2,'6 5')
  if(k===2)for(const u of [-1,7]){
    g.segment(C,[u,-1],green,3,'5 5')
    if(x!==u)g.point(u===7?'D₂':'D₁',[u,-1],green,0,25)
  }
  g.segment(C,D,s===25?green:yColor,4);g.point('C',C);g.point('D',D,s===25?green:yColor,0,26,true)
  return ['D '+pairText(D),'<span class="'+(s===25?'z':'y')+'">CD² = '+s+'</span>',k&&'(x − 3)² + 9 = 25',k===2&&'x = −1 или x = 7']
},[-2,8])
lab('equal','Точка M на оси абсцисс',{x:0},['Записать условие','Составить уравнение','Сверить ответ'],(g,{x},k)=>{
  const A=[-1,-1],B=[2,4],M=[x,0],a=(x+1)**2+1,b=(x-2)**2+16
  g.segment(A,M,xColor,4);g.segment(B,M,yColor,4,'8 5')
  g.point('A',A,xColor,-16,21);g.point('B',B,yColor);g.point('M',M,a===b?green:purple,x<2?-18:18,-12,true)
  return ['M '+pairText(M),'<span class="x">MA² = '+a+'</span> &nbsp; <span class="y">MB² = '+b+'</span>',
    a===b&&'<b class="z">MA = MB</b>',k&&'MA² = MB²',k>=2&&'(x + 1)² + 1 = (x − 2)² + 16',k===3&&'Ответ: M (3; 0)']
},[-5,5])
lab('para','Диагонали параллелограмма ABCD',{bounds:[-8,7]},['Провести AC','Найти середину','Построить D','Сверить ответ'],(g,_,k)=>{
  const A=[-5,1],B=[-4,4],C=[-1,5],D=[-2,2],M=middle(A,C)
  g.segment(A,B,purple,3);g.segment(B,C,purple,3)
  if(k)g.segment(A,C,xColor,4)
  if(k>=2)g.segment(B,M,yColor,4,'6 4')
  if(k>=3){
    g.segment(M,D,yColor,4,'6 4');g.segment(C,D,purple,3);g.segment(D,A,purple,3)
    g.point('D',D,purple,14,20)
  }
  g.point('A',A,purple,-16,10);g.point('B',B,purple,-12,-12);g.point('C',C)
  if(k>=2)g.point('M',M,green,-22,8)
  return [k?'AM = MC':'D (?; ?)',k>=2&&'M (−3; 3)',k>=3&&'BM = MD',k===4&&'<b class="z">D (−2; 2)</b>']
})

// § 9. Уравнение окружности
function boardMarkup(g,title){
  return `<svg class="board" viewBox="0 0 490 420" role="img" aria-label="${title}">${g.svg()}</svg>`
}
lab('locus','Проверка точек для уравнения x² + y² = 25',{},
  ['Проверить A','Проверить B','Проверить C','Проверить D','Показать фигуру'],(g,_,k)=>{
    const facts=['x² + y² = 25']
    if(k===5)g.circle([0,0],5)
    const candidates=[[3,4],[1,1],[0,-5],[5,1]]
    candidates.forEach(([x,y],i)=>{
      const square=x*x+y*y,ok=square===25,name='ABCD'[i]
      g.point(name,[x,y],i>=k?purple:ok?green:yColor,16,-12)
      facts.push(name+' '+pairText([x,y])+(i>=k?'':` <b class="${ok?'z':'y'}">${square} ${ok?'=':'≠'} 25</b>`))
    })
    if(k===5)facts.push('O (0; 0), R = 5')
    return facts
  })
lab('derive-circle','Радиус AM окружности с центром A',{},
  ['Провести радиус','Записать расстояние','Возвести в квадрат','Проверить обратное'],(g,_,k)=>{
    const A=[-2,-1],M=[1.2,1.4]
    g.circle(A,4)
    if(k)g.segment(A,M,green,4)
    g.point('A',A,purple,-17,20);g.point('M',M,green,15,-14)
    const sum='<span class="x">(x − a)²</span> + <span class="y">(y − b)²</span>'
    return ['A (a; b), M (x; y)',k&&'AM = R',k>=2&&root(sum)+' = R',k>=3&&sum+' = R²',
      k===4&&'<div class="final">AM² = R², R &gt; 0<br>⇒ AM = R<br>⇒ M лежит на окружности.</div>']
  })

const editor=$('circle-editor'),knobs=[...editor.querySelectorAll('input')]
const disk=editor.querySelector('svg'),axes=grid()
function squared(variable,offset){
  return offset?'('+variable+(offset>0?' − ':' + ')+Math.abs(offset)+')²':variable+'²'
}
function plotCircle(){
  const [a,b,r]=knobs.map(input=>+input.value)
  knobs.forEach(input=>input.nextElementSibling.textContent=num(input.value))
  const g=grid(),A=[a,b]
  g.circle(A,r)
  g.segment(A,[a+r,b],green,4)
  g.point('A',A,purple,-14,-13,true)
  disk.innerHTML=g.svg()
  $('live-equation').innerHTML=`<span class="x">${squared('x',a)}</span> + <span class="y">${squared('y',b)}</span> = <b class="z">${r*r}</b>`
}
knobs.forEach(input=>input.oninput=plotCircle)
function moveCentre(x,y){
  knobs[0].value=x
  knobs[1].value=y
  plotCircle()
}
disk.onpointerdown=e=>{
  if(e.target.closest('[data-drag]'))disk.setPointerCapture(e.pointerId)
}
disk.onpointermove=e=>{
  if(disk.hasPointerCapture(e.pointerId)){
    moveCentre(...axes.read(new DOMPoint(e.clientX,e.clientY).matrixTransform(disk.getScreenCTM().inverse())))
  }
}
$('origin').onclick=()=>moveCentre(0,0)
$('circle-reset').onclick=()=>{knobs[2].value=3;moveCentre(-2,1)}
plotCircle()
$('plots').innerHTML=[[0,0,2],[-1,2,5]].map(([x,y,r],i)=>{
  const g=grid(-6,7)
  g.circle([x,y],r);g.point('O',[x,y])
  const label=(i+1)+') O '+pairText([x,y])+', R = '+r
  return '<div>'+boardMarkup(g,label)+label+'</div>'
}).join('')

// № 334. До ответа показываем только координаты выбранной точки.
const samples=[[-3,0],[-5,-2],[1,0],[-4,3],[-7,-3],[-9,0]]
const solved=new Set()
let activeSample=0
const tabs=samples.map((_,i)=>{
  const button=document.createElement('button')
  button.textContent='ABCDEF'[i]
  button.onclick=()=>selectSample(i)
  $('point-tabs').append(button)
  return button
})
function selectSample(i,attempt){
  $('point-name').dataset.item=i+1
  activeSample=i
  const p=samples[i],name=tabs[i].textContent
  const d=(p[0]+6)**2+(p[1]-1)**2
  const kind=d===10?0:d<10?1:2
  const attempted=attempt!==undefined
  if(attempt===kind)solved.add(i)
  const ok=solved.has(i)
  tabs.forEach((tab,j)=>{
    tab.setAttribute('aria-pressed',j===i)
    tab.classList.toggle('done',solved.has(j))
  })
  $('point-name').textContent=name+' '+pairText(p)
  const g=grid(-10,6)
  if(attempted||ok){
    g.circle([-6,1],Math.sqrt(10))
    g.segment([-6,1],p,green,3)
    g.point('O',[-6,1],purple,0,-15)
  }
  g.point(name,p,ok?green:purple,14,-14)
  $('point-plot').innerHTML=boardMarkup(g,'Точка '+name+' '+pairText(p))
  const feedback=$('point-feedback')
  feedback.className=ok?'correct':attempted?'wrong':''
  const comparison='O'+name+'² = '+d+(kind===0?' = R²':(kind===1?' < ':' > ')+'10')
  feedback.textContent=ok?'Верно! '+comparison:attempted?comparison+'. Выберите ещё раз.':''
  $('point-vote').querySelectorAll('button').forEach(button=>button.disabled=ok)
  $('point-next').hidden=!ok||solved.size===samples.length
  if(solved.size===samples.length)feedback.textContent+=' Все шесть точек проверены.'
}
$('point-vote').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>selectSample(activeSample,i))
$('point-next').onclick=()=>selectSample(samples.findIndex((_,j)=>!solved.has(j)))
$('point-reset').onclick=()=>{solved.clear();selectSample(0)}
selectSample(0)

lab('radius-task','Радиус MK',{bounds:[-7,5,2]},['Провести радиус','Найти R²','Сверить ответ'],(g,_,k)=>{
  const M=[-3,1],K=[-1,5]
  if(k===3)g.circle(M,Math.sqrt(20))
  if(k)g.segment(M,K,green,4)
  g.point('M',M,purple,-16,20);g.point('K',K,green,-15,-10)
  return [k?'R = MK':'R² = ?',k>=2&&'R² = 2² + 4² = 20',k===3&&'<b class="z">(x + 3)² + (y − 1)² = 20</b>']
})
lab('diameter-task','Окружность с диаметром AB',{bounds:[-6,4,2]},['Отметить центр','Найти R²','Сверить ответ'],(g,_,k)=>{
  const A=[2,-7],B=[-2,3],O=middle(A,B)
  if(k===3)g.circle(O,Math.sqrt(29))
  g.segment(A,B,xColor,4)
  if(k>=2)g.segment(O,A,green,4)
  g.point('A',A,purple,16,16);g.point('B',B,purple,-15,-10)
  if(k)g.point('O',O,green,19,3)
  return [k?'O (0; −2)':'O (?; ?)',k>=2&&'R² = OA² = 29',k===3&&'<b class="z">x² + (y + 2)² = 29</b>']
})
lab('touch-task','Касание оси ординат',{bounds:[-7,8,2]},['Отметить точку касания','Найти радиус','Сверить ответ'],(g,_,k)=>{
  const P=[-6,7],T=[0,7]
  if(k===3)g.circle(P,6)
  if(k){
    g.segment(P,T,green,4)
    g.segment([-.9,7],[-.9,6.1],xColor,2)
    g.segment([-.9,6.1],[0,6.1],xColor,2)
    g.point('T',T,green,25,6)
  }
  g.point('P',P,purple,-15,-14)
  return [k?'T (0; 7)':'T (?; ?)',k>=2&&'R = PT = |−6| = 6',k===3&&'<b class="z">(x + 6)² + (y − 7)² = 36</b>']
})

const squareSteps = [...document.querySelectorAll('#complete-square [aria-live] > div')]
const squareLabels = ['Сгруппировать','Выделить квадрат по x','Выделить квадрат по y','Свернуть квадраты','Показать ответ']
function showSquares(count){
  squareSteps.forEach((step,i)=>step.hidden=i>=count)
  const next=$('square-next')
  next.hidden=count===squareSteps.length
  next.textContent=squareLabels[count]||''
  next.onclick=()=>showSquares(count+1)
}
$('square-reset').onclick=()=>showSquares(0)
showSquares(0)

const squareRange=$('square-range')
function drawSquareCase(reveal){
  const c=Number(squareRange.value)
  const g=grid()
  $('square-c').textContent=num(c)
  let result=''
  if(reveal){
    if(c>0)g.circle([1,-1],Math.sqrt(c))
    if(c>=0)g.point('A',[1,-1],green,17,22)
    result=c>0?'Окружность с центром A (1; −1), R = '+length(c)+'.':
      c===0?'Одна точка A (1; −1).':'Таких точек нет.'
  }
  $('square-board').innerHTML=boardMarkup(g,'Координатная плоскость при c = '+num(c))
  $('square-result').innerHTML=result
}
squareRange.oninput=()=>drawSquareCase(false)
$('square-check').onclick=()=>drawSquareCase(true)
$('square-start').onclick=()=>{
  squareRange.value=4
  drawSquareCase(false)
}
drawSquareCase(false)

// Урок 7. Пересекаем прямую с границами видимой сетки.
function plotLine(g,[a,b,c],bounds=[-6,5,1],color=purple){
  const [left,top,s]=bounds
  const x0=left*s,x1=(left+12)*s,y0=(top-10)*s,y1=top*s
  const ends=[]
  function add(x,y){
    if(x>=x0&&x<=x1&&y>=y0&&y<=y1&&!ends.some(p=>p[0]===x&&p[1]===y))ends.push([x,y])
  }
  if(b)for(const x of [x0,x1])add(x,(c-a*x)/b)
  if(a)for(const y of [y0,y1])add((c-b*y)/a,y)
  if(ends.length===2)g.segment(...ends,color,4)
}

function lineEditor(id,mode){
  const host=$(id),general=mode==='general',vertical=mode==='vertical'
  const names=general?['a','b','c']:['k','b']
  const initial=general?[2,1,4]:[1,0]
  const points=vertical?[[3,2],[3,-4]]:[[-2,3],[2,-1]]
  const presets=general?[[2,1,4],[2,1,0],[0,1,3],[1,0,3],[0,0,0],[0,0,5]]:[]
  const equation=([a,b,c])=>num(a)+'x '+(b<0?'− ':'+ ')+Math.abs(b)+'y = '+num(c)
  host.innerHTML='<div></div><div><div class="math" aria-live="polite"></div><div class="coefficients">'+
    names.map((n,i)=>'<label><span>'+n+' = <span></span></span><input type="range" min="-4" max="4" value="'+initial[i]+'"></label>').join('')+
    '</div><div class="row">'+presets.map(p=>'<button>'+equation(p)+'</button>').join('')+
    (general?'':'<button class="primary">'+(vertical?'Показать прямую':'Через две точки')+'</button>')+
    '<button>Сброс</button></div><div class="line-feedback" aria-live="polite"></div></div>'
  const inputs=[...host.querySelectorAll('input')],buttons=host.querySelectorAll('button')
  const note=host.querySelector('.line-feedback')
  let reveal=false
  function draw(){
    const g=grid()
    const values=inputs.map((input,i)=>{
      host.querySelectorAll('label span span')[i].textContent=num(input.value)
      return +input.value
    })
    const [a,b,c]=values
    let text='',formula
    if(general){
      formula=equation(values)
      if(!a&&!b){
        text=c?'Равенство невозможно. Нет решений.':'Равенство верно для любой точки плоскости.'
        if(!c)for(let y=-5;y<=5;y+=.1)g.segment([-6,y],[6,y],'#6048d41c',4)
      }else plotLine(g,values)
    }else{
      formula='y = '+(a===0?num(b):(a===1?'':a===-1?'−':num(a))+'x'+(b?' '+(b<0?'−':'+')+' '+Math.abs(b):''))
      if(vertical&&reveal){
        plotLine(g,[1,0,3],undefined,green)
        formula='x = 3'
        g.point('C',[3,1],green)
        g.point('D',[3,-2],green)
        text='C (3; 1), D (3; −2). Что общего у всех четырёх точек?'
      }else plotLine(g,[-a,1,b])
      if(vertical||reveal)points.forEach((p,i)=>g.point(i?'B':'A',p,green))
      if(!vertical&&reveal)text=points.every(([x,y])=>a*x+b===y)?'Верно! Обе точки лежат на прямой.':'Проведите прямую через A (−2; 3) и B (2; −1).'
    }
    host.firstElementChild.innerHTML=boardMarkup(g,formula)
    host.querySelector('.math').textContent=formula
    note.textContent=text
  }
  function set(values){
    inputs.forEach((input,i)=>input.value=values[i])
    reveal=false
    draw()
  }
  inputs.forEach((input,i)=>{
    input.min=general&&i===2?'-5':'-4'
    input.max=general&&i===2?'5':'4'
    input.oninput=()=>{if(vertical)reveal=false;draw()}
  })
  presets.forEach((p,i)=>buttons[i].onclick=()=>set(p))
  if(!general)buttons[0].onclick=()=>{reveal=true;draw()}
  buttons[buttons.length-1].onclick=()=>set(initial)
  set(initial)
}
lineEditor('line-warm','warm')
lineEditor('line-vertical','vertical')
lineEditor('line-general','general')

const axisCases=[
  [[1,0,3],'x = 3','Прямая параллельна оси ординат.'],
  [[0,1,2],'y = 2','Прямая параллельна оси абсцисс.'],
  [[1,0,0],'x = 0','Ось ординат.'],
  [[0,1,0],'y = 0','Ось абсцисс.']
]
lab('line-cases','Прямые и координатные оси',{},['Другой пример','Другой пример','Другой пример'],(g,_,k)=>{
  $('line-cases').dataset.item=k+1
  const [coeff,eq,description]=axisCases[k]
  plotLine(g,coeff,undefined,coeff[0]?yColor:xColor)
  return [eq,description]
})

function lineQuiz(){
  const tasks=[
    ['2x − 3y = 5',[2,-3,5],'Оба коэффициента отличны от нуля.'],
    ['2x − 3y = 0',[2,-3,0],'Прямая проходит через начало координат.'],
    ['2x² − 3y = 5',null,'График – парабола. В уравнении есть x².'],
    ['2x = 5',[2,0,5],'Вертикальная прямая x = 2,5.'],
    ['−3y = 5',[0,-3,5],'Горизонтальная прямая, параллельная оси абсцисс.'],
    ['2x + 0y = 0',[2,0,0],'Получаем x = 0. Это ось ординат.'],
    ['0x + 0y = 0',null,'Подходит любая точка плоскости.'],
    ['0x + 0y = 5',null,'Равенство 0 = 5 невозможно. Решений нет.']
  ]
  const host=$('line-quiz')
  host.innerHTML='<div></div><div><div class="line-choice">'+tasks.map((_,i)=>'<button>'+(i+1)+'</button>').join('')+
    '</div><div class="math"></div><div class="row"><button>Да</button><button>Нет</button><button>Сброс</button></div><div class="line-feedback" aria-live="polite"></div></div>'
  const choices=host.querySelectorAll('.line-choice button')
  const [yes,no,reset]=host.querySelectorAll('.row button')
  const note=host.querySelector('.line-feedback')
  function show(i,answer){
    const [eq,coeff,why]=tasks[i],g=grid()
    host.dataset.item=i+1
    choices.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
    host.querySelector('.math').textContent=(i+1)+') '+eq+(i===7?'?':';')
    note.className='line-feedback'
    note.textContent=''
    if(answer!==undefined){
      const correct=answer===Boolean(coeff)
      note.classList.add(correct?'correct':'retry')
      note.textContent=(correct?'Верно. ':'Ошибка. ')+why
      if(coeff)plotLine(g,coeff)
      if(i===2){
        const f=x=>(2*x*x-5)/3
        for(let j=-100;j<100;j++)g.segment([j/32,f(j/32)],[(j+1)/32,f((j+1)/32)],purple,3)
      }
      if(i===6)for(let y=-5;y<=5;y+=.1)g.segment([-6,y],[6,y],'#6048d41c',4)
    }
    host.firstElementChild.innerHTML=boardMarkup(g,answer===undefined?'Координатная плоскость':why)
    yes.onclick=()=>show(i,true)
    no.onclick=()=>show(i,false)
  }
  choices.forEach((btn,i)=>btn.onclick=()=>show(i))
  reset.onclick=()=>show(0)
  show(0)
}
lineQuiz()

function lineExercise(id,bounds,points,coeff,answer,example=false){
  const labels=example?['Провести прямую','Составить систему','Найти k и b','Ответ']:['Провести прямую','Ответ']
  lab('line-'+id,'Прямая по условию № '+id,{bounds},labels,(g,_,k)=>{
    if(k)plotLine(g,coeff,bounds,green)
    for(const [name,x,y] of points)g.point(name,[x,y],purple,16, y>0||y===-1?22:-13)
    return example?[
      k>=1&&'y = kx + b',
      k>=2&&'<div class="system"><div>−3 = k + b,<br>−9 = −2k + b.</div></div>',
      k>=3&&'k = 2, b = −5',
      k===4&&answer
    ]:[k===2&&answer]
  })
}
lineExercise('359',[-3,5,1],[['A',6,-3]],[1,0,6],'x = 6<br>(6; 0)')
lineExercise('360',[-6,4,2],[['B',5,-8]],[0,1,-8],'y = −8<br>(0; −8)')
lineExercise('362-1',[-6,4,2],[['A',1,-3],['B',-2,-9]],[2,-1,5],'y = 2x − 5',true)
lineExercise('362-2',[-6,4,2],[['C',3,5],['D',3,-10]],[1,0,3],'x = 3')
lineExercise('362-3',[-6,5,2],[['E',-4,-1],['F',9,-1]],[0,1,-1],'y = −1')
lineExercise('362-4',[-6,7,2],[['M',3,-3],['K',-6,12]],[5,3,6],'y = −<span class="frac"><span>5</span><span>3</span></span>x + 2')

// Уроки 8–9. Одна сетка для прямых, точек и углов.
const quotient=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'
function ratio(a,b){
  if(!b)return 'не определён'
  if(a%b===0)return num(a/b)
  let m=Math.abs(a),n=Math.abs(b)
  while(n)[m,n]=[n,m%n]
  return (a*b<0?'−':'')+quotient(Math.abs(a/m),Math.abs(b/m))
}
function linear(k,b){
  if(!k)return 'y = '+decimal(b)
  return 'y = '+(k===1?'':k===-1?'−':decimal(k))+'x'+(b?(b>0?' + ':' − ')+decimal(Math.abs(b)):'')
}
function panelPlot(id,title,fields,actions,paint,drag){
  const host=$(id)
  host.innerHTML='<svg class="board" viewBox="0 0 490 420" role="img"></svg><div><div class="math" aria-live="polite"></div>'+
    fields.map(([name,min,max,value,step=1])=>'<label><span>'+name+' = <b></b></span><input aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')+
    '<div class="row">'+Object.keys(actions).map(name=>'<button>'+name+'</button>').join('')+'</div></div>'
  const svg=host.querySelector('svg'),inputs=[...host.querySelectorAll('input')]
  const labels=host.querySelectorAll('b')
  svg.setAttribute('aria-label',title)
  const values=fields.map(f=>f[3])
  function redraw(){
    const [g,facts,extra='']=paint(values)
    svg.innerHTML=g.svg()+extra
    host.querySelector('.math').innerHTML=facts
    inputs.forEach((input,i)=>{
      input.value=values[i]
      labels[i].innerHTML=fields[i][5]?.(values[i])??decimal(values[i])
    })
  }
  inputs.forEach((input,i)=>input.oninput=()=>{values[i]=+input.value;redraw()})
  host.querySelectorAll('button').forEach((btn,i)=>{
    const action=Object.values(actions)[i]
    btn.onclick=()=>{action(values);redraw()}
  })
  if(drag){
    svg.classList.add('movable')
    let handle
    function move(e){
      if(!handle)return
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      drag(values,handle,(p.x-244)/36,(210-p.y)/36)
      redraw()
    }
    svg.onpointerdown=e=>{
      handle=e.target.closest('[data-drag]')?.dataset.drag
      if(!handle)return
      svg.setPointerCapture(e.pointerId)
      move(e)
    }
    svg.onpointermove=move
    svg.onlostpointercapture=()=>{handle=null}
  }
  redraw()
}
const setPlot=(...preset)=>v=>preset.forEach((x,i)=>v[i]=x)
const clamp=(x,low,high)=>Math.max(low,Math.min(x,high))
const pointLabel=(g,p,label='M')=>g.point(label,p,green,p[0]>4?-17:17,p[1]>4?24:-14)
const warmLines=[
  [[0,1,3],[2,3],'y = 3'],[[1,0,-4],[-4,1],'x = −4'],
  [[0,1,0],null,'y = 0'],[[1,0,0],null,'x = 0'],
  [[1,-0.5,0],[1,2],'y = 2x'],[[1,1,3],[3,0],'y = −x + 3']
]
let warmIndex=0,warmAnswer=false
panelPlot('guess-line','Назовите уравнение прямой',[],{
  'Ответ':()=>warmAnswer=!warmAnswer,
  'Следующая':()=>{warmIndex=(warmIndex+1)%warmLines.length;warmAnswer=false},
  'Сначала':()=>{warmIndex=0;warmAnswer=false}
},()=>{
  $('guess-line').dataset.item=warmIndex+1
  const g=grid(),[coeff,p,eq]=warmLines[warmIndex]
  plotLine(g,coeff)
  if(p)pointLabel(g,p,'A')
  if(warmIndex>=4)pointLabel(g,[0,warmIndex===4?0:3],'B')
  return [g,warmAnswer?eq:'']
})

lab('cross-example','Пересечение двух прямых',{},['Общая точка','Система','Приравнять','Ответ'],(g,_,k)=>{
  plotLine(g,[-1,1,1],undefined,xColor)
  plotLine(g,[2,1,7],undefined,yColor)
  if(k)pointLabel(g,[2,3])
  return [k===1&&'Каким двум условиям удовлетворяет M?',
    k>=2&&'<div style="display:flex;align-items:center"><span style="font-size:2.7em">{</span><div>y = x + 1,<br>y = −2x + 7.</div></div>',
    k>=3&&'x + 1 = −2x + 7',k>=4&&'M (2; 3)']
})
function linePair(id){
  const presets=[[1,1,-2,7],[2,1,2,-3],[2,1,2,1]]
  const start=id==='cross-lines'?presets[0]:[1,2,-1,-1]
  panelPlot(id,'Взаимное расположение двух прямых',['k₁','b₁','k₂','b₂'].map((name,i)=>[name,i%2?-8:-4,i%2?8:4,start[i]]),{
    'Пересечение':setPlot(...presets[0]),'Параллельные':setPlot(...presets[1]),
    'Совпадают':setPlot(...presets[2]),'Сброс':setPlot(...start)
  },([k,b,m,d])=>{
    const den=k-m,xNum=d-b,yNum=k*d-m*b
    const scale=Math.max(1,Math.ceil(Math.abs(b)/4),Math.ceil(Math.abs(d)/4))
    const bounds=[-6,5,scale],g=grid(...bounds)
    plotLine(g,[-k,1,b],bounds,xColor)
    plotLine(g,[-m,1,d],bounds,yColor)
    let result=b===d?'Прямые совпадают. Бесконечно много общих точек.':'Прямые параллельны. Общих точек нет.'
    if(den){
      const x=xNum/den,y=yNum/den
      const visible=Math.abs(x)<=6*scale&&Math.abs(y)<=5*scale
      if(visible)pointLabel(g,[x,y])
      result='M ('+ratio(xNum,den)+'; '+ratio(yNum,den)+')'+(visible?'':' за пределами сетки')
    }
    return [g,'<div class="xval">'+linear(k,b)+'</div><div class="yval">'+linear(m,d)+'</div><div class="result">'+result+'</div>']
  })
}
linePair('cross-lines')
linePair('parallel-lines')
function intersectionBoard(id,bounds,first,second,p){
  const g=grid(...bounds)
  plotLine(g,first,bounds,xColor)
  plotLine(g,second,bounds,yColor)
  pointLabel(g,p)
  $(id).innerHTML=boardMarkup(g,'Прямые из № 364 и их общая точка')
}
intersectionBoard('cross-1',[-6,3,5],[-3,1,-7],[-5,1,9],[-8,-31])
intersectionBoard('cross-2',[-6,5,1],[2,-7,-16],[6,11,16],[-1,2])

lab('median-line','Медиана AK и содержащая её прямая',{bounds:[-8,2,1]},
 ['Треугольник','Середина BC','Равные отрезки','Медиана','Прямая','Ответ'],(g,_,k)=>{
  const A=[-6,-1],B=[1,2],C=[-5,-8],K=middle(B,C)
  g.point('A',A,purple,-16,-12);g.point('B',B);g.point('C',C)
  if(k)for(const [p,q] of [[A,B],[B,C],[C,A]])g.segment(p,q,purple,3)
  if(k>=2)g.point('K',K,green,17,21)
  if(k>=3)for(const [x,y] of [middle(B,K),middle(K,C)])g.segment([x-.25,y+.15],[x+.25,y-.15],xColor,4)
  if(k>=5)plotLine(g,[1,2,-8],[-8,2,1],green)
  if(k>=4)g.segment(A,K,green,8)
  return [k===1&&'Где находится точка K?',k===2&&'Найдите координаты K.',
    k>=3&&'BK = KC, K (−2; −3)',k===4&&'Какие две точки задают прямую?',
    k===6&&'y = −'+ratio(1,2)+'x − 4',k===6&&'x + 2y = −8']
})
panelPlot('same-distance','Точка M на оси абсцисс',[['x',-15,15,0,1,n=>ratio(n,3)]],{
  'Показать ответ':setPlot(1),'Сброс':setPlot(0)
},([n])=>{
  const g=grid(),A=[-2,3],B=[4,1],M=[n/3,0]
  const u=(n+6)**2+81,v=(n-12)**2+9
  g.segment(A,M,u===v?green:xColor,4)
  g.segment(B,M,u===v?green:yColor,4)
  g.point('A',A);g.point('B',B);g.point('M',M,green,12,-13,true)
  return [g,'MA² = '+ratio(u,9)+'<br>MB² = '+ratio(v,9)+(u===v?'<div class="result">MA = MB</div>':'')]
},(v,_,x)=>v[0]=clamp(Math.round(3*x),-15,15))

// Угол отсчитываем от положительного направления Ox.
const specialAngles=[0,30,45,60,90,120,135,150]
const tanValues=['0',quotient(root(3),3),'1',root(3),'<small>не определён</small>','−'+root(3),'−1','−'+quotient(root(3),3)]
function tangentText(angle){
  const i=specialAngles.indexOf(angle)
  return i>=0?'tg '+angle+'° = '+tanValues[i]:'tg '+angle+'° ≈ '+decimal(+Math.tan(angle*Math.PI/180).toFixed(3))
}
const slopeAngle=k=>(Math.atan(k)*180/Math.PI+180)%180
function angleText(angle){
  return (Number.isInteger(angle)?'= ':'≈ ')+decimal(+angle.toFixed(1))+'°'
}
function arcMarkup(cx,cy,r,angle){
  const x=cx+r*Math.cos(angle*Math.PI/180),y=cy-r*Math.sin(angle*Math.PI/180)
  return '<path class="arc" d="M'+cx+' '+cy+'h'+r+' A'+r+' '+r+' 0 0 0 '+x+' '+y+'Z"/>'
}
let atA=true,showTan=false
panelPlot('tan-triangle','Катеты прямоугольного треугольника',[],{
  'Угол A':()=>{atA=true;showTan=false},'Угол B':()=>{atA=false;showTan=false},
  'Ответ':()=>showTan=!showTan
},()=>{
  const svg=()=>'<path d="M75 310 L395 70" stroke="'+purple+'" stroke-width="4"/>'+
    '<path d="M75 310 H395" stroke="'+(atA?xColor:yColor)+'" stroke-width="6"/>'+
    '<path d="M395 310 V70" stroke="'+(atA?yColor:xColor)+'" stroke-width="6"/>'+
    '<path d="M372 310v-23h23" fill="none" stroke="'+purple+'" stroke-width="3"/>'+
    (atA?arcMarkup(75,310,65,36.8699):'<path class="arc" d="M395 70v65 A65 65 0 0 1 343 109Z"/>')+
    '<text x="54" y="338">A</text><text x="400" y="62">B</text><text x="404" y="335">C</text>'
  return [{svg},'Угол '+(atA?'A':'B')+(showTan?'<div>tg '+(atA?'A':'B')+' = '+quotient(atA?'BC':'AC',atA?'AC':'BC')+'</div><p>Отношение противолежащего катета к прилежащему.</p>':'')]
})
$('tan-table').innerHTML=specialAngles.map(a=>'<button>'+a+'°<span class="math">?</span></button>').join('')
function clearTan(){
  $('tan-table').querySelectorAll('button').forEach((btn,i)=>{
    const value=btn.querySelector('span')
    value.textContent='?'
    btn.setAttribute('aria-expanded','false')
    btn.onclick=()=>{
      const reveal=value.textContent==='?'
      value.innerHTML=reveal?tanValues[i]:'?'
      btn.setAttribute('aria-expanded',reveal)
    }
  })
}
$('tan-clear').onclick=clearTan
clearTan()

const traces=[]
panelPlot('line-trace','Изменение наклона и параллельный перенос',[['k',-4,4,1,.5],['b',-4,4,0]],{
  'Оставить прямую':([k,b])=>{if(!traces.some(([m,d])=>k===m&&b===d))traces.push([k,b])},
  'Очистить':()=>traces.length=0,
  'Сброс':v=>{traces.length=0;setPlot(1,0)(v)}
},([k,b])=>{
  const g=grid(),angle=slopeAngle(k)
  for(const [m,d] of traces)plotLine(g,[-m,1,d],undefined,'#a4aaca')
  plotLine(g,[-k,1,b],undefined,purple)
  g.segment([0,b],[2,b],xColor,2,'5 4')
  return [g,linear(k,b)+'<br>α '+angleText(angle),arcMarkup(244,210-36*b,32,angle)]
})
function semicircle(angle,projection=false,shift=false){
  const rad=angle*Math.PI/180,x=Math.cos(rad),y=Math.sin(rad)
  const X=244+160*x,Y=260-160*y
  const path=(d,c,w=3,dash='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" d="'+d+'"/>'
  const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>'
  const along=(dy,c)=>{
    const r=Math.min(210/Math.max(.001,Math.abs(x)),(225-dy)/Math.max(.001,y))
    const back=Math.min(r,(130+dy)/Math.max(.001,y))
    return path('M'+(244-back*x)+' '+(260-dy+back*y)+'L'+(244+r*x)+' '+(260-dy-r*y),c,4)
  }
  return {svg:()=>path('M18 260H471l-10 -5m10 5l-10 5M244 400V20l-5 10m5 -10l5 10','#616884',2)+
    path('M84 260A160 160 0 0 1 404 260','#98a3cf')+along(0,purple)+arcMarkup(244,260,52,angle)+
    (projection?path('M244 260H'+X,xColor,5)+path('M'+X+' 260V'+Y,yColor,4,'6 4'):'')+
    (shift?along(60,green)+arcMarkup(244,200,40,angle)+path('M244 200h85',xColor,2,'5 4'):'')+
    label(229,282,'O')+label(473,246,'x')+label(263,25,'y')+label(404,283,'1')+label(84,283,'−1')+label(230,105,'1')+
    '<g class="handle" data-drag="M"><circle cx="'+X+'" cy="'+Y+'" r="8" fill="'+green+'"/><circle cx="'+X+'" cy="'+Y+'" r="21" fill="transparent"/></g>'+
    label(X+(x<0?-17:17),Y-13,'M')}
}
const angleButtons=Object.fromEntries(specialAngles.map(a=>[a+'°',setPlot(a)]))
panelPlot('rotate-line','Вращайте прямую за точку M на единичной полуокружности',[['α',0,179,45,1,n=>n+'°']],{
  ...angleButtons,'Сброс':setPlot(45)
},([a])=>{
  const kind=a===0?'Горизонтальная прямая':a===90?'Вертикальная прямая':a<90?'Острый угол':'Тупой угол'
  return [semicircle(a),kind+'<br>'+tangentText(a)+(a===90?'<br>k не определён':'')]
},(v,_,x,y)=>{
  const a=Math.round(Math.atan2(Math.max(0,36*y+50),36*x)*180/Math.PI)
  v[0]=a===180?0:a
})
let tanStep=0
panelPlot('derive-tan','Проекции точки M на оси и параллельный перенос',[],{
  'Далее':()=>tanStep=(tanStep+1)%6,'Назад':()=>tanStep=Math.max(0,tanStep-1),'Сброс':()=>tanStep=0
},()=>{
  const q=quotient('y<sub>0</sub>','x<sub>0</sub>')
  const facts=['M (x<sub>0</sub>; y<sub>0</sub>), x<sub>0</sub> ≠ 0','y<sub>0</sub> = kx<sub>0</sub>','k = '+q,
    'tg α = '+quotient('sin α','cos α')+' = '+q,'<strong class="result">k = tg α</strong>','При переносе угол наклона сохраняется.']
  return [semicircle(45,tanStep>0,tanStep===5),'y = kx<br>'+facts.slice(0,tanStep+1).join('<br>')]
})

const slopeStart=[1,2,4,8]
let revealSlope=false
panelPlot('two-slope','Перемещайте A и B или меняйте координаты ползунками',
  ['x₁','y₁','x₂','y₂'].map((name,i)=>[name,-8,8,slopeStart[i]]),{
    'Показать k':()=>revealSlope=true,
    'Поменять точки':v=>setPlot(v[2],v[3],v[0],v[1])(v),
    'Горизонтальная':setPlot(-4,2,4,2),'Вертикальная':setPlot(3,-4,3,6),
    'Сброс':v=>{revealSlope=false;setPlot(...slopeStart)(v)}
  },([x,y,u,v])=>{
    const A=[x,y],B=[u,v],C=[u,y],dx=u-x,dy=v-y,g=grid(-6,5,2)
    if(!dx&&!dy){
      g.point('A = B',A,green,28,-14,true)
      return [g,'Точки совпали. Через одну точку проходит бесконечно много прямых.']
    }
    plotLine(g,[dy,-dx,dy*x-dx*y],[-6,5,2])
    if(dx&&dy){
      g.segment(A,C,xColor,4,'7 4');g.segment(C,B,yColor,4,'7 4')
      g.point('C',C,purple,u>x?16:-16,v>y?21:-12)
    }
    g.point('A',A,xColor,dx>=0?-16:16,dy>0?22:-13,true)
    g.point('B',B,yColor,dx>=0?16:-16,dy>0?-13:22,true)
    const a=dx?slopeAngle(dy/dx):90
    const calc=dx?'k = '+quotient(num(v)+' − '+term(y),num(u)+' − '+term(x))+' = '+ratio(dy,dx):'k не определён'
    const angleX=244+18*x,angleY=210-18*y
    g.segment(A,[x+1.6,y],xColor,2,'4 3')
    return [g,'A '+pt(A)+', B '+pt(B)+'<br><span class="xval">Δx = '+num(dx)+'</span>, <span class="yval">Δy = '+num(dy)+'</span>'+(revealSlope?'<div class="result">'+calc+'</div>':'<br>')+'α '+angleText(a),arcMarkup(angleX,angleY,20,a)]
  },(v,handle,x,y)=>{
    const i=handle==='B'?2:0
    v[i]=clamp(Math.round(2*x),-8,8)
    v[i+1]=clamp(Math.round(2*y),-8,8)
  })

const slopeQuestions=[['y = 2x − 7','2'],['y = −3x','−3'],['y = x + 10','1'],['y = 5 − x','−1'],['y = 4','0'],['3x − 2y = 4',ratio(3,2)]]
$('read-slope').innerHTML=slopeQuestions.map(([eq,k],i)=>'<details><summary>'+(i+1)+') '+eq+(i===5?'?':';')+'</summary>'+
  (i===5?'2y = 3x − 4, &nbsp; y = '+ratio(3,2)+'x − 2.<br>':'')+'k = '+k+'</details>').join('')
const lineOptions=[['y = 6x − 5',6],['y = 0,6x + 1',.6],['y = '+ratio(3,5)+'x + 4',.6],['y = 2 − 6x',-6],['y = 600 + 0,6x',.6]]
$('select-lines').innerHTML=lineOptions.map(([eq])=>'<button aria-pressed="false">'+eq+'</button>').join('')
const optionButtons=[...$('select-lines').querySelectorAll('button')]
const lineChosen=btn=>btn.getAttribute('aria-pressed')==='true'
optionButtons.forEach(btn=>btn.onclick=()=>{
  btn.setAttribute('aria-pressed',!lineChosen(btn))
  $('lines-feedback').textContent=''
})
$('check-lines').onclick=()=>{
  const selected=optionButtons.filter(lineChosen)
  const correct=optionButtons.every((btn,i)=>lineChosen(btn)===(lineOptions[i][1]===.6))
  $('lines-feedback').textContent=selected.length<2?'Выберите хотя бы две прямые.':
    (correct?'Верно. ':'Сравните коэффициенты ещё раз. ')+'Угловые коэффициенты по порядку – '+lineOptions.map(([,k])=>decimal(k)).join('; ')+'.'
}
$('clear-lines').onclick=()=>{
  optionButtons.forEach(btn=>btn.setAttribute('aria-pressed',false))
  $('lines-feedback').textContent=''
}

let slopeTask=0,slopeStage=0
function chooseSlope(i){return ()=>{slopeTask=i;slopeStage=0}}
panelPlot('slope-391','Прямая через A с заданным угловым коэффициентом',[],{
  '1)':chooseSlope(0),'2)':chooseSlope(1),'3)':chooseSlope(2),
  'Подстановка':()=>slopeStage=1,'Чертёж и ответ':()=>slopeStage=2,'Сброс':chooseSlope(0)
},()=>{
  $('slope-391').dataset.item=slopeTask+1
  const k=[4,-3,0][slopeTask],b=7+3*k,bounds=[-6,7,2],g=grid(...bounds)
  if(slopeStage===2)plotLine(g,[-k,1,b],bounds)
  g.point('A',[-3,7],green)
  return [g,'k = '+num(k)+(slopeStage?'<br>7 = '+num(k)+' · (−3) + b':'')+(slopeStage===2?'<br>'+linear(k,b):'')]
})
lab('slope-393','Параллельная прямая через M',{bounds:[-6,7,2]},['Подсказка','Подстановка','Чертёж и ответ'],(g,_,k)=>{
  g.segment([-11/7,14],[9/7,-6],xColor,2)
  if(k===3)g.segment([-12/7,14],[8/7,-6],green,2,'7 3')
  g.point('M',[-1,9],green,20,-14)
  return [k>=1&&'k = −7',k>=2&&'9 = −7 · (−1) + b',k===3&&'y = −7x + 2',k===3&&'2 ≠ 3']
})
lab('parallel-proof','Параллелограмм OABC',{},['Четырёхугольник','Диагонали','Середины','Вывод'],(g,_,k)=>{
  const O=[0,0],A=[0,2],B=[1,3],C=[1,1]
  plotLine(g,[-1,1,0],undefined,xColor);plotLine(g,[-1,1,2],undefined,yColor)
  if(k)for(const [p,q] of [[O,A],[A,B],[B,C],[C,O]])g.segment(p,q,purple,3)
  if(k>=2)for(const [p,q] of [[O,B],[A,C]])g.segment(p,q,green,3,'5 4')
  if(k>=3)g.point('',middle(A,C),green)
  g.point('O',O,purple,-17,-10);g.point('A',A,purple,-20,-12);g.point('B',B);g.point('C',C)
  return ['O (0; 0), C (1; k)','A (0; b), B (1; k + b)','На чертеже k = 1, b = 2.',
    k===2&&'Сравните середины AC и OB.',
    k>=3&&'Обе середины – ('+ratio(1,2)+'; '+fraction('k + b')+').',
    k===4&&'OABC – параллелограмм, поэтому AB ∥ OC.']
})

// Уроки 10–12. Закрытые варианты остаются у учителя.
{
  const fr=ratio,rt=root(3),f=quotient
  function cards(id,items,draw){
    let i=0,visible=false
    panelPlot(id,'Чертёж к вопросу',[],{
      'Ответ':()=>visible=!visible,
      'Следующий':()=>{i=(i+1)%items.length;visible=false},
      'Сначала':()=>{i=0;visible=false}
    },()=>{
      $(id).dataset.item=i+1
      const [question,answer]=items[i]
      return [draw(i),question+(visible?'<div class="result">'+answer+'</div>':'')]
    })
  }
  const warm=[[3,-2],[-2,5],[0,7],[null,-3]]
  cards('recognise',[
    ['y = 3x − 2. Какой угол?','Острый'],['y = −2x + 5. Какой угол?','Тупой'],
    ['y = 7. Чему равен k?','k = 0'],['x = −3. Чему равен k?','k не определён'],
    ...[45,135,60,120].map(a=>['α = '+a+'°. Чему равен k?',tangentText(a)])
  ],i=>{
    if(i>3)return semicircle([45,135,60,120][i-4])
    const g=grid(-6,5,2),[k,b]=warm[i]
    plotLine(g,k===null?[1,0,b]:[-k,1,b],[-6,5,2])
    return g
  })
  let pivotStep=0
  panelPlot('pivot','Прямая через A (2; 6)',[['α',0,179,60,1,a=>a+'°']],{
    '60°':v=>{v[0]=60;pivotStep=0},'120°':v=>{v[0]=120;pivotStep=0},
    'Найти k':()=>pivotStep=1,'Уравнение':()=>pivotStep=2,'Обе прямые':()=>pivotStep=3,
    'Сброс':v=>{v[0]=60;pivotStep=0}
  },([a])=>{
    const bounds=[-6,5,2],g=grid(...bounds)
    function through(t,color){
      const k=Math.tan(t*Math.PI/180)
      plotLine(g,t===90?[1,0,2]:[-k,1,6-2*k],bounds,color)
    }
    const both=pivotStep===3
    if(both){through(60,xColor);through(120,yColor)}else through(a,purple)
    g.segment([2,6],[7,6],xColor,2,'5 4')
    g.point('A',[2,6],green,-14,22,true)
    const eq=t=>t===90?'x = 2':t===60?'y = '+rt+'x + 6 − 2'+rt:t===120?'y = −'+rt+'x + 6 + 2'+rt:
      t===0?'y = 6':'y = tg '+t+'° · (x − 2) + 6'
    const facts=both?eq(60)+'<br>'+eq(120):'A (2; 6)'+(pivotStep?'<br>'+tangentText(a):'')+(pivotStep>=2?'<br>'+eq(a):'')
    return [g,facts,both?'':arcMarkup(280,102,38,a)]
  },(v,_,x,y)=>{
    if(Math.hypot(x-1,y-3)>.1)v[0]=(Math.round(Math.atan2(y-3,x-1)*180/Math.PI)+180)%180
    pivotStep=0
  })
  const relations=['Пересекаются','Параллельны','Совпадают']
  const rows=[
    [[2,-5,9],[-2,5,1],1,'y = '+fr(2,5)+'x − '+fr(9,5),'y = '+fr(2,5)+'x + '+fr(1,5)],
    [[8,12,15],[4,6,9],1,'y = −'+fr(2,3)+'x + '+fr(5,4),'y = −'+fr(2,3)+'x + '+fr(3,2)],
    [[7,-2,12],[7,-3,12],0,'y = '+fr(7,2)+'x − 6','y = '+fr(7,3)+'x − 4'],
    [[3,2,3],[6,4,6],2,'y = −'+fr(3,2)+'x + '+fr(3,2),'y = −'+fr(3,2)+'x + '+fr(3,2)]
  ]
  rows.forEach(([a,b,key,u,v],i)=>{
    const host=$('compare-'+(i+1))
    host.innerHTML=relations.concat('Сброс').map(t=>'<button>'+t+'</button>').join('')+'<div aria-live="polite"></div>'
    const out=host.querySelector('div')
    host.querySelectorAll('button').forEach((btn,j)=>btn.onclick=()=>{
      if(j===3){out.innerHTML='';return}
      const g=grid()
      plotLine(g,a,undefined,xColor);plotLine(g,b,undefined,yColor)
      out.innerHTML='<div class="pair">'+boardMarkup(g,relations[key])+'<div>'+(j===key?'Верно. ':'Проверьте ответ. ')+relations[key]+
        '<div class="math xval">'+u+'</div><div class="math yval">'+v+'</div>k<sub>1</sub> = '+fr(-a[0],a[1])+', k<sub>2</sub> = '+fr(-b[0],b[1])+'</div></div>'
    })
  })
  lab('intercept','Прямые в задаче № 400',{bounds:[-6,6,2]},['Первая прямая','Вторая прямая','Точка на Oy','Искомая прямая','Ответ'],(g,{bounds},s)=>{
    if(s)plotLine(g,[-4,1,2],bounds,xColor)
    if(s>=2)plotLine(g,[8,1,9],bounds,yColor)
    if(s>=3)g.point('A',[0,9],green,20,-10)
    if(s>=4)plotLine(g,[-4,1,9],bounds,green)
    return [s===2&&'Чему равен x на оси ординат?',s>=3&&'A (0; 9)',s>=4&&'k = 4',s===5&&'y = 4x + 9']
  })
  lab('combine','Окружность и параллельные прямые',{bounds:[-6,5,2]},
    ['Преобразовать уравнение','Выделить квадраты','Окружность','Центр','Данная прямая','Искомая прямая','Ответ','Проверка'],(g,{bounds},s)=>{
      if(s>=3)g.circle([3,-4],4)
      if(s>=4)g.point('O',[3,-4],green)
      if(s>=5)plotLine(g,[-3,1,-7],bounds,xColor)
      if(s>=6)plotLine(g,[-3,1,-13],bounds,green)
      return [s===1&&'(x² − 6x) + (y² + 8y) = −9',
        s===2&&'(x² − 6x + 9) + (y² + 8y + 16) = −9 + 9 + 16',
        s>=2&&'(x − 3)² + (y + 4)² = 16',s>=4&&'O (3; −4)',s>=5&&'k = 3',
        s>=6&&'−4 = 3 · 3 + b',s>=7&&'y = 3x − 13',s===8&&'−4 = 9 − 13. Наклон одинаков, −7 ≠ −13.']
    })
  panelPlot('bisect','Серединный перпендикуляр',[['y',-4,4,3]],{'Середина':setPlot(0),'Сброс':setPlot(3)},([y])=>{
    const g=grid(),M=[0,y]
    g.segment([-3,0],[3,0],purple,4);plotLine(g,[1,0,0])
    for(const x of [-3,3]){g.segment([x,0],M,green,3);g.point(x<0?'A':'B',[x,0])}
    g.point('M',M,green,16,-14,true)
    return [g,'MA² = MB² = '+(9+y*y)]
  },(v,_,x,y)=>v[0]=clamp(Math.round(y),-4,4))
  $('fig397').innerHTML=[1,-1].map((sign,i)=>{
    const g=grid(),b=i?2:3
    plotLine(g,[-sign/Math.sqrt(3),1,b])
    return '<div>'+(i?'б) Угол 30° с отрицательным направлением Ox, x = 2'+rt+' при y = 0.':'а) Угол 30°, y = 3 при x = 0.')+boardMarkup(g,'№ 397')+'</div>'
  }).join('')

  const eqCircle='(x − a)² + (y − b)² = R²'
  cards('recall',[
    ['Расстояние между A и B','AB = '+root('(x₂ − x₁)² + (y₂ − y₁)²')],
    ['Середина AB','x<sub>M</sub> = '+fraction('x₁ + x₂')+'<br>y<sub>M</sub> = '+fraction('y₁ + y₂')],
    ['Уравнение окружности',eqCircle],['Общее уравнение прямой','ax + by = c. Числа a и b не равны нулю одновременно.'],
    ['Невертикальная прямая','y = kx + b'],['Угловой коэффициент','k = tg α = '+f('y₂ − y₁','x₂ − x₁')+', x₁ ≠ x₂'],
    ['Параллельность невертикальных прямых','k<sub>1</sub> = k<sub>2</sub>, b<sub>1</sub> ≠ b<sub>2</sub>'],['Точка на каждой из осей','Ox: M (x; 0)<br>Oy: N (0; y)'],
    ['Диагонали параллелограмма','Точка пересечения делит каждую диагональ пополам.'],['Равноудалённость','MA = MB, MA² = MB²']
  ],i=>{
    const g=grid(),A=[-3,-2],B=[3,2]
    if(i<2){g.segment(A,B,purple,4);g.point('A',A);g.point('B',B);if(i)g.point('M',[0,0],green)}
    if(i===2){g.circle([1,1],3);g.point('O',[1,1]);g.segment([1,1],[4,1],green,3)}
    if(i>=3&&i<=6){plotLine(g,[-1,2,2]);if(i===6)plotLine(g,[-1,2,-4],undefined,green)}
    if(i===7){g.point('M',[3,0]);g.point('N',[0,3])}
    if(i===8){
      const p=[A,[-1,2],B,[1,-2]]
      p.forEach((a,j)=>g.segment(a,p[(j+1)%4],purple,3))
      for(let j=0;j<2;j++)g.segment(p[j],p[j+2],green,2,'5 4')
    }
    if(i===9){for(const x of [-3,3]){g.point(x<0?'A':'B',[x,0]);g.segment([x,0],[0,3],green,3)}g.point('M',[0,3])}
    return g
  })
  lab('zero-1','Длина и середина AB',{},['Отрезок','Катеты','Длины','Середина','Ответ'],(g,_,s)=>{
    const A=[-3,4],B=[5,-2],C=[5,4]
    g.point('A',A);g.point('B',B)
    if(s)g.segment(A,B,purple,4)
    if(s>=2){g.segment(A,C,xColor,3);g.segment(B,C,yColor,3)}
    if(s>=4)g.point('M',[1,1],green)
    return [s>=3&&'Δx = 8, Δy = −6',s>=4&&'M ('+fraction('−3 + 5')+'; '+fraction('4 − 2')+')',s===5&&'AB = '+root('8² + 6²')+' = 10, M (1; 1)']
  })
  lab('zero-2','Окружность с центром A',{bounds:[-6,5,2]},['Точка M','Радиус','Окружность','Ответ','Проверка'],(g,_,s)=>{
    g.point('A',[-2,3])
    if(s)g.point('M',[1,-1])
    if(s>=2)g.segment([-2,3],[1,-1],green,4)
    if(s>=3)g.circle([-2,3],5)
    return [s>=2&&'AM² = 3² + (−4)² = 25',s>=4&&'(x + 2)² + (y − 3)² = 25',s===5&&'(1 + 2)² + (−1 − 3)² = 25']
  })
  let checked=false,explain=false
  panelPlot('zero-3','Переместите вершину D',[['x',-6,8,5],['y',-6,6,-3]],{
    'Проверить':()=>checked=true,'Решение':()=>explain=true,'Сброс':v=>{checked=explain=false;setPlot(5,-3)(v)}
  },([x,y])=>{
    const g=grid(-6,5,2),p=[[-3,1],[1,5],[7,3],[x,y]],ok=x===3&&y===-1
    p.forEach((a,i)=>{g.segment(a,p[(i+1)%4],checked&&ok?green:purple,3);g.point('ABCD'[i],a,purple,14,-14,i===3)})
    if(checked)for(let i=0;i<2;i++){
      g.segment(p[i],p[i+2],i?yColor:xColor,2,'6 4')
      g.point(ok?'':i?'N':'M',middle(p[i],p[i+2]),i?yColor:xColor)
    }
    return [g,(checked?(ok?'Верно! Середины совпали.':'Середины AC и BD различны. Проверьте D.'):'')+
      (explain?'<br>Середина AC – (2; 2).<br>1 + x = 4, 5 + y = 4.<br>D (3; −1)':'')]
  },(v,_,x,y)=>{v[0]=clamp(Math.round(2*x),-6,8);v[1]=clamp(Math.round(2*y),-6,6)})
  lab('zero-4','Прямая через A и B',{bounds:[-6,5,2]},['Прямая','Ответ'],(g,{bounds},s)=>{
    g.point('A',[-2,5]);g.point('B',[4,-4])
    if(s)plotLine(g,[3,2,4],bounds)
    return [s===2&&'y = −'+fr(3,2)+'x + 2',s===2&&'3x + 2y = 4']
  })
  let distanceStep=0
  panelPlot('zero-5','Равноудалённая точка на Oy',[['y',-4,5,0]],{
    'Уравнение':()=>distanceStep=1,'Решение':v=>{distanceStep=2;v[0]=2},
    'Серединный перпендикуляр':()=>distanceStep=3,'Сброс':v=>{distanceStep=0;v[0]=0}
  },([y])=>{
    const g=grid(),M=[0,y]
    for(const [name,p] of [['A',[-3,1]],['B',[1,5]]]){g.point(name,p);g.segment(p,M,y===2?green:purple,3)}
    g.point('M',M,green,16,-12,true)
    if(distanceStep===3){g.segment([-3,1],[1,5],xColor,2);plotLine(g,[1,1,2],undefined,yColor)}
    return [g,'MA² = '+(9+(y-1)**2)+', MB² = '+(1+(y-5)**2)+
      (distanceStep?'<br>9 + (y − 1)² = 1 + (y − 5)²':'')+(distanceStep>=2?'<br>8y = 16. Ответ – (0; 2).':'')]
  },(v,_,x,y)=>v[0]=clamp(Math.round(y),-4,5))
  const actions=['Выделить полные квадраты','Определить координаты центра','Определить угловой коэффициент','Подставить координаты центра','Найти свободный член','Записать уравнение прямой']
  const order=[]
  function renderOrder(){
    $('ordered').hidden=true
    $('order-note').textContent=''
    $('order-choice').innerHTML=''
    $('order-list').innerHTML=''
    for(const i of [3,2,0,4,5,1]){
      const btn=document.createElement('button')
      btn.textContent=actions[i]
      btn.disabled=order.includes(i)
      btn.onclick=()=>{order.push(i);renderOrder()}
      $('order-choice').append(btn)
    }
    order.forEach((i,j)=>{
      const item=document.createElement('li'),remove=document.createElement('button')
      item.textContent=actions[i]
      remove.textContent='Убрать'
      remove.onclick=()=>{order.splice(j,1);renderOrder()}
      item.append(remove);$('order-list').append(item)
    })
  }
  $('order-check').onclick=()=>{
    const missing=[[0,1],[1,3],[2,3],[3,4],[4,5]].find(([a,b])=>order.indexOf(a)>order.indexOf(b))
    const ok=order.length===6&&!missing
    $('order-note').textContent=order.length<6?'Выберите все шесть действий.':missing?
      'Шаг «'+actions[missing[0]]+'» нужен до шага «'+actions[missing[1]]+'».':'Верно! Сверьте вычисления.'
    $('ordered').hidden=!ok
  }
  $('order-reset').onclick=()=>{order.length=0;renderOrder();$('zero-6').querySelector('.reset').click()}
  renderOrder()
  lab('zero-6','Прямая через центр окружности',{bounds:[-6,5,2]},['Квадраты','Центр','Наклон','Подстановка','Ответ','Проверка'],(g,{bounds},s)=>{
    if(s>=2){g.circle([-3,2],3);g.point('O',[-3,2],green)}
    if(s>=3)plotLine(g,[2,1,1],bounds,xColor)
    if(s>=5)plotLine(g,[2,1,-4],bounds,green)
    return [s===1&&'(x² + 6x + 9) + (y² − 4y + 4) = −4 + 9 + 4',s>=1&&'(x + 3)² + (y − 2)² = 9',
      s>=2&&'O (−3; 2)',s>=3&&'k = −2',s>=4&&'2 = −2 · (−3) + b',s>=5&&'b = −4, y = −2x − 4',s===6&&'2 = 6 − 4. Наклон одинаков, 1 ≠ −4.']
  })
  for(const [title,n] of [['Длина отрезка',1],['Середина отрезка',2],['Уравнение окружности',5],['Вершина параллелограмма',3],['Уравнение прямой',7],['Равноудалённая точка',8],['Выделение полных квадратов',6],['Параллельная прямая',10]]){
    const row=document.createElement('div')
    row.className='review-choice'
    row.innerHTML='<strong>'+title+'</strong><button>Умею</button><button>Нужно повторить</button><a hidden href="#lesson-'+n+'">Урок '+n+' →</a>'
    const buttons=row.querySelectorAll('button')
    buttons.forEach((btn,i)=>btn.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
      row.querySelector('a').hidden=i===0
    })
    $('review-links').append(row)
  }
  $('print-practice').onclick=()=>{
    document.body.classList.add('print-training')
    window.print()
  }
  window.addEventListener('afterprint',()=>document.body.classList.remove('print-training'))
}

const historyDialog = $('descartes')
$('about-coordinates').onclick = () => historyDialog.showModal()
historyDialog.onclick = event => {
  if (event.target === historyDialog) historyDialog.close()
}
window.addEventListener('hashchange', () => historyDialog.close())

// Only the figures specified by the problem. Auxiliary constructions remain up to the student.
function problemFigure([bounds,points,edges],title){
  const g=grid(...bounds)
  for(const [a,b] of edges)g.segment(points[a],points[b],purple,3)
  for(const [name,p] of Object.entries(points)){
    const [left,top,scale=1]=bounds
    const dx=p[0]>(left+6)*scale?16:-16
    const dy=p[1]>=(top-1)*scale||p[1]===-scale?23:-12
    g.point(name,p,purple,dx,dy)
  }
  return boardMarkup(g,title+' – '+Object.entries(points).map(([name,p])=>name+pt(p)).join(', '))
}
startStudio(problemFigure)
