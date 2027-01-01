import {graph, coordinate, decimal} from './graphs.js';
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
export const buttons=(labels,selected,action='choice',cls='')=>`<div class="options ${cls}">${labels.map((v,i)=>btn(action,fmt(v),i,selected.includes(i))).join('')}</div>`;
const primary=(act,label,v='')=>btn(act,label,v,null,'primary');
export const submit=(name='Проверить')=>`<button type="submit" class="primary">${name}</button>`;
export function field(d,key,label,extra='') {
  const invalid=d.result?.field===key||d.result?.other===key;
  const pair=key.match(/^p(\d+)-(\d)$/);
  const value=pair ? d.rows[pair[1]][pair[2]] : d.v?.[key];
  return `<input data-field="${key}" type="text" maxlength="64" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${esc(label)}" value="${esc(value)}" ${invalid?'aria-invalid="true"':''} ${extra}>`;
}
export const pairRows=(d,fixed=false)=>{
  const rows=d.rows.map((r,i)=>`<div class="entry">
    <label>x ${field(d,'p'+i+'-0','x, пара '+(i+1))}</label>
    <label>y ${field(d,'p'+i+'-1','y, пара '+(i+1))}</label>
    ${fixed?'':btn('delete','×',i,null,'remove','aria-label="Удалить пару '+(i+1)+'"')}</div>`).join('');
  if(fixed)return '<div class="pairs">'+rows+'</div>';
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
export function grid(stage,d) {
  return `<table class="sign-grid"><thead><tr><th></th>${stage.ys.map(y=>'<th>y = '+decimal(y)+'</th>').join('')}</tr></thead>
  <tbody>${stage.xs.map((x,i)=>'<tr><th>x = '+decimal(x)+'</th>'+stage.ys.map((y,j)=>'<td>'+
    btn('choice',coordinate([x,y]),2*i+j,d.selected.includes(2*i+j))+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
}
export function match(stage,d,actions='') {
  const letters='АБВГ';
  const names=['Парабола','Окружность','Прямая','Гипербола'];
  const labels=stage.formulas.map((f,i)=>btn('formula',math(f)+'<b>'+(letters[d.matches[i]]||'…')+'</b>',i,d.formula===i)).join('');
  const mini=Array.from(letters,(s,i)=>btn('match',graph('mini',{mini:i})+'<span>'+s+(d.result?.kind==='ok'?' '+names[i]:'')+'</span>',i,d.matches.includes(i),'thumbnail')).join('');
  return two('<h2>'+stage.q+'</h2><div class="matching">'+labels+'</div>'+actions,
    '<div class="thumbs">'+mini+'</div>','match');
}
const labDefault={b:8,c:-2,a:0,radius:-3};
export function init(stage,d) {
  d.v??={}; d.selected??=[]; d.rows??=stage.seeds?.map(x=>[String(x),''])||[['','']];
  d.matches??=[]; d.formula??=0; d.step??=0; d.parts??=0;
  d.k??=stage.k??labDefault[stage.figure]??0;
  d.visited??=[]; d.predictions??={};
}
import {exercise,homeworkGroups} from './exercises.js';


export function book(lesson,showMode=false) {
  const groups=new Map();
  for(const {n,p,mode} of lesson.queue){
    if(!groups.has(n))groups.set(n,[]);
    groups.get(n).push({p,mode});
  }
  return '<div class="worksheet">'+Array.from(groups,([n,parts])=>{
    const row=parts.map(({p,mode})=>{
      const ex=exercise(n,p);
      const pen=padButton('n'+n+'-p'+p).replace('aria-label="Черновик"','aria-label="Черновик '+ex.label+'"');
      const tag=n===453?'<small>'+btn('plot','Графики',p,null,'','aria-haspopup="dialog" aria-label="Графики №453 ('+p+')"')+'</small>':showMode&&['Дополнительно','Резерв','С ОДЗ','Доказательство','Исследование','Выбор метода'].includes(mode)?'<small>'+esc(mode)+'</small>':'';
      return '<div class="exercise">'+tag+(p?'<b>'+p+')</b>':'')+problem(ex.lines)+pen+'</div>';
    }).join('');
    return '<section data-number="'+n+'"><h2>№ '+n+'. '+exercise(n,parts[0].p).question+'</h2><div class="batch count'+parts.length+'">'+row+'</div></section>';
  }).join('')+'</div>';
}
export function home(card,lesson,finished){
  const list=homeworkGroups(card.lessonId);
  const group=items=>items.map(({n,parts,label})=>{
    const tasks=(parts.length?parts:[null]).map(p=>({p,...exercise(n,p)}));
    const same=tasks.every(t=>t.question===tasks[0].question);
    const body=tasks.map(({p,question,lines})=>'<div>'+
      (same?'':'<p>'+question+'</p>')+(p?'<b>'+p+') </b>':'')+problem(lines)+'</div>').join('');
    return '<details><summary>'+label+'</summary>'+(same?'<p>'+tasks[0].question+'</p>':'')+body+'</details>';
  }).join('');
  const groups=list.map((items,i)=>'<div class="home-group"><h3>'+
    (list.length===1?'Повтори § 13':card.lessonId===2?['Графики и подстановка','Число решений и координаты'][i]:['Сложение и дроби','Замена переменных'][i])+
    '</h3><div class="assign compact">'+group(items)+'</div></div>').join('');
  return '<div class="home">'+(list.length===1?'':'<h2>§ 13</h2>')+groups+
    '<div class="actions">'+
    primary('copyHome','Скопировать ДЗ')+(finished?'<span>Урок завершён</span>':btn('finish','Завершить урок'))+'</div></div>';
}
export function complete(s,d) {
  if(!d)return false;
  if(s.kind==='talk'||s.kind==='explain')return !!d.read;
  return d.result?.kind==='ok';
}

export function evaluate(s,d){
  const success=ok(s.success||'Верно.');
  if(s.kind==='pairs'){
    const r=checkPairs(s.spec,d.rows,d.none);
    return s.success && r.kind==='ok'?success:r;
  }
  if(s.kind==='table'||s.kind==='fields') {
    const values=s.answers.map((_,i)=>d.v['v'+i]||'');
    for(const [i,v] of values.entries()) {
      if(!v.trim()) return empty('Заполни пропущенное значение.','v'+i);
      if(!number(v)) return error('Введи число или обыкновенную дробь.','v'+i,'syntax');
    }
    const i=values.findIndex((v,j)=>!equal(v,s.answers[j]));
    return i<0?success:error('Проверь выделенное значение. '+(s.hint||''),'v'+i);
  }
  if(s.kind==='match'){
    if(s.formulas.some((_,i)=>d.matches[i]==null)) return empty('Подбери график к каждой формуле.');
    const i=s.answer.findIndex((v,j)=>d.matches[j]!==v);
    return i<0?success:error('Проверь график для '+s.formulas[i]+'. '+(s.clues?.[i]||''));
  }
  if(!d.selected.length) return empty('Сначала сделай выбор.');
  if(s.kind==='grid'){
    if(d.selected.length===4) return success;
    return error(d.selected.join()==='0,3'?'Где в условии требуется одинаковый знак?':'Проверь остальные сочетания знаков.');
  }
  if(s.answer==='any' || d.selected.join()===[s.answer].flat().join()) return success;
  if(s.checks) {
    const bad=d.selected.find(i=>!s.answer.includes(i));
    if(bad==null)return error('Выбранные пары подходят. Проверь, есть ли ещё решения.',null,'partial');
    const row=s.checks[bad].findIndex(([a,b])=>a!==b);
    return error('Проверь пару '+s.options[bad]+'. '+(row===0?'Первое':'Второе')+' равенство не выполняется.');
  }
  if(Array.isArray(s.answer)&&d.selected.every(i=>s.answer.includes(i)))
    return error('Отмеченное подходит. Проверь остальные варианты.',null,'partial');
  return error(s.errors?.[d.selected[0]]||s.hint||'Пока неверно.');
}
