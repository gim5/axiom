import {decimal, graph, intersections, plane} from './graphs.js';
import {empty, equal, error, number, ok} from './check.js';
import {btn, esc, submit, two} from './view.js';

// For y = a the slider and the stored forecasts use tenths, like intersections().
const presets={a:[-40,-30,0,30,40], c:[-2,-1,0], radius:[-3,0,1,3]};
const ticks=Array.from({length:9},(_,i)=>i-4);
const boundaries=[-3,3], counts=[0,1,2,1,0];
const labels=([m,n])=>[
  'a < '+decimal(m),'a = '+decimal(m),decimal(m)+' < a < '+decimal(n),'a = '+decimal(n),'a > '+decimal(n)
];
const proof={
  c:'Из x² − 2x − c = 0 получаем D = 4 + 4c. Каждому корню соответствует ровно одна общая точка.',
  a:'При |a| = 3 прямая касается окружности в точке (0; −3) или (0; 3). При |a| < 3 она пересекает окружность дважды, при |a| > 3 общих точек нет.',
  radius:'Графики совпадают при a² = a. Из a(a − 1) = 0 получаем a = 0 или a = 1. В первом случае это одна точка, во втором окружность радиуса 1.',
  intervals:'Между −3 и 3 правая часть положительна, на границах равна нулю, за ними отрицательна.'
};

export function checkLab(s,d) {
  const {selected=[],v={},predictions={}}=d;
  if(s.kind==='intervals') {
    if(selected.length!==2)return empty('Найди две границы и отметь их на прямой.');
    if(selected.join()!==boundaries.join())return error('На каждой границе должно выполняться 9 − a² = 0. Проверь обе отметки.');
    for(const [i,n] of counts.entries()) {
      const field='case'+i;
      if(v[i]==null)return empty('Укажи число решений для случая '+labels(selected)[i]+'.',field);
      if(v[i]!==n)return error(i%2?'На границе x² = 0. Сколько разных корней у этого уравнения?':
        'Проверь знак 9 − a² при '+labels(selected)[i]+'.',field);
    }
    return ok(proof.intervals);
  }
  if(s.figure==='radius') {
    if(!selected.length)return empty('Отметь все значения a, при которых графики совпадают.');
    const wrong=selected.find(a=>a*a!==a);
    if(wrong!==undefined)return error('Сравни a² и a при a = '+decimal(wrong)+'. Получаются ли одинаковые правые части?');
    if(selected.length!==2)return error('Одно совпадение найдено. Проверь, могут ли оба графика быть '+(selected.includes(0)?'одной и той же окружностью.':'одной и той же точкой.'),null,'partial');
    return ok(proof.radius);
  }
  for(const k of presets[s.figure]) {
    const here=s.figure+' = '+decimal(s.figure==='a'?k/10:k);
    if(s.figure==='c') {
      const key='D'+k, raw=String(v[key]??'');
      if(!raw.trim())return empty('Вычисли D при '+here+'.',key);
      if(!number(raw))return error('Введи числовое значение D.',key,'syntax');
      if(!equal(raw,4+4*k))return error('Проверь D при '+here+'. В уравнении x² − 2x − c = 0 свободный член равен −c.',key);
    }
    const field='count'+k;
    if(predictions[k]==null)return empty('Укажи число общих точек при '+here+'.',field);
    if(predictions[k]!==intersections(s.figure,k).length)return error('При '+here+' '+
      (s.figure==='a'?'сравни расстояние от центра до прямой с радиусом.':'определи число различных корней по знаку D.'),field);
  }
  return ok(proof[s.figure]);
}

export function labInput(s,d,key,value) {
  if(key==='k') {
    d.k=Number(value);
    return;
  }
  delete d.result;
  if(key.startsWith('D'))(d.v??={})[key]=value;
  else {
    const target=key.startsWith('count')?(d.predictions??={}):(d.v??={});
    const index=key.replace(/^(count|case)/,'');
    if(value==='')delete target[index];
    else target[index]=Number(value);
  }
}

export function labAction(s,d,value) {
  const [action,raw]=value.split(':'),k=Number(raw);
  if(action==='preset'){d.k=k;return;}
  if(action==='reveal') {
    d.labReveal=!d.labReveal;
    if(d.labReveal)d.seenLab=true;
    return;
  }
  delete d.result;
  const items=d.selected??=[];
  if(action==='cut') {
    delete d.labReveal;
    d.v={};
    // Replace the nearest boundary so the user can correct one tick at a time.
    if(items.length===2&&!items.includes(k))items.splice(Math.abs(items[0]-k)<=Math.abs(items[1]-k)?0:1,1);
  }
  if(action==='same')d.k=k;
  d.selected=items.includes(k)?items.filter(n=>n!==k):[...items,k].sort((a,b)=>a-b);
}

const invalid=(d,key)=>d.result?.field===key?' aria-invalid="true"':'';
function countSelect(d,key,label,value) {
  return `<select data-lab="${key}" aria-label="Число решений при ${esc(label)}"${invalid(d,key)}>
    <option value="">?</option>${[0,1,2].map(n=>'<option'+(value===n?' selected':'')+'>'+n+'</option>').join('')}</select>`;
}
function controls(s,d,board) {
  const result=board?(d.labReveal?ok(proof[s.figure||s.kind]):null):d.result;
  const action=board?btn('lab',d.labReveal?'Скрыть разбор':'Открыть разбор','reveal',!!d.labReveal):submit();
  return `<div class="actions">${action}</div>${result?
    '<div role="status" class="feedback '+(result.kind==='ok'?'yes':result.kind==='partial'?'neutral':'no')+'">'+esc(result.text)+'</div>':''}`;
}

function forecasts(s,d,board) {
  const f=s.figure, list=presets[f], value=k=>decimal(f==='a'?k/10:k);
  const row=(heading,cell,cls='')=>`<tr class="${cls}"><th scope="row">${heading}</th>${list.map(k=>'<td>'+cell(k)+'</td>').join('')}</tr>`;
  const choices=row(f,k=>btn('lab',value(k),'preset:'+k,d.k===k,'','aria-label="Показать график при '+f+' = '+value(k)+'"'),'lab-presets');
  const discriminants=f==='c'?row('D',k=>{
    if(board)return d.labReveal?decimal(4+4*k):'?';
    const key='D'+k;
    return `<input type="text" data-lab="${key}" aria-label="Дискриминант при c = ${value(k)}"
       autocomplete="off" maxlength="24" value="${esc(d.v?.[key])}"${invalid(d,key)}>`;
  }):'';
  const answers=row('Точек',k=>board?(d.labReveal?intersections(f,k).length:'?'):
    countSelect(d,'count'+k,f+' = '+value(k),d.predictions?.[k]));
  return `<table class="values lab-table" aria-label="Число общих точек"><tbody>${choices}${discriminants}${answers}</tbody></table>`;
}

function numberLine(s,d,board) {
  const selected=board&&d.labReveal?boundaries:d.selected||[];
  const line=ticks.map(n=>btn('lab',decimal(n),'cut:'+n,selected.includes(n),'','aria-label="Граница '+decimal(n)+'"')).join('');
  const ready=selected.length===2;
  const guide=ready?'При изменении границ нужно заново выбрать число решений.':'Выбери два значения a, при которых 9 − a² = 0.';
  const left=`<div class="single">x² = 9 − a²</div>
    <div class="lab-line" role="group" aria-label="Числовая прямая a">${line}</div><p>${guide}</p>`;
  const table=ready?labels(selected).map((text,i)=>`<label><span>${esc(text)}</span>${board?
    '<b>'+(d.labReveal?counts[i]:'?')+'</b>':countSelect(d,'case'+i,text,d.v?.[i])}</label>`).join(''):'';
  return two(left,`<h2>Сколько решений в каждом случае?</h2>
    ${ready?'<div class="lab-rows">'+table+'</div>':'<p>Отметь границы на прямой. Рассмотри отдельно сами границы и три промежутка между ними и по краям.</p>'}
    ${controls(s,d,board)}`,'lab-panel lab-interval');
}

// Both curves share the scale of the worksheet used in the drawing pad.
function circles(k) {
  const {X,Y,scale}=plane('worksheet');
  const ring=(r,dashed)=>`<circle cx="${X(0)}" cy="${Y(0)}" r="${r?scale*r:dashed?4:8}"
    stroke="${dashed?'#007e76':'#6633b8'}" stroke-width="${r?4:2}" fill="${r?'none':dashed?'#007e76':'#6633b8'}"
    ${r&&dashed?'stroke-dasharray="8 7"':''}/>`;
  const name='x² + y² = '+k*k+', x² + y² = '+decimal(k);
  return graph('worksheet').replace('Координатная сетка',name)
    .replace('</g>',ring(Math.abs(k),false)+(k<0?'':ring(Math.sqrt(k),true))+'</g>')
    .replace('<figcaption></figcaption>',`<figcaption><span>x² + y² = ${k*k}</span><span>x² + y² = ${decimal(k)}</span></figcaption>`);
}

function compare(s,d,board) {
  const choices=presets.radius.map(k=>btn('lab','a = '+decimal(k),'preset:'+k,k===d.k)).join('');
  const same=presets.radius.map(k=>btn('lab',decimal(k),'same:'+k,d.selected?.includes(k)||false,'','aria-label="Совпадают при a = '+decimal(k)+'"')).join('');
  return two(circles(d.k),`<h2>Когда графики совпадают?</h2>
    <p>Сравни уравнения <span class="math">x² + y² = a²</span> и <span class="math">x² + y² = a</span> при разных значениях a.</p>
    <div class="lab-options" role="group" aria-label="Значение параметра">${choices}</div>
    ${board?'<p>Реши уравнение a² = a. Все ли его корни подходят?</p>':
      '<p>Отметь все значения a, при которых графики совпадают.</p><div class="lab-options lab-same" role="group" aria-label="Совпадение графиков">'+same+'</div>'}
    ${controls(s,d,board)}`,'lab-panel lab-circles');
}

export function labView(card,s,d,board=false) {
  if(s.kind==='intervals')return numberLine(s,d,board);
  const f=s.figure;
  if(f==='radius')return compare(s,d,board);
  const points=intersections(f,d.k), drawing=graph(f,{k:d.k,points,labels:f==='c'||d.k%10===0});
  const a=decimal(d.k/10);
  const prompt=f==='c'?`<h2>Как знак D связан с числом общих точек?</h2>
    <p>Приравняй <span class="math">x²</span> и <span class="math">2x + c</span>. Вычисли D и заполни таблицу. Нажми на значение c, чтобы свериться с графиком.</p>`:
    `<h2>Сколько общих точек у окружности и прямой y = a?</h2>
    <p>Запиши прогноз для каждого a. Передвигай прямую и найди оба касания.</p>
    <div class="lab-slide"><span class="lab-readout math">a = ${a}</span>
      <input type="range" min="-40" max="40" step="1" data-lab="k" class="slider" value="${d.k}" aria-label="Параметр a" aria-valuetext="${a}"></div>`;
  return two(drawing,prompt+forecasts(s,d,board)+controls(s,d,board),'lab-panel lab-'+f);
}
