import assert from 'node:assert/strict';
import {check, diagnose} from '../quadratic/check.js';

// Synthetic examples for the set parser, independent of the student worksheet.
const interior = {a:2,b:-7,c:3,op:'≤'};
for (const answer of ['[1/2;3]', 'х ∈ [0,5; 3]', '0.5 <= x <= 3', '3 ≥ x ≥ 1/2',
                      '[1/2,3]', '[0.5;2) U [2;3]', '[1/2;3) ∪ {3}']) {
  assert.equal(check(interior, answer),'correct',answer);
}
for (const answer of ['(1/2;3]', '[0;3]', '[0.5;2) ∪ (2;3]', '[1/2;3] ∪ {5}']) {
  assert.equal(check(interior,answer),'wrong',answer);
}
for (const answer of ['(1/0;3]', '[-∞;3]', '3/0', '[1/2;3]U', 'foo', 'x><4', '2 3']) {
  assert.equal(check(interior,answer),'syntax',answer);
}
const tangent = {a:49,b:14,c:1,op:'>'};
for (const answer of ['x != -1/7', 'ℝ∖{-1/7}', '(-∞;-2/14)∪(-1/7;∞)', 'x<-1/7 или x>-1/7']) {
  assert.equal(check(tangent,answer),'correct',answer);
}
assert.equal(check(tangent,'x ≠ -0.14285714285714285'),'wrong');
assert.equal(check({...tangent,op:'≤'},'x=-1/7'),'correct');
assert.equal(check({...tangent,op:'<'},'∅'),'correct');
assert.equal(check({...tangent,op:'≥'},'ℝ'),'correct');
assert.equal(check({a:-2,b:0,c:-3,op:'>'},'Нет решений'),'correct');
assert.equal(check({a:-2,b:0,c:-3,op:'>'},''),'empty');
assert.equal(check({roots:[-4,0,2],op:'>'},'(2;∞) U (-4;0)'),'correct');

assert.equal(diagnose(interior, '(1/2;3]'), 'boundary');
assert.equal(diagnose(interior, '[1/2;2) ∪ (2;3]'), 'wrong');
assert.equal(diagnose({...tangent,op:'≤'}, '∅'), 'boundary');
assert.equal(check({a:1,b:-5,c:6,op:'≤'}, '[2;3]'), 'correct');
assert.equal(check({a:1,b:2,c:5,op:'>'}, 'ℝ'), 'correct');
