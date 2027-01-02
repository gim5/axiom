import blocks from '../bank/practical/plot/blocks.js';
import {evaluate} from '../bank/study.js';
import {avdeevo,siteFor} from './land.js';
import {viewport,chart} from './plan.js';
import {fmt,priceTable,tasks} from './math.js';
import {startLesson,respond,ready,describe} from './lesson.js';
const $=q=>document.querySelector(q);
const content=$('#content'),visual=$('#visual'),scene=$('#scene'),dialog=$('#dialog');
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
const key='axiom.plot.v1:'+(window.axiomLocalOwner?'owner-'+window.axiomLocalOwner:'guest');
const esc=str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const newRound=index=>({index,at:0,values:Array(5).fill(''),first:[],errors:0,help:false,solved:false,done:false});
const form=(value,unit,title='Проверить')=>`<form novalidate><div class="row"><label class="field"><input id="value" aria-label="Ответ" placeholder="Ответ" value="${esc(value)}" inputmode="decimal" autocomplete="off" maxlength="18" aria-describedby="message">
    <span>${unit}</span></label><button class="primary" type="submit">${title}</button></div></form>`;
const status=()=>`<div id="message" role="status" class="feedback">${feedback}</div>`;
const state=()=>mode==='exam'?paper:training;
const questions=()=>tasks(blocks[state().index],state().index);
const check=(t,v)=>t.list&&v.trim()&&!/^[1-7]{4}$/.test(v.trim())?{error:'Введи четыре цифры от 1 до 7 подряд.'}:evaluate('1-5',t,v,true);
const ordered=t=>t.list?`<div class="answers-list">${t.list.map(name=>'<span>'+name+'</span>').join('')}</div>`:'';
let training=newRound(4),paper=newRound(0),lesson=startLesson();
let mode='learn',feedback='',reveal=false,review=-1;
const viewer=viewport(interact);
function persist(){
  // Keep the three modes independent when two tabs are open.
  try{localStorage.setItem(key+':'+mode,JSON.stringify(mode==='learn'?lesson:state()))}
  catch{$('#storage-note').hidden=false}
}
function valid(r){
  return r&&Number.isInteger(r.index)&&!!blocks[r.index]&&Number.isInteger(r.at)&&r.at>=0&&r.at<5&&
    Array.isArray(r.first)&&Array.isArray(r.values)&&r.values.length===5&&r.values.every(v=>typeof v==='string'&&v.length<=18);
}
try{
  const load=part=>JSON.parse(localStorage.getItem(key+':'+part));
  const savedPaper=load('exam'),savedTraining=load('practice'),l=load('learn');
  if(valid(savedPaper))paper=savedPaper;
  if(valid(savedTraining))training=savedTraining;
  if(l&&Number.isInteger(l.stage)&&l.stage>=0&&l.stage<=5&&typeof l.value==='string'&&Array.isArray(l.selected)&&
    l.selected.length<=17&&l.selected.every(v=>l.stage===4?Number.isInteger(v)&&v>=0&&v<4:
      Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=30)))lesson=l;
}catch{$('#storage-note').hidden=false}
function learn(view=null,animate=false,placing=-1){
  const l=lesson,i=l.stage;
  const info=describe(l);
  const props={...l,placing,interactive:!l.done&&!ready(l)&&i<5,
    hot:i===1?['garage']:i===2?['home']:i===3?['home','garage']:[]};
  visual.hidden=true;scene.hidden=false;
  viewer.update(avdeevo,props,mode,view,animate);
  content.className='learn'+(i===0&&!l.done?' intro':'');
  let controls='';
  if(l.done){
    controls=action('forward',(['Измерить гараж','Найти площадь','Измерить расстояние','Выложить дорожки','Сравнить цены','К практике'][i])+icon('next'),'primary');
  }else if(i===5){
    controls=action('first','<b>Магазин 1</b><span>450 ₽ за упаковку<br>Доставка 400 ₽</span>','offer')+
      action('second','<b>Магазин 2</b><span>490 ₽ за упаковку<br>Доставка бесплатно</span>','offer');
  }else if(ready(l)){
    controls=form(l.value,info.unit);
  }else{
    controls=`<div class="tip">${icon('hand')}${info.tip}</div>`;
  }
  const reset=!l.done&&l.selected.length&&!ready(l)?action('clear','Очистить','text-btn back-link'):'';
  const back=i?action('prev',icon('back')+'Назад','text-btn back-link'):'';
  const restart=l.done&&i===5?action('restart','Сначала','text-btn back-link'):'';
  content.innerHTML=(l.done?`<div class="eyebrow success">${icon('check')}Верно</div>`:eyebrow('Дачный участок'))+
    `<h1>${info.title}</h1><p class="question">${info.body}</p>${controls}${status()}<div class="row">${back}${reset}${restart}</div>`;
}
function markNext(){
  const input=$('#value');
  if(input)content.querySelectorAll('.answers-list span').forEach((el,i)=>
    el.classList.toggle('active',i===input.value.trim().length));
}
function interact(event,value,brush=false){
  if(mode!=='learn'){
    const input=$('#value');
    if(event!=='item'||!value||!input||state().at!==0)return;
    const v=input.value.trim();
    input.value=(v.length>=4?'':v)+value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    return;
  }
  const l=lesson;
  if(l.done||ready(l)&&event!=='answer')return;
  const before=JSON.stringify(l);
  feedback=respond(l,event,value,brush);
  if(before===JSON.stringify(l)&&!feedback)return;
  persist();
  learn(l.done&&l.stage===0?true:null,true,event==='strip'?value:-1);
  if(l.done||ready(l)&&!brush)content.scrollIntoView({block:'nearest'});
}
function numbers(q){
  return `<nav class="numberbar" aria-label="Задания варианта">${paper.values.map((v,i)=>
    `<button data-q="${i}" aria-label="Задание ${i+1}" ${i===paper.at?'aria-current="step"':''} class="${v.trim()&&!check(q[i],v).error?'filled':''}">${i+1}</button>`).join('')}</nav>`;
}
function exercise(reset=false){
  const r=state(),q=questions(),t=q[r.at],test=mode==='exam';
  if(r.done)return results(q);
  const land=siteFor(blocks[r.index]),show=(!test&&(r.help||r.solved||reveal));
  scene.hidden=!!t.pair;visual.hidden=!t.pair;
  if(t.pair)visual.innerHTML=priceTable(t);
  else viewer.update(land,{hot:show&&!t.list||r.solved||reveal?t.hot:[],
    segment:r.solved||reveal?t.segment:null,interactive:!!t.list&&!r.solved},mode,reset||show?true:null);
  const open=action('read','Общее условие');
  const top=test?`<div class="row exam-top">${action('variants','Вариант '+(r.index+1)+' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>')}${open}</div>
    ${numbers(q)}<h1 class="sr">Задание ${r.at+1}</h1>`:
    eyebrow('Практика '+(r.at+1)+' из 5')+'<h1>'+t.title+'</h1>';
  const hints=test?'':`<div class="row">${action('hint',icon('hint')+(r.help?'Скрыть':'Подсказка'))}
    ${r.errors>=2?action('explain',reveal?'Скрыть разбор':'Разбор'):''}${open}</div>
    ${reveal?`<div class="solution">${t.solution}</div>`:r.help?`<p class="helper">${t.hint}</p>`:''}`;
  const label=test?(r.at===4?'Завершить':'Далее')+icon('next'):'Проверить';
  content.className=mode;
  content.innerHTML=top+`<p class="question">${t.question}</p>${ordered(t)}`+(r.solved?
    `<div class="correct">${icon('check')}Верно! ${fmt(t.answer)} ${t.unit}</div><div class="solution">${t.solution}</div>`+
      action('next',(r.at===4?'Итоги':'Далее')+icon('next'),'primary'):
    form(r.values[r.at],t.unit,label)+status()+hints);
  markNext();
}
function results(q){
  const r=state(),test=mode==='exam';
  const marks=q.map((t,i)=>test?!!check(t,r.values[i]).correct:!!r.first[i]);
  const score=marks.filter(Boolean).length;
  scene.hidden=true;visual.hidden=false;
  visual.innerHTML=`<div class="summary">${eyebrow(test?'Вариант '+(r.index+1):'Практика')}
    <h1>${score} из ${q.length}</h1><p>${test?'Верных ответов':'Верно с первой попытки'}</p>
    ${action(test?'another':'again',test?'Следующий вариант':'Другой участок', 'primary')}
    ${!test?action('exam','К экзамену '+icon('next')):''}</div>`;
  content.className='results';
  content.innerHTML=`<h2>Разбор заданий</h2>
    ${q.map((t,i)=>`<button class="result" data-review="${i}">
    <span class="${marks[i]?'ok':'retry'}">${icon(marks[i]?'check':test?'close':'repeat')}</span>
    <span>${i+1}. ${t.title}</span>
    <b>${r.values[i].trim()?esc(r.values[i]):'Пропуск'}</b>${icon('next')}</button>`).join('')}`;
}
function modal(title,body){
  dialog.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${action('close',icon('close'),'round')}</div>${body}`;
  dialog.querySelector('[data-act=close]').setAttribute('aria-label','Закрыть');
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function condition(){
  const block=blocks[state().index],land=siteFor(block);
  const plan=`<svg class="blueprint" viewBox="-2 -2.75 34 25.5">${chart(land)}</svg>`;
  const text=block.condition.filter(x=>typeof x==='string').join(' ').split(/(?<=\.) (?=При входе|Все дорожки|Помимо|Справа от|К домохозяйству)/);
  modal('Общее условие',plan+text.map(s=>'<p>'+s+'</p>').join('')+
    '<p>'+block.questions[4].body.filter(x=>typeof x==='string').slice(0,-1).join(' ')+'</p>'+priceTable(questions()[4]));
}
function variants(){
  modal('Выбери вариант',`<div class="choice">${blocks.map((_,i)=>`<button class="round" data-index="${i}" ${paper.index===i?'aria-current="true"':''}>${i+1}</button>`).join('')}</div>
    ${paper.values.some(v=>v.trim())?'<p>При смене варианта текущие ответы будут сброшены.</p>':''}`);
}
function reviewTask(i){
  const t=questions()[i],v=state().values[i],land=siteFor(blocks[state().index]);
  review=i;
  const fig=t.pair?priceTable(t):`<svg class="blueprint" viewBox="-2 -2.75 34 25.5">${chart(land,v.trim()?{hot:t.hot,segment:t.segment}:{})}</svg>`;
  modal('Задание '+(i+1),fig+`<p>${t.question}</p>`+ordered(t)+
    (v.trim()?`<p>Твой ответ <strong>${esc(v)} ${t.unit}</strong></p><div class="solution">${t.solution}</div>`:
      `<p>Задание пропущено.</p>${form('',t.unit)}<div class="feedback" role="status"></div>`));
}
function finish(){
  const missing=paper.values.flatMap((v,i)=>v.trim()?[]:[i+1]);
  modal('Завершить вариант?',`<p>${missing.length?'Без ответа остались задания № '+missing.join(', ')+'. Они принесут 0 баллов.':'Все пять ответов записаны.'} После проверки изменить ответы уже нельзя.</p>
    <div class="row">${action('submit','Проверить вариант','primary')}${action('close','Вернуться')}</div>`);
}
function resetFeedback(){feedback='';reveal=false}
function route(){
  const path=location.hash.slice(1);
  mode=['practice','exam'].includes(path)?path:'learn';
  document.body.dataset.mode=mode;
  document.querySelectorAll('[data-mode]').forEach(b=>{
    if(b.dataset.mode===mode)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  resetFeedback();
  if(mode==='learn')learn(lesson.stage>0||lesson.done);
  else exercise(true);
  scrollTo(0,0);
}
function switchTo(next){
  if(mode!==next)location.hash=next;
}
window.addEventListener('hashchange',()=>{dialog.close();route()});
content.oninput=e=>{
  if(e.target.id!=='value')return;
  const r=state();
  if(mode==='learn')lesson.value=e.target.value;
  else r.values[r.at]=e.target.value;
  markNext();
  feedback='';$('#message').textContent='';
  if(mode==='exam')$('.numberbar [aria-current]').classList.toggle('filled',!check(questions()[r.at],e.target.value).error);
  persist();
};
content.onsubmit=e=>{
  e.preventDefault();
  const input=$('#value'),v=input.value.trim();
  if(mode==='learn'){
    if(!/^\d+([.,]\d+)?$/.test(v)){
      $('#message').textContent=v?'Введи число без единиц измерения.':'Сначала введи ответ.';input.focus();return;
    }
    interact('answer',Number(v.replace(',','.')));
    if(feedback){$('#value').focus();$('#value').select()}
    return;
  }
  const r=state(),t=questions()[r.at],result=check(t,v);
  if(result.error&&(mode!=='exam'||v)){
    $('#message').textContent=result.error;input.focus();return;
  }
  if(mode==='exam'){
    if(r.at===4)return finish();
    r.at++;
  }else if(result.correct){
    r.solved=true;r.first[r.at]=r.errors===0;feedback='';
  }else{
    r.errors++;r.help=false;reveal=false;
    const pos=t.list?[...v].findIndex((digit,i)=>String(t.answer)[i]!==digit):-1;
    feedback=pos>=0?'Проверь объект «'+t.list[pos]+'». '+t.hint:
      t.unit==='м²'&&Number(v)===t.answer/4?'Получилось число клеток. Найди площадь одной клетки в квадратных метрах.':'Пока неверно. '+t.hint;
  }
  persist();exercise(mode==='exam');
  if(feedback){$('#value').focus();$('#value').select()}
  else if(r.solved)$('[data-act=next]').scrollIntoView({block:'nearest'});
  else scrollTo(0,0);
};
dialog.onsubmit=e=>{
  e.preventDefault();
  const t=questions()[review],result=check(t,e.target.querySelector('input').value);
  if(result.error)dialog.querySelector('.feedback').textContent=result.error;
  else {
    dialog.querySelector('.feedback').textContent='';
    e.target.innerHTML=`<p>${result.correct?'Верно!':'Проверь решение.'} Балл за уже завершённый вариант не меняется.</p><div class="solution">${t.solution}</div>`;
  }
};
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const {mode:target,act,q,index,review}=btn.dataset;
  if(target)return switchTo(target);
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
    paper=newRound(Number(index));resetFeedback();
  }else switch(act){
    case 'forward':case 'prev':{
      if(act==='forward'&&lesson.stage===5)return switchTo('practice');
      lesson=startLesson(lesson.stage+(act==='prev'?-1:1));
      resetFeedback();persist();learn(lesson.stage!==0,true);scrollTo(0,0);return;
    }
    case 'restart':lesson=startLesson();persist();route();return;
    case 'clear':return interact('clear');
    case 'first':case 'second':return interact('offer',act==='first'?1:2);
    case 'close':dialog.close();return;
    case 'variants':return variants();
    case 'read':return condition();
    case 'exam':return switchTo('exam');
    case 'hint':training.help=!training.help;reveal=false;feedback='';break;
    case 'explain':reveal=!reveal;feedback='';training.help=false;break;
    case 'next':
      if(training.at===4)training.done=true;
      else training.at++;
      training.errors=0;training.solved=false;training.help=false;resetFeedback();break;
    case 'submit':paper.done=true;dialog.close();break;
    case 'another':paper=newRound((paper.index+1)%blocks.length);break;
    case 'again':{
      const current=siteFor(blocks[training.index]).title;
      const candidates=blocks.map((b,i)=>siteFor(b).title===current?-1:i).filter(i=>i>=0);
      training=newRound(candidates[Math.floor(Math.random()*candidates.length)]);break;
    }
    default:return;
  }
  persist();exercise(!['hint','explain'].includes(act));
  if(['hint','explain'].includes(act))content.lastElementChild?.scrollIntoView({block:'nearest'});
  else scrollTo(0,0);
});
route();
