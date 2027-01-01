import {tasks} from './tasks.js';
import {exercise} from './exercises.js';
import {lessons,lookup,assignment} from './content.js';
import {store} from './state.js';
import {pastePair,equal} from './check.js';
import {graph,graphPoint,coordinate,decimal} from './graphs.js';
import {init,render,evaluate,complete,btn,padButton,esc,fmt,problem} from './view.js';
import {openPad} from '../quadratic/pad.js?v=systems2';
import {readPaper,examView,examAction,examInput} from './exam.js';

const titles={
  'l1-c03':'Решите систему графически','l1-c07':'Метод подстановки',
  'l1-c10':'Приближённый или точный ответ?','l2-c03':'Число общих точек','l2-c09':'Одна общая точка?',
  'l3-c02':'Знаки координат','l3-c04':'Равносильны ли условия?','l3-c10':'Исключение переменной',
  'l4-c05':'Возвращаемся к x и y','l4-c10':'Какие пары допустимы?','l5-c05':'Сравните два уравнения','l5-c08':'Задача на выходе'
};
for(const lesson of lessons)for(const c of lesson.cards){
  if(!tasks[c.id])continue;
  c.title=titles[c.id]||c.title;
  const first=c.stages[0],last=c.stages.at(-1);
  c.stages=[first.kind==='lab'||c.id==='l1-c01'?first:last.kind==='pairs'&&!last.combine?
    {kind:'pairs',spec:last.spec}:{kind:'written'}];
}
const $=sel=>document.querySelector(sel);
const work=$('#work'), drawer=$('.ax-menu'), info=$('#info');
const warn=text=>$('#warning').textContent=text;
const personal=store(false,warn);
// Classrooms can start with a clean board before any previously saved entry is rendered.
const boardLink=new URL(location.href).searchParams.get('board')==='1';
let db=boardLink?store(true,warn):personal, card, lesson, state, s, d, timer, backTo;
const live=document.createElement('div');
live.setAttribute('role','status');
live.className='sr';
document.body.append(live);

function save() {
  clearTimeout(timer);
  if(!card) return;
  db.write(card.id,state);
}
function getStatus(c,x) {
  if(!Array.isArray(x.data)||tasks[c.id]&&!x.notebook) return '';
  if(c.exam) return x.done?'Завершена':'В работе';
  if(x.data.some(item=>item?.result && item.result.kind!=='ok')) return 'Исправить';

  if(c.stages.every((st,i)=>complete(st,x.data[i]))) return c.stages.at(-1).kind==='explain'||c.stages.at(-1).kind==='talk'?'Изучено':'Решено';
  if(x.touched) return 'В работе';
  return 'Открыта';
}
function resetDialog() {
  if(drawer.open) drawer.close();
  if(info.open) info.close();
}
function move(id) {
  resetDialog();
  if (location.hash==='#'+id) return;
  location.hash=id;
}
function continues(){return [1,3].includes(card.lessonId)&&card===lesson.cards.at(-1);}
function shift(n){
  const next=lesson.cards[card.index+n];
  if(next) move(next.id);
  else if(n===1&&continues()){db.visit(card,true);move(lessons[card.lessonId].cards[0].id);}
  else if(n===-1&&[2,4].includes(card.lessonId))move(lessons[card.lessonId-2].cards.at(-1).id);
  else if(n===1) location.href='lessons.html#algebra';
}
function load() {
  save();
  resetDialog();
  card=lookup(location.hash);
  const url=new URL(location.href);
  if(db.demo)url.searchParams.set('board','1');
  else url.searchParams.delete('board');
  url.hash=card.id;
  history.replaceState(null,'',url);
  lesson=lessons[card.lessonId-1];
  state=db.read(card.id);
  if(card.id==='l1-c01'&&!state.oral)state={stage:0,data:[],oral:true,notebook:true};
  if(!Array.isArray(state.data))state={stage:0,data:[]};
  if(tasks[card.id]&&!state.notebook){
    const old=state.data;
    const saved=card.stages[0].kind==='pairs'?old.at(-1):card.stages[0].kind==='lab'?old[0]:null;
    state={stage:0,notebook:true,data:[saved||{}]};
  }
  if(!card.stages[state.stage])state.stage=0;
  db.visit(card);
  document.title=card.title+' | Урок '+card.lessonId+' | Аксиома';
  $('#lesson').textContent='Урок '+card.lessonId;
  $('#counter').textContent=(card.index+1)+' из '+lesson.cards.length;

  $('#heading h1').textContent=card.title;
  $('#prev').disabled=!card.index&&![2,4].includes(card.lessonId);
  $('#next').textContent=continues()?'К уроку '+(card.lessonId+1)+' →':card.index===lesson.cards.length-1?'К урокам →':'Далее →';
  $('#return').hidden=!backTo||backTo===card.id;
  try {paint();} catch(err) {
    if(!state.data.length) throw err;
    state={stage:0,data:[]};
    paint();
    warn('Не удалось прочитать этот черновик. Остальные карточки сохранены.');
  }
  window.scrollTo(0,0);
  $('h1').focus({preventScroll:true});
}
function paint(focus) {
  s=card.stages[state.stage];

  d=state.data[state.stage]??={};


  init(s,d);
  if(s.kind==='lab'&&!d.visited.includes(d.k))d.visited.push(d.k);

  const old=document.activeElement;
  const target=old?.dataset?.act;
  const val=old?.dataset?.value;
  const last=state.stage===card.stages.length-1;
  $('#tools').innerHTML=([3,5].includes(card.lessonId)&&card.index===0?btn('previousHW','Прошлое ДЗ'):'')+
    (db.demo?btn('demo','Выйти из показа',null,true):'')+
    (['book','home','exam'].includes(s.kind)?'':padButton());
  work.innerHTML=card.exam?examView(db,d):render(card,lesson,{...state,board:db.demo},s,d,db.read('done'+card.lessonId).done);
  $('#next').classList.toggle('ready',last&&complete(s,d));
  if(focus) $(focus)?.focus({preventScroll:true});
  else if(target && !old.isConnected) Array.from(document.querySelectorAll('button[data-act]')).find(el=>el.dataset.act===target&&el.dataset.value===val)?.focus({preventScroll:true});
  save();
}
function openInfo(title,content) {
  info.innerHTML=`<div class="dialog-title"><h2 id="info-title">${esc(title)}</h2>${btn('close','×','',null,'','aria-label="Закрыть"')}</div>${content}`;
  info.showModal();
}
function menu(n=card.lessonId) {
  save();
  const part=lessons[n-1];
  const items=part.cards.map(c=>{
    const status=getStatus(c,db.read(c.id));
    const mark={'Открыта':'○','Решено':'✓','Изучено':'✓','Исправить':'!','В работе':'◐','Завершена':'✓'}[status]||'';
    return btn('go',`<span>${c.index+1}. ${esc(c.title)}</span><small>${mark} ${status}</small>`,c.id,null,'',card===c?'aria-current="step"':'');
  });
  drawer.innerHTML=`<div><b>Содержание</b>${btn('close','×','',null,'','aria-label="Закрыть"')}</div>
    <nav aria-label="Уроки">${lessons.map((l,i)=>btn('lesson',i+1,i+1,i+1===n,'','aria-label="Урок '+(i+1)+'. '+l.title+'"')).join('')}</nav>
    <strong>Урок ${n}. ${esc(part.title)}</strong><section>${items.join('')}</section>
    <a href="lessons.html#algebra">← Уроки алгебры</a>
    ${btn('copy','Скопировать ссылку')}
    ${btn('demo',db.demo?'Выйти из показа':'Показать на доске','',db.demo)}
    <small>${db.demo?'Записи показа исчезнут после выхода.':'Режим показа откроет чистую доску без личных ответов.'}</small>`;
  if(!drawer.open) drawer.showModal();
  else drawer.querySelector('nav [aria-pressed=true]').focus();
}
async function copy(text,node) {
  try {
    await navigator.clipboard.writeText(text);
    node.textContent='Скопировано';
  }catch{
    const area=document.createElement('textarea');
    area.readOnly=true;
    area.setAttribute('aria-label','Текст для копирования');
    area.value=text;
    node.after(area);
    area.focus();area.select();
    node.textContent='Скопируй выделенный текст';
  }
}
function pad(target,node) {
  const c=card, prefix=c.padId+'-'+target;
  let title=tasks[c.id]?.[1]||s.problem||c.problem;
  if(Array.isArray(title?.[0]))title=title.map(v=>v.join(', ')).join('     ');
  let id=prefix;
  let svg=s.kind==='match'?null:work.querySelector('figure svg');
  if(s.kind==='book'){
    const item=lesson.queue.find(item=>target==='n'+item.n+'-p'+item.p);
    title=exercise(item.n,item.p).lines;
  }
  if(target==='homework'){title=lessons[c.lessonId-2].home[0];svg=null;}
  if(card.exam){
    const [i,j]=target.split('-').map(Number);
    const task=db.paper.tasks[i][j];
    title=task.lines;
    id+='-'+db.paper.id;
  }
  if(s.compare || s.problem && s.problem!==card.problem) id+='-s'+state.stage;
  if(c.id==='l1-c03'&&target==='main')svg=new DOMParser().parseFromString(graph('blank'),'text/html').querySelector('svg');
  if(svg) {
    const level=s.kind==='intervals' ? d.boundary??10*d.selected[1] : d.k;
    id+='-'+(s.figure||s.kind)+'-'+level+'-'+(s.figure==='build'?d.parts:0);
    svg=svg.cloneNode(true);
    svg.setAttribute('width','480');svg.setAttribute('height',String(480*410/420));
    svg.removeAttribute('class');
    if(!['l1-c03','l1-c10'].includes(c.id))title=svg.getAttribute('aria-label');
  }

  const caption=document.createElement('span');
  caption.innerHTML=Array.isArray(title)?problem(title):fmt(title);
  openPad(id+'-v2',caption,svg,{storage:db.pad,geometry:!!svg,plain:!!svg});
  $('.ax-pad').addEventListener('close',()=>{if(node.isConnected)node.focus();},{once:true});
}
function toggle(arr,n) {
  if(arr.includes(n)) return arr.filter(i=>i!==n);
  return [...arr,n].sort((a,b)=>a-b);
}
function editing(){
  state.touched=true;
  delete d.result;
  delete d.review;
  $('#next').classList.remove('ready');
}
function setParam(k) {
  d.k=k;
  if(!d.visited.includes(k))d.visited.push(k);
}
function action(node) {
  const {act,value}=node.dataset, n=Number(value);
  if(node.closest('details.answer'))d.enter=true;
  if(card.exam && (act.startsWith('exam-')||['add','delete','none'].includes(act))){
    if(examAction(db,d,state,node,openInfo)) paint();
    return;
  }
  switch(act){
    case 'menu':return menu();
    case 'close':return node.closest('dialog').close();
    case 'lesson':return menu(n);
    case 'go':return move(value);
    case 'next':return shift(1);
    case 'copy':return copy(location.origin+location.pathname+(new URL(location.href).searchParams.get('guest')==='1'?'?guest=1':'')+'#'+card.id,node);
    case 'copyHome':return copy(assignment(card.lessonId),node);
    case 'pad':return pad(value,node);
    case 'previousHW':return openInfo('Домашнее задание, урок '+(card.lessonId-1),
      '<p>'+esc(assignment(card.lessonId-1)).replaceAll('\n','<br>')+'</p><div class="actions">'+padButton('homework')+'Что вызвало затруднение?</div>');
    case 'demo':
      save();resetDialog();
      if(db.demo)db=personal;
      else {
        db=store(true,warn);
        db.paper=personal.paper;
      }
      backTo=null;
      card=null;
      document.body.classList.toggle('demo',db.demo);
      load();return;
    case 'finish':{
      const missing=lesson.cards.filter(c=>{
        const x=db.read(c.id);
        return c.exam?!x.done:c.stages.some((stage,i)=>['choice','fields','pairs','table','match','grid','intervals','lab'].includes(stage.kind)&&!complete(stage,x.data?.[i]));
      });
      return openInfo('Завершить урок?', '<p>'+(missing.length?'Остались задания в карточках '+missing.map(c=>c.index+1).join(', ')+'. Ответы сохранятся, можно будет вернуться.':'Все проверяемые задания выполнены.')+'</p><div class="actions">'+btn('close','Вернуться')+btn('end','Завершить','',null,'primary')+'</div>');
    }
    case 'end':db.visit(card,true);db.write('done'+card.lessonId,{done:true});info.close();break;
    case 'retry':backTo=card.id;return move(value.startsWith('l')?value:lesson.cards[n-1].id);
    case 'variables':d.original=!d.original;break;
    case 'stage':state.stage=n;break;
    case 'inspect':d.inspect=n;break;
    case 'formula':d.formula=n;break;
    case 'match':{
      editing();
      const last=d.matches.indexOf(n);
      if(last>=0)d.matches[last]=null;
      d.matches[d.formula]=n;
      const next=s.formulas.findIndex((_,i)=>d.matches[i]==null);
      if(next>=0)d.formula=next;
      break;
    }
    case 'choice':
      if(card.stages[1]?.alternativeSteps && state.stage===0 && d.selected[0]!==n) state.data.length=1;
      editing();d.last=n;d.selected=Array.isArray(s.answer)||s.kind==='grid'?toggle(d.selected,n):[n];break;
    case 'add':editing();d.rows.push(['','']);return paint('[data-field="p'+(d.rows.length-1)+'-0"]');
    case 'delete':editing();d.rows.splice(n,1);if(!d.rows.length)d.rows.push(['','']);break;
    case 'none':editing();d.none=!d.none;break;
    case 'plot':d.parts^=n;break;
    case 'predict':d.predictions[d.k]=n;break;
    case 'points':d.showPoints=true;setParam(d.k);break;
    case 'preset':setParam(n);break;
    case 'resetLab':
      if(!confirm('Сбросить только этот эксперимент?'))return;
      state.data[state.stage]={};break;
    case 'cut':editing();d.selected=toggle(d.selected,n);if(d.selected.length>2)d.selected=[n];d.v={};delete d.boundary;break;
    case 'boundary':d.boundary=n;break;
    default:
      if(act.startsWith('interval')){editing();d.v[act.slice(8)]=n;}
      else return;
  }
  state.touched=true;
  paint();
  if(act==='stage'||act==='step') {
    live.textContent=s.q+' '+(s.steps?.[d.step]||'');
    if(document.activeElement===document.body){
      const target=work.querySelector('[data-act=step].primary,[data-act=stage].primary') ||
        work.querySelector('button:not(:disabled),input,select');
      target?.focus({preventScroll:true});
    }
    if(innerWidth<=800) work.scrollIntoView({block:'start'});
  }
}
function applyValue(node){
  const k=node.dataset.field;
  const m=/^p(\d+)-(\d)$/.exec(k);
  if(m) d.rows[m[1]][m[2]]=node.value;
  else d.v[k]=node.value;
}
work.onchange=async e=>{
  if(e.target.id!=='paper'||!e.target.files.length)return;
  const file=e.target.files[0],local=db;
  try{
    const paper=await readPaper(file);
    if(!card.exam||db!==local)return;
    db.paper=paper;
    paint();
  }catch{
    if($('#file-error'))$('#file-error').textContent='Не удалось открыть варианты. Выбери исходный текстовый файл к этому уроку.';
  }
};
work.oninput=e=>{
  const node=e.target;
  if(card.exam){
    if(!node.hasAttribute('data-field'))return;
    examInput(db,d,node);
    if(node.dataset.field==='bound'){
      const host=document.createElement('div');
      host.innerHTML=examView(db,d);
      const target=work.querySelector('.intervals,[data-act=exam-cases]');
      target.replaceWith(host.querySelector('.intervals,[data-act=exam-cases]'));
    }
    $('#exam-message').textContent='';
    clearTimeout(timer);timer=setTimeout(save,160);return;
  }
  if(node.matches('.slider')){
    state.touched=true;
    setParam(Number(node.value));
    // Keep pointer capture on the original range input while updating the drawing.
    const host=document.createElement('div');
    host.innerHTML=render(card,lesson,state,s,d);
    node.setAttribute('aria-valuetext',host.querySelector('.slider').getAttribute('aria-valuetext'));
    for(const selector of ['figure','.readout','.presets','.cases','.feedback.neutral','.task>.actions']){
      const old=work.querySelector(selector),fresh=host.querySelector(selector);
      if(old&&fresh) old.replaceWith(fresh);
    }
    $('#next').classList.toggle('ready',complete(s,d));
    clearTimeout(timer);timer=setTimeout(save,180);return;
  }
  if(node.hasAttribute('data-count')){
    editing();
    setParam(Number(node.dataset.count));
    if(node.value==='')delete d.predictions[node.dataset.count];
    else d.predictions[node.dataset.count]=Number(node.value);
    return paint('[data-count="'+node.dataset.count+'"]');
  }
  if(node.hasAttribute('data-limit')){
    editing();
    const i=Number(node.dataset.limit);
    d.selected[i]=node.value===''?null:Number(node.value);
    d.selected=[...new Set(d.selected.filter(v=>v!=null))].sort((a,b)=>a-b);
    d.v={}; delete d.boundary;
    return paint('[data-limit="'+i+'"]');
  }
  if(!node.hasAttribute('data-field'))return;
  const refresh=!!d.result||d.review!=null;
  editing();applyValue(node);
  if(refresh) {
    const pos=node.selectionStart;
    paint('[data-field="'+node.dataset.field+'"]');
    document.activeElement.setSelectionRange(pos,pos);
  }else if(s.figure==='mark')work.querySelector('figure').innerHTML=graphInside();
  clearTimeout(timer);timer=setTimeout(save,160);
};
function graphInside(){
  const temp=document.createElement('div');
  temp.innerHTML=render(card,lesson,state,s,d);
  return temp.querySelector('figure').innerHTML;
}
work.addEventListener('toggle',e=>{if(work.contains(e.target)&&e.target.matches('details.answer'))d.enter=e.target.open;},true);
work.onpaste=e=>{
  const m=/^p(\d+)-\d$/.exec(e.target.dataset.field);
  if(!m)return;
  const point=pastePair(e.clipboardData.getData('text'));
  if(point && card.exam){e.preventDefault();examInput(db,d,e.target,point);paint();return;}
  if(point){e.preventDefault();editing();d.rows[m[1]]=point;paint('[data-field="'+e.target.dataset.field+'"]');}
};
work.onsubmit=e=>{
  e.preventDefault();
  if(card.exam){work.querySelector('button.primary')?.click();return;}
  if(!work.querySelector('button[type=submit]'))return;
  if(s.kind==='pairs')d.enter=true;
  const result=evaluate(s,d);
  result.text=result.kind==='ok'?'Верно.':result.kind==='empty'?'Заполните ответ.':'Неверно. Попробуйте ещё раз.';
  d.result=result;
  if(!['syntax','empty'].includes(result.kind))d.attempts=(d.attempts||0)+1;
  state.touched=true;
  paint(result.field?'[data-field="'+result.field+'"]':null);
  live.textContent=result.text;
  if(result.kind==='ok') (work.querySelector('button.primary[data-act=stage]')||$('#next')).focus({preventScroll:true});
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(button)return action(button);
  const svg=e.target.closest('.pick-point svg');
  if(!svg)return;
  const point=graphPoint(svg,e);
  if(!point)return;
  editing();d.none=false;
  const i=d.rows.findIndex(row=>row.every((v,j)=>equal(v,point[j])));
  if(i>=0)d.rows.splice(i,1);
  else {
    d.rows=d.rows.filter(r=>r.some(Boolean));
    if(d.rows.length<12)d.rows.push(point.map(decimal));
    if(point.some(v=>!Number.isInteger(v)))d.result={kind:'neutral',text:coordinate(point)+'. Проверь обе формулы.'};
  }
  if(!d.rows.length)d.rows=[['','']];
  paint();
});
$('#menu').onclick=()=>menu();

$('#return').onclick=()=>{const id=backTo;backTo=null;move(id);};
$('#prev').onclick=()=>shift(-1);
$('#next').onclick=()=>shift(1);
drawer.onclick=e=>{if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left)drawer.close();};
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||$('dialog[open]')||
    e.target.closest('input,select,textarea,[contenteditable],.cuts,.sign-grid,.intervals,.thumbs,.matching')) return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);}
});
addEventListener('hashchange',load);
addEventListener('pagehide',save);
$('.ax-top').append($('.lesson-screen:not(.screen-size)'));
load();
