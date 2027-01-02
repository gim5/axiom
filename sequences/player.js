import {cards,groups,lessons,lookup} from './course.js';
import {modelControls,modelView} from './models.js';
import {practice,feedback} from './practice.js';
import {taskName} from './tasks.js';
import {fmt,prose,race,clamp} from './math.js';
import {pencil,openPad} from '../quadratic/pad.js';

const $=sel=>document.querySelector(sel);
const work=$('#work'),drawer=$('.ax-menu'),screen=$('.lesson-screen:not(.screen-size)');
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
let manual=read('options').manual??matchMedia('(prefers-reduced-motion: reduce)').matches;
$('.ax-top').append(screen);
const presenting=()=>document.fullscreenElement===document.documentElement||document.documentElement.classList.contains('board-view');
function screenPosition(){
  (presenting()?$('#tools'):$('.ax-top')).append(screen);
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
  $('#counter').textContent=(card.index+1)+' из '+lesson.cards.length;
  $('h1').textContent=card.title;
  $('#prev').disabled=card===cards[0];
  $('#next').textContent=card===cards.at(-1)?'К урокам →':card===lesson.cards.at(-1)?'К уроку '+(card.lesson+1)+' →':'Далее →';
  $('#tools').innerHTML=card.kind==='exam'||card.kind==='home'?'':'<button id="pad" aria-label="Открыть доску">'+pencil+'<span>Доска</span></button>';
  screenPosition();
  if($('#pad'))$('#pad').onclick=board;
  work.dataset.kind=card.kind;
  work.dataset.model=card.model||'';
  paint();
  window.scrollTo(0,0);
  $('h1').focus({preventScroll:true});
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
    const n=clamp(state.line||0,0,card.steps.length);
    return {pad,body:'<div class="explain"><div class="lead">'+text+'</div><div class="steps" aria-live="polite">'+
      card.steps.slice(Math.max(0,n-(card.windowSize||n)),n).map(step=>'<p>'+prose(step)+'</p>').join('')+'</div></div>'+
      '<div class="row step-tools"><small>'+n+' из '+card.steps.length+'</small><button data-line="-1" '+(n?'':'disabled')+'>На шаг назад</button>'+
      '<button data-line="1" class="primary" '+(n===card.steps.length?'disabled':'')+'>'+(n?'Следующий шаг':'Показать шаг')+'</button>'+
      '<button data-reset>Сброс</button></div>'};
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
function paint(keepRange=false) {
  const active=document.activeElement;
  const focus=work.contains(active)&&active.tagName==='BUTTON'?Object.entries(active.dataset)[0]:null;
  const wasQuick=work.querySelector('.copy');
  const previousTransform=wasQuick?.style.transform;
  const oldRail=work.querySelector('.rail')?.style.getPropertyValue('--pos');
  work.classList.toggle('static',manual);
  if(card.kind==='exam'){
    work.innerHTML='<div id="classwork"></div>';
    dispose=mountClasswork($('#classwork'),card.minutes,{title:card.title,allowPaper:true,format:paperText});
    $('#source').textContent='';
    data={};
    return;
  }
  if(card.kind==='model'){
    data=modelView(card.model,state);
    if(data.unit){
      if(!keepRange||!work.querySelector('.control-bar')){
        work.innerHTML='<div class="model-body"></div>'+modelControls(data,state,running,manual);
      }else{
        const temp=document.createElement('div');
        temp.innerHTML=modelControls(data,state,running,manual);
        work.querySelector('.control-bar b').textContent=data.clock?fmt(data.time,2):data.n;
        const buttons=temp.querySelectorAll('button');
        work.querySelectorAll('.control-bar button').forEach((el,i)=>el.replaceWith(buttons[i]));
      }
      $('.model-body').innerHTML=data.body;
    }else work.innerHTML=data.body;
    if(!manual&&previousTransform&&wasQuick&&$('.copy')&&previousTransform!==$('.copy').style.transform){
      $('.copy').animate([{transform:previousTransform},{transform:$('.copy').style.transform}],{duration:540,easing:'ease-in-out'});
    }
    if(!manual&&oldRail&&card.model==='path'&&oldRail!==$('.rail').style.getPropertyValue('--pos')){
      $('.rail span').animate([{left:oldRail},{left:$('.rail').style.getPropertyValue('--pos')}],{duration:360,easing:'ease-out'});
    }
  }else{
    data=card.kind==='practice'?practice(card,state):lessonText();
    work.innerHTML=data.body;
    if(data.job)feedback(data.job,data.s,work.querySelector('form'));
  }
  const page=data.page||card.page;
  $('#source').textContent=(card.model&&!['index','direct','order','recursive','describe'].includes(card.model)?'Модель':'')+
    (page?(card.model&&!['index','direct','order','recursive','describe'].includes(card.model)?' · ':'')+'С. '+page:'')+
    (data.id?' · '+taskName(data.id):'');
  if(focus){
    const [key,val]=focus;
    [...work.querySelectorAll('button')].find(el=>el.dataset[key]===val)?.focus({preventScroll:true});
  }
}

function update(keepRange=false){
  stop();
  paint(keepRange);
  save();
}
function play(){
  if(running){update();return}
  if(manual||data.n>=data.max)return;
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
      $('.control-bar input').value=state.n;
      $('.control-bar b').textContent=fmt(t,2);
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
  const button=event.target.closest('button');
  if(!button||card.kind==='exam'||button.type==='submit'&&button.closest('form'))return;
  const d=button.dataset;
  if('reset' in d)state={};
  else if('play' in d)return play();
  else if('manual' in d){manual=!manual;save('options',{manual})}
  else if('toggle' in d){
    const target=data.s||state;
    target[d.toggle]=!target[d.toggle];
  }
  else if('line' in d)state.line=(state.line||0)+Number(d.line);
  else if('job' in d)state.idx=card.ids.indexOf(d.job);
  else if('mode' in d){
    state.mode=Number(d.mode);
    state.show=false;
    state.n=card.model==='recursive'?undefined:data.n;
    state.n=modelView(card.model,state).n;
  }
  else if('col' in d){state.n=Number(d.col);if(card.model==='direct')state.show=false}
  else if('pair' in d)state.pair=Number(d.pair);
  else if('step' in d){
    const dir=Number(d.step);
    state.n=data.clock&&dir<0?Math.ceil(data.time*4)-1:data.n+dir;
    delete state.time;
  }
  else if('jump' in d)state.n=Number(d.jump);
  else return;
  update();
  if('line' in d)work.querySelector('.step-tools').scrollIntoView({block:'nearest'});
  if('job' in d&&innerWidth<=800)work.querySelector('form').scrollIntoView({block:'nearest'});
});
work.addEventListener('input',event=>{
  const node=event.target;
  if(card.kind==='exam')return;
  if(node.type==='range'){
    delete state.time;
    state.n=Number(node.value);
    update(true);
  }else if('entry' in node.dataset){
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

$('#menu').onclick=()=>{
  if(running)update();
  drawer.innerHTML='<div><b>Содержание</b><button aria-label="Закрыть">×</button></div>'+
    '<button id="copy">Скопировать ссылку</button><button id="clean">'+(clean?'Выйти из показа':'Показать с чистого листа')+'</button>'+
    groups.map(([start,end,title])=>'<section><h2>'+title+'</h2>'+lessons.slice(start-1,end).map(l=>{
      const current=l.id===lesson.id;
      return '<details '+(current?'open':'')+'><summary '+(current?'aria-current="true"':'')+'><b>'+l.id+'</b>'+l.title+'</summary>'+
        l.cards.map(c=>'<a href="#'+c.id+'" '+(card===c?'aria-current="step"':'')+'>'+c.title+'</a>').join('')+'</details>';
    }).join('')+'</section>').join('');
  drawer.showModal();
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.querySelector('[aria-current=step]').scrollIntoView({block:'nearest'});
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
  origin=presenting()&&card.kind!=='exam'&&e.touches.length===1&&!e.target.closest('button,input,select,textarea,a')?e.touches[0]:null;
},{passive:true});
work.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
  origin=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))shift(dx<0?1:-1);
},{passive:true});
window.addEventListener('hashchange',load);
load();
