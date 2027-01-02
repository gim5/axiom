import {wheel} from './wheel.js';
import {mm,marking,height,diameter} from './math.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function measures(size,mode,s){
  const [b,,d]=size;
  const r=d*12.7*s, t=diameter(size)*s/2, z=b*s/2;
  const line=(x,y,u,v,cls='dim')=>`<path class="${cls}" d="M${x} ${y}L${u} ${v}"/>`;
  function label(x,y,text){
    const w=30+text.length*17;
    return `<rect x="${x-w/2}" y="${y-27}" width="${w}" height="54" rx="25"/><text x="${x}" y="${y+10}">${text}</text>`;
  }
  function ruler(a,b,y,vertical=false){
    const path=`M${a} ${y}H${b}M${a+13} ${y-7}l-13 7 13 7M${b-13} ${y-7}l13 7 -13 7M${a} ${y-14}v28M${b} ${y-14}v28`;
    return `<g transform="${vertical?'matrix(0 1 1 0 0 0)':''}"><path class="bright" d="${path}"/><path class="dim" d="${path}"/></g>`;
  }
  if(mode==='b')return line(400-z,400,400-z,443,'aux')+line(400+z,400,400+z,443,'aux')+
    ruler(400-z,400+z,400)+label(400,458,'B = '+b+' мм');
  if(mode==='p'||mode==='H'){
    return `<path fill="#9666ff7d" stroke="#dacaff" stroke-width="2" d="M${400+r*.966} ${400-r*.259}L${400+t*.966} ${400-t*.259}A${t} ${t} 0 0 1 ${400+t*.966} ${400+t*.259}L${400+r*.966} ${400+r*.259}A${r} ${r} 0 0 0 ${400+r*.966} ${400-r*.259}Z"/>`+
      ruler(400+r,400+t,400)+(mode==='H'?label(400+(r+t)/2,474,'H'):label(Math.min(646,400+(r+t)/2-12),492,'H = '+mm(height(size))+' мм'));
  }
  if(mode==='d'||mode==='disk')return `<circle cx="400" cy="400" r="${r}" fill="#9673ff36" stroke="#cfc8ff" stroke-width="4"/>`+
    ruler(400-r,400+r,400)+label(400,400,mode==='disk'?'d':'d = '+mm(d*25.4)+' мм');
  if(mode==='r'){
    let rays='';
    for(let i=-54;i<=54;i+=6)rays+=`<g transform="rotate(${i} 400 400)">${line(400+r,400,400+t-4,400,'bright')}${line(400+r,400,400+t-4,400)}</g>`;
    return rays;
  }
  if(mode==='D')return [400-t,400-r,400+r].map((a,i)=>{
    const end=[400-r,400+r,400+t][i];
    return ruler(a,end,400,true)+label(470,(a+end)/2,i===1?'d':'H');
  }).join('');
  return '';
}

export function model(pick){
  const scene=document.querySelector('#scene'),canvas=scene.querySelector('canvas');
  const restore=scene.querySelector('#restore'),rotate=scene.querySelector('#rotate');
  const dims=scene.querySelector('#dimensions'),orbit=scene.querySelector('.orbit');
  const engine=wheel(canvas);
  let scale=1, size=[205,55,16],mode='',yaw=.68,pitch=.155,frame,drag,custom=false;
  function paint(moving=false){
    if(scene.hidden)return;
    const t=diameter(size)/2;
    const s=Math.min(1.026,342/t,377/Math.hypot(t,size[0]/2));
    scene.style.setProperty('--floor',(50+t*s/8)+'%');
    scale=s;
    engine.draw(size,yaw,pitch,moving,s);
    dims.innerHTML=moving||custom?'':measures(size,mode,s);
    orbit.style.opacity=mode||custom?'0':'1';
    restore.hidden=!custom;
    rotate.hidden=custom;
  }
  function position(animate){
    const a=mode==='b'?Math.PI/2:mode?0:.68, p=mode?0:.155;
    const y0=yaw,p0=pitch, start=performance.now();
    cancelAnimationFrame(frame);
    custom=false;
    const instant=!animate||matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(a-y0)+Math.abs(p-p0)<.01;
    function tick(time){
      const f=instant?1:1-(1-clamp((time-start)/420,0,1))**3;
      yaw=y0+(a-y0)*f;pitch=p0+(p-p0)*f;
      paint(f<1);
      if(f<1)frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  restore.onclick=()=>position(true);
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY,yaw,pitch];
  };
  function turn(a,p,moving){
    cancelAnimationFrame(frame);
    yaw=clamp(a,-Math.PI/2,Math.PI/2);
    pitch=clamp(p,-.64,.64);
    custom=true;
    frame=requestAnimationFrame(()=>paint(moving));
  }
  // Project the same four patches that carry the lettering on the sidewall.
  function hit(e){
    if(document.body.dataset.mode!=='learn'||Math.abs(yaw)>1.21||pitch<-.23)return;
    const rect=canvas.getBoundingClientRect(),k=rect.width*scale/800;
    const [b,,d]=size,r=12.7*d+.51*height(size),z=.50*b;
    const x=(e.clientX-rect.left-rect.width/2)/k;
    const y=(rect.top+rect.height/2-e.clientY)/k;
    const localX=(x-z*Math.sin(yaw))/Math.cos(yaw);
    if(Math.abs(localX)>r*.53)return;
    const a=Math.asin(localX/r);
    const expected=r*Math.cos(a)*Math.cos(pitch)-(z*Math.cos(yaw)-localX*Math.sin(yaw))*Math.sin(pitch);
    if(Math.abs(y-expected)>Math.max(height(size)*.21,11/k))return;
    if(a<-.135)return 'b';
    if(a<.095)return 'p';
    if(a<.206)return 'r';
    return 'd';
  }
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary||Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)>5)return;
    const id=hit(e);
    if(id)pick(id);
  };
  canvas.onpointermove=e=>{
    if(!drag){canvas.style.cursor=hit(e)?'pointer':'';return}
    if(!e.isPrimary)return;
    const [x,y,a,p]=drag;
    if(Math.hypot(e.clientX-x,e.clientY-y)<3&&!custom)return;
    const k=4/canvas.clientWidth;
    turn(a+(e.clientX-x)*k,p+(e.clientY-y)*k,true);
  };
  canvas.onlostpointercapture=()=>{
    drag=null;
    if(custom){cancelAnimationFrame(frame);paint()}
  };
  canvas.onkeydown=e=>{
    if(e.key==='Home')position(true);
    else if(e.key.startsWith('Arrow')){
      e.preventDefault();
      turn(yaw+.17*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),pitch+.12*((e.key==='ArrowDown')-(e.key==='ArrowUp')),false);
    }
  };
  new ResizeObserver(()=>paint()).observe(canvas);
  return (next,part='',animate=true)=>{
    scene.hidden=false;
    mode=part;size=next;canvas.style.cursor="";
    canvas.setAttribute('aria-label','Колесо '+marking(size)+'. Вращай мышью или стрелками. Home возвращает исходный вид.');
    position(animate);
  };
}
