import {guidedView,guidedStatus,guidedDraft,ruleFor,labStage} from './guided.js';
import {labAction,labInput,checkLab} from './labs.js';
import {exercise} from './exercises.js';
import {lessons,lookup,assignment} from './content.js';
import {store} from './state.js';
import {pastePair} from './check.js';
import {graph,intersections} from './graphs.js';
import {init,evaluate,complete,btn,padButton,esc,fmt,problem} from './view.js';
import {openPad} from '../quadratic/pad.js?v=systems2';
import {readPaper,examView,examAction,examInput} from './exam.js';

import {firstDraft,firstStatus,firstView} from './first-lesson.js';
import {buildAction,buildInput} from './build-graph.js';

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
  return c.lessonId===1?firstStatus(c,x):guidedStatus(c,x);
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
  if(!Array.isArray(state.data))state={stage:0,data:[]};
  if(!card.stages[state.stage])state.stage=0;
  db.visit(card);
  document.title=card.title+' | Урок '+card.lessonId+' | Аксиома';
  work.classList.toggle('first-lesson',card.lessonId===1||card.stages[0].kind==='book');
  work.classList.toggle('guided',card.lessonId>1);
  $('#lesson').textContent='Урок '+card.lessonId;
  $('#counter').textContent=(card.index+1)+' из '+lesson.cards.length;

  $('#heading h1').textContent=card.title;
  $('#prev').disabled=!card.index&&![2,4].includes(card.lessonId);
  $('#next').textContent=continues()?'К уроку '+(card.lessonId+1)+' →':card.index===lesson.cards.length-1?'К урокам →':'Далее →';
  $('#return').hidden=!backTo||backTo===card.id;
  try {
    state=card.lessonId===1?firstDraft(card,state):guidedDraft(card,state);
    paint();
  } catch(err) {
    if(!state.data.length) throw err;
    state={stage:0,data:[],guided:card.lessonId===1?1:2};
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


  const old=document.activeElement;
  const target=old?.dataset?.act;
  const val=old?.dataset?.value;
  const last=state.stage===card.stages.length-1;
  $('#tools').innerHTML=([3,5].includes(card.lessonId)&&card.index===0?btn('previousHW','Прошлое ДЗ'):'')+
    (!card.exam&&s.kind!=='home'?btn('first-rule','?',null,null,'','aria-label="Памятка по системам" title="Памятка по системам" aria-haspopup="dialog"'):'')+
    (db.demo?btn('demo','Выйти из показа',null,true):'')+
    (['book','home','exam'].includes(s.kind)?'':padButton());
  work.innerHTML=card.lessonId===1?firstView(card,lesson,state,s,d,db.demo):
    card.exam?examView(db,d):guidedView(card,lesson,state,s,d,db.demo,db.read('done'+card.lessonId).done);
  $('#next').classList.toggle('ready',last&&(complete(s,d)||s.kind==='explain'&&d.read));
  if(focus) $(focus)?.focus({preventScroll:true});
  else if(target && !old.isConnected) Array.from(document.querySelectorAll('button[data-act]')).find(el=>el.dataset.act===target&&el.dataset.value===val)?.focus({preventScroll:true});
  save();
}
function openInfo(title,content) {
  info.innerHTML=`<div class="dialog-title"><h2 id="info-title">${esc(title)}</h2>${btn('close','×','',null,'','aria-label="Закрыть"')}</div>${content}`;
  info.showModal();
}
function showPlot(part,step=0){
  const figure='453-'+part;
  const hints=[
    ['Начерти окружность с центром в начале координат и радиусом √3.','Проведи прямую через точки (0; 0) и (1; 1).','Прямая проходит через центр и пересекает окружность в двух точках.'],
    ['В тетради начерти окружность с центром в начале координат и радиусом 2.','Построй параболу с вершиной (0; 2). Отметь точки (±1; 1) и (±2; −2).','В точке (0; 2) графики касаются. Ещё две общие точки лежат ниже оси x. Обсудите, почему точку касания считаем один раз.'],
    ['Построй график квадратного корня по точкам (0; 0), (1; 1) и (4; 2).','Вырази y из второго уравнения. Проведи прямую через (0; −2) и (2; 0).','Единственная общая точка (4; 2). При x = 1 прямая проходит через (1; −1), а значение квадратного корня равно 1.']
  ][part-1];
  const points=step===3?intersections(figure):[];
  const prompt=step===2?'Сколько общих точек ты видишь? Назови число решений системы.':hints[step===3?2:step];
  const next=['Первый график','Второй график','Проверить себя','Сначала'][step];
  const html='<div class="plot-check" data-part="'+part+'">'+graph(figure,{parts:[0,1,3,3][step],points,labels:false})+
    '<div>'+problem(exercise(453,part).lines)+'<div aria-live="polite">'+
    (step===3?'<h3>Число решений — '+points.length+'</h3>':'')+'<p>'+fmt(prompt)+'</p></div>'+
    '<div class="actions">'+(step?btn('plot-step','Назад',step-1):'')+
    btn('plot-step',next,(step+1)%4,null,'primary')+'</div></div></div>';
  if(!info.open){
    openInfo('№453 ('+part+'). Построение графиков',html);
  }else{
    info.querySelector('.plot-check').outerHTML=html;
    info.querySelector('.primary').focus({preventScroll:true});
  }
}
function menu(n=card.lessonId) {
  save();
  const part=lessons[n-1];
  const items=part.cards.map(c=>{
    const status=getStatus(c,db.read(c.id));
    const mark={'В тетради':'✎','Открыта':'○','Решено':'✓','Изучено':'✓','Исправить':'!','В работе':'◐','Завершена':'✓'}[status]||'';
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
  let title=s.problem||c.problem;
  if(s.figure==='radius')title='x² + y² = a²     x² + y² = a';
  if(Array.isArray(title?.[0]))title=title.map(v=>v.join(', ')).join('     ');
  let id=prefix;
  let svg=s.kind==='match'?null:work.querySelector('figure svg');
  if(s.kind==='book'){
    const item=lesson.queue.find(item=>target==='n'+item.n+'-p'+item.p);
    title=exercise(item.n,item.p).lines;
    // Keep an existing notebook page in its original coordinate system.
    if(item.n===449&&!db.pad.getItem('axiom:pad:v1:'+prefix+'-v2')){
      svg=new DOMParser().parseFromString(graph('worksheet'),'text/html').querySelector('svg');
    }
  }
  if(target==='homework'){title=lessons[c.lessonId-2].home[0];svg=null;}
  if(card.exam){
    const [i,j]=target.split('-').map(Number);
    const task=db.paper.tasks[i][j];
    title=task.lines;
    id+='-'+db.paper.id;
  }
  if(state.stage&&s.problem&&s.problem!==card.problem)id+='-s'+state.stage;
  // Keep the original blank sheet available and isolate overlays for each construction.
  if(s.kind==='construction'){
    id+='-written-0-0'+(d.parts?'-'+d.parts+(d.showPoints?'-points':''):'');
  }
  if(svg) {
    const level=s.kind==='intervals' ? d.boundary??10*d.selected[1] : d.k;
    if(s.kind!=='construction')id+='-'+(s.figure||s.kind)+'-'+level+'-'+(s.figure==='exact'?d.step:0);
    svg=svg.cloneNode(true);
    svg.setAttribute('width','480');svg.setAttribute('height',String(480*410/420));
    svg.removeAttribute('class');
    if(c.lessonId!==1&&s.figure!=='radius'&&s.kind!=='book')title=svg.getAttribute('aria-label');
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
function action(node) {
  const {act,value}=node.dataset, n=Number(value);
  if(card.exam && (act.startsWith('exam-')||['add','delete','none'].includes(act))){
    if(examAction(db,d,state,node,openInfo)) paint();
    return;
  }
  switch(act){
    case 'menu':return menu();
    case 'first-rule':return openInfo(lesson.title,ruleFor(card.lessonId));
    case 'paper-done':state.paperDone=!state.paperDone;break;
    case 'close':return node.closest('dialog').close();
    case 'lesson':return menu(n);
    case 'go':return move(value);
    case 'next':return shift(1);
    case 'copy':return copy(location.origin+location.pathname+(new URL(location.href).searchParams.get('guest')==='1'?'?guest=1':'')+'#'+card.id,node);
    case 'copyHome':return copy(assignment(card.lessonId),node);
    case 'plot':return showPlot(n);
    case 'plot-step':return showPlot(Number(info.querySelector('.plot-check').dataset.part),n);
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
      const block=[2,4].includes(card.lessonId)?[lessons[card.lessonId-2],lesson]:[lesson];
      const missing=block.flatMap(l=>l.cards).filter(c=>{
        const x=db.read(c.id);
        return c.exam?!x.done:c.stages.some((stage,i)=>['choice','fields','pairs','match','grid','intervals','lab'].includes(stage.kind)&&stage.answer!=='any'&&!complete(stage,x.data?.[i]));
      });
      return openInfo('Завершить урок?', '<p>'+(missing.length?'Остались задания в карточках '+missing.map(c=>c.lessonId+'.'+(c.index+1)).join(', ')+'. Ответы сохранятся, можно будет вернуться.':'Все проверяемые задания выполнены.')+'</p><div class="actions">'+btn('close','Вернуться')+btn('end','Завершить','',null,'primary')+'</div>');
    }
    case 'end':
      if([2,4].includes(card.lessonId))db.visit(lessons[card.lessonId-2].cards.at(-1),true);
      db.visit(card,true);db.write('done'+card.lessonId,{done:true});info.close();break;
    case 'retry':backTo=card.id;return move(value.startsWith('l')?value:lesson.cards[n-1].id);
    case 'lab':labAction(s,d,value);break;
    case 'reveal':d.reveal=!d.reveal;d.read=true;break;
    case 'show-graph':d.showGraph=!d.showGraph;break;
    case 'combine':
      editing();
      d.rows=s.combine.flatMap(i=>state.data[i].rows.filter(r=>r.some(Boolean)).map(r=>[...r]));
      d.none=false;
      break;
    case 'build':
      state.touched=true;
      buildAction(d,value);
      return paint(d.result?.key?'[data-build="'+d.result.key+'"]':null);
    case 'hint':d.hint=!d.hint;break;
    case 'review':d.review=d.review==null?0:null;break;
    case 'solution':d.review=n;break;
    case 'step':d.step=n;if(n===s.steps.length-1)d.read=true;break;
    case 'stage':
      state.stage=n;
      break;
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
      if(card.stages[state.stage+1]?.alternativeSteps&&d.selected[0]!==n)state.data.length=state.stage+1;
      editing();delete d.inspect;d.last=n;d.selected=Array.isArray(s.answer)||s.kind==='grid'?toggle(d.selected,n):[n];break;
    case 'add':editing();d.rows.push(['','']);return paint('[data-field="p'+(d.rows.length-1)+'-0"]');
    case 'delete':editing();d.rows.splice(n,1);if(!d.rows.length)d.rows.push(['','']);break;
    case 'none':editing();d.none=!d.none;break;
    default:return;
  }
  state.touched=true;
  paint();
  if(['stage','step','review','solution'].includes(act)) {
    live.textContent=d.review!=null?s.solution[d.review]:[s.q,...(s.steps?.[d.step]||[])].join(' ');
    if(document.activeElement===document.body){
      const target=work.querySelector('[data-act=step].primary,[data-act=stage].primary,[data-act=solution].primary') ||
        work.querySelector('button:not(:disabled),input,select');
      target?.focus({preventScroll:true});
    }
    if(innerWidth<=800) (work.querySelector('.task')||work).scrollIntoView({block:'nearest'});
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
work.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.hasAttribute('data-build')){
    e.preventDefault();
    work.querySelector('[data-act=build][data-value=check]')?.click();
  }
};
work.oninput=e=>{
  const node=e.target;
  if(node.hasAttribute('data-build')){
    editing();
    buildInput(d,node.dataset.build,node.value);
    clearTimeout(timer);timer=setTimeout(save,160);return;
  }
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
  if(node.hasAttribute('data-lab')){
    state.touched=true;
    const key=node.dataset.lab;
    labInput(s,d,key,node.value);
    if(key==='k'){
      // Preserve pointer capture and the unsubmitted forecast controls.
      const host=document.createElement('div');
      host.innerHTML=guidedView(card,lesson,state,s,d,db.demo);
      node.setAttribute('aria-valuetext',host.querySelector('.slider').getAttribute('aria-valuetext'));
      for(const selector of ['figure','.lab-readout','.lab-presets']){
        const next=host.querySelector(selector);
        if(next)work.querySelector(selector)?.replaceWith(next);
      }
    }else{
      work.querySelector('.feedback')?.remove();
      work.querySelector('.actions:has([data-act=stage])')?.remove();
      work.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
      $('#next').classList.remove('ready');
      work.querySelector('.first-stages [aria-pressed=true]')?.classList.remove('done');
    }
    clearTimeout(timer);timer=setTimeout(save,160);return;
  }
  if(!node.hasAttribute('data-field'))return;
  const refresh=!!d.result||d.review!=null;
  editing();applyValue(node);
  if(refresh) {
    const pos=node.selectionStart;
    paint('[data-field="'+node.dataset.field+'"]');
    document.activeElement.setSelectionRange(pos,pos);
  }
  clearTimeout(timer);timer=setTimeout(save,160);
};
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
  const result=labStage(s)?checkLab(s,d):evaluate(s,d);
  delete d.inspect;
  d.result=result;
  if(!['syntax','empty'].includes(result.kind))d.attempts=(d.attempts||0)+1;
  state.touched=true;
  paint(result.field?'[data-'+(labStage(s)?'lab':'field')+'="'+result.field+'"]':null);
  live.textContent=work.querySelector('.feedback')?.textContent||result.text;
  if(result.kind==='ok') (work.querySelector('button.primary[data-act=stage]')||$('#next')).focus({preventScroll:true});
  if(innerWidth<=800)work.querySelector('.feedback')?.scrollIntoView({block:'nearest'});
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(button)return action(button);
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
