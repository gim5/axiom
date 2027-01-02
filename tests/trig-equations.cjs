'use strict';
const assert = require('node:assert/strict');
require('../trig/equations.js');
const {parse, build, drag} = globalThis.Eq;
const run = (fn,a,step=6,id='equations') => build(id,step,{fn,a});
const close = (u,v,eps=1e-8) => assert(Math.abs(u-v)<eps,'expected '+u+' ≈ '+v);
const strip = html=>html.replace(/<span class="frac"><span>([^<>]+)<\/span><span>([^<>]+)<\/span><\/span>/g,'$1/$2')
    .replace(/<span style="color:#[a-f0-9]+">([^<]+)<\/span>/g,'$1').replace(/<br>/g,'\n').replace(/<\/?i>/g,'');
const dot = (fn,d) => Math[{sin:'sin', cos:'cos', tg:'tan'}[fn]](d*Math.PI/180);
for (const [str,number] of [['1/2',0.5],['-.75',-.75],['− 1 , 2',-1.2],['-√3/2',-Math.sqrt(3)/2],['sqrt(2)/2',Math.SQRT1_2],['√(3)',Math.sqrt(3)],['1/√3',Math.sqrt(3)/3],['-0',0],['0,5',.5],['½',.5],['-1/3',-1/3]]) {
  close(parse(str),number);
}
for (const invalid of ['','.',null,'<svg onload=alert(1)>','1//2','1/0','-√-1','√(2','√3/0','1 2','-','²','NaN','Infinity','1/','+', '1.2,3']) {
  assert.equal(parse(invalid),null);
  const out=JSON.stringify(run('sin',invalid));
  assert.doesNotMatch(out,/alert|onload|NaN|Infinity|undefined/);
}
const half=run('sin','1/2');
assert.equal(strip(half.formula),'x = π/6 + 2πn\nx = 5π/6 + 2πn');
assert.deepEqual(half.points,[30,150]);
assert.equal(strip(run('sin','1').formula),'x = π/2 + 2πn');
assert.equal(strip(run('sin','1,2').formula),'Решений нет');
assert.equal(strip(run('tg','1').formula),'x = π/4 + πn');
assert.deepEqual(run('tg','1').points,[45,225]);
assert.equal(run('cos','-1/2',4,'inverse').principal,120);
assert.equal(strip(run('cos','-1/2',6,'inverse').formula),'arccos(−1/2) = 2π/3');
assert.equal(strip(run('sin','-1/2',6,'inverse').formula),'arcsin(−1/2) = −π/6');
assert.equal(strip(run('cos','0').formula),'x = π/2 + πn');
assert.equal(strip(run('sin','0').formula),'x = πn');
assert.equal(strip(run('tg','0').formula),'x = πn');
assert.equal(strip(run('tg','−√3/3').formula),'x = −π/6 + πn');
assert.equal(strip(run('tg','√3').formula),'x = π/3 + πn');
assert.equal(strip(run('sin','1/√2',6,'inverse').formula),'arcsin(√2/2) = π/4');
assert.match(strip(run('sin','0,707106781186548',6,'inverse').formula),/≈/);
assert.match(strip(run('sin','-0,4',3).text),/2π \+ α ≈/);
assert.match(strip(run('sin','-0,4',3).formula),/α = arcsin\(−0,4\)/);
assert.equal(drag('sin',0,.505),'1/2');
assert.equal(drag('tg',1,Math.sqrt(3)),'√3');
assert.equal(drag('cos',-.995,0),'-1');
assert.equal(parse(drag('cos',.65,0)),.65);
assert.equal(parse(drag('sin',0,-1.2)),-1.2);
assert.equal(build('compound',2,{}).points.length,0);
assert.deepEqual(build('compound',3,{}).points,[0,180]);
assert.deepEqual(build('compound',4,{}).points,[0,180,30,150]);
assert.deepEqual(build('compound',6,{}).solutions.map(r=>[r.deg,r.period]),[[0,180],[30,360],[150,360]]);
for (const fn of ['sin','cos','tg']) {
  for(const a of ['0','-.99','1','-1','-.2','-√2/2','1/13','√3','-√3/2','1.2','-38','0.000001','0.99999','-7/20']) {
    const n=parse(a),exists=fn==='tg'||Math.abs(n)<=1;
    const final=run(fn,a);
    assert.equal(final.points.length, !exists?0:fn!=='tg' && Math.abs(n)===1?1:2);
    if(exists) {
      assert(final.principal>=(fn==='cos'?0:-90));
      assert(final.principal<=(fn==='cos'?180:90));
      if(fn==='tg') assert(Math.abs(final.principal)<90);
      close(dot(fn,final.principal),n);
      const all=[];
      for (const {deg,period} of final.solutions) for(let k=-4;k<=4;k++) {
        const d=deg+k*period;
        close(dot(fn,d),n);
        if(d>=0&&d<360) all.push(d);
      }
      assert.equal(all.length,final.points.length);
      for(const d of final.points) {
        assert(d>=0 && d<360);
        close(dot(fn,d),n);
        assert(all.some(p=>Math.abs(p-d)<1e-8));
      }
    } else {
      assert.equal(final.principal,null);
      assert.equal(final.solutions.length,0);
    }
    for (const id of ['equations','inverse']) for(let step=1;step<=6;step++) {
      const current=run(fn,a,step,id);
      const out=JSON.stringify(current);
      assert.doesNotMatch(out,/NaN|Infinity|undefined|<path d="[^M]/);
      assert.doesNotMatch(current.formula,/—/);
      assert.equal(build(id,step,{fn,a,hide:true}).formula,'');
      if (step < 5 || id==='inverse') assert.equal(current.solutions.length,0);
    }
  }
}
console.log('Equation scenes: OK');
