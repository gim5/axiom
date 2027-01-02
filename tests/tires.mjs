import {test} from 'node:test';
import assert from 'node:assert/strict';
import blocks from '../bank/practical/tires/blocks.js';
import {evaluate} from '../bank/study.js';
import {height,diameter,marking,exam,practice,mistake} from '../tires/math.js';
import {table,compare,tracks} from '../tires/visuals.js';

test('Одна маркировка задаёт три согласованных размера',()=>{
  const size=[205,55,16];
  assert.equal(marking(size),'205/55 R16');
  assert.equal(height(size),112.75);
  assert.equal(diameter(size),631.9);
  const items=practice(size,blocks[0]);
  assert.deepEqual(items.slice(0,3).map(t=>t.answer),[112.75,406.4,631.9]);
  assert.match(mistake(items[2],519.15),/одна боковина/);
  assert.match(mistake(items[0],55),/процент/);
  assert.match(mistake(items[1],16),/дюймах/);
});

test('Каждый из 20 вариантов сохраняет все пять вопросов и проверяется независимым расчётом',()=>{
  assert.equal(blocks.length,20);
  // Calculate in hundredths of a millimetre using only the source wording.
  function dimensions(str){
    const [b,p,d]=str.match(/\d+/g).map(Number);
    return {h:b*p,total:d*2540+2*b*p};
  }
  for(const block of blocks){
    const q=exam(block);
    assert.deepEqual(q.map(item=>item.question),block.questions.map(item=>item.body.at(-1)));
    const from=dimensions(block.condition.at(-1)).total;
    const changed=[3,4].map(i=>dimensions(q[i].question).total-from);
    changed.forEach((v,i)=>assert.match(q[i+3].question,v>0?/увеличится/:/уменьшится/));
    const {rows,disks,idx}=q[0].table;
    assert.ok(idx>=0);
    assert.equal(+disks[idx],Number(q[0].question.match(/\d+/)[0]));
    assert.ok(rows.every(row=>row.length===disks.length+1));
    const min=Math.min(...rows.filter(row=>row[idx+1]!=='-').map(row=>+row[0]));
    const out=[min,dimensions(q[1].question).h/100,from/100,Math.abs(changed[0])/100,Math.round(Math.abs(changed[1])*1000/from)/10];
    assert.deepEqual(q.map(item=>item.answer),out);
    assert.doesNotMatch(table(q[0].table),/undefined|NaN/);
    const training=practice([205,55,16],block);
    for(const i of [3,5])assert.equal(training[i].answer,q[i===3?0:4].answer);
    assert.equal(training[4].answer,Math.abs(changed[1])/100);
    assert.ok(!/undefined|NaN/.test(compare(training[4])+tracks(training[5])));
    for(const item of [...training,...q]){
      assert.ok(evaluate('1-5',item,'').error);
      assert.ok(evaluate('1-5',item,'12 мм').error);
      assert.equal(evaluate('1-5',item,String(item.answer+1)).correct,false);
      for(const v of [String(item.answer),String(item.answer).replace('.',',')])
        assert.equal(evaluate('1-5',item,v).correct,true);
    }
  }
});

test('Пересчёт размеров во всём диапазоне модели без накопления погрешности',()=>{
  for(let b=165;b<=245;b+=10)for(let p=40;p<=70;p+=5)for(let d=13;d<=19;d++){
    const s=[b,p,d];
    assert.equal(Math.round(diameter(s)*100),2*b*p+2540*d);
    assert.equal(Math.round(height(s)*100),b*p);
  }
});
