import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../bank/study.js';

test('№ 19 distinguishes malformed input from a wrong choice', () => {
  const check = (answer, raw) => evaluate(19, { answer }, raw);
  for (const raw of ['', '12', '4', '11']) assert.ok(check('1', raw).error);
  assert.deepEqual(check('1', '2'), { correct: false });
  assert.deepEqual(check('1', '1'), { correct: true });
  for (const raw of ['1', '11', '1 2', '1,2']) assert.ok(check('12', raw).error);
  assert.deepEqual(check('12', '21'), { correct: true });
  assert.deepEqual(check('12', '13'), { correct: false });
  assert.deepEqual(check('123', '321'), { correct: true });
});
