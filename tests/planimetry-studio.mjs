import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessons,challenges} from '../geometry-course/lessons.js';
import {checks} from '../geometry-course/checks.js';
import {methods} from '../geometry-course/methods.js';
import {references} from '../geometry-course/reference.js';
import {practiceFigure} from '../geometry-course/practice-figures.js';

test('Планиметрия. Для каждого занятия есть проверка, метод и раздел справочника',()=>{
  assert.equal(lessons.length,16);
  assert.equal(methods.length,14);
  assert.equal(references.flatMap(r=>r.entries).length,30);
  const keys = [...lessons,...methods,...references].map(item=>item.id);
  assert.equal(new Set(keys).size,keys.length);
  for(const method of methods)assert.ok(references.some(r=>r.id===method.reference),method.id);
  for(const lesson of lessons){
    assert.ok(methods.some(m=>m.id===lesson.method),lesson.id);
    const check = checks.get(lesson.id);
    assert.ok(check.choices[check.correct],lesson.id);
    assert.equal(Boolean(challenges[lesson.id]),lesson.id.startsWith('9-'),lesson.id);
  }
});

test('Планиметрия. Во всех 23 задачах чертёж с подписью помещается в область рисования',()=>{
  const svgDocument = {
    createElementNS(namespace,tag){
      assert.equal(namespace,'http://www.w3.org/2000/svg');
      return {tag,attrs:{},children:[],
        setAttribute(k,v){this.attrs[k]=String(v)},
        append(node){this.children.push(node)}};
    }
  };
  const jobs = [...lessons.map(l=>[l.id,l]),...Object.entries(challenges).map(([k,v])=>[k+'-extra',v])];
  assert.equal(jobs.length,23);
  for(const [key,model] of jobs){
    const svg = practiceFigure(key,model.task,svgDocument);
    assert.equal(svg.attrs['aria-label'],model.task,key);
    assert.ok(svg.children.some(el=>el.tag==='text'),key);
    const [, ,width,height] = svg.attrs.viewBox.split(' ').map(Number);
    for(const {attrs,tag} of svg.children){
      assert.doesNotMatch(JSON.stringify(attrs),/NaN|undefined|Infinity/,key);
      if(tag==='text'){
        assert.ok(+attrs.x>0 && +attrs.x<width,key);
        assert.ok(+attrs.y>0 && +attrs.y<height,key);
      }
    }
  }
});
