import assert from 'node:assert/strict';
import {diagnose} from '../quadratic/check.js';

const ratio = {roots:[1],poles:[-3],op:'≥'};
assert.equal(diagnose(ratio,'(-∞;-3) ∪ [1;+∞)'),'correct');
assert.equal(diagnose(ratio,'(-∞;-3] ∪ [1;+∞)'),'boundary');
assert.equal(diagnose({roots:[-4],poles:[2,2],op:'>'},'(-4;2) ∪ (2;+∞)'),'correct');
assert.equal(diagnose({roots:[-1,2],poles:[2],op:'≥'},'[-1;+∞)'),'boundary');
assert.equal(diagnose({roots:[-1,2,2],op:'≤'},'(-∞;-1] ∪ {2}'),'correct');
