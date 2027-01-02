(()=>{
'use strict';
const T=Trig,G=Geometry;
const paths={
 back:'M15 5l-7 7 7 7',close:'M5 5l14 14M5 19 19 5',
 compass:'M12 2a10 10 0 1 0 .01 0M16 8l-2.6 5.4L8 16l2.6-5.4Z',
 slides:'M3 4h18M5 4v13h14V4M12 17v4M8 21h8M9 10l2 2 4-4',
 share:'M10 13.8a4.2 4.2 0 0 0 6.2.3l3.6-3.6a4.4 4.4 0 0 0-6.3-6.3l-2 2M14 10.2a4.2 4.2 0 0 0-6.2-.3l-3.6 3.6a4.4 4.4 0 0 0 6.3 6.3l2-2',
 full:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',exit:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
 magnet:'M6 3h4v11a2 2 0 0 0 4 0V3h5v11a7 7 0 0 1-14 0V3zM5 8h5m4 0h5',
 draw:'M15 5l4 4M4 16 16.5 3.5a2.83 2.83 0 0 1 4 4L8 20l-5 1Z',
 play:'M7 4.8Q7 3.5 8.3 4.3L20 11.2Q21 12 20 12.8L8.3 19.7Q7 20.5 7 19Z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',prev:'M5 5v14M19 5l-10 7 10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2.3 7',reverse:'M4 8a9 9 0 1 1 0 8M3 3v6h6M12 8v4l3 2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM12 9a3 3 0 1 0 .01 0',
 blind:'M2 2l20 20M6 6Q3 8 2 12q5.5 8.5 14 6M10 5q7-1 12 7l-3 4M10 10q-2 5 4 4',
 projections:'M3 3v18h18M4 20 18 6M4 6h2m4 0h2m4 0h2v2m0 4v2m0 4v2M18 4a2 2 0 1 0 .01 0',
 coord:'M5 4Q0 12 5 20m14-16q5 8 0 16M8 10l3 4m0-4-3 4m5 1-.7 2M14 10l2 4m1-4-2 5',
 tri:'M3 19h18L3 4ZM3 15h4v4',quarter:'M3 12h18M12 3v18M12 3a9 9 0 1 0 9 9A9 9 0 0 0 12 3M12 8q4 0 4 4',
 grid:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M9 3v18M15 3v18M3 9h18M3 15h18',
 marks:'M3 19h18M3 19 17 4M14 19a11 11 0 0 0-3.5-8M18 19v-2m-5-9 2 1',
 more:'M3 6h9m4 0h5M3 12h4m4 0h10M3 18h10m4 0h4M12 4h4v4h-4zM7 10h4v4H7zM13 16h4v4h-4z',
 down:'M6 9l6 6 6-6',undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 line:'M3 12h18M6 9v6M12 7v10M18 9v6',settings:'M4 12h.1M12 12h.1M20 12h.1',
 book:'M5 4h14v16H5zM3 8h4m-4 4h4m-4 4h4M10 9h5m-5 4h5',
 check:'M4 12l5 5L20 6'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'" '+(['pause','play'].includes(k)?'fill="currentColor"':'')+'/></svg>';
const btn=(key,name,k='',cls='',label='')=>`<button type="button" class="${cls}" data-do="${key}" aria-label="${name}" title="${name}">${k?icon(k):''}${label}</button>`;
const row=(key,name,k)=>`<button class="row" data-do="${key}" aria-pressed="false">${icon(k)}${name}<span aria-hidden="true" class="toggle"></span></button>`;
const opt=(values,current)=>Object.entries(values).map(([v,n])=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+n+'</option>').join('');
const funcs=['sin','cos','tg','ctg'],titles=['Синус','Косинус','Тангенс','Котангенс'];
const links={none:'Нет',free:'Независимый угол β',neg:'−α','pi-a':'π − α','pi+a':'π + α','tau-a':'2π − α','tau+a':'2π + α','half+a':'π/2 + α','half-a':'π/2 − α',sum:'α + β',diff:'α − β',double:'2α'};
const layers=['axisValues','x','y','tri','coord','quarter','marks','deg','rad','grid','unroll',...funcs];
const plus=(a,b,k=1)=>a.p!=null&&b.p!=null?T.parse((BigInt(a.p)*BigInt(b.q)+BigInt(k)*BigInt(b.p)*BigInt(a.q))+'π/'+(BigInt(a.q)*BigInt(b.q))):T.fromDeg(a.deg+k*b.deg,false);
function linked({link,ang:a,beta:b}){
 switch(link){
  case 'free':return b;
  case 'sum':return plus(a,b);
  case 'diff':return plus(a,b,-1);
  case 'double':return plus(a,a);
  case 'none':return null;
  default:return plus(T.fromDeg({neg:0,'pi-a':180,'pi+a':180,'half+a':90,'half-a':90,'tau-a':360,'tau+a':360}[link]),a,link.includes('+')?1:-1);
 }
}
function mini(i){
 
 return `<svg viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true">
 <circle cx="19" cy="19" r="15" opacity=".23"/><path d="M3 20H35M17 3V35" opacity=".53"/>
 <path d="M17 20 30 7M17 7h13v13" stroke-dasharray="2 3" opacity=".56"/>
 <path d="M17 20 30 7" opacity=".8"/><path d="${['M30 7V20','M17 20H30','M34 3V20','M17 4H33'][i]}" stroke-width="3.3"/>
 <circle cx="30" cy="7" r="2.7" fill="currentColor" stroke="none"/></svg>`;
}
const layerRows=[['axisValues','Значения на осях','line'],['projections','Проекции','projections'],['coord','Координаты точки','coord'],['tri','Треугольник','tri'],['quarter','Четверти','quarter'],['marks','Табличные углы','marks'],['grid','Сетка','grid']];
function frame(id){
 return `<header class="head"><div class="top">
 <div class="brand"><a href="https://bazis5.ru/math/#practice" aria-label="К тренажёрам" title="К тренажёрам">${icon('back')}</a><img width="44" height="44" src="trig/circle.svg" alt=""><h1>Тригонометрическая окружность</h1></div>
 <div class="mode">${btn('explore','Исследование','compass','','Исследование')}${btn('demo','Демонстрации','slides','','Демонстрации')}</div>
 ${btn('modes','Выбрать режим','compass','compact')}
 <div class="actions">${btn('share','Скопировать ссылку','share')}${btn('full','На весь экран','full','','<span>На весь экран</span>')}</div>
 </div></header>
 <div class="work">
 <section class="canvas sheet" aria-label="Чертёж">
 <div class="overlay"><div class="formula"></div><div class="turns"></div></div>
 <div class="plot">
 <svg class="graph" tabindex="0" role="application" aria-label="Угол на окружности" viewBox="-264 -264 528 528">${G.backdrop(id)}</svg>
 <div class="footerTip"></div>
 </div>
 <div class="tools">${btn('undo','Отменить сброс','undo')}${btn('magnet','Привязка к табличным углам','magnet')}${btn('draw','Рисование','draw')}${btn('full','Выйти из полного экрана','exit','fullExit')}</div>
 <div class="unroll" hidden></div>
 <div class="rail" tabindex="0" role="slider" aria-label="Угол за один оборот" aria-valuemin="0" aria-valuemax="360"><div class="marks"></div><div class="needle"></div></div>
 <div class="dock">
 <div class="cluster input"><label class="field"><span>α</span><input aria-label="Угол α" autocomplete="off" spellcheck="false" maxlength="80"><span class="message" hidden role="alert"></span></label>
 <div class="units">${btn('degUnit','Градусы','','','°')}${btn('radUnit','Радианы','','','рад')}</div></div>
 <div class="cluster transport">${btn('prev','Уменьшить угол на 1°','prev')}${btn('play','Воспроизвести','play','play')}${btn('next','Увеличить угол на 1°','next')}</div>
 <div class="cluster manage">${btn('direction','Сменить направление','reverse')}${btn('speed','Изменить скорость','','speed','1×')}${btn('reset','Сбросить','reset')}</div></div>
 <div class="demoDock" hidden></div>
 </section>
 <aside class="aside">
 <section class="sheet box funcs">
 <div class="title"><h2>Функции</h2>${btn('hide','Скрыть значения','eye')}</div>
 <div class="tiles">${funcs.map((key,i)=>`<div class="tilewrap" style="--c:${['#ca393d','#007d73','#7042bc','#a26009'][i]};--tint:${['#fff0ef','#e5f8f5','#f2edff','#fff5df'][i]}">${btn(key,titles[i],'','tile')}</div>`).join('')}</div>
 </section>
 <section class="sheet box layers">
 <div class="title"><h2>Слои</h2><div class="labels">${btn('deg','Подписи в градусах','','','°')}${btn('rad','Подписи в радианах','','','рад')}</div>${btn('fold','Свернуть слои','down','mobpanel')}</div>
 <div class="layerlist">${layerRows.map(r=>row(...r)).join('')}</div>
 <div class="more">${btn('options','Другие построения','more','','Другие построения')}</div>
 </section></aside>
 <aside class="sheet demonstration" hidden></aside>
 </div>
 <dialog class="popup"></dialog><div class="toast" role="status" hidden></div>`;
}
let serial=0;
const fresh=()=>({ang:T.fromDeg(30),beta:T.fromDeg(60),unit:'deg',layers:['rad','axisValues'],link:'none',sign:'',speed:1,dir:1,snap:true,hide:false,approx:[],trace:null,fn:'sin',a:'1/2',scene:'',step:1,locked:false});
function mount(root){
 const id='tc'+(++serial),$=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)],b=key=>$('[data-do="'+key+'"]');
 root.innerHTML=frame(id);
 const svg=$('.graph'),rail=$('.rail'),field=$('.field input'),popup=$('.popup'),panel=$('.aside');
 const params=new URLSearchParams(location.search);
 let s=fresh(),prev=null,play=false,drag=null,tm=0,demo=null,toastTimer,unitDraw,now=0,sceneUI;
 const toast=msg=>{clearTimeout(toastTimer);$('.toast').textContent=msg;$('.toast').hidden=false;toastTimer=setTimeout(()=>$('.toast').hidden=true,2400)};
 const board=globalThis.Board?.(root,svg,{icon,toast,onChange(){}});
 const has=k=>s.layers.includes(k),toggle=(k,v=!has(k))=>{s.layers=s.layers.filter(i=>i!==k);if(v)s.layers.push(k)};
 const pressed=(k,v)=>b(k)?.setAttribute('aria-pressed',String(!!v));
 const set=(el,text)=>{if(el._tc!==text){el._tc=text;el.innerHTML=text}};
 const title=(el,name)=>{el.title=name;el.setAttribute('aria-label',name)};
 function dialog(heading,html){
  sceneUI?.pause?.();
  popup.innerHTML='<div class="title"><h2>'+heading+'</h2>'+btn('close','Закрыть','close')+'</div>'+html;
  popup.showModal();
 }
 function options(){
  dialog('Другие построения',
    row('unroll','Развёртка','line')+
    '<label>Знаки<select data-pick="sign">'+opt({'':'Нет',sin:'sin α',cos:'cos α',tg:'tg α',ctg:'ctg α'},s.sign)+'</select></label><hr>'+
    '<label>Точка Q<select data-pick="link">'+opt(links,s.link)+'</select></label><label class="beta">Угол β<input aria-label="Угол β" size="9"></label>'+
    btn('trace','След точки P','','outline',s.trace==null?'Оставить след P':'Убрать след P')+
    '<hr><h2>Приближённые значения</h2><div class="accuracy">'+funcs.map(k=>btn('approx'+k,k,'','outline',k+' α')).join('')+'</div>');
  $('.beta input').value=T.edit(s.beta,s.unit);
  sync();
 }
 function sync(){
  const many=!!s.scene;
  root.classList.toggle('demo',many);
  root.classList.toggle('intro',!!globalThis.NumberCircleModel?.find(s.scene));
  panel.hidden=many;$('.demonstration').hidden=!many;
  if(!many){$(".dock").hidden=false;$(".demoDock").hidden=true;b("magnet").hidden=false}title(b("modes"),many?"Демонстрации":"Исследование");set(b("modes"),icon(many?"slides":"compass"));
  pressed('explore',!many);pressed('demo',many);pressed('magnet',s.snap);
  pressed('degUnit',s.unit==='deg');pressed('radUnit',s.unit==='rad');
  pressed('projections',has('x')&&has('y'));
  b('undo').hidden=!prev;
  set(b('hide'),icon(s.hide?'blind':'eye'));title(b('hide'),s.hide?'Показать значения':'Скрыть значения');
  b('direction').style.transform=s.dir===1?'scaleX(1)':'scaleX(-1)';
  title(b('direction'),s.dir>0?'Против часовой стрелки. Сменить направление':'По часовой стрелке. Сменить направление');
  b('speed').textContent=String(s.speed).replace('.',',')+'×';
  for(let k of layers)pressed(k,has(k));
  for(let k of funcs)pressed('approx'+k,s.approx.includes(k));
  if($('.beta'))$('.beta').hidden=!['free','sum','diff'].includes(s.link);
  if(unitDraw!==s.unit){
   unitDraw=s.unit;
   rail.querySelector('.marks').innerHTML=Array.from({length:73},(_,i)=>'<div class="tick '+(i%18===0?'major':i%3===0?'mid':'')+'" style="left:'+(i/72*100)+'%">'+(i%18===0?'<span>'+T.format(T.fromDeg(i*5),s.unit)+'</span>':'')+'</div>').join('');
  }
  for(const el of [field,b('prev'),b('next'),b('play'),b('direction'),b('speed'),b('magnet')])el.disabled=!!s.locked;
  rail.hidden=!!s.locked;
  draw();
 }
 function draw(){
  s.q=linked(s);
  demo=s.scene?sceneUI.draw(s):null;
  if(demo?.intro){$('.unroll').hidden=true;return}
  const {pos,turns,rest,quadrant}=T.split(s.ang),onEnd=pos===0&&s.ang.deg>0;
  G.render(svg,s,demo,id);
  const deg=T.format(s.ang),rad=T.format(s.ang,'rad');
  const join=n=>n.startsWith('≈')?' '+n:' = '+n;
  let formula='<i>α</i>'+join(deg);
  if(!s.hide&&rad.length<110&&deg.length<20)formula=rad.startsWith('≈')||!deg.startsWith('≈')?formula+join(rad):'<i>α</i>'+join(rad)+join(deg);
  if(!s.hide&&deg.length>=20&&s.unit==='rad')formula='<i>α</i>'+join(rad);
  if(has('coord')&&!s.hide&&!demo)formula=coords('P',s.ang);
  if(demo)formula=s.hide?'':demo.formula;
  set($('.formula'),'<span>'+formula+'</span>');
  const turnsLabel=turns?(turns>0?'+':'−')+Math.abs(turns)+' об. '+(rest>0?'+ ':'')+(rest?T.format(T.add(s.ang,-360*turns),s.unit):''):'';
  set($('.turns'),demo?'':turnsLabel);
  set($('.footerTip'),demo?'':s.q&&!s.hide?'<span class="math" style="color:#7142c0">'+coords('Q',s.q)+'</span>':s.sign?'Знаки '+s.sign+' α':has('tri')&&!quadrant?'На оси один из катетов равен нулю.':'');
  if(document.activeElement!==field){
    field.value=editField();
    field.style.fontSize=field.value.length>7?'14px':'';
    field.title=T.edit(s.ang,s.unit);
  }
  $('.needle').style.left=(onEnd?100:pos/3.6)+'%';
  rail.setAttribute('aria-valuenow',String(onEnd?360:pos));
  const readable=T.edit(s.ang,s.unit)+(s.unit==='deg'?'°':' рад');
  rail.setAttribute('aria-valuetext',readable);
  svg.setAttribute('aria-label',s.locked&&demo?demo.title+', '+demo.caption:'Угол '+readable+', '+(quadrant?quadrant+' четверть':'на оси')+'. Стрелки изменяют угол на 1°, с Shift на 15°.');
  if(!demo)funcs.forEach((k,i)=>{
   const val=T.value(s.ang,k,s.approx.includes(k));
   const active=has(k)&&!s.hide;
   const body=active?'<span class="result"><span>'+k+' <i>α</i></span>'+(val.startsWith('не')?'<small>'+val+'</small>':'<span>'+val+'</span>')+'</span>':mini(i)+'<span>'+k+' <i>α</i></span>';
   set(b(k),body);title(b(k),titles[i]+(active?' '+b(k).textContent:''));
   b(k).classList.toggle('small',active&&(val.startsWith('≈')||val.startsWith('не')));
  });
  renderLine();
 }
 function coords(name,a){
  const x=T.value(a,'cos'),y=T.value(a,'sin');
  return '<i>'+name+'</i>'+(x.startsWith('≈')||y.startsWith('≈')?' ≈ ':' = ')+'(<span style="color:#007d73">'+x.slice(2)+'</span>&#8239;; <span style="color:#ca393d">'+y.slice(2)+'</span>)';
 }
 function editField(){
  const v=T.edit(s.ang,s.unit);
  return (v.length>11?'≈'+Number((s.unit==='deg'?s.ang.deg:s.ang.deg*Math.PI/180).toPrecision(6)).toString().replace('.',',').replace('-','−'):v)+(s.unit==='deg'?'°':'');
 }
 function fail(msg){
  $('.message').textContent=msg;$('.message').hidden=false;
  clearTimeout(tm);tm=setTimeout(()=>$('.message').hidden=true,3300);
 }
 function commit(){
  if(field.value===field.dataset.was){draw();return}
  try{s.ang=T.parse(field.value,s.unit);$('.message').hidden=true}
  catch(e){fail(e.message)}
  draw();
 }
 field.onfocus=()=>{stop();field.dataset.was=field.value=T.edit(s.ang,s.unit);field.select()};
 field.onblur=commit;
 field.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();field.blur();svg.focus({preventScroll:true})}
  if(e.key==='Escape'){field.value=field.dataset.was;field.blur()}
 };
 function change(d){
  if(s.locked)return;
  stop();try{s.ang=T.add(s.ang,d)}catch(e){toast(e.message)}draw();
 }
 function stop(){
  sceneUI?.pause?.();play=false;cancelAnimationFrame(now);set(b('play'),icon('play'));title(b('play'),'Воспроизвести');
 }
 function start(){
  if(s.locked)return;
  play=true;set(b('play'),icon('pause'));title(b('play'),'Пауза');
  let last=performance.now();
  function frame(t){
   if(!play)return;
   const d=(t-last)/1000*30*s.dir*s.speed;last=t;
   if(Math.abs(s.ang.deg+d)>Number.MAX_SAFE_INTEGER){stop();return}
   s.ang=T.fromDeg(s.ang.deg+d,false);draw();
   now=requestAnimationFrame(frame);
  }
  now=requestAnimationFrame(frame);
 }
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 function moved(e){
  if(!drag||drag.id!==e.pointerId)return;
  const target=drag.target;
  let ang;
  if(target==='rail'){
    const r=rail.getBoundingClientRect();
    ang=drag.base+Math.max(0,Math.min(360,360*(e.clientX-r.left)/r.width));
    ang=Math.round(ang);
  }else{
    const {x,y}=point(e);
    if(target==='level'){s.a=Eq.drag(s.fn,x/200,-y/200);draw();return}
    if(Math.hypot(x,y)<27){drag.last=null;return}
    const a=Math.atan2(-y,x)*180/Math.PI;
    if(drag.last==null){drag.last=a;return}
    drag.raw+=T.delta(drag.last,a);drag.last=a;
    if(Math.abs(drag.raw)>Number.MAX_SAFE_INTEGER)return;
    ang=drag.raw;
  }
  drag.lock=s.snap?T.snap(ang,drag.lock):null;
  if(Math.abs(ang)>Number.MAX_SAFE_INTEGER)return;
  const val=T.fromDeg(drag.lock??ang,drag.lock!=null||target==='rail');
  if(target==='Q')s.beta=val;else s.ang=val;
  draw();
 }
 function begin(e){
  if(drag||e.button!==0||board?.active()&&e.currentTarget===svg)return;
  stop();
  if(document.activeElement===field)field.blur();
  const el=e.currentTarget,level=demo?.points&&s.scene!=='compound';
  if(!level&&s.locked)return;
  const {x,y}=point(e),a=Math.atan2(-y,x)*180/Math.PI;
  const target=el===rail?'rail':level?'level':s.link==='free'&&Math.hypot(x-G.pt(200,s.beta.deg)[0],y-G.pt(200,s.beta.deg)[1])<28?'Q':'P';
  const base=(target==='Q'?s.beta:s.ang).deg;
  const grab=Math.max(22,22/Math.abs(svg.getScreenCTM().a));
  const onHandle=Math.hypot(x-G.pt(200,base)[0],y-G.pt(200,base)[1])<=grab;
  if(el===svg&&!level&&Math.hypot(x,y)<27)return;
  el.setPointerCapture(e.pointerId);
  svg.classList.add('dragging');
  drag={id:e.pointerId,target,raw:base,last:onHandle?a:base,base:Math.floor(base/360)*360-(base>0&&base%360===0?360:0),lock:null};
  if(!onHandle||level||el===rail)moved(e);
 }
 for(const el of [svg,rail]){
  el.addEventListener('pointerdown',begin);el.addEventListener('pointermove',moved);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,e=>{if(drag?.id===e.pointerId){drag=null;svg.classList.remove('dragging')}});
 }
 function reset(){
  stop();
  prev={state:JSON.parse(JSON.stringify(s)),ink:board?.get()};
  if(s.scene){sceneUI.reset();return}
  s=fresh();board?.load([]);sync();
 }
 const fmtAngle=a=>a.p!=null?T.edit(a,'rad'):a.rad!=null?String(a.rad)+'rad':'~'+a.deg;
 const readAngle=v=>v.startsWith('~')?T.fromDeg(Number(v.slice(1)),false):T.parse(v,'rad');
 function link(){
  const url=new URL(location.href);
  url.search='';url.hash='';
  const q=url.searchParams;
  if(s.scene){q.set('scene',s.scene);q.set('step',s.step)}
  if(demo?.intro){
   q.set('progress',s.progress);
   if(s.scene==='number')q.set('t',T.edit(s.ang,'rad'));
   if(s.hide)q.set('hide','1');
   if(s.speed!==1)q.set('speed',s.speed);
   return url.href;
  }
  q.set('v','1');q.set('alpha',fmtAngle(s.ang));q.set('beta',fmtAngle(s.beta));
  for(const k of ['unit','link','sign','layers','approx','dir','speed','a','fn','trace'])if(s[k]!=null)q.set(k,String(s[k]));
  if(s.hide)q.set('hide','1');if(!s.snap)q.set('snap','0');
  return url.href;
 }
 function restore(){
  if(params.get('scene')&&!s.scene)return;
  if(globalThis.NumberCircleModel?.find(s.scene)){
   s.progress=NumberCircleModel.bound(Number(params.get('progress'))||0);
   if(s.scene==='number'&&params.has('t')){
    try{s.ang=NumberCircleModel.parse(params.get('t'))}catch{toast('Проверьте число t')}
   }
   if(['0.5','2'].includes(params.get('speed')))s.speed=Number(params.get('speed'));
   s.hide=params.get('hide')==='1';
   return;
  }
  if(params.get('v')!=='1'){
   if(s.scene&&params.has('fn')&&['sin','cos','tg'].includes(params.get('fn')))s.fn=params.get('fn');
   if(s.scene&&params.has('a')&&Eq.parse(params.get('a'))!=null)s.a=params.get('a');
   return;
  }
  try{
   for(let k of ['alpha','beta'])if(params.has(k))s[k==='alpha'?'ang':'beta']=readAngle(params.get(k));
   for(const [k,allowed] of Object.entries({link:Object.keys(links),sign:funcs,unit:['rad','deg'],fn:funcs.slice(0,3)}))if(allowed.includes(params.get(k)))s[k]=params.get(k);
   for(const k of ['layers','approx'])if(params.has(k))s[k]=params.get(k).split(',').filter(x=>(k==='layers'?layers:funcs).includes(x));
   if(params.get('dir')==='-1')s.dir=-1;
   if(['0.5','2'].includes(params.get('speed')))s.speed=Number(params.get('speed'));
   if(params.has('trace')&&Number.isFinite(+params.get('trace')))s.trace=+params.get('trace')%360;
   if(params.has('a')&&globalThis.Eq?.parse(params.get('a'))!=null)s.a=params.get('a');
   s.snap=params.get('snap')!=='0';s.hide=params.get('hide')==='1';
  }catch{toast('Параметры угла не распознаны')}
 }
 async function share(){
  const url=link();
  try{await navigator.clipboard.writeText(url);toast('Ссылка скопирована')}
  catch{dialog('Ссылка на построение','<input readonly aria-label="Ссылка на построение" style="width:100%">');$('.popup input').value=url;$('.popup input').select()}
 }
 async function fullscreen(){
  if(root.classList.contains('full')){
   root.classList.remove('full');
   if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
  }else{
   root.classList.add('full');
   try{await root.requestFullscreen()}catch{}
  }
 }
 document.addEventListener('fullscreenchange',()=>root.classList.toggle('full',document.fullscreenElement===root));
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!root.isConnected||e.altKey||e.ctrlKey||e.metaKey||popup.open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable)return;
  if(document.querySelectorAll('.tc').length>1&&!root.contains(e.target))return;
  if(e.key==='Escape'&&root.classList.contains('full'))fullscreen();
  if(e.key.startsWith('Arrow')&&!s.locked){e.preventDefault();change((e.shiftKey?15:1)*(['ArrowRight','ArrowUp'].includes(e.key)?1:-1))}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 $('.brand a').onclick=e=>{if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){e.preventDefault();history.back()}};
 popup.onclick=e=>{if(e.target===popup&&e.target.getBoundingClientRect().top>e.clientY)popup.close()};
 root.addEventListener('change',e=>{
  if(e.target.dataset.pick){s[e.target.dataset.pick]=e.target.value;sync()}
  if(e.target.closest('.beta')){try{s.beta=T.parse(e.target.value,s.unit)}catch(error){e.target.value=T.edit(s.beta,s.unit);e.target.reportValidity();toast(error.message)}draw()}
 });
 root.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]');if(!el)return;
  const k=el.dataset.do;
  if(layers.includes(k)){toggle(k);sync();return}
  if(k.startsWith('approx')){
   const f=k.slice(6);s.approx=s.approx.includes(f)?s.approx.filter(u=>u!==f):[...s.approx,f];sync();return;
  }
  switch(k){
   case 'close':popup.close();return;
   case 'options':options();return;
   case 'projections':{const v=!(has('x')&&has('y'));toggle('x',v);toggle('y',v);if(!v){toggle('sin',false);toggle('cos',false)}break}
   case 'trace':s.trace=s.trace==null?T.split(s.ang).pos:null;popup.close();break;
   case 'degUnit':case 'radUnit':s.unit=k.slice(0,3);break;
   case 'share':share();return;
   case 'full':fullscreen();return;
   case 'play':play?stop():start();return;
   case 'prev':case 'next':change(k==='prev'?-1:1);return;
   case 'direction':s.dir*=-1;break;
   case 'speed':s.speed=({1:2,2:.5,.5:1})[s.speed];break;
   case 'draw':board?.toggle();break;
   case 'magnet':s.snap=!s.snap;break;
   case 'hide':s.hide=!s.hide;break;
   case 'reset':reset();return;
   case 'undo':if(prev){stop();s=prev.state;board?.load(prev.ink);prev=null;sceneUI?.refresh()}break;
   case 'fold':$('.layers').classList.toggle('folded');title(el,$('.layers').classList.contains('folded')?'Показать слои':'Свернуть слои');break;
   case 'modes':dialog('Режим',btn('goExplore','Исследование','compass','row','Исследование')+btn('goDemo','Демонстрации','slides','row','Демонстрации'));return;
   default:sceneUI?.handle(k);return;
  }
  sync();
 });
 function renderLine(){globalThis.NumberLine?.($('.unroll'),s,demo)}
 new ResizeObserver(()=>{if(!$(".unroll").hidden)renderLine()}).observe(svg);
 // Demonstrations are loaded only in the complete build.
 if(globalThis.Demonstrations){
   sceneUI=Demonstrations({id,root,$,b,btn,icon,dialog,toast,set,stop,sync,draw,board,params,popup,opt,title,field,linked,
    get:()=>s,replace:x=>{s=x},fresh,clearPrev:()=>prev=null});
   sceneUI.init();
 }else{$('.mode').hidden=true;$('.compact').hidden=true}
 restore();sync();
 return {state:()=>JSON.parse(JSON.stringify(s)),link,reset,stop};
}
globalThis.TrigCircle={mount};
document.querySelectorAll('.tc').forEach(el=>{el.circle=mount(el)});
})();
