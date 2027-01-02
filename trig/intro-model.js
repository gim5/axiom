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
  ['number','Число и точка',['π/2','-π/2','0','π','2π']],
  ['basic','Основные точки',['π/2','π','3π/2','2π','7π/2','9π','-3π/2']],
  ['divide','Деление первой четверти',['Пополам','На три части']],
  ['repeat','Отложение дуг',['-5π/4','7π/6','5π/3']],
  ['eighths','Первый макет',['От 0 до 2π','От 0 до −2π']],
  ['twelfths','Второй макет',['От 0 до 2π','От 0 до −2π']],
  ['integers','Целые числа',['1','2','3','4','5','6','-7']],
  ['names','Имена одной точки',['π/4','5π/6','-π/4']],
  ['large','Большие числа',['19π/4','-37π/6','20']],
  ['axes','Окружность и оси',['A','B','C','D'],2],
  ['radius','Уравнение окружности',['I','II','III','IV'],3],
  ['diagonals','Первый макет. Координаты',['π/4','3π/4','5π/4','7π/4'],4],
  ['thirds','Второй макет. Координаты',['π/6','π/3','2π/3','5π/6','7π/6','4π/3','5π/3','11π/6'],4],
  ['cycles','Координаты после оборотов',['45π/4','-37π/3','45π','-18π'],3],
  ['sections','Задана одна координата',['y = 1/2','x = −√2/2'],3],
  ['arcs','От прямой к дуге',['y > 1/2','y < 1/2','x > −√2/2','x < −√2/2'],4]
 ].map(([id,title,choices,parts])=>({id,title,choices,n:choices.length,parts,section:parts?12:11}));
 const bounds=[[30,150],[-210,30],[-135,135],[135,225]];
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
 function steps(s){
  const i=s.step-1;
  switch(s.scene){
   case 'basic':return [1,2,3,4,7,18,3][i];
   case 'divide':return i+2;
   case 'repeat':return [5,7,10][i];
   case 'eighths':return 8;
   case 'twelfths':return 12;
   case 'integers':return s.step;
   case 'names':return 6;
   case 'large':return [3,4,4][i];
   default:return find(s.scene)?.parts||0;
  }
 }
 function duration(s){
  if(find(s.scene)?.section===12)return steps(s)*1800;
  if(steps(s))return Math.min(15000,Math.max(2600,steps(s)*(s.scene==='large'?1900:1150)));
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
 globalThis.NumberCircleModel={list,find,bounds,tau,bound,ease,parse,init,distance,steps,duration,bend};
})();
