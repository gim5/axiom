'use strict';
// Exercise the data used on the board without a DOM or a network connection.
const assert=require('node:assert/strict');
for(const moduleName of ['angle','geometry','equations','scenes','number-line','demos'])require('../trig/'+moduleName+'.js');
let state={scene:'',step:1};
const item={querySelector:()=>null,setAttribute(){},hasChildNodes:()=>false};
const svg={dataset:{},setAttribute(){},querySelector:()=>item,clientWidth:840,clientHeight:535,viewBox:{baseVal:{width:528}}};
const el={parentElement:{querySelector:()=>svg},clientWidth:768};
const noop=()=>{};
global.cancelAnimationFrame=noop;
global.matchMedia=()=>({matches:true});
const demo=Demonstrations({
 root:{},$:()=>item,b:()=>item,btn:()=>'',set:noop,icon:()=>'',get:()=>state,replace:x=>{state=x},fresh:()=>({fn:'sin',a:'1/2'}),
 stop:noop,clearPrev:noop,title:noop,draw:noop,sync:noop,board:{close:noop,get:()=>[],load:noop},popup:{close:noop}
});
const ids=Scenes.list.map(({id,steps})=>[id,steps.length]).concat([['equations',6],['inverse',6],['compound',6]]);
assert.equal(ids.length,11);
let n=0;
for(const [id,length] of ids){
 demo.handle('scene-'+id);
 for(let i=1;i<=length;i++){
  assert.equal(state.scene,id);assert.equal(state.step,i);
  const a=state.ang.deg,t=state.beta.deg;
  const q={neg:-a,'pi-a':180-a,'pi+a':180+a,'tau-a':360-a,'tau+a':360+a,'half+a':90+a,'half-a':90-a,sum:a+t,diff:a-t,double:2*a,free:t}[state.link];
  state.q=q==null?null:Trig.fromDeg(q);
  const data=demo.draw(state);
  assert(data.title&&data.caption&&data.goal&&data.text&&data.note&&data.formula);
  Geometry.render(svg,state,data,'trial');
  NumberLine(el,state,data);
  assert.doesNotMatch(JSON.stringify(data)+item.innerHTML+(el.innerHTML||''),/NaN|undefined|Infinity|<script/);
  n++;
  if(i<length)demo.handle('nextStep');
 }
 demo.handle('backStep');assert.equal(state.step,length-1);
 demo.handle('nextStep');assert.equal(state.step,length);
}
console.log('Verified '+ids.length+' demonstrations and '+n+' steps');
