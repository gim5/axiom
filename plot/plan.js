import {inside,find,contains,corners,avdeevo} from './land.js';
import {camera} from './render.js';

const coords=p=>p.join(',');
const uniquePoints=(land,kind)=>{
  if(kind==='garage')return corners(land,kind);
  const [[x,y,w,h],[a,b,l,m]]=find(land,kind).rects;
  return [[x,y],[x+w,y],[x+w,y+h],[a+l,b],[a+l,b+m],[a,b+m]];
};
export const measurePoints=(land,stage)=>stage===1?uniquePoints(land,'garage'):
  [...uniquePoints(land,'garage'),...uniquePoints(land,'home')];
export const cellsOf=(land,kind)=>{
  const cells=[];
  for(let y=0;y<20;y+=2)for(let x=0;x<30;x+=2){
    if(contains(find(land,kind),x+1,y+1))cells.push([x,y]);
  }
  return cells;
};
const distance=([x,y],[u,v])=>Math.hypot(u-x,v-y);
const rectangle=([x,y,w,h],cls)=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const dot=([x,y],r,cls)=>`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const line=(a,b,cls)=>`<path class="${cls}" d="M${coords(a)}L${coords(b)}"/>`;
const text=(x,y,t,cls='')=>`<text class="${cls}" x="${x}" y="${y}">${t}</text>`;
function outline(o){
  if(o.rects.length===1)return rectangle(o.rects[0],'foot');
  if(o.rects.length===0)return '';
  const [[x,y,w,h],[a,b,l,m]]=o.rects;
  return `<path class="foot" d="M${x} ${y}h${w}v${h}H${a+l}v${m}H${a}V${b}H${x}Z"/>`;
}
function gate(land){
  const [x,y,u,v]=land.gate,side=x===u,dx=(x===0?-1:1)*1.16;
  const a=side?[x+dx,y+.58]:[x-.58,y+1.16],b=side?[x+dx,v-.58]:[u+.58,y+1.16];
  return line([x,y],[u,v],'opening')+line([x,y],a,'rail')+line([u,v],b,'rail')+
    `<g transform="translate(${side?x+dx:(x+u)/2} ${side?(v+y)/2:y+1.29}) rotate(${side?-90:0})">${text(0,0,'вход','gate')}</g>`;
}
function label(p,t){
  return `<g transform="translate(${coords(p)})"><rect x="-1.12" y="-.72" width="2.24" height="1.44" rx=".45" class="tag"/>${text(0,0,t,'value')}</g>`;
}
function triangle([a,b],done){
  const left=a[0]<b[0]?a:b,right=left===a?b:a;
  const [x,y]=left,[u,v]=right,c=[u,y];
  return `<path class="triangle" d="M${coords(left)}H${u}V${v}Z"/>`+
    line(left,c,'leg')+line(c,right,'leg')+
    `<path d="M${u-.65} ${y}v-.65h.65" class="right-angle"/>`+
    line(left,right,'direct')+label([(x+u)/2,y+.92],(u-x)+' м')+
    label([u+1.25,(y+v)/2],(y-v)+' м')+(done?label([(x+u)/2-1,(y+v)/2-.5],'10 м'):'');
}
function tiles(land,options){
  const {stage,selected=[],hot=[]}=options;
  let html='';
  [...land.courts,...land.walks].forEach(([x,y,w,h],i)=>{
    const d=land.tile,j=i-land.courts.length,chosen=j>=0&&selected.includes(j);
    const lit=hot.includes(j<0?'court':'path'),placing=stage===4&&j>=0&&j===options.placing;
    let cells='';
    for(let a=x;a<x+w;a+=d)for(let b=y;b<y+h;b+=d){
      const tile=rectangle([a+.038,b+.038,d-.076,d-.076],'slab');
      cells+=placing?tile.replace('<rect ',`<rect style="animation-delay:${(a-x+b-y)*36}ms" `):tile;
    }
    html+=`<g class="${placing?'placing ':''}${chosen||lit?'laid':stage===4&&j>=0?'paving':j<0&&land===avdeevo?'patio':'road'}">${cells}</g>`;
  });
  return html;
}
export function chart(land,opts={}){
  const {stage=-1,selected=[],hot=[],done=false}=opts;
  const draw=stage>=1&&stage<=4;
  let html=rectangle([0,0,30,20],'sheet');
  const obj=land.items.map((o,i)=>[o,i+1]).sort(([a],[b])=>Number(b.kind==='garden')-Number(a.kind==='garden'));
  for(const [o,n] of obj){
    const sel=hot.includes(o.kind)||stage===0&&done&&o.kind==='bath';
    let body=outline(o);
    if(o.points)for(const [x,y] of o.points)body+=o.kind==='pines'?
      `<path class="tree" d="M${x} ${y-1.42}l1 1.45h-.45l.65 1.05h-2.4l.65-1.05H${x-1}Z"/>`:
      dot([x,y],1.09,'tree')+dot([x-.38,y-.3],.185,'fruit')+dot([x+.43,y+.22],.19,'fruit');
    if(o.kind==='garden')for(let x=1;x<o.rects[0][2];x+=2)body+=line([x,.32],[x,o.rects[0][3]-.32],'crop');
    if(o.kind==='flowers')for(let x=11;x<16;x+=2)body+=dot([x,7],.34,'petal');
    html+=`<g data-n="${n}" class="object ${o.kind} ${sel?'marked':''}">${body}</g>`;
  }
  html+=tiles(land,opts);
  if(stage===2)for(const p of selected)html+=rectangle([...p,2,2],'filled-cell');
  let grid='';
  for(let i=2;i<30;i+=2)grid+=line([i,0],[i,20],'grid-line');
  for(let i=2;i<20;i+=2)grid+=line([0,i],[30,i],'grid-line');
  html+=grid+rectangle([0,0,30,20],'border')+gate(land);
  if(!draw)for(const [o,n] of obj){
    const [x,y]=o.label;
    html+=`<g data-n="${n}" class="badge ${hot.includes(o.kind)||stage===0&&done&&o.kind==='bath'?'selected':''}">${dot([x,y],.89,'disc')}${text(x,y,n)}</g>`;
  }
  if(stage===1||stage===3){
    const points=measurePoints(land,stage);
    if(selected.length===2){
      const [a,b]=selected;
      if(stage===3)html+=triangle(selected,done);
      else html+=line(a,b,'direct')+label([4,a[1]-.96],done?'8 м':'4 кл.');
    }
    for(const p of points)html+=dot(p,.38,selected.some(q=>distance(p,q)<.01)?'picked':'handle');
  }
  if(opts.segment){
    const [a,b]=opts.segment,c=[b[0],a[1]];
    if(a[0]!==b[0]&&a[1]!==b[1])html+=line(a,c,'leg')+line(c,b,'leg');
    html+=line(a,b,'direct')+dot(a,.31,'picked')+dot(b,.31,'picked');
  }
  html+=`<path class="rail" d="M26 21.3v-.65m0 .32h2m0-.32v.65"/>`+text(29.32,21,'2 м','scale');
  return html;
}

export function viewport(dispatch){
  const canvas=document.querySelector('#model'),plan=document.querySelector('#map');
  const stage=document.querySelector('.estate'),engine=camera(canvas);
  const reset=document.querySelector('#reset'),minus=document.querySelector('#smaller'),plus=document.querySelector('#bigger');
  let land=avdeevo,opts={},angle=.47,tilt=.68,zoom=1,flat=0,target=false,raf,drag=null,mode='learn';
  let cursor=-1;
  const live=document.querySelector('#selection');
  function targets(){
    if(!opts.interactive)return [];
    if(opts.stage===1||opts.stage===3)return measurePoints(land,opts.stage).map((point,i)=>
      [point,'point',point,(i<4?'Гараж':'Дом')+`, угол на плане, ${point[0]} м вправо, ${point[1]} м вниз`]);
    if(opts.stage===2)return cellsOf(land,'home').map(([x,y])=>
      [[x+1,y+1],'cell',[x,y],`Ряд ${y/2}, клетка ${(x-16)/2+1}`]);
    if(opts.stage===4)return land.walks.map(([x,y,w,h],i)=>
      [[x+w/2,y+h/2],'strip',i,`Дорожка ${i+1}`]);
    return land.items.map((o,i)=>[o.label,'item',i+1,`Объект ${i+1}`]);
  }
  function focusOn(point){
    plan.querySelector('.key-target')?.remove();
    if(point){
      plan.insertAdjacentHTML('beforeend',dot(point[0],.99,'key-target'));
      live.textContent=point[3];
    }else{cursor=-1;live.textContent=''}
  }
  const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
  function paint(moving=false){
    if(!stage.clientWidth)return;
    const alpha=limit((flat-.64)/.36,0,1);
    canvas.style.opacity=1-alpha;plan.style.opacity=alpha;
    stage.classList.toggle('top',target);
    if(flat<1)engine.paint(land,angle,tilt,zoom,flat,moving);
    reset.hidden=target||Math.abs(angle-.47)+Math.abs(tilt-.68)+Math.abs(zoom-1)<.01;
    minus.disabled=flat>0||zoom<=.8;plus.disabled=flat>0||zoom>=1.55;
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.view==='plan')===target)));
  }
  function change(planView,animate=true){
    target=planView;
    focusOn(null);
    cancelAnimationFrame(raf);
    const from=[angle,tilt,zoom,flat],to=target?[0,Math.PI/2,1,1]:[.47,.68,1,0];
    from[0]=Math.atan2(Math.sin(angle),Math.cos(angle));
    const start=performance.now(),instant=!animate||from.every((v,i)=>v===to[i])||matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now){
      const f=instant?1:limit((now-start)/820,0,1),t=f*f*(3-2*f);
      [angle,tilt,zoom,flat]=from.map((v,i)=>v+(to[i]-v)*t);
      paint(f!==1);
      if(f<1)raf=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function enlarge(d){
    cancelAnimationFrame(raf);
    zoom=limit(zoom+d,.8,1.55);
    paint();
  }
  reset.onclick=()=>change(false);
  minus.onclick=()=>enlarge(-.15);plus.onclick=()=>enlarge(.15);
  for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
    if(target!==(b.dataset.view==='plan'))change(!target);
  };
  function local(e){
    const rect=stage.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
  }
  function hitPlan(e,brush=false){
    const [u,v]=local(e),x=u*34-2,y=v*25.5-2.75,p=[x,y];
    const {stage:step,done}=opts;
    if(done||!opts.interactive)return;
    if(step===1||step===3){
      const best=measurePoints(land,step).sort((a,b)=>distance(a,p)-distance(b,p))[0];
      dispatch('point',distance(best,p)<1.72?best:null);return;
    }
    if(step===2){
      const cell=[Math.floor(x/2)*2,Math.floor(y/2)*2];
      if(contains(find(land,'home'),cell[0]+1,cell[1]+1))dispatch('cell',cell,brush);
      else if(!brush)dispatch('cell',null);
      return;
    }
    if(step===4){
      const i=land.walks.findIndex(r=>inside(r,x,y));
      dispatch('strip',i);return;
    }
    const label=land.items.findIndex(o=>distance(o.label,p)<1.08);
    const obj=land.items.find(o=>o.kind!=='garden'&&contains(o,x,y))||land.items.find(o=>contains(o,x,y));
    dispatch('item',label>=0?label+1:land.items.indexOf(obj)+1);
  }
  stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||flat>0&&flat<1)return;
    focusOn(null);
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:angle,t:tilt,moved:false};
    if(target&&opts.stage===2)hitPlan(e);
  };
  stage.onpointermove=e=>{
    if(!e.isPrimary)return;
    if(!drag){
      const uv=local(e);
      stage.style.cursor=target?(opts.interactive?opts.stage===2?'crosshair':'pointer':'default'):
        (engine.hit(...uv)&&opts.interactive?'pointer':'grab');
      return;
    }
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<4&&!drag.moved)return;
    drag.moved=true;
    if(target){
      if(opts.stage===2)hitPlan(e,true);
      return;
    }
    angle=drag.a+dx*4/stage.clientWidth;
    tilt=limit(drag.t-dy*2/stage.clientHeight,.31,1.31);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>paint(true));
  };
  stage.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    const moved=drag.moved;drag=null;
    if(moved){
      if(!target){cancelAnimationFrame(raf);paint()}
      return;
    }
    if(target){if(opts.stage!==2)hitPlan(e)}
    else if(mode==='learn'&&opts.stage>0)change(true);
    else if(opts.interactive)dispatch('item',engine.hit(...local(e)));
  };
  stage.onlostpointercapture=()=>{drag=null};
  stage.onblur=()=>focusOn(null);
  stage.onkeydown=e=>{
    const arrow=e.key.startsWith('Arrow'),pick=e.key==='Enter'||e.key===' ';
    if(!arrow&&!pick)return;
    e.preventDefault();
    if(flat>0&&flat<1)return;
    if(!target&&arrow){
      angle+=.22*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
      tilt=limit(tilt+.14*((e.key==='ArrowUp')-(e.key==='ArrowDown')),.31,1.31);
      paint();return;
    }
    if(!target)return change(true);
    const choices=targets(),n=choices.length;
    if(!n)return;
    if(pick&&cursor>=0){
      const [,type,value]=choices[cursor];
      dispatch(type,value);return;
    }
    const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    cursor=cursor===-1?dir===1?0:n-1:(cursor+n+dir)%n;
    focusOn(choices[cursor]);
  };
  new ResizeObserver(()=>paint()).observe(stage);
  return {
    change,
    update(next,options,section,view=null,animate=false){
      if(next!==land||section!==mode||options.stage!==opts.stage||!options.interactive)focusOn(null);
      land=next;opts=options;mode=section;
      plan.innerHTML=chart(land,opts);
      if(cursor>=0)focusOn(targets()[cursor]);
      if(view!==null)change(view,animate);
    }
  };
}
