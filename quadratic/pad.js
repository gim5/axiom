const svg=d=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+d+'"/></svg>';
export const pencil=svg('M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4M5 15l4 4');
const colors=['#21203a','#214dae','#6533bc','#087c73','#d63755'];
const palette=['Графит','Синий','Фиолетовый','Зелёный','Красный'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
function near(p,points,r){
  return points.some((b,i)=>{
    const a=points[i-1]||b, dx=b.x-a.x,dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
    return distance(p,{x:a.x+t*dx,y:a.y+t*dy})<r;
  });
}
export function openPad(id,title,figure){
  const dlg=document.createElement('dialog');
  dlg.className='ax-pad';
  dlg.setAttribute('aria-label','Черновик');
  dlg.innerHTML='<div class="ax-condition"><strong></strong><span role="status"></span></div><div class="ax-paper"><div class="ax-source"></div><canvas aria-label="Полотно для решения"></canvas></div><div class="ax-tools"></div><div class="ax-zoom"></div>';
  document.body.append(dlg);
  const [head,paper,tools,zoom]=dlg.children;
  head.firstChild.textContent=title;
  const [source,canvas]=paper.children;
  if(figure){
    const copy=figure.cloneNode(true);
    copy.querySelectorAll('#point,#guide').forEach(el=>el.remove());
    copy.querySelectorAll('[id]').forEach(el=>el.id='pad-'+el.id);
    for(const el of copy.querySelectorAll('*'))for(const attr of [...el.attributes])
      if(attr.value.includes('url(#'))el.setAttribute(attr.name,attr.value.replace('url(#','url(#pad-'));
    source.append(copy);
  }
  const key='axiom:pad:v1:'+id;
  let strokes=[],x=0,y=0,z=1,grid=true,tool=0,color=1,width=3,space=false;
  const history=[],redo=[],pointers=new Map();
  let active=null,gesture=null,frame=0;
  const warning=()=>head.querySelector('span').textContent='Не удалось сохранить на устройстве';
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(data){({strokes,x,y,z,grid}=data)}
  }catch{warning()}
  function save(){
    try{localStorage.setItem(key,JSON.stringify({strokes,x,y,z,grid}))}catch{warning()}
  }
  function change(newList){
    history.push(strokes);
    if(history.length>60)history.shift();
    redo.length=0;strokes=newList;save();render();
  }
  function button(parent,label,content,fn){
    const b=document.createElement('button');
    b.type='button';b.title=label;b.setAttribute('aria-label',label);
    b.innerHTML=content;b.onclick=fn;parent.append(b);return b;
  }
  async function exportImage(){
    // Render in world coordinates, including marks outside the current viewport.
    let left=0,top=0,right=figure?480:0,bottom=figure?288:0;
    for(const s of strokes)for(const p of s.points){
      left=Math.min(left,p.x);top=Math.min(top,p.y);
      right=Math.max(right,p.x);bottom=Math.max(bottom,p.y);
    }
    const w=Math.max(700,right-left+80),h=Math.max(400,bottom-top+144);
    const ratio=Math.min(2,3800/w,3800/h);
    const out=document.createElement('canvas');
    out.width=Math.ceil(w*ratio);out.height=Math.ceil(h*ratio);
    const ctx=out.getContext('2d');
    ctx.scale(ratio,ratio);ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
    ctx.font='bold 22px Arial';ctx.fillStyle='#191632';ctx.fillText(title,30,40,w-60);
    ctx.translate(40-left,100-top);
    if(grid){
      ctx.fillStyle='#dce4f6';
      for(let i=Math.floor((left-40)/32)*32;i<left+w;i+=32)ctx.fillRect(i,top-32,1,h);
      for(let j=Math.ceil((top-32)/32)*32;j<top+h;j+=32)ctx.fillRect(left-40,j,w,1);
    }
    if(figure){
      const graph=source.firstChild.cloneNode(true);
      graph.setAttribute('width',480);graph.setAttribute('height',288);
      const style=document.createElementNS(graph.namespaceURI,'style');
      style.textContent='svg{--blue:#6633b8}.axis,.curve{fill:none;stroke:#515674;stroke-width:1.75}.curve{stroke:#6633b8;stroke-width:4}.zero{fill:#6633b8}text{font:18px serif}';
      graph.prepend(style);
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(graph));
      await img.decode();ctx.drawImage(img,0,0);
    }
    paint(ctx,strokes);
    const a=document.createElement('a');
    a.download=id+'.png';a.href=out.toDataURL();a.click();
  }
  button(head,'Сохранить PNG',svg('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'),()=>exportImage().catch(()=>head.querySelector('span').textContent='Ошибка экспорта'));
  button(head,'Закрыть черновик','×',()=>dlg.close());
  const modes=[['Перо',pencil],['Рука',svg('M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-13 4l-4-7q1-3 5 0Z')],['Ластик',svg('M3 14L14 3l7 7L10 21H9zM8 9l8 8M9 21h12')],['Отрезок',svg('M4 20L20 4')],['Маркер',svg('M3 18L15 6l4 4L7 22H3zM11 10l4 4M2 22h12')]];
  const modeBtns=modes.map(([label,icon],i)=>button(tools,label,icon,()=>{tool=i;render()}));
  const size=button(tools,'Толщина линии','',()=>{width=width===3?5:width===5?1.5:3;render()});
  const swatches=colors.map((c,i)=>button(tools,palette[i],'<i style="background:'+c+'"></i>',()=>{color=i;if(tool===1||tool===2)tool=0;render()}));
  const undo=button(tools,'Отменить','↶',()=>{if(history.length){redo.push(strokes);strokes=history.pop();save();render()}});
  const repeat=button(tools,'Повторить','↷',()=>{if(redo.length){history.push(strokes);strokes=redo.pop();save();render()}});
  button(tools,'Разлиновка',svg('M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18'),()=>{grid=!grid;render();save()});
  button(tools,'Числовая прямая','⟶',()=>{
    const a=world({x:canvas.clientWidth*.12,y:canvas.clientHeight*.55}),b=world({x:canvas.clientWidth*.88,y:canvas.clientHeight*.55});
    const k=10/z;
    change([...strokes,{points:[a,b,{x:b.x-k,y:b.y-k/2},b,{x:b.x-k,y:b.y+k/2}],width:2/z,color:0}]);
  });
  button(tools,'Очистить лист',svg('M4 7h16M6 7l1 14h10l1-14M9 7V3h6v4M10 11v6M14 11v6'),()=>{if(strokes.length&&confirm('Очистить этот черновик?'))change([])});
  const center=()=>({x:canvas.clientWidth/2,y:canvas.clientHeight/2});
  button(zoom,'Уменьшить','−',()=>{scale(z/1.2,center());save()});
  const percent=button(zoom,'Масштаб 100%','100%',()=>{scale(1,center());save()});
  button(zoom,'Увеличить','+',()=>{scale(z*1.2,center());save()});
  button(zoom,'К началу',svg('M3 11l9-8 9 8M6 9v12h12V9'),()=>{x=y=0;z=1;render();save()});
  function render(){if(!frame)frame=requestAnimationFrame(draw)}
  function draw(){
    frame=0;controls();
    const ctx=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio,2);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(dpr*z,0,0,dpr*z,dpr*x,dpr*y);
    paint(ctx,active?.stroke?[...strokes,active.stroke]:strokes);
  }
  function paint(ctx,list){
    ctx.lineJoin=ctx.lineCap='round';
    for(const s of list){
      ctx.strokeStyle=colors[s.color];ctx.lineWidth=s.width;ctx.globalAlpha=s.marker ? .25 : 1;
      const p=s.points[0];
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.01,p.y);
      for(const pt of s.points)ctx.lineTo(pt.x,pt.y);
      ctx.stroke();
    }
  }
  function controls(){
    paper.style.backgroundSize=32*z+'px '+32*z+'px';
    paper.style.backgroundPosition=x+'px '+y+'px';
    paper.classList.toggle('plain',!grid);
    source.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
    canvas.style.cursor=space||tool===1?'grab':'crosshair';
    percent.textContent=Math.round(100*z)+'%';
    modeBtns.forEach((b,i)=>b.setAttribute('aria-pressed',tool===i));
    swatches.forEach((b,i)=>b.setAttribute('aria-pressed',color===i));
    size.innerHTML='<i style="height:'+width*2+'px;background:currentColor"></i>';
    undo.disabled=!history.length;repeat.disabled=!redo.length;
  }
  const world=p=>({x:(p.x-x)/z,y:(p.y-y)/z});
  function scale(value,p,anchor=world(p)){
    z=Math.max(.25,Math.min(5,value));x=p.x-anchor.x*z;y=p.y-anchor.y*z;render();
  }
  const point=e=>({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top});
  function erase(pt){strokes=strokes.filter(s=>!near(pt,s.points,10/z+s.width/2))}
  canvas.onpointerdown=e=>{
    if(e.button>1||active?.pen&&e.pointerType==='touch')return;
    e.preventDefault();canvas.setPointerCapture(e.pointerId);
    const p=point(e);pointers.set(e.pointerId,p);
    if(pointers.size>1){
      if(active?.before)strokes=active.before;
      active=null;
      const [a,b]=pointers.values();
      gesture={anchor:world(middle(a,b)),distance:distance(a,b)||1,z};render();return;
    }
    const pt=world(p);
    active={pen:e.pointerType==='pen',id:e.pointerId};
    if(tool===1||space||e.button===1)active.pan=pt;
    else if(tool===2){active.before=strokes;erase(pt)}
    else active.stroke={points:[pt],color,width:tool===4?width*6:width,marker:tool===4,line:tool===3};
    render();
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const p=point(e);pointers.set(e.pointerId,p);
    if(gesture&&pointers.size>=2){
      const [a,b]=pointers.values();
      return scale(gesture.z*distance(a,b)/gesture.distance,middle(a,b),gesture.anchor);
    }
    if(!active)return;
    const pt=world(p);
    if(active.pan)scale(z,p,active.pan);
    else if(active.before)erase(pt);
    else if(active.stroke.line)active.stroke.points[1]=pt;
    else active.stroke.points.push(pt);
    render();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size<2)gesture=null;
    if(active?.id===e.pointerId){
      if(active.stroke)change([...strokes,active.stroke]);
      if(active.before&&active.before.length!==strokes.length){
        const result=strokes;strokes=active.before;change(result);
      }
      active=null;
    }
    save();
  };
  let timer;
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(e.ctrlKey||e.metaKey)scale(z*Math.exp(-e.deltaY*.003),point(e));
    else{x-=e.deltaX;y-=e.deltaY;render()}
    clearTimeout(timer);timer=setTimeout(save,200);
  },{passive:false});
  dlg.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();space=true;render()}
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();(e.shiftKey?repeat:undo).click()}
  };
  dlg.onkeyup=e=>{if(e.code==='Space'){space=false;render()}};
  const observer=new ResizeObserver(render);
  const close=()=>dlg.close();
  window.addEventListener('hashchange',close);
  dlg.onclose=()=>{clearTimeout(timer);save();observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('hashchange',close);dlg.remove()};
  dlg.showModal();if(figure&&x===0&&y===0&&z===1)z=Math.min(1,canvas.clientWidth/480);observer.observe(paper);render();
}
