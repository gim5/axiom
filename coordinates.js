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
      if(focus<0||P[focus][0]!==i)s+=label(x-(i?0:12),239,num(i))
      if(i && (focus<0||P[focus][1]!==i) && !(legs && y===xy(P[1])[1]))s+=label(242,y+5,num(i))
    }
  }
  s+=line([10,220],[509,220],'#626c88',2)+line([260,430],[260,9],'#626c88',2)
  s+='<path d="M498 214l11 6-11 6M254 20l6-11 6 11" fill="none" stroke="#626c88" stroke-width="2"/>'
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
    s+=`<g ${interactive?'class="handle" tabindex="0" role="button" aria-label="'+name+' '+pt(p)+'" data-i="'+i+'"':''}><circle cx="${x}" cy="${y}" r="8" fill="${i===focus?'#ad4b04':'#5641c7'}" stroke="white" stroke-width="2"/><circle cx="${x}" cy="${y}" r="20" fill="transparent"/></g>`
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
