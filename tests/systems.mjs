import test from 'node:test';
import assert from 'node:assert/strict';
import {assignment,lessons,lookup,registry} from '../systems/content.js';
import {equal,number,checkPairs,pastePair} from '../systems/check.js';
import {intersections,graph} from '../systems/graphs.js';
import {evaluate,init} from '../systems/view.js';
import {store,resumeLessons} from '../systems/state.js';

const spec=id=>registry.get(id).stages.at(-1).spec;
const result=(id,rows,none=false)=>checkPairs(spec(id),rows.map(r=>r.map(String)),none).kind;
test('Содержание, адреса, упражнения и ДЗ',()=>{
  assert.equal(registry.size,48);
  assert.deepEqual(lessons.map(l=>l.cards.length),[8,10,10,11,9]);
  assert.deepEqual(lessons.map(l=>l.queue.length),[7,8,6,6,5]);
  assert.equal(lookup('#l1-c04').id,'l1-c06');
  assert.equal(lookup('#l1-c05').id,'l1-c06');
  assert.equal(lessons[0].cards[lookup('#l1-c03').index+1].id,'l1-c06');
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
test('Границы и самостоятельное исправление',()=>{
  const s=lookup('#l5-c04').stages[1];
  const d={};init(s,d);
  assert.equal(evaluate(s,d).kind,'empty');
  d.selected=[-3,3];d.v=[0,2,2,1,0];
  assert.match(evaluate(s,d).text,/граничное/);
  d.v[1]=1;assert.equal(evaluate(s,d).kind,'ok');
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
