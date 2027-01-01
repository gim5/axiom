import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Игра. Дробная черта охватывает весь числитель, в том числе радикал и скобки',()=>{
  const html=read('bank-game.html');
  const data=html.slice(html.indexOf('const tasks='),html.indexOf('const $='));
  const math=html.slice(html.indexOf('function gameMath'),html.indexOf('function questionBody'));
  const {gameMath,tasks,share,riddles}=runInNewContext(
    [read('math-format.js'),data,math,'({gameMath,tasks,share,riddles})'].join('\n')
  );
  assert.equal(tasks.length,24);
  assert.equal(new Set(tasks.map(t=>t.id)).size,24);
  assert.equal(share.length+riddles.length,14);
  for(const task of [...tasks,...share,...riddles]){
    for(const text of [task.q,task.a]){
      const formatted=gameMath(text);
      assert.equal(formatted.replace(/<[^>]*>/g,'').includes('/'),false,text);
      assert.equal((formatted.match(/<mfrac>/g)||[]).length,(text.match(/\//g)||[]).length,text);
    }
  }
  assert.match(gameMath('27√3/2'),/<mfrac><mrow><mn>27<\/mn><msqrt><mn>3<\/mn><\/msqrt><\/mrow><mtext>2/);
  assert.match(gameMath('π√(2S)/4'),/<mfrac><mrow><mo>π<\/mo><msqrt>/);
  assert.match(gameMath('√(S/2)'),/<msqrt><mfrac>/);
  assert.equal(gameMath('<b>'),'&lt;b&gt;');
});

test('Зачёт. Пять семейств, семь свойств и три разных графика для каждого вопроса',()=>{
  const {creditTopics,creditFamilies,creditCases}=runInNewContext(
    read('oge11/credit-data.js')+'\n({creditTopics,creditFamilies,creditCases})'
  );
  assert.equal(creditTopics.length,7);
  assert.equal(Object.keys(creditFamilies).length,5);
  const ids=new Set(creditCases.map(entry=>entry.id));
  assert.equal(ids.size,creditCases.length);
  for(const c of creditCases){
    assert.equal(creditFamilies[c.family].keys.length,7);
    assert.equal(c.values.length,6);
    assert.equal(new Set([c.id,...c.graph]).size,3);
    assert.ok(c.graph.every(id=>ids.has(id)));
  }
});
