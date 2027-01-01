import {graph, intersections, coordinate, decimal} from './graphs.js';
import {number, equal, checkPairs, empty, error, ok} from './check.js';
import {pencil} from '../quadratic/pad.js?v=systems1';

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
  if(f==='horizontal'||f==='solve'||d.showPoints) opts.points=intersections(f,d.k);
  return graph(f,opts);
}
function experiment(s,d) {
  const f=s.figure, key=d.k;
  const param=f==='radius'?'a':f;
  const value=f==='b'?key/4:f==='a'?key/10:key;
  const list=f==='b'?[8,-1,-4]:f==='c'?[-2,-1,0]:f==='radius'?[-3,0,3]:[-40,-30,0,30,40];
  const presets=list.map(k=>btn('preset',f==='b'&&k===-1?'Касание':decimal(k/(f==='a'?10:f==='b'?4:1)),k,k===key)).join('');
  let out=`<div class="readout"><b>${param} = ${decimal(value)}</b>${btn('resetLab','Сначала')}</div>`;
  if(f==='a'||f==='b') out+=`<input class="slider" aria-label="Параметр ${param}" aria-valuetext="${decimal(value)}" type="range" min="${f==='a'?-40:-8}" max="${f==='a'?40:12}" step="1" value="${key}">`;
  if(f!=='a')out+='<div class="presets">'+presets+'</div>';
  if(f==='radius') {
    out+=`<p>${key===0?'При a = 0 остаётся только начало координат.':'Радиус равен √(a²) = |a| = '+Math.abs(key)+'.'}</p>`;
    if(list.every(n=>d.visited.includes(n))) out+='<p>При противоположных a окружности совпадают. А что получится при отрицательном a в уравнении x² + y² = a?</p>';
    return out;
  }
  if(f==='c') out+='<p>'+math('x² − 2x − c = 0')+'<br>'+math('D = 4 + 4c = '+decimal(4+4*key))+'</p>';
  const pts=intersections(f,key);
  if(f==='a') {
    out+='<div class="cases">'+list.map(k=>'<div>'+btn('preset',decimal(k/10),k,k===key)+
      '<select aria-label="Число точек при a = '+decimal(k/10)+'" data-count="'+k+'"><option value="">?</option>'+
      [0,1,2].map(n=>'<option '+(d.predictions[k]===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div>').join('')+'</div>';
  } else if(!d.showPoints) {
    out+='<div class="actions">Точек'+buttons(['0','1','2'],[d.predictions[key]],'predict')+'</div>';
  }
  if(!d.showPoints) return out+primary('points','Показать пересечения');
  const predicted=d.predictions[key];
  out+='<div class="feedback neutral">'+(predicted!=null?(predicted===pts.length?'Верно. ':'Сверь прогноз с графиком. '):'')+
    (pts.length===0?'Общих точек нет.':(pts.length===1?'Касание ':'Две точки ')+pts.map(coordinate).join(' и '))+'</div>';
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
function inspect(d) {
  const calculations=[
    ['2 + 3 = 5','2 · 3 = 6'],['3 + 2 = 5','3 · 2 = 6'],
    ['1 + 4 = 5','1 · 4 = 4 ≠ 6'],['1 + 6 = 7 ≠ 5','1 · 6 = 6']
  ];
  return `<div class="inspector"><span>Подстановка</span>${buttons(['(2; 3)','(3; 2)','(1; 4)','(1; 6)'],[d.inspect],'inspect')}
  ${d.inspect!=null?math(calculations[d.inspect].join('     ')):''}</div>`;
}
function book(lesson,d) {
  const i=d.book||0, item=lesson.queue[i];
  return two(`<div class="book"><p>§ 13, с. ${item.page}</p><strong>№ ${item.n}${item.p?' ('+item.p+')':''}</strong>
    <p>${item.mode}</p></div>`,
    `<h2>${item.question}</h2>${item.n===460?'<p>ОДЗ. Запиши, при каких значениях все знаменатели отличны от нуля.</p>':''}
    <div class="actions">${btn('covered','Разобрали',i,!!d.v[i])}${padButton('n'+item.n+'-p'+item.p)}<small>${i+1} из ${lesson.queue.length}</small></div>
    <div class="actions">${btn('book','← Предыдущий номер',i-1,null,'',i?'':'disabled')}
    ${btn('book','Следующий номер →',i+1,null,'',i===lesson.queue.length-1?'disabled':'')}</div>
    ${primary('next',lesson.cards.some(c=>c.exam)?'К самостоятельной':'К самопроверке')}`);
}

function study(s,d,good) {
  switch(s.kind) {
    case 'choice': return buttons(s.options,d.selected,'choice',s.inspect?'pair-choice':s.options.some(v=>v.length>17)?'stack':'');
    case 'fields': return `<div class="fields">${s.labels.map((label,i)=>`<label>${math(label)} ${field(d,'v'+i,label)}</label>`).join('')}</div>`;
    case 'pairs': return (s.switchVars?
      btn('variables',d.original?'Вернуться к u, v':'Показать x, y')+
      '<table class="values"><tr><th>'+(d.original?'x':'u')+'</th><th>'+(d.original?'y':'v')+'</th></tr><tr><td>'+(d.original?'1/u':'2')+'</td><td>'+(d.original?'1/v':'1')+'</td></tr></table>':'')+pairRows(d);
    case 'table': return table(d,false);
    case 'plot': return table(d,true)+'<div class="actions">'+btn('plot','Парабола',1,!!(d.parts&1))+btn('plot','Прямая',2,!!(d.parts&2))+'</div>';
    case 'grid': return grid(s,d);
    case 'talk': return d.reveal? (s.revealSystem?'<div class="compact">'+problem(s.revealSystem)+'</div>':'')+'<div class="reveal">'+fmt(s.reveal)+'</div>'+btn('reveal','Скрыть'):primary('reveal',s.button||'Сверить объяснение');
    case 'explain': return steps(s.steps,d.step,'step');
    case 'lab': return experiment(s,d);
    case 'intervals':return intervals(d);
    default: return '';
  }
}
function intervals(d) {
  const values=Array.from({length:9},(_,i)=>i-4);
  const narrow=`<div class="breakpoints"><svg viewBox="0 0 280 48" role="img" aria-label="Числовая прямая a">
    <path d="M5 13H276l-7 -4m7 4-7 4" fill="none" stroke="#424060" stroke-width="1.5"/>
    ${values.map(n=>`<circle cx="${136+30*n}" cy="13" r="${d.selected.includes(n)?6:2}" fill="#6432b8"/><text x="${136+30*n}" y="38" text-anchor="middle">${decimal(n)}</text>`).join('')}</svg>
    ${['Первая граница','Вторая граница'].map((label,i)=>`<label>${label}<select data-limit="${i}"><option value="">?</option>${values.map(n=>'<option value="'+n+'" '+(n===d.selected[i]?'selected':'')+'>'+decimal(n)+'</option>').join('')}</select></label>`).join('')}</div>`;
  return narrow+`<div class="cuts">${values.map(n=>btn('cut',decimal(n),n,d.selected.includes(n))).join('')}</div>`+
    (d.selected.length===2?`<div class="intervals">${intervalLabels(d.selected).map((label,i)=>
      '<div>'+math(label)+buttons(['0','1','2'],[d.v[i]],'interval'+i)+'</div>').join('')}</div>`:'');
}
function intervalLabels([m,n]){
  const a=decimal(m),b=decimal(n);
  return [`a < ${a}`,`a = ${a}`,`${a} < a < ${b}`,`a = ${b}`,`a > ${b}`];
}
function solution(s,d){
  if (s.solution) return s.solution;
  if (s.kind==='fields'||s.kind==='table') return [s.hint,s.success];
  if (s.kind==='grid') return [s.hint,s.success];
  if(s.kind==='choice' && s.answer!=='any') {
    return [s.hint, [s.answer].flat().map(i=>s.options[i]).join(', ')+'. '+s.success];
  }
  return [];
}
export function complete(s,d) {
  if(!d) return false;
  switch(s.kind) {
    case 'talk': return d.read;
    case 'explain':return d.read;
    case 'lab':return s.figure==='a'?d.result?.kind==='ok':labDone(s,d);
    case 'plot':return d.parts===3;
    default:return d.result?.kind==='ok';
  }
}
export function render(card,lesson,state,s,d,finished) {
  if(s.kind==='home') return `<div class="home"><small>Обязательно</small><h2>${lesson.home[0]}</h2><p>Дополнительно</p>
    <strong>${lesson.home[1]}</strong><div class="actions">${primary('copyHome','Скопировать ДЗ')}
    ${finished?'<span>Урок завершён</span>':btn('finish','Завершить урок')}</div></div>`;
  if(s.kind==='book') return book(lesson,d);
  const good=complete(s,d), result=d.result, multi=card.stages.length>1;
  const p=s.problem||card.problem;
  const fig=shownGraph(s,d);
  let highlight=s.highlight;
  if(s.terms) highlight=s.terms.map((line,i)=>line.filter((_,j)=>d.selected.includes(i*2+j)));
  if(result?.kind==='domain'){
    const denominator=result.field.endsWith('-0')?'x':'y';
    highlight=p.map(row=>row.match(new RegExp('[0-9]+/'+denominator))?.[0]);
  }
  const problemHTML=problem(p,highlight);
  let left=fig||problemHTML;
  if(s.inspect&&d.attempts) left+=inspect(d);
  if(s.kind==='grid' && d.selected.length) {
    const index=d.selected.includes(d.last)?d.last:d.selected[0];
    const x=s.xs[Math.floor(index/2)], y=s.ys[index%2];
    const square=v=>v<0?'('+decimal(v)+')²':v+'²';
    const checks=s.independent?[square(x)+' = '+x*x,square(y)+' = '+y*y]:
      [square(x)+' + '+square(y)+' = '+(x*x+y*y),square(x)+' − '+square(y)+' = '+(x*x-y*y)];
    left+='<div class="substitution">'+math(coordinate([x,y]))+checks.map(row=>math(row)).join('')+'</div>';
  }
  if(s.kind==='intervals' && d.selected.length===2) {
    const k=d.boundary??10*d.selected[1];
    left+=graph('a',{k,points:intersections('a',k)})+
      '<div class="actions">'+d.selected.map(a=>btn('boundary','a = '+decimal(a),10*a,k===10*a)).join('')+'</div>';
  }
  if(s.detail) left+='<p>'+fmt(s.detail)+'</p>';
  const record=s.note && good && (s.kind!=='explain'||d.step===s.steps.length-1) && d.review==null;
  if(record && !fig)left+=note(s.note);
  const actions=[];
  if(state.stage>0 && (s.kind!=='explain'||!d.step)) actions.push(btn('stage','← Назад к шагу '+state.stage,state.stage-1));
  if(!good && !['talk','plot','explain','reflect'].includes(s.kind) && (s.kind!=='lab'||s.figure==='a')) actions.push(submit(s.compare?'Сравнить способы':'Проверить'));
  if(s.retry && result?.kind==='substitution' && d.review==null) actions.push(btn('retry','Обратная замена',s.retry));
  const worked=solution(s,d);
  if(d.attempts && worked.length) actions.push(btn('review',d.review!=null?'Скрыть разбор':'Разобрать'));
  if(good && state.stage<card.stages.length-1 && (s.kind!=='explain'||d.step===s.steps.length-1)) actions.push(primary('stage','Следующий шаг',state.stage+1));
  const top=multi?`<small class="step-index">Шаг ${state.stage+1} из ${card.stages.length}</small>`:'';
  let right=top+(fig && !record && !['plot','table'].includes(s.kind)?'<div class="compact">'+problemHTML+'</div>':'');
  if(s.kind!=='match') right+='<h2>'+fmt(s.q)+'</h2>'+(d.review==null?study(s,d,good):'');
  if(record && fig) right+=note(s.note);
  if(result && d.review==null) {
    let hint = '';
    if(!good && !['empty','syntax','partial','duplicate','domain','substitution'].includes(result.kind)) {
      if(d.attempts>=2 && worked.length) hint='Первый шаг. '+(Array.isArray(worked[0])?worked[0][0]:worked[0]);
      else hint=s.hint||'';
    }
    const message=`<div class="feedback ${good?'yes':result.kind==='neutral'?'neutral':'no'}">${fmt(result.text)}${hint && hint!==result.text?'<br>'+fmt(hint):''}</div>`;
    if(s.kind==='intervals') left+=message;
    else right+=message;
  }
  if(d.review!=null && worked.length) {
    right+=steps(worked,d.review);
    actions.splice(0,actions.length,btn('review','Вернуться к заданию'));
  }
  if(card.links) for(const [label,target] of card.links) actions.push(btn('retry',label,target));
  right+='<div class="actions">'+actions.join('')+'</div>';
  return s.kind==='match' && d.review==null?match(s,d)+right:two(left,right,fig?'with-graph':'');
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
