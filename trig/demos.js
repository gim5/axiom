/* Each instance retains its own construction, strokes and step history. */
(()=>{
'use strict';
const introModel=globalThis.NumberCircleModel;
const catalog=[...(introModel?.list||[]),...Scenes.list.map(({id,title,steps})=>({id,title,n:steps.length,steps})),
 ...['inverse','equations','compound'].map(id=>({id,title:Eq.build(id,1).title,n:6}))];
const find=id=>catalog.find(c=>c.id===id);
const clone=o=>JSON.parse(JSON.stringify(o));
const T=Trig;
function Demonstrations(api){
 const {root,$,b,btn,icon,dialog,toast,set,stop,sync,draw,board,params,popup,opt,title,get,replace,fresh,clearPrev}=api;
 const aside=$('.demonstration'), dock=$('.demoDock');
 const history=new Map(), firstChoice=introModel?'track':'radian';
 const intro=globalThis.NumberCircleIntro?.(api,go);
 let last='',animation=0,progress=1,sceneTag='';
 const key=(id,step)=>id+'-'+step;
 const fallback=()=>({s:fresh(),ink:[]});
 const current=()=>({s:clone(get()),ink:board.get()});
 const store=()=>{let s=get();if(s.scene)last=s.scene;history.set(key(s.scene,s.step),current());history.set(s.scene,current())};
 function preset(scene,step){
  const sceneDef=find(scene),p=sceneDef.steps?.[step-1].preset||{locked:true};
  const s=fresh();
  s.scene=scene;s.step=step;
  s.ang=p.deg==='1rad'?T.parse('1rad'):T.fromDeg(p.deg??30);
  s.beta=T.fromDeg(p.beta??60);s.layers=[...(p.layers||[])];
  s.unit=p.unit||'deg';s.locked=!!p.locked;s.link=p.link||'none';
  if(scene==='inverse'){s.fn='cos';s.a='-1/2'}
  if(introModel?.find(scene))introModel.init(s);
  return s;
 }
 function go(scene='',number=null,reset=false,init=false){
  stop();cancelAnimationFrame(animation);progress=1;
  const old=get(),id=find(scene)?.id||'';
  if(introModel?.find(old.scene))intro.leave();
  if(!init&&!reset){store();clearPrev()}
  let entry;
  if(!id)entry=history.get('')||fallback();
  else if(number==null&&history.has(id))entry=history.get(id);
  else{
   const step=Math.max(1,Math.min(find(id).n,Math.trunc(+number)||1));
   const previous=history.get(key(id,step));
   entry=(!reset&&previous)?clone(previous):{s:preset(id,step),ink:[]};
   if(old.scene===id&&!reset&&!init){
    entry.s.fn=old.fn;entry.s.a=old.a;
    if(!previous&&['addition','double','reduction','symmetry'].includes(id)){
      entry.s.ang=old.ang;entry.s.beta=old.beta;
    }
   }
  }
  if(introModel?.find(id)&&old.scene===id&&!init){
   entry.s.speed=old.speed;entry.s.hide=old.hide;
  }
  board.close();board.load(entry.ink);replace(clone(entry.s));sceneTag='';
  if(init)return;
  sync();
  if(id==='radian'&&get().step===2)animate();
 }
 function animate(){
  cancelAnimationFrame(animation);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){progress=1;draw();return}
  const start=performance.now();
  function frame(t){
   progress=Math.min(1,(t-start)/1900);
   draw();
   if(progress<1)animation=requestAnimationFrame(frame);
  }
  animation=requestAnimationFrame(frame);
 }
 const content=(s,t=progress)=>find(s.scene).steps?Scenes.build(s.scene,s.step,s,t):Eq.build(s.scene,s.step,s);
 function list(){
  const groups=[
   ['Понятие числовой окружности','compass',introModel?.list.slice(0,5).map(c=>c.id)||[]],
   ['Отыскание точек','marks',introModel?.list.slice(5,13).map(c=>c.id)||[]],
   ['§ 12. Окружность на плоскости','projections',introModel?.list.filter(c=>c.section===12).map(c=>c.id)||[]],
   ['Координаты и функции','projections',['coordinates','table','tangent','symmetry','radian']],
   ['Обратные функции и уравнения','line',['inverse','equations','compound']],
   ['Формулы','tri',['addition','reduction','double']]
  ];
  const current=get().scene||last||firstChoice;
  const html=groups.filter(g=>g[2].length).map(([name,symbol,ids])=>
   '<details '+(ids.includes(current)?'open':'')+'><summary>'+icon(symbol)+'<span>'+name+'</span>'+icon('down')+'</summary>'+
    ids.map((id,i)=>btn('scene-'+id,find(id).title,'','row',
      '<small>'+String(id && find(id).section===11?introModel.list.indexOf(find(id))+1:i+1).padStart(2,'0')+'</small>'+find(id).title+(id===current?icon('check'):'')
    )).join('')+'</details>'
  ).join('');
  dialog('Демонстрации','<div class="sceneList">'+html+'</div>');
 }
 function notebook(){
  dialog('В тетрадь','<div class="notebook">'+icon('check')+'<div>'+content({...get(),hide:false},1).note+'</div></div>');
 }
 function fill(s,def){
   aside.innerHTML=`
    <div class="selectDemo">${btn('list',def.title,'layers','choose','<span>'+def.title+'</span>'+icon('down'))}</div>
    <div class="readDemo"><p class="goal"></p>
    <div class="stepcount"></div><h2 class="caption"></h2>
    <div class="explain"></div></div>
    <div class="lessonButtons">
     ${btn('formula','Скрыть формулу','eye','row','Скрыть формулу')}
     ${btn('note','В тетрадь','book','row','В тетрадь')}
     <div class="navigate">${btn('start','Сначала','reset')}${btn('backStep','Назад','','outline','Назад')}${btn('nextStep','Далее','','primary','Далее')}</div>
    </div>`;
   const eq=['inverse','equations'].includes(def.id),beta=def.id==='addition';
   const bend=def.id==='radian'&&s.step===2;
   dock.innerHTML=eq?`<div class="chooseFn">${['sin','cos','tg'].map(fn=>btn('fn-'+fn,fn,'','outline',fn)).join('')}</div>
    <label class="level">a = <input aria-label="Значение a" maxlength="40" spellcheck="false"></label>
    ${btn('constants','Табличные значения','marks','outline','<span>Значения</span>')}`:
    beta?'<label class="secondAngle">β = <input aria-label="Угол β" maxlength="35" spellcheck="false"></label>':
    bend?btn('replay','Повторить перенос','reset','outline','Повторить'):'';
   dock.hidden=!eq&&!beta&&!bend;
   const field=dock.querySelector('input');
   if(field){
    field.onfocus=()=>{stop();field.select()};
    field.onkeydown=e=>{
     if(e.key==='Escape'){field.value=eq?get().a:T.edit(get().beta,get().unit);field.blur()}
     if(e.key==='Enter'){e.preventDefault();field.blur()}
    };
    field.onblur=()=>{
     const state=get();
     if(eq){
      if(Eq.parse(field.value)!=null)state.a=field.value.trim();
      else toast('Проверьте значение a');
     }else{
      try{state.beta=T.parse(field.value,state.unit)}catch(e){toast(e.message)}
     }
     draw();
    };
   }
 }
 function render(s){
  if(introModel?.find(s.scene)){
   $('.dock').hidden=true;b('magnet').hidden=true;
   return intro.render(s);
  }
  const def=find(s.scene),data=content(s),tag=key(s.scene,s.step);
  if(sceneTag!==tag){fill(s,def);sceneTag=tag}
  $('.goal').textContent=data.goal;
  $('.stepcount').textContent='Шаг '+s.step+' из '+def.n;
  $('.caption').textContent=data.caption;
  set($('.explain'),data.text);
  const formula=b('formula'),hideName=s.hide?'Показать формулу':'Скрыть формулу';
  set(formula,icon(s.hide?'blind':'eye')+hideName);title(formula,hideName);
  b('backStep').disabled=s.step===1;b('nextStep').disabled=s.step===def.n;
  const input=dock.querySelector('input');
  if(input&&document.activeElement!==input)input.value=s.scene==='addition'?T.edit(s.beta,s.unit):s.a;
  for(const fn of ['sin','cos','tg'])b('fn-'+fn)?.setAttribute('aria-pressed',String(fn===s.fn));
  $('.dock').hidden=!!s.locked;b('magnet').hidden=!!s.locked;
  return data;
 }
 function constants(){
  const marks=get().fn==='tg'?['√3','1','√3/3']:['1','√3/2','√2/2','1/2'];
  const values=[...marks.map(t=>'-'+t),'0',...marks.reverse()];
  const html=v=>{
    const [n,d]=v.replace('-','−').split('/');
    return d?'<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>':n;
  };
  dialog('Табличные значения','<div class="values">'+values.map(v=>btn('constant-'+v,v,'','outline',html(v))).join('')+'</div>');
 }
 function handle(k){
  const s=get();
  if(intro?.handle(k))return;
  if(k.startsWith('scene-')){popup.close();go(k.slice(6));return}
  if(k.startsWith('fn-')){s.fn=k.slice(3);if(s.fn==='tg')s.a='1';else if(s.a==='1')s.a='1/2';draw();return}
  if(k.startsWith('constant-')){s.a=k.slice(9);popup.close();draw();return}
  switch(k){
   case 'goDemo':case 'demo':
    popup.close();
    if(s.scene)list();else go(last||firstChoice);
    break;
   case 'goExplore':case 'explore':
    popup.close();if(s.scene)go();break;
   case 'constants':constants();break;
   case 'list':list();break;
   case 'start':
    for(const k of history.keys())if(k===s.scene||k.startsWith(s.scene+'-'))history.delete(k);
    clearPrev();go(s.scene,1,true);break;
   case 'backStep':go(s.scene,s.step-1);break;
   case 'nextStep':go(s.scene,s.step+1);break;
   case 'formula':s.hide=!s.hide;draw();break;
   case 'note':notebook();break;
   case 'replay':animate();break;
  }
 }
 return {
   handle,draw:render,pause(){intro?.pause()},refresh(){sceneTag=''},
   init(){if(find(params.get('scene')))go(params.get('scene'),params.get('step')||1,false,true)},
   reset(){go(get().scene,get().step,true)}
 };
}
globalThis.Demonstrations=Demonstrations;
})();
