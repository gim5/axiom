import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { evaluate, normalize, valid } from '../bank/study.js';

test('Тренировка принимает равные дроби и отличает ошибки формата', () => {
  for (const raw of ['9/10','18 / 20','0,9','+00.900']) {
    assert.equal(evaluate(6,{answer:0.9},raw).correct,true);
  }
  assert.ok(evaluate(6,{answer:0.9},'9/10',true).error);
  assert.ok(evaluate(6,{answer:0.9},'1/0').error);
  assert.ok(evaluate(6,{answer:0.9},'').error);
  assert.equal(evaluate(6,{answer:-0.25},'−1/4').correct,true);
  assert.equal(evaluate(6,{answer:1},'10000000000000001/10000000000000000').correct,false);
});
test('Специальные форматы', () => {
  assert.equal(evaluate(11,{key:[3,2,1]},'3 2 1').correct,true);
  for (const strict of [false,true]) {
    const part = {answer:'23'};
    assert.equal(evaluate(19,part,'32',strict).correct,true);
    assert.ok(evaluate(19,part,'2',strict).error);
    assert.equal(evaluate(19,part,'12',strict).correct,false);
    for (const raw of ['', 'false', '22', '4', '2 3', '2,3']) assert.ok(evaluate(19,part,raw,strict).error);
  }
  assert.equal(evaluate(21,{label:'а:б',answer:'4:3'},'8:6').correct,true);
  assert.ok(evaluate(13,{answer:2},'4/2').error);
});
test('Индекс тем и данные согласованы', () => {
  execFileSync(process.execPath,['bank/catalog.mjs','--check']);
  assert.ok(normalize('Умножение дробей').includes(normalize('дроби')));
  assert.equal(normalize('№ 6'),'6');
  assert.ok(valid('1-5/tires/2'));
  assert.ok(!valid('6/2"'));
});

test('Проверка принимает исходные ключи всех заданий с коротким ответом', async () => {
  const { readFileSync } = await import('node:fs');
  const { runInThisContext } = await import('node:vm');
  const { load } = await import('../bank/load.js');
  const { practical } = await import('../bank/practical.js');
  for (const topic of practical.tasks) {
    const { default: blocks } = await import('../bank/practical/' + topic.id + '/blocks.js');
    assert.equal(blocks.length,topic.count);
    for (const block of blocks) {
      for (const q of block.questions) assert.ok(evaluate('1-5',q,String(q.answer)).correct, String(q.answer));
    }
  }
  for (let n = 6; n <= 25; n++) {
    const { tasks } = await load(n, path => runInThisContext(readFileSync(path,'utf8')));
    if (n === 19) {
      assert.equal(tasks.length,150);
      assert.equal(tasks.filter(t=>t.answer.length===1).length,87);
      for (const task of tasks) {
        assert.equal(task.options.length,3);
        assert.match(task.answer,/^(1|2|3|12|13|23)$/);
      }
    }
    assert.equal(new Set(tasks.map(task => task.id)).size, tasks.length);
    for (const task of tasks) {
      assert.ok(task.id >= 1 && task.id <= tasks.length);
      for (const part of task.parts || [task]) {
        if (part.solution) continue;
        const raw = n === 11 ? task.key.join('') : String(part.answer);
        assert.ok(evaluate(n,part,raw,true).correct, n + '/' + task.id);
      }
    }
  }
});
