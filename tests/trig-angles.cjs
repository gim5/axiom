/* Run with node tests/trig-angles.cjs. No browser, test runner or external modules required. */
const assert = require('node:assert/strict');
require('../trig/angle.js');
const {parse, fromDeg, add, format, edit, values, value, split, snap, delta} = globalThis.Trig;
const simple = markup => markup.replace(/<\/span><span>/g,'/').replace(/<[^>]+>/g,'');
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-12, [x, y].join(' ≠ '));
const fields = ['sin','cos','tg','ctg'];
const table = [
  [  0, '0',     '0',     '1',     '0',     null],
  [ 30, 'π/6',   '1/2',   '√3/2',  '√3/3',  '√3'],
  [ 45, 'π/4',   '√2/2',  '√2/2',  '1',     '1'],
  [ 60, 'π/3',   '√3/2',  '1/2',   '√3',    '√3/3'],
  [ 90, 'π/2',   '1',     '0',     null,    '0'],
  [120, '2π/3',  '√3/2',  '−1/2',  '−√3',   '−√3/3'],
  [135, '3π/4',  '√2/2',  '−√2/2', '−1',    '−1'],
  [150, '5π/6',  '1/2',   '−√3/2', '−√3/3', '−√3'],
  [180, 'π',     '0',     '−1',    '0',     null],
  [210, '7π/6',  '−1/2',  '−√3/2', '√3/3',  '√3'],
  [225, '5π/4',  '−√2/2', '−√2/2', '1',     '1'],
  [240, '4π/3',  '−√3/2', '−1/2',  '√3',    '√3/3'],
  [270, '3π/2',  '−1',    '0',     null,    '0'],
  [300, '5π/3',  '−√3/2', '1/2',   '−√3',   '−√3/3'],
  [315, '7π/4',  '−√2/2', '√2/2',  '−1',    '−1'],
  [330, '11π/6', '−1/2',  '√3/2',  '−√3/3', '−√3'],
  [360, '2π',    '0',     '1',     '0',     null]
];
for (const [deg, rad, ...expected] of table) {
  const base = parse(rad,'rad');
  assert.deepEqual(base, parse(deg+'°','rad'));
  assert.equal(simple(format(base,'rad')), rad);
  for (const shift of [-360,0,360]) {
    const a = add(base,shift);
    assert.deepEqual(a, fromDeg(deg+shift));
    assert.deepEqual(parse(edit(a,'rad'),'rad'), a);
    assert.deepEqual(parse(edit(a),'deg'), a);
    assert.equal(format(a), String(deg+shift).replace('-','−') + '°');
    const {turns,rest,pos,quadrant} = split(a);
    assert.equal(turns*360 + rest, a.deg);
    assert.equal(pos, deg % 360);
    assert.equal(quadrant, deg%90 ? Math.floor(deg/90)+1 : 0);
    assert.equal(snap(a.deg - 3), a.deg);
    assert.equal(snap(a.deg + 3), a.deg);
    assert.equal(snap(a.deg + 3.01), null);
    assert.equal(snap(a.deg + 5,a.deg), a.deg);
    assert.equal(snap(a.deg - 5.01,a.deg), null);
    const v = values(a);
    const r = deg*Math.PI/180;
    close(v.sin, Math.sin(r));
    close(v.cos, Math.cos(r));
    close(v.sin**2+v.cos**2, 1);
    if (v.tg != null) close(v.tg, Math.tan(r));
    if (v.ctg != null) close(v.ctg, 1/Math.tan(r));
    fields.forEach((f,i)=>{
      const correct = expected[i] == null ? 'не определён' : '= ' + expected[i];
      assert.equal(simple(value(a,f)), correct, f+' '+a.deg);
      assert.equal(v[f] == null, expected[i] == null);
      assert.doesNotMatch(value(a,f,true), /Infinity|NaN|undefined/);
    });
  }
}
assert.deepEqual(parse('−450°'), parse('−5π/2'));
assert.deepEqual(split(parse('−450°')), {turns:-1,rest:-90,pos:270,quadrant:0});
assert.deepEqual(values(parse('−450°')), values(parse('270°')));
assert.deepEqual(parse('  -7 PI / 4 '), parse('-315°'));
assert.deepEqual(parse('4π/8'), {deg:90,p:'1',q:'2'});
assert.deepEqual(parse('2π'), fromDeg(360));
assert.deepEqual(parse('0,5'), fromDeg(0.5));
assert.deepEqual(parse('0.5','rad'), parse('0,5 рад'));
assert.equal(format(parse('0.5','rad'),'rad'), '0,5');
assert.equal(value(parse('70°'),'sin'), '≈ 0,9397');
assert.equal(value(parse('30°'),'tg',true), '≈ 0,5774');
for (const s of ['','−','π/0','-7pi/0.0','1/0','1//2','--30','1ππ','π°','3 0',
  'NaN','1.2.3','90deg°','90°/2','1e9999','2+2','<script>','pi()','null','×π'])
  assert.throws(()=>parse(s));
for (const s of ['−13π/7','81π/89','−0.5°','0,125','0.0001°','1727π/931']) {
  const a = parse(s);
  for (const unit of ['deg','rad']) assert.deepEqual(parse(edit(a,unit),unit),a);
  let b = JSON.parse(JSON.stringify(a));
  for (let i=0;i<360;i++) b = add(b,1);
  assert.deepEqual(add(b,-360), a);
}
assert.equal(delta(359,1),2);
assert.equal(delta(1,359),-2);
assert.equal(359 + delta(-1,1),361);
assert.equal(361 + delta(1,-1),359);
assert.equal(snap(-361),-360);
assert.equal(snap(-402),-405);
assert.equal(value(parse('90°'),'tg'),'не определён');
for (const a of [parse('89,99°'), parse('89,99999999999999°'), parse('90.00000000000001°'),
  fromDeg(89.999999999,false),parse('1.5707963267948966','rad')]) {
  const v=values(a);
  assert.ok(Number.isFinite(v.tg) && Math.abs(v.tg)>5700);
  assert.notEqual(v.cos,0);
  assert.notEqual(split(a).quadrant,0);
  assert.match(value(a,'cos'),/^≈ /);
  assert.notEqual(value(a,'cos'),'≈ 0');
}
assert.match(value(fromDeg(29.99999,false),'sin'),/^≈ /);
assert.match(value(fromDeg(30,false),'sin'),/^≈ /);
assert.match(value(parse('89.99999999999999999999'),'tg'),/^≈ /);
assert.ok(split(parse('-1e-14')).pos<360);
for (let d=-1080;d<1080;d+=0.125) {
  const a=fromDeg(d,false), v=values(a), {turns,rest,pos,quadrant}=split(a);
  close(v.sin, Math.sin(d*Math.PI/180));
  close(v.cos, Math.cos(d*Math.PI/180));
  assert.equal(turns*360+rest,d);
  assert.ok(0<=pos && pos<360);
  assert.equal(quadrant,pos%90 ? Math.floor(pos/90)+1 : 0);
}
console.log('Passed: 17 reference angles × 3 turns, 17,280 free positions, input, exact arithmetic, crossings, snapping and asymptotes.');
