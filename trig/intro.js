/* Number circle, § 11. The stadium stays in its own static SVG layer.
   All five scenes use the same timeline and the board's existing ink layer. */
(()=>{
'use strict';
const M=NumberCircleModel,T=Trig,G=Geometry;
const {tau,bound,ease}=M, {pt,dot,line}=G;
const ink='#141629', blue='#215ee6', violet='#723dc2';
const label=(x,y,name,color=ink,size=27,italic=true)=>
 '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" dominant-baseline="central" style="font-size:'+size+'px;font-style:'+(italic?'italic':'normal')+'">'+name+'</text>';
const ring=(r=200,c='black',w=2.8)=>'<circle r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
const group=(children,attr)=>'<g '+attr+'>'+children+'</g>';
const fade=(children,p)=>group(children,'opacity="'+bound(p)+'"');
const path=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-linecap="round" stroke-width="'+w+'"/>';
const trace=(r,a,c,w)=>Math.abs(a)>=360?ring(r,c,w):a?path(G.arc(r,0,a),c,w):'';
const arrow=(r,a,sign,c)=>group('<path d="M0 -10 L7 6 L0 3 L-7 6 Z" fill="'+c+'"/>',
 'transform="translate('+pt(r,a)+') rotate('+(-a+(sign<0?180:0))+')"');
const letters=(r)=>[...'ABCD'].map((l,i)=>label(...pt(r,90*i),l)).join('');
const pin=(x,y,c)=>dot(x,y,17,c,'opacity=".14"')+dot(x,y,9,c,'stroke="white" stroke-width="3"');
const diameters=(r)=>line(-r,0,r,0,'#939ab1',1.8)+line(0,-r,0,r,'#939ab1',1.8)+
 dot(0,0,4,ink)+label(-17,19,'O',ink,23);
const anchors=(r)=>[0,90,180,270].map(a=>dot(...pt(r,a),4,ink)).join('');
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
const pi2=frac('π',2);
const fmt=x=>String(x).replace('-','−').replace('.',',');
const metres=x=>Math.abs(x).toLocaleString('ru-RU')+' м';
const tLabel=a=>T.format(a,'rad');
const unitNotes=[
 'Проследим путь за один круг. Длина дорожки равна 400 м.',
 'Оставим только траекторию бегуна. Её форма сохраняется при изменении масштаба.',
 'Примем радиус за единицу длины. Окружность радиуса 1 называют единичной.'
];
const notes={
 track:'Полные круги возвращают бегуна в точку A. По остатку пути определяем положение финиша.',
 sense:'От точки A положительное направление идёт против часовой стрелки, отрицательное – по часовой стрелке.',
 unit:'Радиус единичной окружности равен 1. Начальная точка A – правый конец горизонтального диаметра.',
 length:'При R = 1 длина окружности равна 2π, половины – π, четверти – '+pi2+'.',
 number:'Каждому действительному числу <i>t</i> ставим в соответствие точку <i>M(t)</i> единичной окружности. От A проходим путь длины |<i>t</i>| в направлении, заданном знаком числа. При <i>t</i> = 0 остаёмся в A. Так получаем числовую окружность.'
};
function track(s,p,id){
 const signed=M.distance(s,p), d=Math.abs(signed), sign=s.step===2&&s.scene==='sense'?-1:1;
 const laps=Math.floor(d/400),rest=d-laps*400,deg=sign*rest*.9;
 const end=p===1,marathon=s.scene==='track'&&s.step===5;
 const [x,y]=pt(165,deg),c=sign>0?'#ffe177':'#a0f4ff';
 const sprint=marathon&&p>.25&&p<.75;
 // At high speed display a lap counter rather than strobing the runner.
 const travel=rest===0&&d>0?360*sign:deg;
 let g=letters(233);
 if(sprint){
  g+=ring(165,c,5)+dot(0,0,73,'#133b43','opacity=".94"')+
   '<text x="0" y="-10" text-anchor="middle" dominant-baseline="central" style="stroke:none;fill:white;font:650 46px Inter">'+laps+'</text>'+
   '<text x="0" y="31" text-anchor="middle" style="stroke:none;fill:white;font:600 16px Inter">полных кругов</text>';
 }else{
  g+=trace(165,travel,'#8e3f24',10)+trace(165,travel,c,6);
  if(s.scene==='track'||s.step!==3)g+=path(G.arc(124,sign*10,sign*40),'white',3)+arrow(124,sign*40,sign,'white');
  if(end&&marathon){
   g+=line(x,y,-212,-46,ink,1.8)+label(-224,-54,'M',blue)+pin(x,y,blue);
  }else{
   g+=group(TrigStadium.runner(id,p===0||end ? .22 : (d/12)%1),
    'transform="translate('+x+' '+y+') rotate('+(-deg+(sign<0?180:0))+')"');
  }
 }
 const read=Math.floor(d);
 return {g,read,laps,rest:Math.floor(rest),sprint};
}
function unit(s,p){
 const stage=s.step===1?0:s.step===2?ease(p):ease(bound(2*p));
 const radial=s.step===3?ease(bound(2*p-1)):0,r=165+35*stage;
 let g=letters(233);
 if(s.step===1)g+=trace(165,360*p,'#943d28',9)+trace(165,360*p,'#ffec92',5)+pin(...pt(165,360*p),blue);
 if(stage)g+=fade(ring(r)+anchors(r)+diameters(r),stage);
 if(radial)g+=line(0,0,r*radial,0,blue,4)+pin(r*radial,0,blue)+
  (s.hide?'':fade(label(95,-23,'R = 1',blue),radial*3-2));
 return {g,field:1-stage};
}
function length(s,p){
 const n=[1,2,4][s.step-1],a=tau/n,r=[76,116,145][s.step-1],cy=-65;
 const bend=ease(p);
 // Source and unfolded copy share the same scale. The copy starts
 // exactly on the source, then moves below the circle as it straightens.
 const move=cy+(184-cy)*bend,rot=(n===1?90:-90-180/n)*(1-bend);
 const curve=u=>{
  const [x,y]=M.bend(a,u,bend);
  return [r*x,r*(1-bend-y)];
 };
 let g=group(ring(r)+diameters(r)+anchors(r)+trace(r,360/n,'#a4befb',6)+
  label(r+21,0,'A')+label(0,-r-20,'B')+label(-r-21,0,'C')+label(0,r+23,'D')+
  (s.hide?'':label(r*.5,-16,'1',ink,22,false)),'transform="translate(0 '+cy+')"');
 const marks=4/n;
 let copy=path('M'+Array.from({length:101},(_,i)=>curve(i/100-.5)).join(' L'),blue,6);
 for(let i=0;i<=marks;i++)copy+=dot(...curve(i/marks-.5),6,blue,'stroke="white" stroke-width="2"');
 g+=group(copy,'transform="translate(0 '+move+') rotate('+rot+')"');
 if(bend>.72){
  let ticks='';
  for(let i=0;i<=marks;i++)ticks+=label(r*a*(i/marks-.5),216,'ABCDA'[i],blue,24);
  if(!s.hide){
   const value=n===1?'2π':n===2?'π':'';
   ticks+=n===4?label(0,127,'π',blue,23,false)+line(-11,142,11,142,blue,1.5)+label(0,157,'2',blue,23,false):
    label(0,149,value,blue,28,false);
  }
  g+=fade(ticks,(bend-.72)/.28);
 }
 return {g};
}
function number(s,p){
 const full=s.ang.deg*p, sign=Math.sign(full),c=sign<0?violet:blue;
 const deg=full%360||sign*360, [x,y]=pt(200,deg);
 const near=Math.abs(deg-90*Math.round(deg/90))<11;
 let g=ring()+diameters(200)+letters(231)+anchors(200);
 for(let i=0;i<4;i++)g+=label(...pt(106,45+i*90),['I','II','III','IV'][i],'#79839f',23,false);
 g+=trace(200,deg,c,6);
 if(Math.abs(deg)>12)g+=arrow(200,deg-sign*8,sign,c);
 g+=group(pin(x,y,c)+dot(x,y,24,'transparent'),'data-handle="M"');
 if(!near)g+=label(...pt(232,deg),'M',c);
 else g+=label(...pt(165,deg+(sign||1)*8),'M',c);
 return {g};
}
const descriptions={
 track:'Бегун стартует из A против часовой стрелки. Длина дорожки – 400 м.',
 sense:'Изменим направление, сохранив длину пути. Отсчёт начинаем в A.',
 length:'Развернём выделенную дугу в отрезок той же длины.',
 number:'Знак числа задаёт направление, а модуль – длину пути от точки A.'
};
const finish=['Половина круга. Финиш в точке C.','Один круг. Бегун вернулся в A.','Два круга. Финиш снова в A.','Финиш в точке D.','Финиш в точке M, за 5 м до C.'];
const choiceTitle={track:'Дистанция',sense:'Движение от точки A',unit:'Построение',length:'Развернуть',number:'Число t'};
function choices(def,btn){
 return def.choices.map((v,i)=>{
  let name=v,html=v;
  if(def.id==='track')name=html=metres(v);
  if(def.id==='sense')name=html=['Против часовой стрелки','По часовой стрелке','Остаться в A'][i];
  if(def.id==='length')name=html=['Вся окружность','Половина','Четверть'][i];
  if(def.id==='number')html=tLabel(M.parse(v));
  return btn('pick-'+(i+1),name,'','outline',html);
 }).join('');
}
function Intro(api,go){
 const {$,b,btn,set,title,get,dialog,icon,board,id}=api;
 const svg=$('.graph'),aside=$('.demonstration'),dock=$('.demoDock');
 const stage=document.createElementNS(svg.namespaceURI,'g');
 stage.setAttribute('data-intro','');
 svg.insertBefore(stage,svg.querySelector('[data-ink]'));
 stage.innerHTML='<g data-field></g><g data-motion></g>';
 const field=stage.firstElementChild, motion=stage.lastElementChild;
 let frame=0,playing=false,drag=null,screen='',cachedChoice='';
 function fill(s,def){
  const n=M.list.indexOf(def)+1,k=s.scene;
  if(!field.hasChildNodes()&&['track','sense','unit'].includes(k))field.innerHTML=TrigStadium.field(id);
  aside.innerHTML='<div class="selectDemo">'+btn('list','Выбрать демонстрацию','layers','choose','<span>Числовая окружность</span>'+icon('down'))+'</div>'+
   '<div class="introBody"><div class="stepcount">§ 11 &nbsp; / &nbsp; '+n+' из 5</div><h2 class="caption">'+def.title+'</h2>'+
   '<p class="introText"></p><h3>'+choiceTitle[k]+'</h3>'+
   '<div class="introOptions '+k+'">'+choices(def,btn)+'</div>'+
   (k==='number'?'<form class="introInput"><label>t = <input aria-label="Число t" maxlength="18" spellcheck="false"></label><button class="outline" type="submit">Показать</button></form><p class="numError" role="alert" hidden></p>':'')+
   '<div class="insight" aria-live="polite"></div></div>'+
   '<div class="lessonButtons">'+btn('formula','Скрыть формулу','eye','row','Скрыть формулу')+
   btn('note','В тетрадь','book','row','В тетрадь')+
   '<div class="navigate">'+btn('introPrev','Предыдущая демонстрация','back','outline','Назад')+
   (n===5?btn('list','Все демонстрации','','primary','К темам'):btn('introNext','Следующая демонстрация','','primary','Далее'+icon('back')))+'</div></div>';
  b('introPrev').disabled=n===1;
  dock.hidden=false;
  dock.innerHTML=btn('introStart','В начало','prev')+btn('introPlay','Воспроизвести','play','play')+
   '<input class="timeline" type="range" min="0" max="10000" value="0" aria-label="Ход демонстрации">'+
   btn('introEnd','К результату','next')+btn('introSpeed','Изменить скорость','','outline','1×');
  $('.timeline').oninput=e=>{pause();s.progress=e.target.valueAsNumber/10000;paint(s)};
  if(k==='number'){
   const input=$('.introInput input');
   const error=$('.numError');
   input.oninput=()=>{error.hidden=true};
   input.onfocus=()=>{pause();input.select()};
   $('.introInput').onsubmit=e=>{
    e.preventDefault();
    try{s.ang=M.parse(input.value);error.hidden=true;input.blur();run(true)}
    catch{error.textContent='Введите число от −200π до 200π, например −π/2';error.hidden=false;input.focus()}
   };
  }
  aside.scrollTop=0;cachedChoice='';
 }
 function paint(s){
  const k=s.scene,i=s.step-1,p=s.progress,done=p===1,def=M.find(k);
  let result,formula='',insight='',caption=descriptions[k],readable=def.title;
  if(k==='track'||k==='sense'){
   result=track(s,p,id);
   const {read,laps,rest,sprint}=result;
   if(k==='track'){
    formula='<span class="raceRead">'+metres(read)+'</span><span class="laps">Полных кругов <b>'+laps+'</b></span>';
    insight=done?finish[i]:sprint?'Ускоренный показ полных кругов':p>0?'С начала круга пройдено '+metres(rest):'';
    if(done&&laps>1)insight='<div class="decomp">'+metres(read)+' = '+laps+' · 400 м'+(rest?' + '+metres(rest):'')+'</div>'+insight;
    readable+=', пройдено '+metres(read)+', полных кругов '+laps;
   }else{
    formula=['+100 м','−100 м','0 м'][i];
    insight=['Положительное направление. Финиш в B.','Отрицательное направление. Финиш в D.','Нулевой путь. Бегун остаётся в A.'][i];
    if(!done&&i!==2)insight=insight.split('.')[0]+'.';
    readable+=', '+def.choices[i]+' м';
   }
  }else if(k==='unit'){
   result=unit(s,p);caption=unitNotes[i];
   formula=['L = 400 м','L = 2πR','R = 1'][i];
   insight=i===2&&done?'A – начало отсчёта.':'';
  }else if(k==='length'){
   result=length(s,p);formula=['L = 2π · 1 = 2π',frac('2π',2)+' = π',frac('2π',4)+' = '+pi2][i];
   insight=['Точки A, B, C и D делят окружность на четыре равные дуги.','Дуга ABC составляет половину окружности.','Дуги AB, BC, CD и DA образуют четыре четверти. Граничные точки к четвертям не относят.'][i];
  }else{
   result=number(s,p);
   const t=tLabel(s.ang),pos=T.split(s.ang).pos,at=s.ang.p!=null&&pos%90===0?'ABCD'[pos/90]:null;
   formula='<i>t</i> '+(t.startsWith('≈')?'':'= ')+t;
   if(!done&&s.ang.deg)formula+='<span class="laps">'+(s.ang.deg>0?'Против часовой стрелки':'По часовой стрелке')+'</span>';
   if(done&&at&&!t.startsWith('≈'))formula+=' &nbsp; M('+t+') = '+at;
   insight=!s.ang.deg?'Начальная точка A соответствует нулю.':done?'Каждому числу соответствует ровно одна точка. Так получаем числовую окружность.':'Перемещайте точку M или задайте число t.';
   readable+=', t = '+T.edit(s.ang,'rad')+(done&&at?', точка '+at:'');
   const input=$('.introInput input');
   if(document.activeElement!==input)input.value=T.edit(s.ang,'rad');
  }
  field.setAttribute('opacity',result.field??1);
  field.style.display=k==='track'||k==='sense'||k==='unit'?'':'none';
  set(motion,result.g);
  set($('.formula'),s.hide?'':'<span>'+formula+'</span>');
  set($('.introText'),caption);
  const insightBox=$('.insight');
  insightBox.setAttribute('aria-live',playing?'off':'polite');
  set(insightBox,s.hide?'':insight);
  svg.setAttribute('aria-label',readable);
  $('.timeline').value=Math.round(p*10000);
  $('.timeline').setAttribute('aria-valuetext',Math.round(p*100)+' %');
  const fixed=!M.duration(s);
  $('.timeline').disabled=fixed;
  for(const key of ['introPlay','introStart','introEnd','introSpeed'])b(key).disabled=fixed;
  const action=playing?'Пауза':done?'Повторить':'Воспроизвести';
  set(b('introPlay'),icon(playing?'pause':done?'reset':'play'));title(b('introPlay'),action);
  set(b('introSpeed'),fmt(s.speed)+'×');
  const eye=(s.hide?'Показать ':'Скрыть ')+(k==='track'?'расстояние':'формулу');
  set(b('formula'),icon(s.hide?'blind':'eye')+eye);title(b('formula'),eye);
  const choice=k==='number'?T.edit(s.ang,'rad'):s.step;
  if(cachedChoice!==choice){
   cachedChoice=choice;
   def.choices.forEach((v,j)=>b('pick-'+(j+1)).setAttribute('aria-pressed',String(k==='number'?T.edit(M.parse(v),'rad')===choice:i===j)));
  }
 }
 function pause(){
  cancelAnimationFrame(frame);
  if(playing){playing=false;paint(get())}
 }
 function run(restart=false){
  const s=get(),duration=M.duration(s);
  pause();
  if(restart||s.progress===1)s.progress=0;
  if(!duration||matchMedia('(prefers-reduced-motion: reduce)').matches){
   s.progress=1;paint(s);return;
  }
  playing=true;paint(s);
  let previous=performance.now();
  function tick(now){
   if(!playing||get()!==s)return;
   s.progress=bound(s.progress+Math.max(0,now-previous)*s.speed/duration);
   previous=now;
   playing=s.progress<1;
   paint(s);
   if(playing)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function handle(k){
  const s=get(),def=M.find(s.scene);
  if(!def)return false;
  if(k.startsWith('pick-')){
   pause();
   if(s.scene==='number')$('.numError').hidden=true;
   s.step=+k.slice(5);
   M.init(s);
   run(true);return true;
  }
  switch(k){
   case 'introPlay':playing?pause():run();break;
   case 'introSpeed':s.speed=({1:2,2:.5,.5:1})[s.speed];paint(s);break;
   case 'introStart':case 'introEnd':pause();s.progress=k==='introStart'?0:1;paint(s);break;
   case 'introPrev':case 'introNext':{
    const next=M.list[M.list.indexOf(def)+(k==='introNext'?1:-1)];
    if(next)go(next.id);
    break;
   }
   case 'formula':s.hide=!s.hide;paint(s);break;
   case 'note':pause();dialog('В тетрадь','<div class="notebook">'+icon('check')+'<div>'+notes[s.scene]+'</div></div>');break;
   default:return false;
  }
  return true;
 }
 function pointer(e){
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return Math.hypot(x,y)<35?null:Math.atan2(-y,x)*180/Math.PI;
 }
 svg.addEventListener('pointerdown',e=>{
  if(get().scene!=='number'||board.active()||e.button!==0||drag)return;
  const a=pointer(e);if(a===null)return;
  pause();svg.setPointerCapture(e.pointerId);
  const s=get();
  drag={id:e.pointerId,raw:s.ang.deg*s.progress,last:s.ang.deg*s.progress};
  pointAt(a);
 });
 function pointAt(a){
  const s=get();
  if(a==null||drag.last==null){drag.last=a;return}
  drag.raw=Math.max(-36000,Math.min(36000,drag.raw+T.delta(drag.last,a)));
  drag.last=a;
  const snap=drag.lock=T.snap(drag.raw,drag.lock);
  s.ang=snap==null?T.parse(String(Math.round(drag.raw*Math.PI/180*1000)/1000),'rad'):T.fromDeg(snap);
  s.progress=1;paint(s);
 }
 svg.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)pointAt(pointer(e))});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(e.pointerId===drag?.id)drag=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {
  handle,pause,
  leave(){pause();screen='';drag=null},
  render(s){
   if(screen!==s.scene){
    screen=s.scene;fill(s,M.find(s.scene));
   }
   if(!M.duration(s))s.progress=1;
   paint(s);
   return {intro:true};
  }
 };
}
globalThis.NumberCircleIntro=Intro;
})();
