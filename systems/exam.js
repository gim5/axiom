import {number, equal, checkPairs, readRows} from './check.js';
import {decimal,coordinate} from './graphs.js';
import {esc,fmt,btn,problem,pairRows,padButton,field,two,math} from './view.js';

// The only source of classroom problems is the teacher's local two-part text.
// The checker supports integer roots, independent signs and a horizontal line.
function parse(text) {
  const tasks=text.split(/\r?\n\s*\r?\n/).map((block,i)=>{
    const [title,...lines]=block.trim().split(/\r?\n/);
    if(lines.length!==2 || title.length>120 || !title.startsWith((i+1)+'.'))throw Error();
    return {title,lines};
  });
  if(tasks.length!==3)throw Error();
  const match=(i,re)=>{
    const value=tasks[i].lines.join(';').replace(/\s/g,'').replaceAll('−','-');
    const m=re.exec(value);
    if(!m)throw Error();
    return m.slice(1).map(Number);
  };
  const [s,p]=match(0,/^x\+y=(-?\d{1,3});xy=(-?\d{1,4})$/);
  const [m,n]=match(1,/^x²\+y²=(\d{1,4});x²-y²=(-?\d{1,4})$/);
  match(2,/^y=-?x²;y=a$/);
  const delta=Math.sqrt(s*s-4*p), u=Math.sqrt((m+n)/2), v=Math.sqrt((m-n)/2);
  if(![delta,u,v].every(Number.isInteger))throw Error();
  const roots=[...new Set([(s-delta)/2,(s+delta)/2])];
  const signs=x=>x ? [-x,x] : [0];
  const sumPairs=roots.map(x=>[x,s-x]);
  const sqPairs=signs(u).flatMap(x=>signs(v).map(y=>[x,y]));
  const negative=/[−-]/.test(tasks[2].lines[0]);
  tasks[0].spec={type:'sum',a:s,b:p,pairs:sumPairs};
  tasks[1].spec={type:'squares',a:m,b:n,pairs:sqPairs};
  tasks[2].counts=negative?[2,1,0]:[0,1,2];
  return tasks;
}
export async function readPaper(file) {
  const parts=await readClasswork(file);
  const tasks=parts.map(parse);
  // Persist only a reference and the pupil's own entries, never the source or solutions.
  const bytes=new TextEncoder().encode(parts.join('\n').replaceAll('\r',''));
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  const id=Array.from(new Uint8Array(hash).slice(0,12),x=>x.toString(16).padStart(2,'0')).join('');
  return {id,tasks};
}
const names=['А','Б'];
const start=()=>({page:0,answers:[{rows:[['','']]},{rows:[['','']]},{v:{},counts:[]}]});
const primary=(a,label,v)=>btn('exam-'+a,label,v,null,'primary');
const pick=(i,action)=>btn('exam-'+action,'Вариант '+names[i],i);
function status(answer,i) {
  if(i<2) {
    const {kind,text}=readRows(answer.rows,answer.none);
    return kind==='syntax'?text:kind?'Пропущено значение координаты.':'';
  }
  if(!answer.v.bound?.trim())return 'Пропущена граница.';
  if(!number(answer.v.bound))return 'Введи границу числом.';
  return !equal(answer.base,answer.v.bound) || [0,1,2].some(j=>answer.counts[j]==null) ? 'Укажи число решений во всех трёх случаях.':'';
}
function score(tasks,answers) {
  return answers.map((a,i)=>{
    if(status(a,i))return null;
    return i<2 ? checkPairs(tasks[i].spec,a.rows,a.none).kind==='ok' :
      equal(a.v.bound,0)&&a.counts.every((count,k)=>count===tasks[i].counts[k]);
  });
}
function diagnosis(task,answer,i,result) {
  if(result==null)return 'Задание пропущено. Выполни его в повторной тренировке.';
  if(result)return i===2?'Граница и число решений во всех случаях верны.':'Найдены все решения.';
  if(i<2)return checkPairs(task.spec,answer.rows,answer.none).text;
  if(!equal(answer.v.bound,0))return 'Пересмотри границу. При каком положении прямой получается ровно одна общая точка?';
  const k=task.counts.findIndex((count,k)=>count!==answer.counts[k]);
  return ['Проверь случай ниже границы.','Проверь саму границу.','Проверь случай выше границы.'][k]+
    ' Сравни положение прямой с вершиной и направлением ветвей параболы.';
}
const practice=[['Повторить подстановку','l1-c07'],['Повторить выбор знаков','l3-c05'],['Повторить пересечения','l2-c01']];

function boardTask(t,i,j) {
  return `<section><div>${esc(t.title)}${padButton(i+'-'+j)}</div>${problem(t.lines)}
    </section>`;
}
function parameter(a) {
  let html=`<label class="boundary">Граница a = ${field(a,'bound','Граница a')}</label>`;
  if(!a.base || !equal(a.v.bound,a.base))return html+primary('cases','Составить случаи');
  return html+'<div class="intervals">'+['<','=','>'].map((sign,i)=>
    '<div>'+math('a '+sign+' '+a.base)+'<div class="options">'+[0,1,2].map(n=>
      btn('exam-count',n,i+'-'+n,a.counts[i]===n)).join('')+'</div></div>').join('')+'</div>';
}
export function examView(db,d) {
  if(!db.paper) return `<div class="home upload">
    <h2>Открой файл с вариантами</h2>
    <p>Выбери текстовый файл от учителя. После обновления страницы выбери его повторно. Вариант и введённые ответы сохранятся в этом браузере.</p>
    <label>Файл с вариантами <input id="paper" type="file" accept=".txt,text/plain"></label>
    <div role="status" id="file-error"></div></div>`;
  const {id,tasks}=db.paper;
  const x=d[id]??={};
  const close=btn('exam-close','Закрыть файл');
  if(db.demo) {
    const papers=tasks.map((items,i)=>x.focus!=null&&i!==x.focus?'':`<div>
      ${pick(i,'show')}${items.map((t,j)=>boardTask(t,i,j)).join('')}</div>`).join('');
    return `<div class="papers">${papers}</div>

      <div class="actions">
      ${x.focus!=null?btn('exam-both','Оба варианта'):''}
      ${close}</div>`;
  }
  if(x.variant==null)return `<div class="home"><h2>Выбери свой вариант</h2><div class="actions">
    ${pick(0,'start')}${pick(1,'start')}</div><p>Для общего показа открой «Содержание» и выбери «Показать на доске».</p>${close}</div>`;
  const i=x.variant, set=tasks[i], run=x[i], j=run.page, a=run.answers[j];
  const nav=`<div class="actions paper-nav">${btn('exam-switch','Вариант '+names[i]+' ⌄')}
    ${set.map((_,k)=>btn('exam-page','№ '+(k+1),k,k===j)).join('')}${close}</div>`;
  const left=`<h2>${esc(set[j].title)}</h2>${problem(set[j].lines)}${padButton(i+'-'+j)}`;
  if(run.done){
    const results=score(set,run.answers);
    const review=diagnosis(set[j],a,j,results[j]);
    const [label,target]=practice[j];
    return nav+two(left,`<h2>${run.repeat?'Повторная тренировка':'Первая попытка'}</h2>
      <p>Верно выполнено заданий ${results.filter(Boolean).length} из 3. Способ решения проверь в тетради.</p>
      <div class="feedback ${results[j]?'yes':'neutral'}">${fmt(review)}</div>
      <div class="actions">${results[j]?'':btn('retry',label,target)}${primary('again','Новая попытка')}${run.repeat?btn('exam-first','Первая попытка'):''}</div>`);
  }
  return nav+two(left,`<h2>${j<2?'Запиши все решения.':'Когда меняется число решений?'}</h2>
    ${j===2?parameter(a):pairRows(a)}
    <div id="exam-message" role="status"></div>
    <div class="actions">${j>0?btn('exam-page','Назад к № '+j,j-1):''}
    ${j<2?primary('page','К № '+(j+2),j+1):''}
    ${btn('exam-finish','Завершить работу','',null,j===2?'primary':'')}</div>`);
}
function current(db,d){
  const x=d[db.paper.id], run=x[x.variant];
  return {x,run,a:run?.answers[run.page]};
}
export function examInput(db,d,node,paste) {
  const {a}=current(db,d);
  if(node.dataset.field==='bound'){
    a.v.bound=node.value;
    return;
  }
  const m=/^p(\d+)-(\d)$/.exec(node.dataset.field);
  if(paste)a.rows[m[1]]=paste;
  else a.rows[m[1]][m[2]]=node.value;
}
export function examAction(db,d,state,button,dialog) {
  const {act,value}=button.dataset, n=Number(value);
  const {x,run,a}=current(db,d);
  const message=text=>document.querySelector('#exam-message').textContent=text;
  switch(act) {
    case 'exam-close':delete db.paper;break;
    case 'exam-show':x.focus=n;break;
    case 'exam-both':delete x.focus;break;
    case 'exam-start':x.variant=n;x[n]??=start();break;
    case 'exam-switch':delete x.variant;break;
    case 'exam-page':run.page=n;break;
    case 'exam-again':x[x.variant]={...start(),repeat:true};break;
    case 'exam-first':x[x.variant]=structuredClone(x['first'+x.variant]);break;
    case 'add':if(a.rows.length<12)a.rows.push(['','']);break;
    case 'delete':a.rows.splice(n,1);if(!a.rows.length)a.rows.push(['','']);break;
    case 'none':a.none=!a.none;break;
    case 'exam-count':{
      const [i,v]=value.split('-').map(Number);
      a.counts[i]=v;break;
    }
    case 'exam-cases':
      if(!number(a.v.bound)) {message('Запиши границу числом.');return false;}
      if(!equal(a.base,a.v.bound)) {
        if(a.counts.length&&!confirm('Изменение границы очистит три зависимых ответа. Продолжить?')){
          a.v.bound=a.base;break;
        }
        a.counts=[];
      }
      a.base=a.v.bound.trim();break;
    case 'exam-finish':{
      const issues=run.answers.map(status);
      const invalid=issues.findIndex(t=>t.startsWith('Введи'));
      if(invalid>=0) {
        dialog('Проверь запись','<p>№ '+(invalid+1)+'. '+issues[invalid]+'</p>'+btn('exam-fix','Вернуться',invalid));return false;
      }
      const skip=issues.findIndex(Boolean);
      dialog('Завершить работу?',`<p>${skip<0?'После завершения откроется проверка.':
        issues.map((t,i)=>t?'№ '+(i+1)+'. '+t:'').join(' ')}</p><div class="actions">
        ${btn('exam-fix','Вернуться',skip<0?run.page:skip)}${primary('end',skip<0?'Завершить':'Завершить с пропуском')}</div>`);
      return false;
    }
    case 'exam-fix':document.querySelector('#info').close();run.page=n;break;
    case 'exam-end':
      document.querySelector('#info').close();
      run.done=true;state.done=true;
      x['first'+x.variant]??=structuredClone(run);break;
    default:return false;
  }
  return true;
}
