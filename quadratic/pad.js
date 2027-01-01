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
// Canvas cannot draw MathML directly. Keep each fraction together while
// wrapping the caption, including fractions nested in a longer question.
function layoutCaption(heading,width){
  const copy=heading.cloneNode(true);
  copy.querySelectorAll('.system>div>div+div').forEach(row=>row.before('\n'));
  copy.querySelectorAll('msqrt').forEach(root=>root.replaceWith('√('+root.textContent+')'));
  copy.querySelectorAll('br').forEach(br=>br.replaceWith(' '));
  copy.querySelector('.q-formula')?.before(' \n ');
  const parts=[];
  copy.querySelectorAll('mfrac').forEach(f=>{
    parts.push([...f.children].map(c=>c.textContent));
    f.replaceWith(' §'+parts.length+' ');
  });
  const measure=document.createElement('canvas').getContext('2d');
  const font='bold 22px Arial';
  measure.font=font;
  const rows=[];
  let row;
  for(const word of copy.textContent.trim().replace(/ *\n */g,' ¶ ').split(/\s+/)){
    if(word==='¶'){row=null;continue}
    const pair=word.startsWith('§')&&parts[Number(word.slice(1))-1];
    const w=pair?Math.max(...pair.map(t=>measure.measureText(t).width))+8:measure.measureText(word).width;
    if(!row||row.w+w>width){
      row={w:0,h:30,items:[]};
      rows.push(row);
    }
    if(pair)row.h=62;
    row.items.push({x:30+row.w,w,pair,word});
    row.w+=w+6;
  }
  return {
    height:rows.reduce((sum,r)=>sum+r.h,0),
    draw(ctx){
      ctx.save();
      ctx.font=font;ctx.fillStyle='#191632';ctx.textBaseline='middle';
      let y=18;
      for(const row of rows){
        const mid=y+row.h/2;
        for(const {x,w,pair,word} of row.items){
          if(!pair)ctx.fillText(word,x,mid,width);
          else{
            ctx.textAlign='center';
            ctx.fillText(pair[0],x+w/2,mid-15);
            ctx.fillRect(x,mid-1,w,2);
            ctx.fillText(pair[1],x+w/2,mid+15);
            ctx.textAlign='start';
          }
        }
        y+=row.h;
      }
      ctx.restore();
    }
  };
}

export function openPad(id,title,figure,{geometry=false,preview,storage,plain=false}={}){
  // The algebra graph is 480 × 288. Geometry boards keep their own aspect ratio.
  const box=figure?.viewBox.baseVal;
  const figureHeight=geometry&&box?.width?480*box.height/box.width:288;
  const dlg=document.createElement('dialog');
  dlg.className='ax-pad';
  dlg.setAttribute('aria-label','Черновик');
  dlg.innerHTML='<div class="ax-condition"><strong></strong><span role="status"></span></div><div class="ax-paper"><div class="ax-source"></div><canvas aria-label="Полотно для решения"></canvas></div><div class="ax-tools"></div><div class="ax-zoom"></div>';
  document.body.append(dlg);
  const [head,paper,tools,zoom]=dlg.children;
  if(typeof title==='string')head.firstChild.textContent=title;
  else head.firstChild.append(...title.childNodes);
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
  let strokes=[],x=0,y=0,z=1,grid=!plain,tool=0,color=1,width=3,space=false;
  const history=[],redo=[],pointers=new Map();
  let active=null,gesture=null,frame=0;
  const warning=()=>head.querySelector('[role=status]').textContent='Не удалось сохранить на устройстве';
  try{
    const data=JSON.parse((storage || localStorage).getItem(key));
    if(data){({strokes,x,y,z,grid}=data)}
  }catch{warning()}
  function save(){
    try{(storage || localStorage).setItem(key,JSON.stringify({strokes,x,y,z,grid}))}catch{warning()}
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
  function bounds(){
    // Render in world coordinates, including marks outside the current viewport.
    let left=0,top=0,right=figure?480:0,bottom=figure?figureHeight:0;
    for(const s of strokes)for(const path of [s.points,...(s.more||[])])for(const p of path){
      left=Math.min(left,p.x);top=Math.min(top,p.y);
      right=Math.max(right,p.x);bottom=Math.max(bottom,p.y);
    }
    return {left,top,right,bottom};
  }
  async function exportImage(){
    const {left,top,right,bottom}=bounds();
    const w=Math.max(700,right-left+80);
    const caption=layoutCaption(head.firstChild,w-60);
    const extra=Math.max(0,caption.height-30);
    const h=Math.max(400,bottom-top+144+extra);
    const ratio=Math.min(2,3800/w,3800/h);
    const out=document.createElement('canvas');
    out.width=Math.ceil(w*ratio);out.height=Math.ceil(h*ratio);
    const ctx=out.getContext('2d');
    ctx.scale(ratio,ratio);ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
    caption.draw(ctx);
    ctx.translate(40-left,100+extra-top);
    if(grid){
      ctx.fillStyle='#dce4f6';
      for(let i=Math.floor((left-40)/32)*32;i<left+w;i+=32)ctx.fillRect(i,top-32,1,h);
      for(let j=Math.ceil((top-32)/32)*32;j<top+h;j+=32)ctx.fillRect(left-40,j,w,1);
    }
    if(figure){
      const graph=source.firstChild.cloneNode(true);
      graph.setAttribute('width',480);graph.setAttribute('height',figureHeight);
      const style=document.createElementNS(graph.namespaceURI,'style');
      style.textContent='svg{--blue:#6633b8}.axis,.curve{fill:none;stroke:#515674;stroke-width:1.75}.curve{stroke:#6633b8;stroke-width:4}.zero{fill:#6633b8}text{font:18px serif}';
      if(!geometry)graph.prepend(style);
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(graph));
      await img.decode();ctx.drawImage(img,0,0);
    }
    paint(ctx,strokes);
    const a=document.createElement('a');
    a.download=id+'.png';a.href=out.toDataURL();a.click();
  }
  button(head,'Сохранить PNG',svg('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'),()=>exportImage().catch(()=>head.querySelector('[role=status]').textContent='Ошибка экспорта'));
  button(head,'Закрыть черновик','×',()=>dlg.close());
  const tip=document.createElement('div');
  tip.className='ax-tip';tip.setAttribute('role','status');paper.append(tip);
  const TRI=9,PLANE=10,LINE=11;
  let vertices=[];
  function choose(n){vertices=[];tool=n;render()}
  const modes=[['Перо',pencil],['Рука',svg('M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-13 4l-4-7q1-3 5 0Z')],['Ластик',svg('M3 14L14 3l7 7L10 21H9zM8 9l8 8M9 21h12')],['Отрезок',svg('M4 20L20 4')],['Маркер',svg('M3 18L15 6l4 4L7 22H3zM11 10l4 4M2 22h12')]];
  const modeBtns=modes.map(([label,icon],i)=>button(tools,label,icon,()=>choose(i)));
  // Filter in canvas units with fixed endpoints. Store the finished polyline
  // so hit testing, export and old pages use exactly the same geometry.
  function smooth(points,amount,scale){
    if(!amount||points.length<3)return points;
    let result=points;
    for(let n=0;n<7;n++){
      const input=result;
      result=input.map((p,i)=>{
        if(!i||i===input.length-1)return p;
        const a=input[i-1],b=input[i+1];
        const w=Math.min(.245,4/(scale*Math.max(1,distance(a,p),distance(b,p))))*amount/100;
        return {x:p.x+w*(a.x+b.x-2*p.x),y:p.y+w*(a.y+b.y-2*p.y)};
      });
    }
    return result;
  }
  const pref='axiom:pad:smoothing';
  const settings=document.createElement('div');
  settings.className='ax-shapes ax-smooth';settings.hidden=true;
  settings.innerHTML='<label>Сглаживание <output></output><input type="range" min="0" max="100" step="5" value="0" aria-label="Сглаживание карандаша"></label><svg viewBox="0 0 280 46" aria-hidden="true"><polyline fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  dlg.append(settings);
  const slider=settings.querySelector('input');
  try{slider.value=localStorage.getItem(pref)||'0'}catch{}
  function sample(){
    const pts=Array.from({length:69},(_,i)=>({x:4+4*i,y:23+12*Math.sin(i/5)+Math.sin(i*2)*4}));
    const path=settings.querySelector('polyline');
    path.setAttribute('stroke',colors[color]);
    path.setAttribute('points',smooth(pts,+slider.value,1).map(p=>p.x+','+p.y).join(' '));
    settings.querySelector('output').textContent=slider.value+'%';
  }
  slider.oninput=()=>{sample();try{localStorage.setItem(pref,slider.value)}catch{}};
  const adjust=button(tools,'Сглаживание карандаша',svg('M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'),()=>showSettings(settings.hidden));
  tools.insertBefore(adjust,modeBtns[1]);
  function showSettings(open){
    settings.hidden=!open;adjust.setAttribute('aria-expanded',open);
    if(open){choose(0);toggle(false);sample();slider.focus({preventScroll:true})}
  }
  showSettings(false);
  dlg.addEventListener('pointerdown',e=>{
    if(!settings.contains(e.target)&&!adjust.contains(e.target))showSettings(false);
  },true);
  dlg.addEventListener('cancel',e=>{
    if(!settings.hidden){e.preventDefault();showSettings(false);adjust.focus()}
  });
  const size=button(tools,'Толщина линии','',()=>{width=width===3?5:width===5?1.5:3;render()});
  const swatches=colors.map((c,i)=>button(tools,palette[i],'<i style="background:'+c+'"></i>',()=>{color=i;if(tool===1||tool===2)tool=0;render()}));
  const undo=button(tools,'Отменить','↶',()=>{if(vertices.length){vertices.pop();render();return}if(history.length){redo.push(strokes);strokes=history.pop();save();render()}});
  const repeat=button(tools,'Повторить','↷',()=>{if(redo.length){history.push(strokes);strokes=redo.pop();save();render()}});
  button(tools,'Разлиновка',svg('M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18'),()=>{grid=!grid;render();save()});
  const shapes=document.createElement('div');
  shapes.className='ax-shapes';shapes.hidden=true;
  dlg.append(shapes);
  const icon=svg('M3 10L8 2l5 8ZM3 14h8v8H3ZM21 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0');
  const picker=button(tools,'Построения',icon,()=>toggle(shapes.hidden));
  tools.insertBefore(picker,modeBtns[4]);
  function toggle(open){
    shapes.hidden=!open;
    picker.setAttribute('aria-expanded',open);
  }
  toggle(false);
  dlg.addEventListener('pointerdown',e=>{
    if(!shapes.contains(e.target)&&!picker.contains(e.target))toggle(false);
  },true);
  dlg.addEventListener('cancel',e=>{if(!shapes.hidden){e.preventDefault();toggle(false)}else if(tool>=TRI){e.preventDefault();choose(0)}});
  function axes(plane,mid){
    const w=canvas.clientWidth,h=Math.max(100,canvas.clientHeight-145);

    const cx=Math.round(mid.x/32)*32,cy=Math.round(mid.y/32)*32;
    const rx=Math.max(32,Math.floor(w*.40/z/32)*32);
    const ry=Math.max(32,Math.floor(h*.38/z/32)*32);
    const paths=[],labels=[];
    const pt=(a,b)=>({x:cx+a,y:cy+b});
    const k=9/z;
    paths.push([pt(-rx,0),pt(rx,0),pt(rx-k,-k/2),pt(rx,0),pt(rx-k,k/2)]);
    labels.push({...pt(rx,20/z),text:'x'});
    if(plane){
      paths.push([pt(0,ry),pt(0,-ry),pt(-k/2,-ry+k),pt(0,-ry),pt(k/2,-ry+k)]);
      labels.push({...pt(14/z,-ry+8/z),text:'y'},{...pt(-12/z,15/z),text:'0'});
      for(let d=32;d<Math.max(rx,ry);d+=32)for(const m of [-d,d]){
        if(d<rx)paths.push([pt(m,-k/3),pt(m,k/3)]);
        if(d<ry)paths.push([pt(-k/3,m),pt(k/3,m)]);
      }
    }
    const parts=paths.map(points=>({points,width:1.9/z,color:0}));
    parts[0].labels=labels;parts[0].font=18/z;
    parts[0].more=parts.slice(1).map(s=>s.points);
    return parts[0];
  }
  const figures=[
    ['Равнобедренный треугольник','M2 20L12 3l10 17Z'],
    ['Прямоугольник','M2 5h20v14H2Z'],
    ['Окружность','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'],
    ['Прямоугольный треугольник','M3 3v18h18Z'],
    ['Произвольный треугольник','M2 17L8 3l14 18Z'],
    ['Координатная плоскость','M3 12h18l-3-3m3 3-3 3M12 21V3l-3 3m3-3 3 3'],
    ['Числовая прямая','M2 12h20l-4-4m4 4-4 4M7 9v6M13 9v6']
  ];
  for(const n of [PLANE,LINE,TRI,5,8,6,7]){
    const [label,path]=figures[n-5];
    button(shapes,label,svg(path)+label,()=>{choose(n);toggle(false)});
  }
  function isAxis(s){
    // Early number lines were saved as a single five-point arrow.
    const [a,b,,c]=s.points;
    return !!s.labels||(s.points.length===5&&s.color===0&&a.y===b.y&&b.x===c.x&&b.y===c.y);
  }
  function ends(s){
    const pts=s.points.slice(0,2);
    return s.more?.length?pts.concat(s.more[0].slice(0,2)):pts;
  }
  function resize(s,side,delta){
    const [left,right,bottom,top]=ends(s);
    const d=grid?Math.round(delta/32)*32:delta;
    const min=32;
    const x0=top?.x, y0=left.y;
    const l=side===0?Math.min((x0??right.x)-min,left.x+d):left.x;
    const r=side===1?Math.max((x0??left.x)+min,right.x+d):right.x;
    const shift=(p,x,y)=>({...p,x:p.x+x,y:p.y+y});
    const result={...s,points:s.points.map((p,i)=>shift(p,i?r-right.x:l-left.x,0))};
    if(s.labels)result.labels=s.labels.map(p=>p.text==='x'?shift(p,r-right.x,0):p);
    if(!top)return result;
    const b=side===2?Math.max(y0+min,bottom.y+d):bottom.y;
    const t=side===3?Math.min(y0-min,top.y+d):top.y;
    result.labels=result.labels.map(p=>p.text==='y'?shift(p,0,t-top.y):p);
    result.more=[s.more[0].map((p,i)=>shift(p,0,i?t-top.y:b-bottom.y))];
    const k=s.font/6;
    for(const dir of [-1,1]){
      for(let x=x0+32*dir;x>l&&x<r;x+=32*dir)result.more.push([{x,y:y0-k},{x,y:y0+k}]);
      for(let y=y0+32*dir;y>t&&y<b;y+=32*dir)result.more.push([{x:x0-k,y},{x:x0+k,y}]);
    }
    return result;
  }
  function handleAt(pt){
    let best=16/z,match=null;
    for(let i=strokes.length-1;i>=0;i--){
      if(!isAxis(strokes[i]))continue;
      ends(strokes[i]).forEach((p,side)=>{
        const d=distance(pt,p);
        if(d<best){best=d;match={moving:i,side}}
      });
    }
    return match;
  }
  function axisAt(pt){
    for(let i=strokes.length-1;i>=0;i--){
      const s=strokes[i];
      if(isAxis(s)&&[s.points,...(s.more||[])].some(path=>near(pt,path,13/z)))return i;
    }
    return -1;
  }
  function moveAxis(pt){
    const s=strokes[active.moving],a=active.origin;
    if(active.side!==undefined){
      active.preview=resize(s,active.side,active.side<2?pt.x-a.x:pt.y-a.y);
      return;
    }
    const snap=v=>grid?Math.round(v/32)*32:v;
    const dx=snap(pt.x-a.x),dy=snap(pt.y-a.y);
    const shift=p=>({...p,x:p.x+dx,y:p.y+dy});
    active.preview={...s,points:s.points.map(shift),more:s.more?.map(path=>path.map(shift)),labels:s.labels?.map(shift)};
  }
  function vertex(p){
    if(vertices.some(q=>distance(p,q)*z<3))return;
    if(vertices.length<2){vertices.push(p);return}
    const [a,b]=vertices;
    if(Math.abs((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x))*z<distance(a,b)*2)return;
    change([...strokes,{points:[a,b,p,a],color,width}]);
    choose(0);
  }
  function outline(a,b,type){
    const c={x:b.x,y:a.y},d={x:a.x,y:b.y};
    if(type===5)return [{x:(a.x+b.x)/2,y:a.y},b,d,{x:(a.x+b.x)/2,y:a.y}];
    if(type===6)return [a,c,b,d,a];
    if(type===8)return [a,d,b,a];
    const radius=distance(a,b);
    return Array.from({length:161},(_,i)=>({x:a.x+radius*Math.cos(i*Math.PI/80),y:a.y+radius*Math.sin(i*Math.PI/80)}));
  }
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
    const list=active?.preview?strokes.map((s,i)=>i===active.moving?active.preview:s):strokes;
    const drawn=active?.stroke;
    const preview=drawn&&active.smoothing?{...drawn,points:smooth(drawn.points,active.smoothing,z)}:drawn;
    paint(ctx,preview?[...list,preview]:list);
    if(tool===1){
      ctx.save();ctx.globalAlpha=1;ctx.lineWidth=2/z;ctx.strokeStyle='#6633b8';ctx.fillStyle='white';
      for(const s of list.filter(isAxis))for(const p of ends(s)){
        ctx.beginPath();ctx.arc(p.x,p.y,5/z,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    if(tool===TRI){
      const pts=active?.vertex?[...vertices,active.vertex]:vertices;
      if(pts.length>1)paint(ctx,[{points:pts.length===3?[...pts,pts[0]]:pts,color,width}]);
      ctx.fillStyle=colors[color];ctx.globalAlpha=1;
      for(const p of pts){ctx.beginPath();ctx.arc(p.x,p.y,5/z,0,Math.PI*2);ctx.fill()}
    }
  }
  function paint(ctx,list){
    ctx.lineJoin=ctx.lineCap='round';
    for(const s of list){
      ctx.strokeStyle=colors[s.color];ctx.lineWidth=s.width;ctx.globalAlpha=s.marker ? .25 : 1;
      const p=s.points[0];
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.01,p.y);
      for(const pt of s.points)ctx.lineTo(pt.x,pt.y);
      for(const path of s.more||[]){
        ctx.moveTo(path[0].x,path[0].y);
        for(const pt of path)ctx.lineTo(pt.x,pt.y);
      }
      ctx.stroke();
      if(s.labels){
        ctx.fillStyle=colors[s.color];ctx.font='italic '+s.font+'px Georgia';
        ctx.textAlign='center';ctx.textBaseline='middle';
        for(const l of s.labels)ctx.fillText(l.text,l.x,l.y);
      }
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
    picker.setAttribute('aria-pressed',tool>=5);
    picker.innerHTML=tool>=5?svg(figures[tool-5][1]):icon;
    size.innerHTML='<i style="height:'+width*2+'px;background:currentColor"></i>';
    const hint=tool===TRI?'Отметьте вершину '+(vertices.length+1)+' из 3':
      tool===PLANE?'Укажите начало координат':tool===LINE?'Укажите середину прямой':
      tool===1&&strokes.some(isAxis)?'За кружок меняйте длину, за ось перемещайте':'';
    if(tip.textContent!==hint)tip.textContent=hint;
    undo.disabled=!history.length&&!vertices.length;repeat.disabled=!redo.length;
  }
  const world=p=>({x:(p.x-x)/z,y:(p.y-y)/z});
  function scale(value,p,anchor=world(p)){
    z=Math.max(.25,Math.min(5,value));x=p.x-anchor.x*z;y=p.y-anchor.y*z;render();
  }
  const point=e=>({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top});
  function erase(pt){strokes=strokes.filter(s=>![s.points,...(s.more||[])].some(path=>near(pt,path,10/z+s.width/2)))}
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
    active={origin:pt,shape:tool,smoothing:tool===0?+slider.value:0,pen:e.pointerType==='pen',id:e.pointerId};
    const hand=tool===1&&!space&&e.button===0;
    const handle=hand&&handleAt(pt);
    const hit=hand?axisAt(pt):-1;
    if(handle)Object.assign(active,handle);
    else if(hit>=0)active.moving=hit;
    else if(tool===1||space||e.button===1)active.pan=pt;
    else if(tool===TRI)active.vertex=pt;
    else if(tool===LINE||tool===PLANE)active.stroke=axes(tool===PLANE,pt);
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
    else if(active.moving!==undefined)moveAxis(pt);
    else if(active.vertex)active.vertex=pt;
    else if(active.before)erase(pt);
    else if(active.shape===LINE||active.shape===PLANE)active.stroke=axes(active.shape===PLANE,pt);
    else if(active.shape>=5)active.stroke.points=outline(active.origin,pt,active.shape);
    else if(active.stroke.line)active.stroke.points[1]=pt;
    else active.stroke.points.push(pt);
    render();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size<2)gesture=null;
    if(active?.id===e.pointerId){
      if(e.type!=='pointerup'){
        if(active.before)strokes=active.before;
        active=null;render();return;
      }
      const pt=world(point(e));
      if(active.moving!==undefined&&distance(pt,active.origin)*z>2){
        moveAxis(pt);
        change(strokes.map((s,i)=>i===active.moving?active.preview:s));
      }
      if(active.vertex)vertex(pt);
      if(active.stroke){
        if(active.shape===PLANE||active.shape===LINE){
          active.stroke=axes(active.shape===PLANE,pt);choose(1);
        }
        if(active.smoothing){
          const pts=active.stroke.points;
          if(distance(pts[pts.length-1],pt)>.1/z)pts.push(pt);
          active.stroke.points=smooth(pts,active.smoothing,z);
        }
        change([...strokes,active.stroke]);
      }
      if(active.before&&active.before.length!==strokes.length){
        const result=strokes;strokes=active.before;change(result);
      }
      active=null;render();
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
    if(e.target===slider)return;
    if(e.code==='Space'){e.preventDefault();space=true;render()}
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();(e.shiftKey?repeat:undo).click()}
  };
  dlg.onkeyup=e=>{if(e.code==='Space'){space=false;render()}};
  const observer=new ResizeObserver(render);
  const close=()=>dlg.close();
  window.addEventListener('hashchange',close);
  dlg.onclose=()=>{
    clearTimeout(timer);save();observer.disconnect();cancelAnimationFrame(frame);
    window.removeEventListener('hashchange',close);
    if(preview){
      const ctx=preview.getContext('2d');
      preview.width=960;preview.height=384;
      const {left,top,right,bottom}=bounds();
      const scale=Math.min(1,920/(right-left||1),344/(bottom-top||1));
      ctx.translate(480-(right+left)*scale/2,192-(bottom+top)*scale/2);
      ctx.scale(scale,scale);
      paint(ctx,strokes);
      preview.parentElement.classList.toggle('plain',!grid);
    }
    dlg.remove();
  };
  dlg.showModal();
  if(figure&&((x===0&&y===0&&z===1)||(plain&&(!strokes.length||480*z>canvas.clientWidth+1)))){
    const fit=geometry?Math.max(.25,(canvas.clientHeight-145)/figureHeight):1;
    z=Math.min(plain?1.65:1,canvas.clientWidth/480,fit);
    if(plain){x=(canvas.clientWidth-480*z)/2;y=0;}
  }
  observer.observe(paper);controls();render();
}
