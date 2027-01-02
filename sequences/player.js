import {cards,groups,lessons,lookup} from './course.js';
import {modelControls,modelView} from './models.js';
import {practice,feedback} from './practice.js';
import {fmt,prose,race} from './math.js';
import {pencil,openPad} from '../quadratic/pad.js';

const $=sel=>document.querySelector(sel);
const work=$('#work'),drawer=$('.ax-menu'),menu=$('#menu'),screen=$('.lesson-screen:not(.screen-size)');
const query=new URLSearchParams(location.search);
const clean=query.get('board')==='1',cache=new Map();
const key='axiom:sequences:v1:';
const memory={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
const warn=()=>$('#warning').textContent='Не удалось сохранить данные в браузере. До закрытия страницы записи доступны.';
function read(name) {
  try {
    const raw=cache.get(name)??(!clean&&localStorage.getItem(key+name));
    return raw?JSON.parse(raw):{};
  } catch {warn();return {}}
}
function save(name=card.id,value=state) {
  const raw=JSON.stringify(value);
  cache.set(name,raw);
  if(!clean)try{localStorage.setItem(key+name,raw)}catch{warn()}
}
let card,state,lesson,data,dispose,animation=0,running=false;
let bookOpen=false;
let manual=read('options').manual??matchMedia('(prefers-reduced-motion: reduce)').matches;
const presenting=()=>document.fullscreenElement===document.documentElement||document.documentElement.classList.contains('board-view');
function screenPosition(){
  (presenting()?$('#tools'):$('.ax-top')).append(menu,screen);
}
document.addEventListener('fullscreenchange',screenPosition);
document.addEventListener('boardchange',screenPosition);

function go(id){
  if(drawer.open)drawer.close();
  if(location.hash!=='#'+id)location.hash=id;
}
function shift(dir){
  const next=cards[cards.indexOf(card)+dir];
  if(next)go(next.id);
  else if(dir>0)location.href='lessons.html#algebra';
}
$('#next').onclick=()=>shift(1);
$('#prev').onclick=()=>shift(-1);
function stop() {
  cancelAnimationFrame(animation);
  running=false;
}
function load() {
  if(running)save();
  stop();
  if(drawer.open)drawer.close();
  dispose?.();
  dispose=null;
  bookOpen=false;
  const url=new URL(location.href);
  card=lookup(location.hash||'l'+(query.get('lesson')||1)+'-c'+(query.get('card')||1));
  url.hash=card.id;
  url.searchParams.delete('lesson');url.searchParams.delete('card');
  history.replaceState(null,'',url);
  lesson=lessons[card.lesson-1];
  state=read(card.id);
  if(!state||typeof state!=='object'||Array.isArray(state))state={};
  if(card.kind==='exam')state={};
  document.title=card.title+' | Урок '+card.lesson+' | Аксиома';
  $('#lesson').textContent='Урок '+card.lesson;
  $('h1').textContent=card.title;
  $('#prev').disabled=card===cards[0];
  $('#next').textContent=card===cards.at(-1)?'К урокам →':card===lesson.cards.at(-1)?'К уроку '+(card.lesson+1)+' →':'Далее →';
  $('#tools').innerHTML=card.kind==='exam'||card.kind==='home'?'':'<button id="pad" aria-label="Открыть доску">'+pencil+'<span>Доска</span></button>';
  if(card.book){
    const extra=document.createElement('button');
    extra.id='textbook';
    extra.setAttribute('aria-controls','work');
    extra.onclick=()=>{bookOpen=!bookOpen;paint()};
    $('#tools').prepend(extra);
  }
  screenPosition();
  if($('#pad'))$('#pad').onclick=board;
  work.dataset.kind=card.kind;
  work.dataset.model=card.model||'';
  paint();
  window.scrollTo(0,0);
  $('h1').focus({preventScroll:true});
}

function showBookControl() {
  const button=$('#textbook');
  const label=bookOpen?'К заданию':'Ещё из учебника';
  const path=bookOpen?'M5 5l14 14M19 5L5 19':'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14';
  button.title=label;
  button.setAttribute('aria-label',label);
  button.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg><span>'+label+'</span>';
}

function board() {
  if(running)update();
  const title=document.createElement('div');
  title.innerHTML=data.pad;
  const suffix=data.id??data.key??card.model??'';
  openPad('sequences:'+card.id+':'+suffix,title,data.job?.figure?work.querySelector('.squares'):null,
    {storage:clean?memory:undefined,geometry:!!data.job?.figure});
}

function lessonText() {
  const text=prose(card.text),pad=text;
  if(card.kind==='lines'){
    let count=0;
    const sections=card.sections.map(([caption,...paragraphs],i)=>{
      count+=paragraphs.length;
      const expanded=state.open?.[i]??(count<=state.line);
      return '<details data-section="'+i+'"'+(expanded?' open':'')+'><summary>'+prose(caption)+'</summary>'+
        '<div class="explanation">'+paragraphs.map(p=>'<p>'+prose(p)+'</p>').join('')+'</div></details>';
    });
    return {pad,body:'<div class="explain"><div class="lead">'+text+'</div><div class="sections">'+sections.join('')+'</div></div>'};
  }
  const note=card.kind==='note';
  return {pad:text+(card.formula?'<br>'+prose(card.formula):''),body:
    '<div class="reading '+card.kind+'">'+(note?'<div class="tick">✓ В тетрадь</div>':'')+'<p>'+text+'</p>'+
    (card.formula?'<div class="formula">'+prose(card.formula)+'</div>':'')+'</div>'+
    (card.example?'<button data-toggle="example" aria-pressed="'+!!state.example+'">Модель пути</button>'+
      (state.example?'<div class="formula">'+prose(card.example)+'</div>':''):'')};
}
function paperText(value) {
  const p=document.createElement('span');
  p.innerHTML=formatMath(value);
  return p;
}
function paint() {
  const active=document.activeElement;
  const focus=work.contains(active)&&active.tagName==='BUTTON'?Object.entries(active.dataset)[0]:null;
  const wasQuick=work.querySelector('.copy');
  const previousTransform=wasQuick?.style.transform;
  const oldRail=work.querySelector('.rail')?.style.getPropertyValue('--pos');
  work.classList.toggle('static',manual);
  if(card.kind==='exam'){
    work.innerHTML='<div id="classwork"></div>';
    dispose=mountClasswork($('#classwork'),card.minutes,{title:card.title,allowPaper:true,format:paperText});
    data={};
    return;
  }
  if(card.kind==='model'){
    data=modelView(card.model,state);
    if(data.min===undefined)work.innerHTML=data.body;
    else work.innerHTML='<div class="model-body">'+data.body+'</div>'+modelControls(data,state,running,manual);
    if(!manual&&previousTransform&&wasQuick&&$('.copy')&&previousTransform!==$('.copy').style.transform){
      $('.copy').animate([{transform:previousTransform},{transform:$('.copy').style.transform}],{duration:540,easing:'ease-in-out'});
    }
    if(!manual&&oldRail&&card.model==='path'&&oldRail!==$('.rail').style.getPropertyValue('--pos')){
      $('.rail span').animate([{left:oldRail},{left:$('.rail').style.getPropertyValue('--pos')}],{duration:360,easing:'ease-out'});
    }
  }else{
    if(card.book)showBookControl();
    data=card.kind==='practice'?practice(card,state,bookOpen):lessonText();
    work.innerHTML=data.body;
    if(data.job)feedback(data.job,data.s,work.querySelector('form'));
  }
  if(focus){
    const [key,val]=focus;
    const replacement=[...work.querySelectorAll('button')].find(el=>el.dataset[key]===val);
    const nextFocus=replacement||work.querySelector('[data-compute],[data-undo],[data-reset]');
    nextFocus?.focus({preventScroll:true});
  }
}

function update(){
  stop();
  paint();
  save();
}
function play(){
  if(running){update();return}
  if(manual||!data.animate)return;
  if(data.n>=data.max){
    state.n=data.min;
    delete state.time;
    paint();
  }
  running=true;
  const start=performance.now(),from=data.time;
  let last=start;
  paint();
  function frame(now){
    if(!running)return;
    if(data.clock){
      const t=Math.min(2,Math.max(from,from+(now-start)/1000));
      state.time=t;
      const positions=race(t);
      $('.clock strong').textContent=fmt(t,2)+' с';
      for(const name of ['fast','slow']){
        $('[data-track="'+name+'"]').style.setProperty('--pos',positions[name]*12.5+'%');
        $('[data-distance="'+name+'"]').textContent=fmt(positions[name],2)+' м';
      }
      state.n=Math.floor(t*4);
      if(t>=2){update();return}
    }else if(now-last>=(data.ms||1250)){
      last=now;
      state.n=data.n+1;
      if(state.n>=data.max)stop();
      paint();save();
    }
    if(running)animation=requestAnimationFrame(frame);
  }
  animation=requestAnimationFrame(frame);
}

work.addEventListener('click',event=>{
  const button=event.target.closest('button,[data-jump]');
  if(!button||card.kind==='exam'||button.type==='submit'&&button.closest('form'))return;
  const d=button.dataset;
  if('reset' in d)state={};
  else if('play' in d)return play();
  else if('action' in d)state.n=data.n+1;
  else if('undo' in d)state.n=data.n-1;
  else if('toggle' in d){
    const target=data.s||state;
    target[d.toggle]=!target[d.toggle];
  }
  else if('job' in d)state.idx=card.ids.indexOf(d.job);
  else if('mode' in d){
    state.mode=Number(d.mode);
    state.show=false;
    state.n=card.model==='recursive'?undefined:data.n;
    state.n=modelView(card.model,state).n;
  }
  else if('col' in d){state.n=Number(d.col);if(card.model==='direct')state.show=false}
  else if('pair' in d)state.pair=Number(d.pair);
  else if('compute' in d)state.n=Number(d.compute);
  else if('jump' in d)state.n=Number(d.jump);
  else return;
  update();
  if('job' in d&&innerWidth<=800)work.querySelector('form').scrollIntoView({block:'nearest'});
});
work.addEventListener('toggle',event=>{
  if(!event.target.matches('details[data-section]')||!work.contains(event.target))return;
  state.open=[...work.querySelectorAll('details[data-section]')].map(el=>el.open);
  delete state.line;
  save();
},true);
work.addEventListener('input',event=>{
  const node=event.target;
  if(card.kind==='exam')return;
  if('entry' in node.dataset){
    const s=data.s;
    (s.values??=[])[node.dataset.entry]=node.value;
    s.checked=s.verify=false;
    work.querySelector('output').textContent='';
    work.querySelector('.verify')?.remove();
    work.querySelector('[data-toggle="verify"]')?.remove();
    work.querySelectorAll('input').forEach(el=>el.removeAttribute('aria-invalid'));
    save();
  }
});
work.addEventListener('change',e=>{
  if(e.target.dataset.param){
    if(e.target.dataset.param==='n')delete state.time;
    state[e.target.dataset.param]=Number(e.target.value);
    state.n=modelView(card.model,state).n;
    update();
    work.querySelector('[data-param="'+e.target.dataset.param+'"]')?.focus({preventScroll:true});
  }
});
work.addEventListener('submit',e=>{
  e.preventDefault();
  if(!data.job)return;
  data.s.checked=true;
  update();
  work.querySelector('input[aria-invalid=true]')?.focus({preventScroll:true});
});

menu.onclick=()=>{
  if(running)update();
  drawer.innerHTML='<div><b>Содержание</b><button aria-label="Закрыть">×</button></div>'+
    '<button id="copy">Скопировать ссылку</button><button id="clean">'+(clean?'Выйти из показа':'Показать с чистого листа')+'</button>'+
    '<label class="motion-pref"><input id="manual" type="checkbox" '+(manual?'checked':'')+'>Без анимации</label>'+
    groups.map(([start,end,title])=>'<section><h2>'+title+'</h2>'+lessons.slice(start-1,end).map(l=>{
      const current=l.id===lesson.id;
      return '<details '+(current?'open':'')+'><summary '+(current?'aria-current="true"':'')+'><b>'+l.id+'</b>'+l.title+'</summary>'+
        l.cards.map(c=>'<a href="#'+c.id+'" '+(card===c?'aria-current="page"':'')+'>'+c.title+'</a>').join('')+'</details>';
    }).join('')+'</section>').join('');
  $('#manual').onchange=e=>{
    manual=e.target.checked;
    save('options',{manual});
    if(card.kind==='model')paint();
  };
  drawer.showModal();
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.querySelector('[aria-current=page]').scrollIntoView({block:'nearest'});
  $('#copy').onclick=async e=>{
    try{await navigator.clipboard.writeText(location.href);e.target.textContent='Ссылка скопирована'}
    catch{e.target.textContent='Скопируй адрес из строки браузера'}
  };
  $('#clean').onclick=()=>{
    const url=new URL(location.href);
    if(clean)url.searchParams.delete('board');
    else url.searchParams.set('board','1');
    location.href=url;
  };
};
drawer.addEventListener('click',e=>{
  if(e.target.closest('a')||e.clientX<drawer.getBoundingClientRect().left)drawer.close();
});
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||
    e.target.closest('input,textarea,select,[contenteditable="true"],.classwork'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();shift(e.key==='ArrowRight'?1:-1);
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)update()});
let origin;
work.addEventListener('touchstart',e=>{
  origin=presenting()&&card.kind!=='exam'&&e.touches.length===1&&!e.target.closest('button,input,select,textarea,a,summary,[data-jump]')?e.touches[0]:null;
},{passive:true});
work.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
  origin=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))shift(dx<0?1:-1);
},{passive:true});
window.addEventListener('hashchange',load);
load();
