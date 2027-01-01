import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {contents} from '../geometry-course/book/contents.js';
import {tasks} from '../geometry-course/workbook-tasks.js';
import {drills} from '../geometry-course/workbook-drills.js';

const read=file=>readFileSync(new URL('../geometry-course/'+file,import.meta.url),'utf8');
const book=name=>JSON.parse(read('book/'+name+'.json'));
const groups=[...new Set(contents.map(c=>c.group))];
const pages=Object.assign({},...groups.map(book));
const chapters=contents.filter(c=>c.slug);
const text=id=>pages[id].join('\n');
const all=chapters.map(c=>text(c.id)).join('\n');
const plain=s=>s.replace(/<svg aria-label="([^"]*)"[^>]*>/g,'$1').replace(/<[^>]+>/g,'');

test('Полное оглавление и непрерывная нумерация печатных страниц после оглавления',()=>{
  assert.equal(contents.length,84);
  assert.equal(chapters.length,74);
  assert.equal(contents.filter(c=>!c.parent&&c.group==='reference').length,5);
  const routes=new Set(),numbers=new Set();
  for(const [index,c] of contents.entries()){
    assert.equal(c.id,index+1);
    if(c.parent)assert.ok(contents[c.parent-1]?.group===c.group);
    if(!c.slug){
      assert.ok(chapters.some(child=>child.parent===c.id&&child.start===c.start));
      continue;
    }
    const route=[c.group,c.slug,c.card].join('/');
    assert.ok(!routes.has(route),route);
    routes.add(route);
    const marks=[...text(c.id).matchAll(/data-page="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(marks,Array.from({length:c.end-c.start+1},(_,i)=>c.start+i),route);
    marks.forEach(n=>numbers.add(n));
  }
  assert.deepEqual([...numbers],Array.from({length:163},(_,i)=>i+4));
  for(const [,id] of all.matchAll(/data-to="(\d+)"/g))assert.ok(contents[id-1],id);
  assert.doesNotMatch(all,/<script|onerror=|javascript:|\uFFFD|\bundefined\b/i);
  assert.doesNotMatch(read('course.js'),/\b(?:checks|lessons|workbook|methods|examples|edition|reference)\.js/);
});

test('Метод введения переменных включает обе таблицы, обе заметки, рисунки и заключение',()=>{
  const entry=chapters.find(c=>c.slug==='variables');
  assert.deepEqual([entry.start,entry.end],[16,18]);
  const html=text(entry.id);
  const rows=[...html.matchAll(/<tbody>(.*?)<\/tbody>/g)].map(m=>m[1].match(/<tr>/g).length);
  assert.deepEqual(rows,[24,26]);
  assert.equal(html.match(/<figure /g).length,2);
  assert.match(html,/Идея метода.*Греческий алфавит.*Латинский алфавит.*Устоявшиеся традиции.*Заметка про нетрадиционный термин.*Заметка про инцентр и циркумцентр.*Неявное преимущество метода.*Важное замечание.*Связи с другими инструментами и методами/s);
  assert.match(html,/5\/2/);
});

test('Занятия содержат авторские пояснения, все упражнения и варианты с ключами',()=>{
  const lessons=chapters.filter(c=>c.group.startsWith('grade-'));
  assert.equal(lessons.length,16);
  let exercises=0,variants=0;
  for(const {id,slug,topic} of lessons){
    const html=text(id);
    assert.ok(topic);
    assert.match(html,/id="notes".*id="exercises".*id="tasks".*<details id="answers">/s,slug);
    assert.equal(html.includes('id="explanation"'),['8-7','9-3'].includes(slug));
    const numbers=slug.replace('-','.');
    for(const [kind,rows] of [['exercise',drills[slug]],['variant',tasks[slug]]]){
      const labels=[...html.matchAll(new RegExp('<h3 id="'+kind+'-(\\d+)" class="problem">№([^<]+)</h3>','g'))];
      assert.deepEqual(labels.map(m=>[+m[1],m[2]]),rows.map((r,i)=>[i+1,numbers+'-'+r.label]));
      for(const row of rows){
        const key='<b>'+numbers+'-'+row.label+')</b>';
        const line=pages[id].find(s=>s.includes(key));
        assert.ok(line,key);
        if(kind==='variant'){
          const normalized=s=>s.replace(/[\s\[\]()]/g,'');
          assert.equal(normalized(plain(line.split(key)[1])),normalized(row.answer),key);
          variants++;
        }else exercises++;
      }
    }
  }
  assert.deepEqual([exercises,variants],[60,158]);
  assert.ok(text(36).includes('8.4-УПР3)</b> 25</p>'));
  assert.ok(text(47).includes('9.5-УПР1)</b> б) <math displaystyle="true"><mfrac><mn>725</mn><mn>48</mn>'));
});

test('Векторные чертежи и формулы ссылаются только на существующие знаки',()=>{
  const glyphs=book('glyphs');
  assert.equal(all.match(/<figure /g).length,50);
  const frames=[...all.matchAll(/data-box="([^"]+)" data-g="([^"]+)"><svg aria-label="([^"]+)"/g)];
  assert.equal(frames.length,930);
  for(const [,box,g,label] of frames){
    const bb=box.split(' ').map(Number);
    assert.ok(bb.length===5&&bb.every(Number.isFinite)&&bb[2]>0&&bb[3]>0,label);
    const values=g.split(',').map(Number);
    assert.ok(values.length%4===0&&values.every(Number.isFinite),label);
    for(let i=0;i<values.length;i+=4)assert.ok(glyphs[values[i]]&&values[i+3]>0,label);
  }
});
