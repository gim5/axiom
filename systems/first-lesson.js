import {graph, intersections, decimal} from './graphs.js';
import {book, btn, buttons, esc, evaluate, fmt, match, math, pairRows, problem, submit, two} from './view.js';
import {construction} from './build-graph.js';

const action=(act,label,value='')=>btn(act,label,value,null,'primary');
const row=content=>'<div class="actions">'+content+'</div>';
const question=q=>'<h2>'+fmt(q)+'</h2>';
const passed=d=>d.result?.kind==='ok';

export const firstRule=`<div class="first-rule">
  <h3>Решение системы</h3>
  <p>Пара (x; y) подходит, если при подстановке верны оба равенства. Порядок координат важен.</p>
  <h3>Графический метод</h3>
  <p>Построй графики на одной плоскости. Запиши координаты всех общих точек. Проверь их в обоих уравнениях, ведь по рисунку легко ошибиться.</p>
  <h3>Метод подстановки</h3>
  <ol>
    <li>Вырази одну переменную через другую.</li>
    <li>Подставь выражение во второе уравнение.</li>
    <li>Найди все корни полученного уравнения.</li>
    <li>Для каждого корня восстанови вторую координату. Проверь пары в исходной системе.</li>
  </ol>
</div>`;

// The notebook version stored the final answer as the only step.
export function firstDraft(card,state){
  if(state.guided===1)return state;
  const data=[];
  let stage=0;
  if(['l1-c01','l1-c02','l1-c07','l1-c09'].includes(card.id)){
    const index=card.stages.length-1;
    const answer=state.data.at(-1);
    if(answer && (index===0||answer.rows?.some(r=>r.some(Boolean))||answer.none)){
      stage=index;
      data[index]=answer;
      if(answer.result)answer.result=evaluate(card.stages[index],answer);
    }
  }
  return {stage,data,guided:1,touched:!!state.touched};
}

export function firstStatus(c,x){
  if(!x.guided)return '';
  if(x.data.some(d=>d?.result&&!passed(d)))return 'Исправить';
  const last=x.data[c.stages.length-1];
  if(last&&passed(last))return 'Решено';
  if(c.stages[0].kind==='book'&&x.paperDone)return 'В тетради';
  if(last?.seenGraph||last?.read)return 'Изучено';
  return x.touched?'В работе':'Открыта';
}

export function feedback(d){
  if(!d.result)return '';
  const tone=passed(d)?'yes':['partial','neutral'].includes(d.result.kind)?'neutral':'no';
  return '<div class="feedback '+tone+'">'+fmt(d.result.text)+'</div>';
}

function inspect(card,s,d){
  if(!d.attempts)return '';
  const i=d.inspect??d.selected.find(j=>!s.answer.includes(j))??d.selected[0]??0;
  const [x,y]=s.candidates[i];
  const a=decimal(x), b=decimal(y), factor=v=>v<0?'('+decimal(v)+')':decimal(v);
  const sum=card.id==='l1-c01';
  const test=(expression,result,target)=>'<span class="'+(result===target?'holds':'fails')+'">'+
    math(expression+' = '+decimal(result)+(result===target?'':' ≠ '+decimal(target)))+'</span>';
  return '<div class="inspector"><small>Проверка подстановкой</small>'+
    buttons(s.options,[i],'inspect')+
    test(sum?a+' + '+b:a+' + 1',...s.checks[i][0])+test(factor(x)+' · '+factor(y),...s.checks[i][1])+'</div>';
}

export function review(s,d){
  const i=d.review;
  return '<div class="reveal first-review"><small>Разбор · '+(i+1)+' из '+s.solution.length+'</small>'+
    '<p>'+fmt(s.solution[i])+'</p></div>'+
    row((i?btn('solution','← Шаг',i-1):'')+
      (i<s.solution.length-1?action('solution','Следующий шаг',i+1):'')+btn('review','К заданию'));
}

// Each worked line stays visible while the next is discussed.
function exact(s,d){
  const i=d.step;
  const points=intersections('b',8).reverse();
  const figure=graph('exact',{points:i<3?[]:points.slice(0,i-2),active:i-3});
  const [formula,text]=s.steps[i];
  const previous=s.steps.slice(0,i).map(([v])=>math(v)).join('');
  const lines='<div class="derivation">'+previous+'<strong>'+math(formula)+'</strong><p>'+fmt(text)+'</p></div>';
  const actions=row((i?btn('step','← Шаг',i-1):btn('stage','К вопросу',0))+
    (i<s.steps.length-1?action('step','Следующий шаг',i+1):btn('step','Сначала',0)));
  return two(figure,question(s.q)+lines+actions,'exact-graph');
}

function substitution(stage){
  const labels=['Выразить y','Подставить','Найти пары'];
  return '<div class="first-stages" role="group" aria-label="Шаги решения">'+labels.map((v,i)=>
    btn('stage',v,i,i===stage)).join('')+'</div>';
}

function pairTask(card,s,d,board){
  const guided=card.id==='l1-c07';
  const left=problem(card.problem)+(guided?'<div class="first-chain">'+math('y = 7 − x')+math('x(7 − x) = 12')+
    math('x² − 7x + 12 = 0')+math('(x − 3)(x − 4) = 0')+'</div>':'');
  if(d.review!=null)return two(left,review(s,d));
  const help=d.hint&&!passed(d)?'<div class="reveal">'+fmt(s.hint)+'</div>':'';
  const fixed=guided&&!d.none&&d.rows.length===2;
  const check=board?'':pairRows(d,fixed)+feedback(d);
  return two(left,question(s.q)+check+row(
    (!board&&!passed(d)?submit():'')+
    (!passed(d)?btn('hint','Подсказка','',!!d.hint):'')+
    (board||d.attempts?btn('review','Разбор'):'')+
    (!guided&&!board&&d.attempts&&!passed(d)?btn('retry','Вспомнить способ','l1-c06'):'')
  )+help);
}

function choiceTask(card,s,d,board){
  const good=passed(d);
  const exactStart=card.id==='l1-c06';
  const guided=card.id==='l1-c07';
  let left=problem(card.problem);
  if(s.figure){
    const points=s.figure==='horizontal'?intersections('horizontal',2):intersections('b',8);
    left=graph(s.figure,{k:s.k,points,labels:false});
  }
  if(s.checks)left+=inspect(card,s,d);
  if(d.review!=null)return two(left,review(s,d));
  let right=card.intro?'<p>'+esc(card.intro)+'</p>':'';
  if(guided&&s===card.stages[0])right+='<p>В прошлой системе y уже был выражен через x. Здесь сначала сделаем это сами.</p>';
  if(s.figure)right+='<div class="compact">'+problem(card.problem,s.highlight)+'</div>';
  if(guided&&s===card.stages[1])left+='<div class="first-chain">'+math('y = 7 − x')+
    '<span class="math">x<mark>(7 − x)</mark> = 12</span></div>';
  right+=question(s.q)+buttons(s.options,d.selected,'choice',s.checks?'pair-choice':'stack first-options')+feedback(d);
  let actions=good?'':submit();
  if((good||board||d.attempts)&&(exactStart||guided)){
    const next=card.stages.indexOf(s)+1;
    const label=exactStart?'Разобрать решение':next===1?'Подставить в xy':'Найти пары';
    actions+=good?action('stage',label,next):btn('stage',label,next);
  }
  if(s.solution&&(d.attempts||board))actions+=btn('review','Почему других пар нет?');
  if(card.id==='l1-c10'&&good)actions+=btn('retry','Повторить подстановку','l1-c07');
  return two(left,right+row(actions),s.figure?'with-graph':'');
}

export function firstView(card,lesson,state,s,d,board){
  const nav=card.id==='l1-c07'?substitution(state.stage):'';
  switch(s.kind){
    case 'construction':return construction(d,board);
    case 'book':return book(lesson,true)+(board?'':row(btn('paper-done',state.paperDone?'Выполнено в тетради':'Отметить работу в тетради','',!!state.paperDone)));
    case 'match':return match(s,d,feedback(d)+(passed(d)?'':row(submit())));
    case 'explain':return exact(s,d);
    case 'pairs':return nav+pairTask(card,s,d,board);
    case 'choice':return nav+choiceTask(card,s,d,board);
    default:throw Error('Неизвестный шаг первого урока '+s.kind);
  }
}
