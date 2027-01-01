import {equal, number} from './check.js';
import {graph, intersections, decimal} from './graphs.js';

const xs=[-2,-1,0,1,2];
const curves=[
  {label:'Парабола', formula:'y = x²', at:x=>x*x, hint:x=>x<0?'Возведи в квадрат всё число вместе со знаком.':'Умножь число на себя.'},
  {label:'Прямая', formula:'y = x + 2', at:x=>x+2, hint:()=> 'Прибавь 2 к значению x.'}
];
const points=intersections('b',8);
const blanks=curves.flatMap((curve,row)=>points.map(([x])=>({curve,x,key:row+'-'+xs.indexOf(x)})));
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

function checkTable(d) {
  for(const {curve,x,key} of blanks) {
    const raw=d.buildValues?.[key]||'';
    const name=curve.formula+' при x = '+decimal(x);
    if(!raw.trim())return {kind:'empty',key,text:'Заполни ячейку для '+name+'.'};
    if(!number(raw))return {kind:'syntax',key,text:'Введи число или дробь с ненулевым знаменателем.'};
    if(!equal(raw,curve.at(x)))return {kind:'wrong',key,text:'Проверь '+name+'. '+curve.hint(x)};
  }
  return {kind:'ok'};
}

export function buildInput(d,key,value) {
  if(!blanks.some(cell=>cell.key===key))return;
  (d.buildValues??={})[key]=value;
  delete d.result;
  delete d.tableValid;
  // Keep the focused input in place while clearing the previous check.
  if(typeof document!=='undefined') {
    const host=document.querySelector('.build-graph');
    host?.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
    host?.querySelector('.build-feedback')?.remove();
  }
}

export function buildAction(d,value) {
  if(value==='check') {
    const result=checkTable(d);
    d.tableValid=result.kind==='ok';
    if(d.tableValid)delete d.result;
    else d.result=result;
  } else if(value==='points') {
    d.showPoints=!d.showPoints;
    if(d.showPoints) {
      d.parts=3;
      d.seenGraph=true;
    }
  } else if(value==='1'||value==='2') {
    d.parts^=Number(value);
    d.showPoints=false;
  } else if(value==='values')d.openValues=!d.openValues;
  if(d.tableValid&&d.seenGraph)d.result={kind:'ok'};
}

const button=(value,text,pressed)=>`<button type="button" data-act="build" data-value="${value}"${pressed==null?' class="primary"':' aria-pressed="'+pressed+'"'}>${text}</button>`;

function table(d,board) {
  const rows=curves.map((curve,row)=>{
    const cells=xs.map((x,i)=>{
      const key=row+'-'+i;
      if(!blanks.some(cell=>cell.key===key))return '<td>'+curve.at(x)+'</td>';
      if(board)return '<td><b>'+(d.openValues?curve.at(x):'?')+'</b></td>';
      const raw=escape(d.buildValues?.[key]??'');
      return `<td><input type="text" data-build="${key}" aria-label="${curve.formula} при x = ${decimal(x)}"
        maxlength="24" autocomplete="off" spellcheck="false" value="${raw}"${d.result?.key===key?' aria-invalid="true"':''}></td>`;
    });
    return '<tr><th scope="row">'+curve.formula+'</th>'+cells.join('')+'</tr>';
  });
  return `<table class="values ${d.showPoints?'crossings':''}" aria-label="Значения двух функций">
    <thead><tr><th scope="col">x</th>${xs.map(x=>'<th scope="col">'+decimal(x)+'</th>').join('')}</tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}

export function construction(d,board) {
  const parts=d.parts||0;
  const drawing=graph('build',{parts,points:d.showPoints?points:[]});
  const toggleCurves=curves.map(({label},i)=>button(1<<i,label,!!(parts&(1<<i)))).join('');
  const check=board?button('values',d.openValues?'Скрыть значения':'Открыть значения',!!d.openValues):button('check','Проверить таблицу');
  const error=d.result?.kind!=='ok'&&d.result?.text;
  const feedback=error?'<div class="build-feedback feedback no">'+escape(error)+'</div>':
    d.tableValid?'<div class="build-feedback feedback yes">Таблица верна.'+(d.showPoints?'':' В каких столбцах совпадают значения y?')+'</div>':'';
  return `<div class="split build-graph">
    <div class="given">
      ${drawing}
      <div class="build-tools" role="group" aria-label="Показать или скрыть на чертеже">
        ${toggleCurves}${button('points','Общие точки',!!d.showPoints)}
      </div>
    </div>
    <div class="task">
      <h2>Заполни таблицу и построй оба графика. Где они пересекаются?</h2>
      ${table(d,board)}
      <div class="actions">${check}</div>
      <div class="build-status" role="status">${feedback}
        ${d.showPoints?`<div class="build-proof reveal">
          <div class="math"><span>(−1; 1)</span><span>(−1)² = −1 + 2 = 1</span></div>
          <div class="math"><span>(2; 4)</span><span>2² = 2 + 2 = 4</span></div>
          Для каждого из этих x обе формулы дают одно значение y. Значит, обе пары подходят.
        </div>`:''}
      </div>
    </div>
  </div>`;
}
