import {graph, intersections, coordinate, decimal} from './graphs.js';
import {number, equal, checkPairs, empty, error, ok} from './check.js';
import {pencil} from '../quadratic/pad.js?v=systems2';

export const esc = s => String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
export const fmt = s => formatMath(String(s??''));
export const math = s => `<span class="math">${fmt(s)}</span>`;
export function problem(value,highlight) {
  if(!Array.isArray(value)) return `<div class="single">${math(value)}</div>`;
  return `<div class="system" role="group" aria-label="Система уравнений"><svg viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true"><path d="M23 1Q8 1 8 15V37Q8 48 1 50Q8 52 8 63V85Q8 99 23 99Q12 97 12 85V63Q12 52 5 50Q12 48 12 37V15Q12 3 23 1" fill="currentColor"/></svg><div>${value.map((s,i)=>{
    let line=fmt(s);
    for(const part of [highlight?.[i]].flat()) {
      if(part && s.includes(part)) line=line.replace(fmt(part),'<mark>'+fmt(part)+'</mark>');
    }
    return '<div>'+line+'</div>';
  }).join('')}</div></div>`;
}
export const btn=(act,label,value='',on=null,cls='',attrs='')=>
  `<button type="button" class="${cls}" data-act="${act}" data-value="${esc(value)}"${on===null?'':' aria-pressed="'+on+'"'} ${attrs}>${label}</button>`;
export const padButton=(id='main')=>btn('pad',pencil,id,null,'pen','aria-label="Черновик" title="Открыть черновик"');
const buttons=(labels,selected,action='choice',cls='')=>`<div class="options ${cls}">${labels.map((v,i)=>btn(action,fmt(v),i,selected.includes(i))).join('')}</div>`;
const primary=(act,label,v='')=>btn(act,label,v,null,'primary');
const submit=(name='Проверить')=>`<button type="submit" class="primary">${name}</button>`;
export function field(d,key,label,extra='') {
  const invalid=d.result?.field===key||d.result?.other===key;
  const pair=key.match(/^p(\d+)-(\d)$/);
  const value=pair ? d.rows[pair[1]][pair[2]] : d.v?.[key];
  return `<input data-field="${key}" type="text" maxlength="64" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${esc(label)}" value="${esc(value)}" ${invalid?'aria-invalid="true"':''} ${extra}>`;
}
export const pairRows=d=>{
  const rows=d.rows.map((r,i)=>`<div class="entry">
    <label>x ${field(d,'p'+i+'-0','x, пара '+(i+1))}</label>
    <label>y ${field(d,'p'+i+'-1','y, пара '+(i+1))}</label>
    ${btn('delete','×',i,null,'remove','aria-label="Удалить пару '+(i+1)+'"')}</div>`).join('');
  return `<div class="pairs">${d.none?'':rows}<div class="actions">
    ${!d.none && d.rows.length<12?btn('add','+ Добавить пару'):''}
    ${btn('none','Нет решений','',!!d.none)}</div></div>`;
};
export function steps(list,i,action='solution') {
  const item=list[i];
  return `<div class="steps">${Array.isArray(item)?math(item[0])+'<p>'+fmt(item[1])+'</p>':fmt(item)}</div>
    <div class="actions">${i?btn(action,'← Шаг',i-1):''}<small>${i+1} из ${list.length}</small>
    ${i<list.length-1?primary(action,'Следующий шаг',i+1):''}</div>`;
}
export const two=(left,right,cls='')=>`<div class="split ${cls}"><div class="given">${left}</div><div class="task">${right}</div></div>`;
const note = s => `<aside><b>В тетрадь</b><p>${fmt(s)}</p></aside>`;
function table(d,filled) {
  return `<table class="values"><thead><tr><th>x</th>${[-2,-1,0,1,2].map(n=>'<th>'+decimal(n)+'</th>').join('')}</tr></thead><tbody>
    ${['x²','x + 2'].map((f,i)=>'<tr><th>'+f+'</th>'+[-2,-1,0,1,2].map(x=>
      '<td>'+(!filled&&(x===-1||x===2)?field(d,'v'+(2*i+Number(x===2)),f+' при x = '+decimal(x)):i?x+2:x*x)+'</td>').join('')+'</tr>').join('')}
    </tbody></table>`;
}
function grid(stage,d) {
  return `<table class="sign-grid"><thead><tr><th></th>${stage.ys.map(y=>'<th>y = '+decimal(y)+'</th>').join('')}</tr></thead>
  <tbody>${stage.xs.map((x,i)=>'<tr><th>x = '+decimal(x)+'</th>'+stage.ys.map((y,j)=>'<td>'+
    btn('choice',coordinate([x,y]),2*i+j,d.selected.includes(2*i+j))+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
}
function match(stage,d) {
  const letters='АБВГ';
  const names=['Парабола','Окружность','Прямая','Гипербола'];
  const labels=stage.formulas.map((f,i)=>btn('formula',math(f)+'<b>'+(letters[d.matches[i]]||'…')+'</b>',i,d.formula===i)).join('');
  const mini=Array.from(letters,(s,i)=>btn('match',graph('mini',{mini:i})+'<span>'+s+(d.result?.kind==='ok'?' '+names[i]:'')+'</span>',i,d.matches.includes(i),'thumbnail')).join('');
  return two('<h2>'+stage.q+'</h2><div class="matching">'+labels+'</div>',
    '<div class="thumbs">'+mini+'</div>','match');
}
const labDefault={b:8,c:-2,a:0,radius:-3};
export function init(stage,d) {
  d.v??={}; d.selected??=[]; d.rows??=stage.seeds?.map(x=>[String(x),''])||[['','']];
  d.matches??=[]; d.formula??=0; d.step??=0; d.parts??=0;
  d.k??=stage.k??labDefault[stage.figure]??0;
  d.visited??=[]; d.predictions??={};
}
export function shownGraph(stage,d){
  const f=stage.figure;
  if(!f || (stage.afterGraph && d.result?.kind!=='ok') || (f==='solve' && d.step<stage.steps.length-1)) return '';
  const opts={k:d.k};
  if(f==='build') opts.parts=d.parts;
  if(f==='mark') {
    const points = d.none?[]:d.rows.filter(r=>r.every(v=>number(v))).map(r=>r.map(v=>{
      const a=number(v);
      return Number(a.n)/Number(a.d);
    })).filter(([x,y])=>x>=-3&&x<=4&&y>=-3&&y<=7);
    if(d.result?.kind==='ok') opts.points=points;
    else opts.marks=points;
  }
  if(f==='same') {opts.points=intersections('b',8);opts.labels=false;}
  if(f==='exact' && d.step>=2) {
    opts.points=intersections('b',8).reverse().slice(0,d.step-1);
    opts.active=d.step-2;
  }
  if(f==='horizontal'||f==='solve') opts.points=intersections(f,d.k);
  return graph(f,opts);
}
function experiment(s,d) {
  const f=s.figure, key=d.k;
  const param=f==='radius'?'a':f;
  const value=f==='b'?key/4:f==='a'?key/10:key;
  const list=f==='b'?[-4,-1,8]:f==='c'?[-2,-1,0]:f==='radius'?[-3,0,3]:[-40,-30,0,30,40];
  const presets=list.map(k=>btn('preset',param+' = '+decimal(k/(f==='a'?10:f==='b'?4:1)),k,k===key)).join('');
  let out=`<div class="readout"><b>${param} = ${decimal(value)}</b>${btn('resetLab','Сначала')}</div>`;
  if(f==='a'||f==='b') out+=`<input class="slider" aria-label="Параметр ${param}" aria-valuetext="${decimal(value)}" type="range" min="${f==='a'?-40:-8}" max="${f==='a'?40:12}" step="1" value="${key}">`;
  if(f==='b')return '<div class="readout"><b>b = '+decimal(value)+'</b></div>'+out.slice(out.indexOf('<input'));
  if(f!=='a')out+='<div class="presets">'+presets+'</div>';
  if(f!=='a')return out;
  if(f==='a') {
    out+='<div class="cases">'+list.map(k=>'<div>'+btn('preset',decimal(k/10),k,k===key)+
      '<select aria-label="Число точек при a = '+decimal(k/10)+'" data-count="'+k+'"><option value="">?</option>'+
      [0,1,2].map(n=>'<option '+(d.predictions[k]===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div>').join('')+'</div>';
  }
  return out;
}
export function labDone(s,d) {
  switch(s.figure){
    case 'radius':return [-3,0,3].every(k=>d.visited.includes(k));
    case 'b':return [0,1,2].every(n=>d.visited.some(k=>intersections('b',k).length===n));
    case 'c':return [-2,-1,0].every(k=>d.visited.includes(k));
    default:return false;
  }
}
import {exercise,homework} from './exercises.js';
import {tasks} from './tasks.js';

function book(lesson) {
  const groups=new Map();
  for(const {n,p} of lesson.queue){
    if(!groups.has(n))groups.set(n,[]);
    groups.get(n).push(p);
  }
  return '<div class="worksheet">'+Array.from(groups,([n,parts])=>{
    const row=parts.map(p=>{
      const ex=exercise(n,p);
      const pen=padButton('n'+n+'-p'+p).replace('aria-label="Черновик"','aria-label="Черновик '+ex.label+'"');
      return '<div class="exercise">'+(p?'<b>'+p+')</b>':'')+problem(ex.lines)+pen+'</div>';
    }).join('');
    return '<section data-number="'+n+'"><h2>№ '+n+'. '+exercise(n,parts[0]).question+'</h2><div class="batch count'+parts.length+'">'+row+'</div></section>';
  }).join('')+'</div>';
}
function home(card,lesson,finished){
  const list=(card.lessonId===5?[5]:[card.lessonId-1,card.lessonId]).map(i=>homework[i-1]);
  const group=()=>list.flat().map(id=>{
    const ex=exercise(...id.split('.').map(Number));
    return '<details><summary>'+ex.label+'</summary><p>'+ex.question+'</p>'+problem(ex.lines)+'</details>';
  }).join('');
  return '<div class="home"><h2>§ 13</h2><div class="assign compact">'+group()+'</div>'+
    '<div class="actions">'+
    primary('copyHome','Скопировать ДЗ')+(finished?'<span>Урок завершён</span>':btn('finish','Завершить урок'))+'</div></div>';
}
export function complete(s,d) {
  if(!d)return false;
  if(s.kind==='lab'&&s.figure!=='a')return labDone(s,d);

  return d.result?.kind==='ok';
}
export function render(card,lesson,state,s,d,finished) {
  if(s.kind==='home')return home(card,lesson,finished);
  if(s.kind==='book')return book(lesson,d);
  const feedback=d.result?'<div class="feedback '+(d.result.kind==='ok'?'yes':'no')+'">'+
    (d.result.kind==='ok'?'Верно.':d.result.kind==='empty'?'Заполните ответ.':'Неверно. Попробуйте ещё раз.')+'</div>':'';
  if(s.kind==='match')return match({...s,q:'Сопоставьте формулы и графики.'},d)+feedback+'<div class="actions">'+submit()+'</div>';
  const [q,custom]=tasks[card.id];
  const value=custom||card.problem;
  const given=Array.isArray(value?.[0])?value.map(v=>problem(v)).join(''):
    typeof value==='string'?value.split('\n').map(v=>problem(v)).join(''):problem(value);
  if(card.id==='l1-c01')return two(given,'<h2>'+q+'</h2>'+buttons(s.options,d.selected,'choice','pair-choice')+submit()+feedback);
  if(card.id==='l1-c03')return '<div class="construction">'+given+'<h2>'+q+'</h2></div>';
  if(card.id==='l1-c10')return two(graph('horizontal',{k:2,points:intersections('horizontal',2),labels:false}),'<div class="compact">'+given+'</div><h2>'+q+'</h2>','with-graph');
  const fig=shownGraph(s,d);
  let right=(fig?'<div class="compact">'+given+'</div>':'')+'<h2>'+q+'</h2>';
  if(s.kind==='lab')right+=experiment(s,d)+(s.figure==='a'?submit()+feedback:'');
  else if(s.kind==='pairs'&&!state.board)right+='<details class="answer" '+(d.enter?'open':'')+'><summary>Ввести ответ</summary>'+pairRows(d)+submit()+feedback+'</details>';
  return two(fig||given,right,fig?'with-graph':'');
}

function intervalLabels([m,n]){
  const a=decimal(m),b=decimal(n);
  return [`a < ${a}`,`a = ${a}`,`${a} < a < ${b}`,`a = ${b}`,`a > ${b}`];
}
export function evaluate(s,d){
  const success=ok(s.success||'Верно.');
  if(s.kind==='pairs'){
    const r=checkPairs(s.spec,d.rows,d.none);
    return s.success && r.kind==='ok'?success:r;
  }
  if(s.kind==='lab'){
    for(const k of [-40,-30,0,30,40]){
      if(d.predictions[k]==null) return empty('Заполни строку числа решений.');
      if(d.predictions[k]!==intersections('a',k).length) return error('Проверь прямую при a = '+decimal(k/10)+'.');
    }
    return success;
  }
  if(s.kind==='intervals'){
    if(d.selected.length!==2) return empty('Поставь две границы на прямой.');
    if(d.selected.join()!=='-3,3') return error('Найди оба значения a, при которых 9 − a² равно нулю.');
    for(const [i,n] of [0,1,2,1,0].entries()){
      if(d.v[i]==null) return empty('Укажи число решений в каждом случае.');
      if(d.v[i]!==n) return error(i%2?'Подставь граничное значение. Сколько разных корней у x² = 0?':'Сравни 9 − a² с нулём на промежутке '+intervalLabels(d.selected)[i]+'.');
    }
    return success;
  }
  if(s.kind==='table'||s.kind==='fields') {
    const values=s.answers.map((_,i)=>d.v['v'+i]||'');
    for(const [i,v] of values.entries()) {
      if(!v.trim()) return empty('Заполни пропущенное значение.','v'+i);
      if(!number(v)) return error('Введи число или обыкновенную дробь.','v'+i,'syntax');
    }
    const i=values.findIndex((v,j)=>!equal(v,s.answers[j]));
    return i<0?success:error('Проверь выделенное значение.','v'+i);
  }
  if(s.kind==='match'){
    if(s.formulas.some((_,i)=>d.matches[i]==null)) return empty('Подбери график к каждой формуле.');
    const i=s.answer.findIndex((v,j)=>d.matches[j]!==v);
    return i<0?success:error('Проверь график для '+s.formulas[i]+'.');
  }
  if(!d.selected.length) return empty('Сначала сделай выбор.');
  if(s.kind==='grid'){
    if(d.selected.length===4) return success;
    return error(d.selected.join()==='0,3'?'Где в условии требуется одинаковый знак?':'Проверь остальные сочетания знаков.');
  }
  if(s.answer==='any' || d.selected.join()===[s.answer].flat().join()) return success;
  if(s.inspect) return error('Проверь обе строки для каждой пары. Открой подстановку.');
  return error(s.errors?.[d.selected[0]]||'Пока неверно.');
}
