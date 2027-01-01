// b is measured in quarters, a in tenths. Compare integers before taking roots.
export function intersections(f, k=0) {
  if (f==='a') {
    const d = 900-k*k;
    return d<0 ? [] : d===0 ? [[0,k/10]] : [-1,1].map(s=>[s*Math.sqrt(d)/10,k/10]);
  }
  if (f==='horizontal') return k<0 ? [] : k===0 ? [[0,0]] : [[-Math.sqrt(k),k],[Math.sqrt(k),k]];
  if (f==='453-1') return [-1,1].map(s=>[s*Math.sqrt(1.5),s*Math.sqrt(1.5)]);
  if (f==='453-2') return [[-Math.sqrt(3),-1],[0,2],[Math.sqrt(3),-1]];
  if (f==='453-3') return [[4,2]];
  if (f==='solve') return [[-1,3],[4,8]];
  const d = 1+k;
  const roots = d<0 ? [] : d===0 ? [1] : [1-Math.sqrt(d),1+Math.sqrt(d)];
  return roots.map(r=>{const x = f==='c' ? r : r/2; return [x,x*x];});
}
export const decimal = v => String(Number(v.toFixed(3))).replace('.',',').replace('-','−');
export const coordinate = ([x,y]) =>
  [x,y].some(n=>Math.abs(n*1000-Math.round(n*1000))>1e-8) ?
    `≈ (${decimal(x)}; ${decimal(y)})` : `(${decimal(x)}; ${decimal(y)})`;
const purple='#6633b8', teal='#007e76', ink='#464562', coral='#bd3d54';
const limits = f => f==='solve' ? [-3,6,-2,10] :
  f==='453-3'?[-1,6,-3,4]:
  f==='453-1'||f==='453-2'?[-3,3,-3,3]:
  f==='horizontal'?[-4,4,-4,5]:
  ['a','radius','worksheet','mini'].includes(f) ? [-5,5,-5,5] :
  f==='c' ? [-3,4,-4,6] : [-3,4,-3,7];
export function plane(f) {
  const [l,r,b,t] = limits(f);
  const w=420,h=410,pad=f==='mini'?28:32;
  const scale=Math.min((w-2*pad)/(r-l),(h-2*pad)/(t-b));
  const X=x=>w/2+(x-(l+r)/2)*scale, Y=y=>h/2-(y-(b+t)/2)*scale;
  return {l,r,b,t,w,h,scale,X,Y};
}
export function graphPoint(svg, event) {
  const {X,Y,scale,l,r,b,t}=plane('mark');
  const transform=svg.getScreenCTM();
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
  const x=(p.x-X(0))/scale,y=(Y(0)-p.y)/scale;
  if (x<l-.2 || x>r+.2 || y<b-.2 || y>t+.2) return null;
  const i=Math.round(x),j=Math.round(y);
  const screen=new DOMPoint(X(i),Y(j)).matrixTransform(transform);
  return Math.hypot(event.clientX-screen.x,event.clientY-screen.y)<=12 ?
    [i,j] : [Number(x.toFixed(2)),Number(y.toFixed(2))];
}
const offset = n => !n ? '' : (n>0?' + ':' − ')+decimal(Math.abs(n));
export function graph(f, {k=0,points=[],parts=3,mini,marks=[],active=-1,labels=true}={}) {
  const {l,r,b,t,w,h,X,Y,scale}=plane(f);
  const small=f==='mini', id=small?'thumb'+mini:'bounds';
  const lines=[], curves=[], texts=[], tags=[];
  const path=(d,color,width=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const text=(x,y,s,color=ink,size=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" style="font:${size}px Cambria,serif;paint-order:stroke;stroke:white;stroke-width:3px">${s}</text>`;
  const dot=(x,y,color,size=6)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${size}" stroke="white" stroke-width="2.5" fill="${color}"/>`;
  const circle=(radius)=>radius ? `<circle cx="${X(0)}" cy="${Y(0)}" r="${scale*radius}" stroke="${purple}" fill="none" stroke-width="${small?10:4}"/>` : dot(0,0,purple,7);
  const left=X(l),right=X(r),top=Y(t),bottom=Y(b);
  for(let i=l;i<=r;i++){
    lines.push(path(`M${X(i)} ${top}V${bottom}`,'#e1e3f0',small?2:1));
    if(i && !small) texts.push(text(X(i),Y(0)+20,decimal(i)));
  }
  for(let j=b;j<=t;j++){
    lines.push(path(`M${left} ${Y(j)}H${right}`,'#e1e3f0',small?2:1));
    if(j && !small) texts.push(text(X(0)-9,Y(j)+5,decimal(j),ink,17,'end'));
  }
  lines.push(path(`M${left-6} ${Y(0)}H${right+11}l-8 -5m8 5-8 5M${X(0)} ${bottom+6}V${top-11}l-5 8m5 -8 5 8`,ink,small?4:1.75));
  texts.push(text(right+12,Y(0)-10,'x',ink,small?42:21),text(X(0)+15,top-5,'y',ink,small?42:21));
  if(!small) texts.push(text(X(0)-10,Y(0)+19,'0',ink,16));
  function draw(fn,color,name,lo=l,hi=r) {
    const d=Array.from({length:241},(_,i)=>{
      const x=lo+(hi-lo)*i/240;
      return (i?'L':'M')+X(x).toFixed(2)+' '+Y(fn(x)).toFixed(2);
    }).join('');
    curves.push(path(d,color,small?10:3.7));
    if(name) tags.push([name,color]);
  }
  if(small){
    if(mini===0) draw(x=>x*x,purple);
    if(mini===1) curves.push(circle(3));
    if(mini===2) draw(x=>2*x-3,purple);
    if(mini===3) {draw(x=>6/x,purple,null,l,-1);draw(x=>6/x,purple,null,1,r);}
  } else if(f==='453-3'){
    if(parts&1) draw(Math.sqrt,purple,'y = √x',0,r);
    if(parts&2) draw(x=>x-2,teal,'y = x − 2');
  } else if(f==='453-1'||f==='453-2'){
    const first=f==='453-1';
    if(parts&1){
      curves.push(circle(first?Math.sqrt(3):2));
      tags.push([first?'x² + y² = 3':'x² + y² = 4',purple]);
    }
    if(parts&2){
      if(first) draw(x=>x,teal,'y = x');
      else draw(x=>2-x*x,teal,'y = 2 − x²');
    }
  } else if (f==='radius'||f==='a'){
    curves.push(circle(f==='radius'?Math.abs(k):3));
    tags.push([f==='radius'?'x² + y² = '+k*k:'x² + y² = 9',purple]);
    if(f==='a') draw(()=>k/10,teal,'y = '+decimal(k/10));
  } else if(f!=='blank'&&f!=='worksheet'){
    if(parts&1) draw(f==='solve'?x=>x*x-2*x:x=>x*x,purple,f==='solve'?'y = x² − 2x':'y = x²');
    if(parts&2) {
      if(f==='horizontal') draw(()=>k,teal,'y = '+decimal(k));
      else if(f==='c') draw(x=>2*x+k,teal,'y = 2x'+offset(k));
      else {
        const c=f==='b'?k/4:f==='solve'?4:2;
        draw(x=>x+c,teal,'y = x'+offset(c));
      }
    }
    if(f==='build') for(const x of [-2,-1,0,1,2]){
      if(parts&1) curves.push(dot(x,x*x,purple));
      if(parts&2) curves.push(dot(x,x+2,teal));
    }
  }
  const occupied=[];
  const markers=points.map(([x,y],i)=>{
    const label=coordinate([x,y]), width=label.length*8.6+10;
    const px=X(x),py=Y(y);
    let box='';
    if(labels){
      // Try both sides of each point, avoiding axes, other points and earlier labels.
      const candidates=[-32,8,-62,38].flatMap(dy=>[10,-width-10].map(dx=>({
        x:Math.min(w-width-3,Math.max(3,px+dx)),y:Math.min(h-28,Math.max(3,py+dy))
      })));
      const pos=candidates.find(p=>!occupied.some(s=>p.x<s.x+s.width+3&&s.x<p.x+width+3&&Math.abs(p.y-s.y)<27)
        && !points.some(([u,v])=>X(u)>p.x-7&&X(u)<p.x+width+7&&Y(v)>p.y-7&&Y(v)<p.y+32)
        && !(p.y<Y(0)+19&&p.y+25>Y(0)) && !(p.x<X(0)&&p.x+width>X(0)-15)) || candidates[0];
      occupied.push({...pos,width});
      box=`<rect x="${pos.x}" y="${pos.y}" rx="7" width="${width}" height="25" fill="#fff2f3"/>`+text(pos.x+width/2,pos.y+18,label,'#982039',17);
    }
    return `<g class="solution">${dot(x,y,coral,i===active?10:7)}${box}</g>`;
  });
  const descriptions=['Вершина в начале координат, ветви направлены вверх','Замкнутая линия, все точки равноудалены от начала координат','Прямая возрастает, пересекает ось ординат ниже нуля','Две ветви в первой и третьей четвертях, не пересекающие оси'];
  const title=tags.map(([s])=>s).join(', ') || (small?descriptions[mini]:'Координатная сетка');
  const svg=`<svg class="plane" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${id}"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs>
    ${lines.join('')}<g clip-path="url(#${id})">${curves.join('')}</g>${texts.join('')}
    ${marks.map(([x,y])=>dot(x,y,'#b34b21')).join('')}${markers.join('')}</svg>`;
  if(small) return svg;
  return `<figure class="${f==='mark'?'pick-point':''}">${svg}<figcaption>${tags.map(([s,color])=>`<span style="color:${color}">${s}</span>`).join('')}</figcaption></figure>`;
}
