import assert from 'node:assert/strict';
import groups from '../bank/tasks22.js';
import { byRounds } from '../bank/rounds.js';

// Ответы к примерам в порядке трёх блоков издания 2027 года.
const key = [
  ['{−3,5} ∪ [−1; 1,5]', '[−5; −4] ∪ {−1}', '4', '−4 и 9', '−6,25 и 2,25',
    '5 и 9', '0 и 0,25', '3', '±3 и 3,25', '{−3} ∪ [9; +∞)', '−6 и −5', '±1', '64/9', '±25 и 0'],
  ['(0; 3)', '−1 и 0', '0 и 4', '4', '−2 и 49/36', '−6,25; −4; 6', '3', '(−∞; −2) ∪ (−2; −1)', '4', '[0; 1)'],
  ['−4 и −3', '−9; −5; 7', '[−2,25; −0,25] ∪ [0; +∞)']
];
const tasks = byRounds(groups);
assert.equal(tasks.length, 168);
for (const [i, count] of [104, 31, 6].entries()) {
  const block = tasks.filter(t => t.group.block === i + 1);
  assert.deepEqual(block.filter(t => !t.source).map(t => t.solution), key[i]);
  assert.deepEqual(block.filter(t => t.source).map(t => t.source).sort((a,b) => a-b),
    Array.from({ length: count }, (_, j) => j + 1));
}
for (const [i, t] of tasks.entries()) {
  assert.equal(t.id, i + 1);
  assert.equal(t.round === 1, t.source === 0);
  assert.ok(t.solution && t.question && t.expression.length);
  assert.equal(t.group.tasks[t.round - 1].source, t.source);
  for (const line of t.expression) {
    assert.doesNotMatch(line.replace(/\{[^{}]+\}\/\{[^{}]+\}/g, ''), /[{}\/]/);
  }
}
assert.equal(tasks.filter(t => t.question.includes('одну или две')).length, 4);
assert.equal(tasks.find(t => t.question.includes('4m')).solution, '[0; 0,5)');
