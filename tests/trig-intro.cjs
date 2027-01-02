'use strict';
const assert=require('node:assert/strict');
require('../trig/angle.js');
require('../trig/intro-model.js');
const {list,init,distance,parse,duration,bend,tau}=NumberCircleModel;
assert.equal(list.length,13);
for(const {id:scene,choices} of list){
 choices.forEach((value,i)=>{
  const s={scene,step:i+1};
  init(s);
  assert(s.locked && !s.layers.length && s.unit==='rad');
  assert(duration(s)>=0);
  if(['track','sense'].includes(scene)){
   assert.equal(distance(s,1),value);
   let last=0;
   for(let j=0;j<=1000;j++){
    const d=Math.abs(distance(s,j/1000));
    assert(d>=last && d<=Math.abs(value));last=d;
   }
  }
 });
}
const race=p=>distance({scene:'track',step:5},p);
assert.equal(race(.25),400);
assert.equal(race(.75),105*400);
assert.equal(race(1)%400,195);
assert.equal(Trig.split(parse('−π/2')).pos,270);
assert.equal(Trig.split(parse('7pi/2')).turns,1);
assert.equal(Trig.split(parse('−3π/2')).pos,90);
assert.equal(parse('0,5').rad,.5);
assert.equal(parse('0').deg,0);
for(const v of ['','π/0','-2000π','90°','<svg>'])assert.throws(()=>parse(v));
for(const span of [tau,tau/2,tau/4]){
 for(const p of [0,.25,.5,.75,.99,1]){
  const points=Array.from({length:1001},(_,i)=>bend(span,i/1000-.5,p));
  let len=0;
  points.slice(1).forEach(([x,y],i)=>{len+=Math.hypot(x-points[i][0],y-points[i][1])});
  assert(Math.abs(len-span)<.00002);
  if(p===1)assert.deepEqual(points.at(-1),[span/2,0]);
 }
}
console.log('Number circle: distances, direction, input, all presets and unbending verified.');
const {steps}=NumberCircleModel;
for(const [scene,counts] of Object.entries({
 basic:[1,2,3,4,7,18,3],divide:[2,3],repeat:[5,7,10],eighths:[8,8],
 twelfths:[12,12],integers:[1,2,3,4,5,6,7],names:[6,6,6],large:[3,4,4]
})){
 const choices=NumberCircleModel.find(scene).choices;
 assert.deepEqual(choices.map((_,i)=>steps({scene,step:i+1})),counts);
 for(const [i,t] of choices.entries()){
  if(scene==='basic')assert.equal(Math.abs(parse(t).deg),90*counts[i]);
  if(scene==='large')assert.equal(Math.floor(Math.abs(parse(t).deg)/360),counts[i]-1);
  if(scene==='repeat')assert.equal(Math.abs(parse(t).deg)/counts[i],[45,30,30][i]);
 }
}
