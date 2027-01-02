import {test} from 'node:test';
import assert from 'node:assert/strict';
import blocks from '../bank/practical/plot/blocks.js';
import {evaluate} from '../bank/study.js';
import {area,avdeevo,siteFor,nearest} from '../plot/land.js';
import {chart,cellsOf,measurePoints} from '../plot/plan.js';
import {priceTable,tasks} from '../plot/math.js';
import {startLesson,respond,ready,describe} from '../plot/lesson.js';
import {village} from '../plot/village.js';

test('Чертежи согласованы с площадями и границами всех участков',()=>{
  const sites=new Set(blocks.map(siteFor));
  assert.equal(sites.size,4);
  for(const site of sites){
    assert.equal(site.items.length,7);
    const used=new Set();
    for(const [x,y,w,h] of [...site.courts,...site.walks]){
      for(let u=x;u<x+w;u+=site.tile)for(let v=y;v<y+h;v+=site.tile){
        assert.ok(u>=0&&u<30&&v>=0&&v<20);
        const key=u+','+v;
        assert.ok(!used.has(key),'Повторная плитка '+key);
        used.add(key);
      }
    }
    const svg=chart(site);
    assert.equal(used.size,(svg.match(/class="slab"/g)||[]).length);
    assert.equal(used.size*site.tile**2,area(site.courts)+area(site.walks));
    assert.equal((svg.match(/class="badge /g)||[]).length,7);
    assert.equal((svg.match(/class="grid-line"/g)||[]).length,23);
    assert.doesNotMatch(svg,/undefined|NaN/);
    const mesh=village(site),ids=new Set();
    assert.equal(mesh.length%13,0);
    assert.ok(mesh.every(Number.isFinite));
    for(let i=12;i<mesh.length;i+=13)ids.add(mesh[i]);
    assert.deepEqual([...ids].sort(),[0,1,2,3,4,5,6,7]);
  }
});

test('Все 14 вариантов проходят проверку по условию и плану',()=>{
  assert.equal(blocks.length,14);
  const deviations=[];
  for(const [i,block] of blocks.entries()){
    const q=tasks(block,i);
    assert.equal(q.length,5);
    assert.equal(new Set(q[0].list).size,4);
    assert.match(String(q[0].answer),/^[1-7]{4}$/);
    for(const [j,t] of q.entries()){
      const source=block.questions[j];
      if(j>0)assert.equal(t.question,j===4?source.body.at(-1):source.body.join(' '));
      if(t.answer!==source.answer)deviations.push([i+1,j+1,source.answer,t.answer]);
      assert.doesNotMatch(t.solution+t.question+t.hint,/undefined|NaN|Infinity/);
      assert.ok(evaluate('1-5',t,'').error);
      assert.ok(evaluate('1-5',t,'12 м').error);
      assert.equal(evaluate('1-5',t,String(t.answer+1)).correct,false);
      assert.equal(evaluate('1-5',t,String(t.answer)).correct,true);
      assert.equal(evaluate('1-5',t,t.answer+',00').correct,true);
    }
    assert.doesNotMatch(priceTable(q[4]),/NaN|undefined/);
  }
  // Old keys count 45 m². The two plans show different approaches to the bathhouse.
  assert.deepEqual(deviations,[[10,3,7.5,11],[10,4,6,9],[12,4,8,11]]);
  for(const [i,n] of [[9,66],[11,65]]){
    const site=siteFor(blocks[i]);
    assert.equal(area(site.courts),40);
    assert.equal((chart(site).match(/class="slab"/g)||[]).length,n);
  }
});

test('Расстояние учитывает выступ, воротный проём и проекцию на сторону',()=>{
  assert.deepEqual(nearest(avdeevo,'garage','home'),[[8,16],[16,10]]);
  assert.deepEqual(nearest(avdeevo,'gate','shed'),[[14,20],[6,14]]);
  assert.deepEqual(nearest(siteFor(blocks[9]),'home','shed'),[[22,3],[24,3]]);
  for(const [i,b] of blocks.entries()){
    const item=tasks(b,i)[1];
    if(!item.segment)continue;
    const [[x,y],[u,v]]=item.segment;
    assert.equal((x-u)**2+(y-v)**2,item.answer**2);
    assert.match(chart(siteFor(b),item),/class="direct"/);
  }
});

test('Ученик находит баню, измеряет гараж и закрашивает дом без повторного счёта',()=>{
  let l=startLesson();
  assert.match(respond(l,'item',7),/гараж/);
  assert.equal(l.done,false);
  respond(l,'item',6);
  assert.equal(l.done,true);
  l=startLesson(1);
  respond(l,'point',[0,16]);
  assert.match(respond(l,'point',[0,20]),/длинная/);
  respond(l,'point',[8,16]);
  assert.equal(ready(l),true);
  assert.equal(l.done,false);
  assert.match(respond(l,'answer',4),/клетки/);
  respond(l,'answer',8);
  assert.equal(l.done,true);
  l=startLesson(2);
  const cells=cellsOf(avdeevo,'home');
  assert.equal(cells.length,17);
  respond(l,'cell',cells[0]);
  respond(l,'cell',cells[0],true);
  assert.equal(l.selected.length,1);
  respond(l,'cell',cells[0]);
  assert.equal(l.selected.length,0);
  for(const point of cells)respond(l,'cell',point,true);
  assert.equal(ready(l),true);
  assert.match(describe(l).body,/17 клеток/);
  assert.equal((chart(avdeevo,l).match(/filled-cell/g)||[]).length,17);
  assert.match(respond(l,'answer',17),/площадь|Площадь/);
  respond(l,'answer',68);
  assert.equal(l.done,true);
});

test('Оба порядка выбора углов равноправны, для дорожек нужны целые упаковки',()=>{
  const points=measurePoints(avdeevo,3);
  assert.equal(points.length,10);
  for(const pair of [[[8,16],[16,10]],[[16,10],[8,16]]]){
    const l=startLesson(3);
    respond(l,'point',[8,20]);
    assert.match(respond(l,'point',[16,10]),/короче/);
    assert.deepEqual(l.selected,[]);
    for(const point of pair)respond(l,'point',point);
    assert.equal(ready(l),true);
    assert.match(chart(avdeevo,l),/right-angle/);
    assert.match(respond(l,'answer',14),/катеты/);
    respond(l,'answer',10);
    assert.equal(l.done,true);
  }
  const paving=startLesson(4);
  assert.match(respond(paving,'strip',-1),/Площадка/);
  for(const i of [1,2,1,3,0])respond(paving,'strip',i);
  assert.equal(paving.selected.length,4);
  assert.equal(ready(paving),true);
  assert.match(describe(paving).body,/26 плиток/);
  assert.match(respond(paving,'answer',5),/25 плиток/);
  respond(paving,'answer',6);
  assert.equal(paving.done,true);
  const price=startLesson(5);
  assert.match(respond(price,'offer',1),/доставку/);
  respond(price,'offer',2);
  assert.equal(price.done,true);
  assert.match(describe(price).body,/160 ₽/);
});
