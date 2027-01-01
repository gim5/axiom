import {tasks,rules} from './tasks.js';
import {book,btn,buttons,complete,esc,evaluate,field,fmt,grid,home,math,pairRows,problem,submit,two} from './view.js';
import {firstRule,feedback,review} from './first-lesson.js';
import {graph,intersections,coordinate} from './graphs.js';
import {labView} from './labs.js';

export function ruleFor(n){
  return n===1?firstRule:'<div class="first-rule">'+rules[n].map(([title,text])=>
    '<h3>'+esc(title)+'</h3><p>'+fmt(text)+'</p>').join('')+'</div>';
}

export function guidedDraft(card,old){
  if(old.guided===2||card.exam||card.stages[0].kind==='home')return old;
  const data=[];
  let stage=0;
  // The earlier one-screen version kept pair entries at index 0.
  const last=card.stages.at(-1), answer=old.data.at(-1);
  if(last.kind==='pairs'&&answer?.rows&&(answer.none||answer.rows.some(r=>r.some(Boolean)))){
    stage=card.stages.length-1;
    data[stage]=answer;
    if(answer.result)answer.result=evaluate(last,answer);
  }
  if(card.stages[0].kind==='lab'&&old.data[0]){
    const {k,predictions}=old.data[0];
    data[0]={k,predictions};
  }
  return {stage,data,guided:2,touched:!!old.touched};
}

export const labStage=s=>s.kind==='lab'||s.kind==='intervals';
export function guidedStatus(c,x){
  if(!Array.isArray(x.data))return '';
  if(c.exam)return x.done?'Завершена':'В работе';
  if(x.paperDone)return 'В тетради';
  if(x.data.some(d=>d?.result&&d.result.kind!=='ok'))return 'Исправить';
  if(c.stages.every((s,i)=>complete(s,x.data[i]))){
    return c.stages.some(s=>!['explain','talk'].includes(s.kind)&&s.answer!=='any')?'Решено':'Изучено';
  }
  return x.touched?'В работе':'Открыта';
}

const action=(act,label,value='')=>btn(act,label,value,null,'primary');
const row=content=>'<div class="actions">'+content+'</div>';
const title=q=>'<h2>'+fmt(q)+'</h2>';
const note=text=>'<div class="reveal">'+fmt(text)+'</div>';

function stages(c,state){
  const labels=tasks[c.id];
  if(!labels)return '';
  const tab=(v,i)=>btn('stage',v,i,i===state.stage,complete(c.stages[i],state.data[i])?'done':'');
  if(c.id==='l4-c07'){
    const branch=(sum,i)=>'<div><b>'+sum+'</b>'+tab(labels[i],i)+tab(labels[i+1],i+1)+'</div>';
    return '<div class="fork" role="group" aria-label="Две ветви решения">'+branch('S = 5',0)+branch('S = −5',2)+tab(labels[4],4)+'</div>';
  }
  return '<div class="first-stages" role="group" aria-label="Шаги решения">'+labels.map(tab).join('')+'</div>';
}

function worked(state,s,d){
  const alternative=s.alternativeSteps&&state.data[state.stage-1]?.selected?.[0]===1;
  const lines=alternative?s.alternativeSteps:s.steps;
  const i=d.step;
  const body=lines.slice(0,i+1).map(([v],j)=>j===i?'<strong>'+math(v)+'</strong>':math(v)).join('');
  return '<div class="derivation">'+body+'<p>'+fmt(lines[i][1])+'</p></div>'+
    row((i?btn('step','← Шаг',i-1):'')+
      (i<lines.length-1?action('step','Следующий шаг',i+1):btn('step','Сначала',0)));
}

function signCheck(s,d){
  if(d.last==null||!d.selected.includes(d.last))return '';
  const x=s.xs[Math.floor(d.last/2)],y=s.ys[d.last%2];
  const sq=n=>n<0?'(−'+Math.abs(n)+')²':n+'²';
  const lines=s.independent?[sq(x)+' = '+x*x,sq(y)+' = '+y*y]:
    [sq(x)+' + '+sq(y)+' = '+(x*x+y*y),sq(x)+' − '+sq(y)+' = '+(x*x-y*y)];
  return '<div class="first-chain">'+math(coordinate([x,y]))+lines.map(math).join('')+'</div>';
}

function given(c,state,s,d){
  if(s.figure==='horizontal'&&(complete(s,d)||d.showGraph))return graph('horizontal',{k:s.k,points:intersections('horizontal',s.k)});
  if(s.figure==='solve')return graph('solve',{points:intersections('solve')});
  if(c.id==='l2-c06'&&s.kind==='talk')return '<blockquote>'+esc(c.problem)+'</blockquote>';
  let marks=s.highlight;
  if(s.terms)marks=s.terms.map((line,i)=>line.filter((_,j)=>d.selected.includes(i*2+j)));
  if(s.alternativeSteps&&state.data[state.stage-1]?.selected?.[0]===1)marks=['x²','x²'];
  let left=problem(s.problem||c.problem,marks);
  if(s.detail)left+='<p>'+fmt(s.detail)+'</p>';
  if(s.kind==='grid')left+=signCheck(s,d);
  if(c.id==='l2-c02')left+=math(c.problem);
  if(c.id==='l3-c04'&&!state.stage)left+='<div class="first-chain">'+math('2x² = 32')+'</div>';
  if(c.id==='l3-c06'&&s.kind==='pairs')left+='<div class="first-chain compact">'+problem(['x + y = 5','xy = 6'])+'</div>';
  if(c.id==='l4-c03'&&state.stage&&d.reveal)left+='<div class="first-chain compact">'+problem(s.revealSystem)+'</div>';
  if(c.id==='l4-c06'&&state.stage===1)left+=math('S² = 13 + 2 · 6');
  if(c.id==='l4-c07'&&s.combine)left+='<div class="first-chain">'+math('S² = 25')+math('S = 5   или   S = −5')+'</div>';
  return left;
}

function controls(c,state,s,d,board){
  const good=complete(s,d);
  const study=s.kind==='talk'||s.kind==='explain';
  const manual=board&&['pairs','fields'].includes(s.kind);
  if(d.review!=null)return review(s,d);
  let html=title(s.q);
  if(s.kind==='explain')html+=worked(state,s,d);
  if(s.kind==='talk')html+=(d.reveal?note(s.reveal):'')+row(btn('reveal',d.reveal?'Скрыть':s.button||'Сверить объяснение'));
  if(s.kind==='choice'){
    const cls=s.options.some(v=>v.length>17)?'stack':'';
    html+=buttons(s.options,d.selected,'choice',cls);
  }
  if(s.kind==='grid')html+=grid(s,d);
  if(s.kind==='pairs'&&!board)html+=pairRows(d);
  if(s.kind==='fields'&&!board)html+='<div class="fields">'+s.labels.map((v,i)=>
    '<label>'+math(v)+field(d,'v'+i,v)+'</label>').join('')+'</div>';
  if(s.kind==='fields'&&board)html+='<div class="fields">'+s.labels.map(v=>math(v+' ?')).join('')+'</div>';
  if(s.combine&&!board&&!d.none&&d.rows.every(r=>!r.some(Boolean))&&
      s.combine.every(i=>complete(c.stages[i],state.data[i])))html+=row(btn('combine','Перенести найденные пары'));
  if(!study)html+=s.answer==='any'&&good?note(s.byMethod?.[d.selected[0]]??s.success):feedback(d);
  if(d.hint&&!good)html+=note(s.hint||c.help);
  const actions=[];
  if(!study&&!manual&&!good)actions.push(submit(s.answer==='any'?'Сравнить способы':'Проверить'));
  if(!study&&!good&&s.answer!=='any'&&s.kind!=='grid'&&(!d.result||d.result.text!==s.hint))actions.push(btn('hint','Подсказка','',!!d.hint));
  if(s.solution&&(d.attempts||board))actions.push(btn('review','Разбор'));
  if(s.figure==='horizontal'&&board&&!good)actions.push(btn('show-graph',d.showGraph?'Скрыть график':'Показать график'));
  if(s.retry&&d.result?.kind==='substitution')actions.push(btn('retry','Обратная замена',s.retry));
  const next=state.stage+1;
  if(good&&next<c.stages.length){
    const label=c.id==='l4-c07'&&next===2?'Перейти к S = −5':tasks[c.id][next];
    actions.push(action('stage',label+' →',next));
  }
  if(c.links&&(d.attempts||board||c.id==='l5-c08'))actions.push(...c.links.map(([label,id])=>btn('retry',label,id)));
  return html+row(actions.join(''));
}

export function guidedView(c,lesson,state,s,d,board,finished){
  if(s.kind==='book')return book(lesson,true)+(board?'':row(btn('paper-done',state.paperDone?'Выполнено в тетради':'Отметить работу в тетради','',!!state.paperDone)));
  if(s.kind==='home')return home(c,lesson,finished);
  const nav=stages(c,state);
  if(labStage(s)){
    const next=state.stage+1;
    const advance=(complete(s,d)||d.labReveal)&&next<c.stages.length;
    return nav+labView(c,s,d,board)+(advance?row(action('stage',tasks[c.id][next]+' →',next)):'');
  }
  return nav+two(given(c,state,s,d),controls(c,state,s,d,board),s.kind==='pairs'?'pair-task':'');
}
