/* § 11. A lap is 400 metres on the track, 2π units on the number circle.
   The sign describes direction. Elapsed distance is always nonnegative. */
(()=>{
 'use strict';
 const tau=2*Math.PI;
 const list=[
  ['track','Беговая дорожка',[200,400,800,1500,42195]],
  ['sense','Направление движения',[100,-100,0]],
  ['unit','Единичная окружность',['Стадион','Окружность','Радиус 1']],
  ['length','Длина окружности',[1,2,4]],
  ['number','Число и точка',['π/2','-π/2','0','π','2π']]
 ].map(([id,title,choices])=>({id,title,choices,n:choices.length}));
 const find=id=>list.find(x=>x.id===id);
 const bound=x=>Math.max(0,Math.min(1,x));
 const ease=t=>t*t*(3-2*t);
 function parse(t){
  if(!t.trim()||t.length>18||/°|град|deg|rad|рад/i.test(t))throw Error();
  const a=Trig.parse(t,'rad');
  if(Math.abs(a.deg)>36000||a.p!=null&&(a.p.length>7||a.q.length>6))throw Error();
  return a;
 }
 function init(s){
  const value=find(s.scene).choices[s.step-1];
  s.progress=0;
  if(s.scene==='number')s.ang=parse(value);
  s.locked=true;s.layers=[];s.unit='rad';
 }
 function distance(s,p){
  const goal=find(s.scene).choices[s.step-1];
  if(goal!==42195)return goal*p;
  // One lap at normal pace, 104 accelerated laps, then the remaining 195 m.
  // Never interpolate around the circle using the shortest arc.
  if(p<.25)return 400*(p/.25);
  if(p<.75)return 400+41600*ease((p-.25)*2);
  return 42000+195*((p-.75)*4);
 }
 function duration(s){
  if(s.scene==='track')return [2900,4400,6400,8700,15200][s.step-1];
  if(s.scene==='sense')return s.step===3?0:2800;
  if(s.scene==='unit')return s.step===1?3600:s.step===2?2600:4300;
  if(s.scene==='length')return 3500;
  return s.ang.deg===0?0:Math.min(12500,1900+Math.abs(s.ang.deg)*9);
 }
 // Unbend an arc of span a to a segment. Normalised arc length u
 // runs from −1/2 to 1/2. Tangent angle varies linearly with u.
 function bend(a,u,p){
  const k=1-p;
  if(!k)return [a*u,0];
  const t=a*k*u;
  return [Math.sin(t)/k,2*Math.sin(t/2)**2/k];
 }
 globalThis.NumberCircleModel={list,find,tau,bound,ease,parse,init,distance,duration,bend};
})();
