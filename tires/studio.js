import blocks from '../bank/practical/tires/blocks.js';
import {evaluate} from '../bank/study.js';
import {exam,practice,mistake} from './math.js';
import {table,compare,tracks,roll} from './visuals.js';
import {model} from './model.js';
import {mm,height,diameter,marking} from './math.js';

const $=q=>document.querySelector(q);
const content=$('#content'),visual=$('#visual'),scene=$('#scene'),dialog=$('#dialog');
const showWheel=model(id=>{
  if(mode==='learn')document.querySelector('[data-part="'+id+'"]')?.click();
});
const paths={
  hand:'M9 11V5a1.65 1.65 0 0 1 3.3 0v6-1a1.6 1.6 0 0 1 3.2 0v1a1.6 1.6 0 0 1 3.2 0v1a1.6 1.6 0 0 1 3 .7V16q0 6-5 6h-3q-2.5 0-5-3l-4.1-5a1.8 1.8 0 0 1 2.4-2.6l2 1.4V11M5 8a6 6 0 0 1 11-5',
  next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'m4 12 5 5 11-11',close:'M6 6l12 12M6 18 18 6',
  hint:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4',
  repeat:'M20 10a8 8 0 1 0-2 8M20 4v6h-6'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const action=(name,label,css='text-btn')=>`<button class="${css}" data-act="${name}">${label}</button>`;
const eyebrow=t=>`<div class="eyebrow">${t}</div>`;
const fs=$('#fullscreen');
if(!document.fullscreenEnabled)fs.hidden=true;
fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>fs.hidden=true);
document.onfullscreenchange=()=>{
  const active=!!document.fullscreenElement;
  fs.title=active?'Выйти из полноэкранного режима':'На весь экран';
  fs.setAttribute('aria-label',fs.title);
  fs.querySelector('path').setAttribute('d',active?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
};
const limits={b:[0,165,245,10],p:[1,40,70,5],d:[2,13,19,1]};
let size=[205,55,16],part='';
function keys(){
  const key=(id,label)=>`<button data-part="${id}" aria-pressed="${id===part}">${label}</button>`;
  return `<div class="mark" role="group" aria-label="Маркировка шины">${key('b',size[0])}/${key('p',size[1])}${key('r','R')}${key('d',size[2])}</div>`;
}
function learn(animate=true){
  visual.hidden=true;
  const [b,p,d]=size,h=mm(height(size));
  const parts={
    b:['Ширина шины',`Первое число показывает расстояние между боковинами в миллиметрах. Измени ширину и посмотри на колесо.`,`B = ${b} мм`],
    p:['Высота боковины',`Число <strong>${p}</strong> означает, что высота боковины составляет <strong>${p}%</strong> от ширины шины. Ширина этой шины равна ${b} мм.`,`H = ${b} · ${mm(p/100)} = ${h} мм`],
    r:['Радиальная шина','Буква <strong>R</strong> указывает на устройство шины. Внутри боковины нити каркаса идут вдоль радиусов, как выделенные линии на модели.','Для вычислений нужны только числа.'],
    d:['Диаметр диска',`После R указан диаметр диска в дюймах. Один дюйм равен <strong>25,4 мм</strong>.`,`d = ${d} · 25,4 = ${mm(d*25.4)} мм`],
    D:['Диаметр колеса','От верхней точки до нижней идут боковина, диск и ещё одна боковина. Поэтому высоту боковины учитываем дважды.',`D = d + 2H<br>${mm(d*25.4)} + 2 · ${h} = ${mm(diameter(size))} мм`]
  };
  let body='';
  if(!part){
    body=eyebrow('Автомобильные шины')+'<h1>Что означают<br>эти числа?</h1>'+keys()+
      `<div class="tip">${icon('hand')}Нажми на любую часть маркировки</div>`;
  }else{
    const [title,desc,calc]=parts[part];
    let stepper='';
    if(limits[part]){
      const [i,min,max]=limits[part],v=size[i];
      const change=(name,dir,stop)=>`<button data-dir="${dir}" aria-label="${name}" ${stop?'disabled':''}>${icon(dir>0?'plus':'minus')}</button>`;
      stepper=`<div class="stepper">${change('Уменьшить',-1,v===min)}<output>${v}${[' мм','%','″'][i]}</output>${change('Увеличить',1,v===max)}</div>`;
    }
    body=keys()+`<div aria-live="polite"><h1>${title}</h1><p>${desc}</p><div class="${part==='r'?'helper':'calc'}">${calc}</div></div>
      <div class="row">${stepper}${part==='D'?action('start','К практике '+icon('next'),'primary'):action('diameter','Диаметр колеса '+icon('next'))}</div>`;
  }
  content.className=part?'detail':'intro';
  content.innerHTML=body;
  showWheel(size,part,animate);
}
// Match the existing per-pupil local storage policy. The school API uses a fixed whitelist.
const key='axiom.tires.v1:'+(window.axiomLocalOwner?'owner-'+window.axiomLocalOwner:'guest');
const rand=n=>Math.floor(Math.random()*n);
function freshExam(index){
  return {index,at:0,values:Array(5).fill(''),done:false};
}
function freshPractice(s,index=rand(blocks.length)){
  return {useModel:true,size:s.slice(),index,at:0,values:Array(6).fill(''),first:[],errors:0,help:false,solved:false,done:false};
}
let training=freshPractice(size),paper=freshExam(0);
let mode='learn',feedback='',reveal=false,review=-1;
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify({training,paper,size,part}));
  }catch{$('#storage-note').hidden=false}
}
function validSize(s){
  return Array.isArray(s)&&s.length===3&&Object.values(limits).every(([i,min,max,step])=>
    Number.isInteger(s[i])&&s[i]>=min&&s[i]<=max&&(s[i]-min)%step===0);
}
function validRound(r,n){
  return r&&Number.isInteger(r.index)&&!!blocks[r.index]&&Number.isInteger(r.at)&&r.at>=0&&r.at<n&&
    Array.isArray(r.values)&&r.values.length===n&&r.values.every(v=>typeof v==='string'&&v.length<=18);
}
try{
  const memo=JSON.parse(localStorage.getItem(key));
  if(validRound(memo?.paper,5))paper=memo.paper;
  if(validRound(memo?.training,6)&&validSize(memo.training.size)&&Array.isArray(memo.training.first))training=memo.training;
  if(validSize(memo?.size))size=memo.size;
  if(['b','p','r','d','D'].includes(memo?.part))part=memo.part;
}catch{$('#storage-note').hidden=false}
function state(){return mode==='exam'?paper:training}
function questions(){
  return mode==='exam'?exam(blocks[paper.index]):practice(training.size,blocks[training.index]);
}
const titles=['Допустимая ширина','Высота боковины','Диаметр колеса','Замена колёс','Один оборот'];
const check=(t,v)=>evaluate('1-5',t,v);
const answer=t=>mm(t.answer)+' '+t.unit;
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function numbers(q){
  return `<nav class="numberbar" aria-label="Задания варианта">${paper.values.map((v,i)=>
    `<button data-q="${i}" aria-label="Задание ${i+1}" ${i===paper.at?'aria-current="step"':''} class="${v.trim()&&!check(q[i],v).error?'filled':''}">${i+1}</button>`).join('')}</nav>`;
}
function figure(t,hint=false,solved=false){
  scene.hidden=true;visual.hidden=false;
  if(t.table)visual.innerHTML=table(t.table,hint,solved);
  else if(mode==='exam'){
    showWheel(t.size,'',false);
    visual.hidden=true;
  }else if(t.kind==='change')visual.innerHTML=compare(t);
  else if(t.kind==='percent'){
    visual.innerHTML=tracks(t)+action('roll',icon('repeat')+'Показать оборот');
    roll(visual);
  }else{
    visual.hidden=true;
    showWheel(t.size,hint?({height:'H',disk:'disk',diameter:'D'})[t.kind]:'',false);
  }
}
function form(t,test){
  const r=state(),v=r.values[r.at],solved=!test&&training.solved;
  if(solved)return `<div class="correct">${icon('check')}Верно! ${answer(t)}</div>
    <div class="solution">${t.solution}</div>
    ${action('next',(r.at===5?'Итоги':'Далее')+icon('next'),'primary')}`;
  return `<form novalidate>
    <div class="row"><label class="field"><input id="value" aria-label="Ответ" placeholder="Ответ" value="${esc(v)}" inputmode="decimal" autocomplete="off" maxlength="18" aria-describedby="message">
    <span>${t.unit}</span></label>
    <button class="primary" type="submit">${test?(r.at===4?'Завершить':'Далее')+icon('next'):'Проверить'}</button></div>
    <div id="message" role="status" class="feedback">${feedback}</div></form>`;
}
function study(){
  const q=questions(),r=training,t=q[r.at];
  if(r.done)return results(q);
  figure(t,r.help,r.solved);
  content.className='practice';
  content.innerHTML=eyebrow('Практика '+(r.at+1)+' из 6')+`<h1>${t.title}</h1>
    <p class="question">${t.question}</p>${form(t,false)}
    ${r.solved?'':`<div class="row">${action('hint',icon('hint')+(r.help?'Скрыть подсказку':'Подсказка'))}
      ${r.errors>=2?action('explain',reveal?'Скрыть разбор':'Показать разбор'):''}</div>
      ${reveal?`<div class="solution">${t.solution}</div>`:r.help?`<p class="helper">${t.hint}</p>`:''}`}`;
}
function test(){
  const q=questions(),t=q[paper.at];
  if(paper.done)return results(q);
  figure(t);
  content.className='exam';
  content.innerHTML=`<div class="row exam-top">${action('variants','Вариант '+(paper.index+1)+' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>')}
    ${action('read','Общее условие')}</div>
    ${numbers(q)}<h1 class="sr">Задание ${paper.at+1}</h1>
    ${paper.at>=2?'<div class="factory">С завода <strong>'+marking(q[0].size)+'</strong></div>':''}
    <p class="question">${t.question}</p>${form(t,true)}`;
}
function results(q){
  const r=state(),test=mode==='exam';
  const marks=q.map((t,i)=>test?!!check(t,r.values[i]).correct:!!r.first[i]);
  const score=marks.filter(Boolean).length;
  scene.hidden=true;visual.hidden=false;
  visual.innerHTML=`<div class="summary">${eyebrow(test?'Вариант '+(r.index+1):'Практика')}
    <h1>${score} из ${q.length}</h1><p>${test?'Верных ответов':'Верно с первой попытки'}</p>
    ${action(test?'another':'again',test?'Следующий вариант':'Ещё раз', 'primary')}
    ${!test?action('exam','К экзамену '+icon('next')):''}</div>`;
  content.className='results';
  content.innerHTML=`<h2>Разбор заданий</h2>
    ${q.map((t,i)=>`<button class="result" data-review="${i}">
    <span class="${marks[i]?'ok':'retry'}">${icon(marks[i]?'check':test?'close':'repeat')}</span>
    <span>${i+1}. ${test?titles[i]:t.title}</span>
    <b>${r.values[i].trim()?esc(r.values[i]):'Пропуск'}</b>${icon('next')}</button>`).join('')}`;
}
function modal(title,body){
  dialog.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${action('close',icon('close'),'round')}</div>${body}`;
  dialog.querySelector('[data-act=close]').setAttribute('aria-label','Закрыть');
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function read(){
  const text=blocks[paper.index].condition.map(x=>typeof x==='string'?
    `<p>${x.replaceAll('⋅',' · ').replaceAll('=', ' = ')}</p>`:
    `<figure><img alt="${x.alt}" src="bank/practical/tires/${x.image}" width="${x.width}" height="${x.height}"><figcaption>${x.alt}</figcaption></figure>`).join('');
  modal('Общее условие',text+'<p>Завод допускает установку шин с другими маркировками.</p>'+table(questions()[0].table));
}
function variants(){
  modal('Выбери вариант',`<div class="choice">${blocks.map((_,i)=>`<button class="round" data-index="${i}" ${paper.index===i?'aria-current="true"':''}>${i+1}</button>`).join('')}</div>
    ${paper.values.some(v=>v.trim())?'<p>При смене варианта текущие ответы будут сброшены.</p>':''}`);
}
function reviewTask(i){
  const t=questions()[i],v=state().values[i];
  review=i;
  const figure=t.table?table(t.table,!!v.trim(),!!v.trim()):
    mode==='exam'?(i>=2?'<p>Заводские шины <strong>'+marking(questions()[0].size)+'</strong></p>':''):
    t.other?compare(t):'';
  modal('Задание '+(i+1),figure+`<p>${t.question}</p>`+
    (v.trim()?`<p>Твой ответ <strong>${esc(v)} ${t.unit}</strong></p><div class="solution">${t.solution}</div>`:
      `<p>Ты пропустил это задание.</p><form id="retry"><div class="row"><label class="field"><input aria-label="Ответ" inputmode="decimal" placeholder="Ответ" maxlength="18"><span>${t.unit}</span></label><button class="primary">Проверить</button></div><div class="feedback" role="status"></div></form>`));
}
function finish(){
  const missing=paper.values.flatMap((v,i)=>v.trim()?[]:[i+1]);
  modal('Завершить вариант?',`<p>${missing.length?'Без ответа остались задания № '+missing.join(', ')+'. Они принесут 0 баллов.':'Все пять ответов записаны.'} После проверки изменить ответы уже нельзя.</p>
    <div class="row">${action('submit','Проверить вариант','primary')}${action('close','Вернуться')}</div>`);
}
function render(){
  document.body.dataset.mode=mode;
  content.classList.remove("appear");
  document.querySelectorAll('[data-mode]').forEach(b=>{
    if(b.dataset.mode===mode)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  if(mode==='learn')learn(false);
  if(mode==='practice')study();
  if(mode==='exam')test();
}
function resetFeedback(){feedback='';reveal=false}
function route(){
  const path=location.hash.slice(1);
  mode=['practice','exam'].includes(path)?path:'learn';
  if(mode==='practice'&&training.useModel&&!training.done&&!training.values.some(Boolean)&&!training.errors)
    training.size=size.slice();
  resetFeedback();render();content.classList.add("appear");scrollTo(0,0);
}
function switchTo(next){
  if(mode!==next)location.hash=next;
  else if(mode==='learn'){
    part='';size=[205,55,16];learn();persist();
  }
}
window.addEventListener('hashchange',()=>{dialog.close();route()});
content.oninput=e=>{
  if(e.target.id!=='value')return;
  const r=state();
  r.values[r.at]=e.target.value;
  feedback='';$('#message').textContent='';
  if(mode==='exam')$('.numberbar [aria-current]').classList.toggle('filled',!check(questions()[r.at],e.target.value).error);
  persist();
};
content.onsubmit=e=>{
  e.preventDefault();
  const r=state(),v=r.values[r.at],t=questions()[r.at];
  const result=check(t,v);
  if(result.error&&(mode!=='exam'||v.trim())){
    $('#message').textContent=result.error;$('#value').focus();return;
  }
  if(mode==='exam'){
    if(r.at===4)return finish();
    r.at++;
  }else if(result.correct){
    r.solved=true;
    r.first[r.at]=r.errors===0;
    feedback='';
  }else{
    r.errors++;
    r.help=false;reveal=false;
    feedback=mistake(t,Number(v.trim().replace(',','.')));
  }
  persist();render();
  if(feedback){$('#value').focus();$('#value').select()}
  else if(r.solved)$('[data-act=next]').focus({preventScroll:true});
  if(!feedback)scrollTo(0,0);
  if(r.solved)$('#content [data-act=next]').scrollIntoView({block:'nearest'});
};
dialog.onsubmit=e=>{
  e.preventDefault();
  const t=questions()[review],result=check(t,e.target.querySelector('input').value);
  if(result.error)e.target.querySelector('.feedback').textContent=result.error;
  else e.target.innerHTML=`<p>${result.correct?'Верно!':'Проверь решение.'} Балл за уже завершённый вариант не меняется.</p><div class="solution">${t.solution}</div>`;
};
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const {mode:target,part:id,dir,act,q,index,review}=btn.dataset;
  if(target)return switchTo(target);
  if(id||dir||act==='diameter'){
    if(id)part=part===id?'':id;
    if(dir){const [i,,,step]=limits[part];size[i]+=step*Number(dir)}
    if(act==='diameter')part='D';
    learn(!dir);persist();
    if(e.detail===0){
      const focus=id?'[data-part="'+id+'"]':dir?'[data-dir="'+dir+'"]':'[data-act=start]';
      $(focus)?.focus({preventScroll:true});
    }
    return;
  }
  if(q!==undefined){
    const val=paper.values[paper.at];
    if(val.trim()&&check(questions()[paper.at],val).error){
      $('#message').textContent='Исправь запись числа или очисти поле.';$('#value').focus();return;
    }
    paper.at=Number(q);resetFeedback();
  }else if(review!==undefined)return reviewTask(Number(review));
  else if(index!==undefined){
    dialog.close();
    if(Number(index)===paper.index)return;
    paper=freshExam(Number(index));resetFeedback();
  }else switch(act){
    case 'close':dialog.close();return;
    case 'variants':return variants();
    case 'read':return read();
    case 'start':return switchTo('practice');
    case 'exam':return switchTo('exam');
    case 'roll':visual.innerHTML=tracks(questions()[5])+action('roll',icon('repeat')+'Показать оборот');roll(visual);return;
    case 'hint':training.help=!training.help;reveal=false;feedback='';break;
    case 'explain':reveal=!reveal;feedback='';training.help=false;break;
    case 'next':
      if(training.at===5)training.done=true;
      else training.at++;
      training.errors=0;training.solved=false;training.help=false;resetFeedback();break;
    case 'submit':paper.done=true;dialog.close();break;
    case 'another':paper=freshExam((paper.index+1)%blocks.length);break;
    case 'again':
      training=freshPractice([175+10*rand(7),45+5*rand(5),14+rand(5)],(training.index+1+rand(blocks.length-1))%blocks.length);
      training.useModel=false;break;
    default:return;
  }
  persist();render();
  if(['hint','explain'].includes(act)){
    content.lastElementChild?.scrollIntoView({block:'nearest'});
  }else scrollTo(0,0);
});
route();
