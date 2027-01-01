import test from 'node:test';
import assert from 'node:assert/strict';
import {assignment,lessons,lookup,registry} from '../systems/content.js';
import {equal,number,checkPairs,pastePair} from '../systems/check.js';
import {intersections,graph} from '../systems/graphs.js';
import {evaluate,init,home,book} from '../systems/view.js';
import {store,resumeLessons} from '../systems/state.js';

const spec=id=>registry.get(id).stages.at(-1).spec;
const result=(id,rows,none=false)=>checkPairs(spec(id),rows.map(r=>r.map(String)),none).kind;
test('Содержание, адреса, упражнения и ДЗ',()=>{
  assert.equal(registry.size,49);
  assert.deepEqual(lessons.map(l=>l.cards.length),[9,10,10,11,9]);
  assert.deepEqual(lessons.map(l=>l.queue.length),[7,8,6,6,5]);
  assert.equal(lookup('#l1-c04').id,'l1-c03');
  assert.equal(lookup('#l1-c05').id,'l1-c05');
  assert.equal(lessons[0].cards[lookup('#l1-c03').index+1].id,'l1-c05');
  assert.equal(lookup('#l1-c11').id,'l2-c01');
  assert.equal(lookup('#l3-c11').id,'l4-c01');
  assert.equal(lookup('#l4-c05').index,4);
  assert.equal(lookup('#l4-c99').id,'l4-c01');
  assert.equal(lookup('#l0-c07').id,'l1-c01');
  assert.equal(lookup('#unknown').id,'l1-c01');
  for(const [id,c] of registry) {
    assert.equal(lookup('#'+id),c);
    assert.ok(c.title && c.stages.length);
    assert.ok(c.help||c.exam);
  }
  assert.equal(new Set([...registry.values()].map(c=>c.padId)).size,registry.size);
  assert.equal(assignment(1),assignment(2));
  assert.equal(assignment(3),assignment(4));
  assert.match(assignment(2),/450 .*452 .*454 .*456 /);
  assert.match(assignment(4),/456 .*459 .*461 .*463 .*465 /);
  for(let i=1;i<=5;i++)assert.doesNotMatch(assignment(i),/Дополнительно|№ 467|№ 473|№ 457/);
  assert.match(assignment(5),/469 .*471/);
});
test('Точный ввод дробей и вставка координат',()=>{
  for(const s of ['−3/5','3 / -5','-0.60','  −0,6  '])assert.ok(equal(s,'-6/10'));
  assert.ok(equal('-0','0'));
  assert.ok(!equal('0,33','1/3'));
  assert.ok(!equal('10000000000000001/10000000000000000','1'));
  for(const s of ['',' ','1/0','0/−0','3abc','1 + 1','Infinity','NaN','1e3','1/2/3','.','(1; 2'])assert.equal(number(s),null);
  assert.deepEqual(pastePair(' (−1; 0,5) '),['−1','0,5']);
  for(const s of ['(1; 2','(1; 1/0)','(2, 1)','(2; 3)z'])assert.equal(pastePair(s),null);
});
test('Причина ошибки у пары определяется до проверки полноты',()=>{
  const id='l1-c09';
  assert.equal(result(id,[[3,9],[-1,1],['','']]),'ok');
  assert.equal(result(id,[[3,9]]),'partial');
  assert.equal(result(id,[[3,9],[3,9]]),'duplicate');
  assert.equal(result(id,[[9,3]]),'equation');
  assert.equal(result(id,[[3,'']]),'empty');
  assert.equal(result(id,[['','']]),'empty');
  assert.equal(result(id,[['','']],true),'wrong');
  assert.match(checkPairs(spec(id),[['2','4']]).text,/Первое равенство верно.*4 ≠ 7/);
  assert.equal(result('l2-c08',[[2,5],[2,5]]),'duplicate');
  assert.equal(result('l3-c06',[[0,5]]),'domain');
  assert.equal(result('l3-c06',[[2,4],[0,5]]),'domain');
  assert.equal(result('l3-c09',[[-2,-3],[2,3]]),'partial');
  for(const x of ['0,5','1/2'])assert.equal(result('l4-c05',[[x,1]]),'ok');
  assert.equal(result('l4-c05',[[2,1]]),'substitution');
  assert.equal(result('l4-c09',[['0,33','1/2']]),'equation');
  assert.equal(result('l4-c09',[['1/3','1/2']]),'ok');
  assert.match(checkPairs(spec('l4-c07'),[['2','3'],['3','2']]).text,/обе возможные суммы/);
});
test('Все множества пар проверены независимо по исходным уравнениям',()=>{
  const equations=[
    (x,y)=>x+y===7 && x*y===12,
    (x,y)=>x*x===y && 2*x+3===y,
    (x,y)=>x*x+1===y && 4*x-3===y,
    (x,y)=>x*y!==0 && 6*(x+y)===5*x*y && x+y===5,
    (x,y)=>x*x+y*y===13 && x*x-y*y===-5,
    (x,y)=>x*y!==0 && 2/x+3/y===7 && 3/x-2/y===4,
    (x,y)=>x+y===5 && x*y===6,
    (x,y)=>x+y===-5 && x*y===6,
    (x,y)=>x*x+y*y===13 && x*y===6,
    (x,y)=>x*y!==0 && 1/x+1/y===5 && 1/x-1/y===1
  ];
  const candidates=[...Array.from({length:25},(_,i)=>String(i-12)),'1/2','1/3','-1/2','-1/3'];
  const real=s=>s.split('/').map(Number).reduce((a,b)=>a/b);
  for(const c of registry.values())for(const s of c.stages) {
    if(!s.spec)continue;
    const valid=equations.shift();
    const pairs=candidates.flatMap(x=>candidates.filter(y=>valid(real(x),real(y))).map(y=>[x,y]));
    assert.equal(pairs.length,s.spec.pairs.length,c.id);
    assert.equal(checkPairs(s.spec,pairs).kind,'ok',c.id);
  }
  assert.equal(equations.length,0);
});
test('Касания, смена знака, отсутствие старых меток',()=>{
  assert.deepEqual(intersections('b',-1),[[.5,.25]]);
  assert.deepEqual(intersections('c',-1),[[1,1]]);
  assert.deepEqual(intersections('b',8),[[-1,1],[2,4]]);
  assert.deepEqual(intersections('c',0),[[0,0],[2,4]]);
  assert.equal(graph('radius',{k:-3}),graph('radius',{k:3}));
  for(const [k,n] of [[-31,0],[-30,1],[-29,2],[29,2],[30,1],[31,0]]){
    const points=intersections('a',k);
    assert.equal(points.length,n);
    assert.equal(graph('a',{k,points}).split('class="solution"').length-1,n);
    for(const [x,y] of points) assert.ok(Math.abs(x*x+y*y-9)<1e-10);
  }
  for(let k=-8;k<=12;k++)for(const [x,y] of intersections('b',k))assert.ok(Math.abs(y-x-k/4)<1e-12);
});
import {checkLab,labAction,labInput} from '../systems/labs.js';
test('Границы и самостоятельное исправление',()=>{
  const s=lookup('#l5-c04').stages[1];
  const d={};init(s,d);
  assert.equal(checkLab(s,d).kind,'empty');
  d.selected=[-3,3];d.v=[0,2,2,1,0];
  assert.match(checkLab(s,d).text,/границе/);
  d.v[1]=1;assert.equal(checkLab(s,d).kind,'ok');
});
test('Черновики гостя, учеников, проектора и разных вкладок изолированы',()=>{
  const data=new Map(),warnings=[];
  globalThis.window={};
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const user=()=>store(false,msg=>warnings.push(msg));
  const card=lookup('#l1-c02');
  user().write(card.id,{n:1});
  window.axiomLocalOwner='a';
  const student=user(),other=user(),board=store(true,()=>{});
  assert.deepEqual(student.read(card.id),{});
  student.write(card.id,{n:2});
  student.visit(card);
  assert.equal(resumeLessons()[0].id,card.id);
  board.write(card.id,{n:3});
  assert.equal(user().read(card.id).n,2);
  assert.equal(other.read(card.id).n,2);
  student.write(card.id,{n:4});
  other.write(card.id,{n:5});
  assert.equal(warnings.length,1);
  assert.equal(user().read(card.id).n,4);
  assert.equal(other.read(card.id).n,5);
  student.visit(card,true);
  assert.equal(resumeLessons().length,0);
  window.axiomLocalOwner='b';assert.deepEqual(user().read(card.id),{});
  window.axiomLocalOwner=null;assert.equal(user().read(card.id).n,1);
  delete globalThis.localStorage;
  const limited=user();limited.write(card.id,{n:6});assert.equal(limited.read(card.id).n,6);
  assert.equal(warnings.length,2);
  delete globalThis.window;
});

test('Все классные упражнения доступны без перелистывания',async()=>{
  const {exercise}=await import('../systems/exercises.js');
  const {tasks}=await import('../systems/tasks.js');
  for(const lesson of lessons){
    lesson.cards.forEach((card,i)=>assert.equal(card.index,i));
    for(const {n,p} of lesson.queue){
      const ex=exercise(n,p);
      assert.equal(ex.lines.length,2);
      assert.ok(ex.lines.every(line=>line.includes('=')));
    }
  }
  for(const [id,task] of Object.entries(tasks)){
    assert.ok(registry.has(id),id);
    assert.doesNotMatch(task.join(' '),/[·•—]|Выполнено в тетради/);
  }
});

import {construction,buildInput,buildAction} from '../systems/build-graph.js';
import {firstDraft,firstView,firstStatus} from '../systems/first-lesson.js';

test('Одинаковые произведения не означают, что координаты можно поменять местами',()=>{
  for(const id of ['l1-c01','l1-c10']){
    const s=registry.get(id).stages[0];
    const valid=s.candidates.flatMap(([x,y],i)=>x*y===6&&(id==='l1-c01'?x+y===5:y===x+1)?[i]:[]);
    for(let mask=0;mask<16;mask++){
      const selected=s.options.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
      const result=evaluate(s,{selected});
      assert.equal(result.kind==='ok',valid.join()===selected.join());
    }
    assert.equal(evaluate(s,{selected:[0]}).kind,'partial');
  }
  assert.equal(evaluate(lookup('#l1-c05').stages[0],{selected:[0]}).kind,'wrong');
  assert.match(evaluate(lookup('#l1-c05').stages[0],{selected:[0]}).text,/1,96/);
});

test('Построение отделено от проверки таблицы и работы на доске',()=>{
  const card=lookup('#l1-c03'),d={};
  init(card.stages[0],d);
  const state={data:[d],guided:1};
  assert.equal(construction(d,false).split('data-build=').length-1,4);
  assert.doesNotMatch(construction(d,true),/<input/);
  buildAction(d,'points');
  assert.equal(firstStatus(card,state),'Изучено');
  assert.equal(construction(d,false).split('class="solution"').length-1,2);
  buildAction(d,'1');
  assert.doesNotMatch(construction(d,false),/class="solution"/);
  buildAction(d,'check');
  assert.equal(d.result.kind,'empty');
  buildInput(d,'0-1','−1');
  buildAction(d,'check');
  assert.match(d.result.text,/квадрат/);
  for(const key of ['0-1','0-4','1-1','1-4'])buildInput(d,key,key.endsWith('1')?'1':'8/2');
  buildAction(d,'check');
  assert.equal(firstStatus(card,state),'Решено');
  buildInput(d,'1-4','3');
  assert.equal(d.result,undefined);
  buildAction(d,'check');
  assert.equal(firstStatus(card,state),'Исправить');
  assert.equal(d.result.key,'1-4');
});

test('Видимые шаги урока, точки пересечения и разбор после попытки',()=>{
  const original=globalThis.formatMath;
  globalThis.formatMath=String;
  try {
    const view=(id,stage,d={},board=false)=>{
      const c=registry.get(id),s=c.stages[stage];
      init(s,d);
      return firstView(c,lessons[0],{stage},s,d,board);
    };
    for(const c of lessons[0].cards){
      c.stages.forEach((s,i)=>assert.ok(view(c.id,i).length>100));
    }
    for(const [step,count] of [0,0,0,1,2,2].entries()){
      assert.equal(view('l1-c06',1,{step}).split('class="solution"').length-1,count);
    }
    assert.match(view('l1-c07',1),/7 − x/);
    assert.match(view('l1-c07',2),/data-field="p1-1"/);
    assert.doesNotMatch(view('l1-c09',0),/data-act="review"|\(3; 9\)/);
    const d={attempts:1,rows:[['3','9']]};
    d.result=evaluate(lookup('#l1-c09').stages[0],d);
    assert.match(view('l1-c09',0,d),/ещё решения/);
    assert.match(view('l1-c09',0,d),/data-act="review"/);
    assert.doesNotMatch(view('l1-c09',0,{},true),/<input/);
    assert.match(view('l1-c08',0),/Дополнительно/);
  } finally {globalThis.formatMath=original;}
});

test('Прежний ответ сохраняется на этапе восстановления координат',()=>{
  const c=lookup('#l1-c07');
  const rows=[['4','3'],['3','4']];
  const draft=firstDraft(c,{notebook:true,stage:0,data:[{rows,result:{kind:'ok'}}]});
  assert.equal(draft.stage,2);
  assert.deepEqual(draft.data[2].rows,rows);
  assert.equal(firstStatus(c,draft),'Решено');
  assert.equal(firstDraft(c,draft),draft);
  assert.equal(firstDraft(c,{data:[{rows:[['','']]}]}).stage,0);
});

import {guidedDraft,guidedStatus,guidedView} from '../systems/guided.js';
import {tasks} from '../systems/tasks.js';

test('В уроке 5 приравнивание правых частей доступно для двух выражений через y',()=>{
  const [first,...rest]=lookup('#l5-c01').stages;
  const i=first.options.indexOf('Приравнять правые части');
  assert.equal(i,1);
  assert.equal(evaluate(first,{selected:[i]}).kind,'ok');
  assert.match(first.success,/x² = x \+ 2/);
  assert.ok(rest.every(s=>s.options[i]==='Подставить'));
});

test('В уроках 2–5 у каждого шага есть экран ученика и экран доски',()=>{
  const original=globalThis.formatMath;
  globalThis.formatMath=String;
  try {
    for(const lesson of lessons.slice(1))for(const c of lesson.cards){
      if(c.exam)continue;
      if(c.stages.length>1)assert.equal(tasks[c.id]?.length,c.stages.length,c.id);
      const state=guidedDraft(c,{stage:0,data:[]});
      c.stages.forEach((s,i)=>{
        const d=state.data[i]={};
        state.stage=i;
        init(s,d);
        for(const board of [false,true]){
          const html=guidedView(c,lesson,state,s,d,board,false);
          assert.ok(html.length>100,c.id);
          assert.doesNotMatch(html,/undefined|NaN/,c.id);
          if(board)assert.doesNotMatch(html,/<input[^>]+data-field=/,c.id);
        }
      });
    }
  } finally {globalThis.formatMath=original;}
});

test('Черновик с одной страницы переносится в ответ, обе ветви остаются отдельными',()=>{
  const c=lookup('#l4-c07'),rows=[['2','3'],['3','2']];
  const x=guidedDraft(c,{data:[{rows,result:{kind:'ok'}}]});
  assert.equal(x.stage,4);
  assert.deepEqual(x.data[4].rows,rows);
  assert.equal(guidedStatus(c,x),'Исправить');
  assert.equal(x.data[4].result.kind,'partial');
  assert.equal(guidedDraft(c,x),x);
  assert.equal(guidedDraft(c,{data:[{rows:[['','']]}]}).stage,0);
});

test('Верного числа пересечений мало, если дискриминант посчитан с ошибкой',()=>{
  const s=lookup('#l2-c05').stages[0],d={};
  init(s,d);
  for(const [k,n] of [[-2,0],[-1,1],[0,2]]){
    labInput(s,d,'count'+k,String(n));
    labInput(s,d,'D'+k,String(4+4*k));
  }
  d.result=checkLab(s,d);
  assert.equal(d.result.kind,'ok');
  labInput(s,d,'D-2','4');
  assert.equal(d.result,undefined);
  assert.equal(checkLab(s,d).field,'D-2');
  labInput(s,d,'D-2','−8/2');
  labInput(s,d,'count-1','2');
  assert.equal(checkLab(s,d).field,'count-1');
});

test('Касание с двух сторон, вырожденная окружность и сброс случаев при изменении границ',()=>{
  const a=lookup('#l5-c03').stages[0],r=lookup('#l5-c05').stages[0],s=lookup('#l5-c04').stages[1];
  const d={predictions:{'-40':0,'-30':1,0:2,30:1,40:0}};
  assert.equal(checkLab(a,d).kind,'ok');
  labInput(a,d,'count-30','0');
  assert.equal(checkLab(a,d).field,'count-30');
  labAction(r,d,'same:1');
  assert.equal(checkLab(r,d).kind,'partial');
  labAction(r,d,'same:0');
  assert.equal(checkLab(r,d).kind,'ok');
  const cuts={selected:[-3,3],v:[0,1,2,1,0],result:{kind:'ok'}};
  labAction(s,cuts,'cut:2');
  assert.deepEqual(cuts.selected,[-3,2]);
  assert.deepEqual(cuts.v,{});
  assert.equal(cuts.result,undefined);
});

test('Домашнее задание группирует пункты на экране и при копировании',()=>{
  const original=globalThis.formatMath;
  globalThis.formatMath=String;
  try {
    for(const [end,labels,count] of [
      [2,['№450 (1, 2)','№452 (1, 2)','№454 (1, 2, 3)','№456 (1, 2)'],9],
      [4,['№456 (3, 4)','№459 (1, 2)','№461 (1)','№463 (1, 2)','№465 (1)'],8],
      [5,['№469 (1, 3)','№471'],3]
    ]){
      const lesson=lessons[end-1],card=lesson.cards.at(-1);
      const html=home(card,lesson,false);
      assert.equal(card.title,'Домашнее задание');
      assert.deepEqual([...html.matchAll(/<summary>(.*?)<\/summary>/g)].map(m=>m[1]),labels);
      assert.equal(html.split('class="system"').length-1,count);
      assert.ok(assignment(end).endsWith(labels.join(', ')));
    }
  } finally {globalThis.formatMath=original;}
});

test('№453. Общие точки принадлежат обоим графикам, касание считается один раз',()=>{
  const equations=[
    (x,y)=>Math.abs(x*x+y*y-3)<1e-10 && y===x,
    (x,y)=>Math.abs(x*x+y*y-4)<1e-10 && Math.abs(y-2+x*x)<1e-10,
    (x,y)=>y===Math.sqrt(x) && x-y===2
  ];
  for(const [i,count] of [2,3,1].entries()){
    const f='453-'+(i+1),points=intersections(f);
    assert.equal(new Set(points.map(String)).size,count);
    assert.ok(points.every(([x,y])=>equations[i](x,y)));
    for(const [parts,n] of [[0,0],[1,1],[3,2]]){
      const html=graph(f,{parts});
      assert.equal(html.split('<span style=').length-1,n);
      assert.doesNotMatch(html,/NaN|class="solution"/);
    }
  }
  const original=globalThis.formatMath;
  globalThis.formatMath=String;
  try {
    const html=book(lessons[1],true);
    assert.doesNotMatch(html,/Устно|В парах|Вместе|Самостоятельно|У доски|В тетради/);
    assert.equal(html.split('data-act="plot"').length-1,3);
  } finally {globalThis.formatMath=original;}
});
