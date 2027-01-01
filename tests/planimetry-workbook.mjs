import {test} from 'node:test';
import assert from 'node:assert/strict';
import {edition, units, appendixPages} from '../geometry-course/edition.js';
import {lessons} from '../geometry-course/lessons.js';
import {methods} from '../geometry-course/methods.js';
import {references} from '../geometry-course/reference.js';
import {examples,bookExamples} from '../geometry-course/examples.js';
import {drills} from '../geometry-course/workbook-drills.js';
import {tasks} from '../geometry-course/workbook-tasks.js';
import {workbookFigure} from '../geometry-course/workbook-figures.js';
import {readNumber,checkAnswer} from '../geometry-course/workbook-answer.js';

test('Яковличев, 21.12.2026. Содержание, страницы и номера упражнений',()=>{
  assert.equal(edition,'21.12.2026');
  const ids = lessons.map(l=>l.id);
  for(const collection of [units,drills,tasks])assert.deepEqual(Object.keys(collection),ids);
  assert.deepEqual(ids.map(id=>drills[id].length),[5,4,4,4,4,5,4,4,3,3,2,5,4,3,3,3]);
  let page=50;
  for(const id of ids){
    const [start,end]=units[id].pages.split('–').map(Number);
    assert.equal(start,page,id);
    page=end+1;
    for(const mid of units[id].methods)assert.ok(methods.some(m=>m.id===mid),id);
    assert.equal(tasks[id].length,id==='8-6'?6:id==='9-5'?12:10,id);
    for(const group of [drills[id],tasks[id]]){
      for(const [i,item] of group.entries()){
        assert.equal(item.label,group===drills[id]?'УПР'+(i+1):'АБВГДЕЖЗИКЛМ'[i],id);
        assert.ok(item.page>=start && item.page<=end,id);
        assert.ok(item.task && item.solution && typeof item.answer==='string',id);
        assert.doesNotMatch(JSON.stringify(item),/NaN|undefined|Infinity|—/,id);
      }
    }
  }
  assert.equal(page,140);
  for(const r of references)assert.equal(appendixPages[r.id].length,r.entries.length,r.id);
  assert.deepEqual(methods.map(m=>examples[m.id].pages),[
    '16–18','19','19–20','21–23','24','25','26','27–38','39–41','42–43','44–45','46','47–48','49'
  ]);
  for(const [id,example] of Object.entries(bookExamples)){
    const [start,end=start]=examples[id].pages.split('–').map(Number);
    assert.ok(example.page>=start && example.page<=end && example.steps.length>1,id);
  }
});

test('Все 158 вариантов принимают точный ответ и имеют чертёж',()=>{
  function node(tag){
    return {tag,attrs:{},children:[],
      setAttribute(k,v){this.attrs[k]=String(v)},
      append(child){this.children.push(child)}};
  }
  const doc={createElement:node,createElementNS:(_,tag)=>node(tag)};
  let count=0;
  for(const [id,group] of Object.entries(tasks)){
    for(const [i,item] of group.entries()){
      const code=id+'-'+item.label;
      const answer=item.answer.replaceAll('[','').replaceAll(']','');
      assert.equal(checkAnswer(answer,item.values,true),'correct',code);
      assert.equal(checkAnswer('',item.values,true),'empty',code);
      assert.equal(checkAnswer(item.values.map(()=>0).join(';'),item.values,true),'wrong',code);
      const [svg]=workbookFigure(id,i,doc).children;
      assert.equal(svg.tag,'svg');
      assert.ok(svg.attrs['aria-label'] && svg.children.length>2,code);
      assert.doesNotMatch(JSON.stringify(svg),/NaN|undefined|Infinity/,code);
      const [,,width,height]=svg.attrs.viewBox.split(' ').map(Number);
      for(const {tag,attrs} of svg.children)if(tag==='text'){
        assert.ok(+attrs.x>0 && +attrs.x<width && +attrs.y>0 && +attrs.y<height,code);
      }
      count++;
    }
  }
  assert.equal(count,158);
});

test('60 упражнений. Числовые ключи и исправления на с. 67 и 128',()=>{
  const all=Object.values(drills).flat();
  assert.equal(all.length,60);
  const keys=[
    '24;6','126;12,6','60;20','6,6;99','8','17','6','4','4','90','29','330','20',
    '9','24','25','10','20','9;6;3;6','54','4,5','1','5;4:9','5','20','18','10√5','4,5',
    '20;3/5;4/5;3/4;4/3;3/4;20/3','45','9','12','66','160','225','1','4','25',
    '72;725/48','2/3;√5/3;3√6/2','2√21;6;2√21;1/6;√35/6;6√15/5','13/20;169/400','145/6'
  ];
  const numeric=all.filter(item=>item.values);
  assert.equal(numeric.length,43);
  numeric.forEach(({values},i)=>{
    assert.equal(checkAnswer(keys[i],values),'correct',keys[i]);
    assert.equal(checkAnswer(values.map(()=>0).join(';'),values),'wrong');
    assert.equal(checkAnswer('',values),'empty');
  });
  assert.equal(checkAnswer('15',drills['8-4'][2].values),'wrong');
  assert.equal(checkAnswer('72;145/48',drills['9-5'][0].values),'wrong');
});

test('Ввод дробей, корней, углов и нескольких длин',()=>{
  assert.equal(readNumber(' 3 · sqrt(9 + 7) : 2 '),6);
  assert.equal(readNumber('2√(√16) + 1,5'),5.5);
  assert.equal(checkAnswer('1,5; 2/4',[1.5,.5]),'correct');
  assert.equal(checkAnswer('1;21',tasks['8-2'][0].values,true),'correct');
  assert.equal(checkAnswer('6;24',drills['8-1'][0].values),'wrong');
  assert.equal(checkAnswer('27√5;9√13;18√13',tasks['9-2'][0].values,true),'correct');
  assert.equal(checkAnswer('27√5;9√13',tasks['9-2'][0].values,true),'count');
  assert.equal(checkAnswer('27√5;9√13;9√13',tasks['9-2'][0].values,true),'wrong');
  for(const x of ['1/0','-','1+','√(-4)','1 2','(4','4)','1;','0x10','2.1.0','alert(1)']){
    assert.equal(checkAnswer(x,[1]),'syntax',x);
  }
});

test('В 9.5 при экспорте корня в текст у дроби остаются числитель и знаменатель',async t=>{
  const {appendText}=await import('../geometry-course/math.js');
  const previous=globalThis.document;
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  function node(tag){
    return {tag,parts:[],setAttribute(){},append(...parts){this.parts.push(...parts)}};
  }
  globalThis.document={createElementNS:(_,tag)=>node(tag)};
  for(const item of tasks['9-5']){
    const prompt=node('span');
    appendText(prompt,item.task);
    const math=prompt.parts.find(p=>p.tag==='math');
    const [fraction]=math.parts;
    assert.equal(fraction.tag,'mfrac');
    assert.deepEqual(fraction.parts.map(n=>n.tag),['mrow','mrow']);
    assert.ok(fraction.parts[0].parts.some(n=>n.tag==='msqrt'));
    assert.equal(fraction.parts[1].parts[0].parts[0],String(item.params[3]));
  }
});
