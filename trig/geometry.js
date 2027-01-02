/* Screen coordinates are measured from O. One unit on the circle is 200 units in SVG. */
(()=>{
'use strict';
const rad=Math.PI/180, cos=a=>Math.cos(a*rad),sin=a=>Math.sin(a*rad);
const C={sin:'#df504b',cos:'#07877c',tg:'#7945ce',ctg:'#b17610',p:'#255fea',q:'#7945ce',axis:'#495370'};
const table=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];
const pt=(r,a)=>[r*cos(a),-r*sin(a)];
const line=(x,y,X,Y,c,w=2,d='')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${d}/>`;
const dot=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
const label=(x,y,str,c=C.axis,css='',size=0)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" dominant-baseline="central" class="${css}" ${size?'style="font-size:'+size+'px"':''}>${str}</text>`;
const head=(x,y,a,c,k=1)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0 -12 -5 -9 0 -12 5Z" fill="${c}"/>`;
const arc=(r,a,b)=>`M${pt(r,a)} A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${b>=a?0:1} ${pt(r,b)}`;
const dash='stroke-dasharray="6 6"';
const colorVal=(a,k)=>Trig.value(a,k).replace(/^[=] /,'');
function backdrop(id){
 let ticks='';
 for(let i=0;i<360;i+=5){
   if(i%90===0)continue;
   const major=table.includes(i);
   ticks+=line(...pt(major?189:194,i),...pt(197,i),major?'#595d69':'#b0b4c1',major?1.7:1.05);
 }
 return `<defs>
 <linearGradient id="wedge${id}"><stop stop-color="#759efe" stop-opacity=".08"/><stop offset="1" stop-color="#458aff" stop-opacity=".24"/></linearGradient>
 <radialGradient id="pin${id}" cx=".34" cy=".2" r=".9"><stop stop-color="#61afff"/><stop offset=".57" stop-color="#2a77fc"/><stop offset="1" stop-color="#184adb"/></radialGradient>
 <pattern id="grid${id}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="#cad8ed" stroke-width="1.25" fill="none"/></pattern>
 </defs>
 ${dot(0,0,200,'#fff')}
 <g data-grid></g>
 <circle r="200" stroke="#000" stroke-width="2.65" fill="none"/>
 ${ticks}
 <g data-layer="dynamic"></g>
 <g data-ink></g>`;
}
function marker(x,y,key,id,target){
 const c=key==='P'?C.p:C.q;
 return `<g ${target?'data-handle="'+key+'"':''}>`+dot(x,y,20,c,'opacity=".12"')+dot(x,y,14,c,'opacity=".14"')+dot(x,y,10,key==='P'?'url(#pin'+id+')':c,'stroke="white" stroke-width="3"')+dot(x,y,23,'transparent')+'</g>';
}
// Six signed reference coordinates per axis, measured from the unit radius.
function referenceValues(x,y,hasX,hasY){
 const coords=[100,100*Math.SQRT2,100*Math.sqrt(3)];
 const dx=x<0?1:-1, dy=y>0?-1:1;
 let out='<g data-axis-values="">';
 for(const sign of [-1,1])for(const [i,t] of coords.entries()){
   const pos=t*sign;
   for(const vertical of [false,true]){
    const active=vertical?hasY&&Math.abs(pos+y)<1e-8:hasX&&Math.abs(pos-x)<1e-8;
    const c=active?(vertical?C.sin:C.cos):'#343e58';
    const u=vertical?dx*24:pos, v=vertical?-pos:dy*24;
    const cx=u+(sign<0?5:0), half=i?10:6;
    out+=vertical?line(-4,v,4,v,c,1.6):line(u,-4,u,4,c,1.6);
    out+='<g data-axis="'+(vertical?'y':'x')+'" data-value="'+(sign<0?'−':'')+['1/2','√2/2','√3/2'][i]+'">';
    if(sign<0)out+=line(cx-half-10,v,cx-half-3,v,c,1.3);
    out+=label(cx,v-8,['1','√2','√3'][i],c,'',15)+line(cx-half,v,cx+half,v,c,1.25)+label(cx,v+8,'2',c,'',15)+'</g>';
   }
 }
 return out+'</g>';
}
function axes(skip,x,y,refs){
 let out=line(-248,0,248,0,C.axis,1.8)+line(0,248,0,-248,C.axis,1.8)+head(251,0,0,C.axis,1.15)+head(0,-251,-90,C.axis,1.15);
 out+=label(246,18,'x',C.axis,'label')+label(-16,-244,'y',C.axis,'label');
 for(const k of [-1,1]){
  out+=line(k*200,-5,k*200,5,C.axis,1.8)+line(-5,k*200,5,k*200,C.axis,1.8);
  if(!skip&&refs){
    out+=label(k*216,18,k<0?'−1':'1',C.axis,'',18)+label(-20,-k*215,k<0?'−1':'1',C.axis,'',18);
  }else if(!skip){
    const hx=Math.abs(x-k*174)<15&&y>0?146:174;
    const hy=Math.abs(y+k*174)<15&&x<0?146:174;
    out+=label(k*hx,18,k<0?'−1':'1')+label(-19,-k*hy,k<0?'−1':'1');
  }
 }
 return out;
}
function sector(a,rest,turns,id){
 if(!rest&&!turns)return '';
 const angle=rest||Math.sign(turns)*359.9999;
 const end=pt(200,angle), size=Math.abs(angle),dir=Math.sign(angle);
 const big=arc(198.5,0,angle);
 let out='<path d="'+big+' L0 0Z" fill="url(#wedge'+id+')" opacity="'+(size>200?.48:1)+'"/>';
 const r=size<15?111:66;
 out+='<path d="'+arc(r,0,angle)+'" fill="none" stroke="#2764eb" stroke-width="2.6"/>';
 if(size>2)out+=head(...pt(r,angle),-angle-dir*85,C.p,Math.min(1.13,size/8));
 if(size>=16)out+=label(...pt(size<24?112:91,dir*Math.min(36,size/2)),'α',C.p,'label',25);
 return out;
}
function tangents(v,tg,ctg,hide){
 let out='';
 for(const k of [tg?'tg':'',ctg?'ctg':'']){
  if(!k)continue;
  const vert=k==='tg',c=C[k],a=v[k];
  const end=(t)=>vert?[200,-t]:[t,-200];
  out+=line(...end(-250),...end(250),c,1.6,'opacity=".65"');
  if(a===null)continue;
  const t=Math.max(-247,Math.min(247,a*200)),factor=Math.max(1,Math.abs(a)/1.235);
  out+=line(0,0,...end(a*200).map(b=>b/factor),c,1.9,dash);
  out+=line(...end(0),...end(t),c,4);
  if(Math.abs(a)>1.235)out+=head(...end(t),vert?-Math.sign(a)*90:(a>0?0:180),c,1.2);
  else if(Math.abs(a)>.04)out+=dot(...end(t),5,c);
  if(!hide&&Math.abs(t)>60)out+=label(...(vert?[228,-t*.54]:[t*.54,-222]),k+' α',c,'',18);
 }
 return out;
}
function scaleLabels(degrees,radians,marks,p,q,tg,ctg){
 let out='';
 for(const a of table){
   const active=Math.abs(Trig.delta(a,p))<.0000001;
   const color=active?C.p:'#262d48';
   const shiftX=tg&&(a===30||a===330)?29:0,shiftY=ctg&&(a===60||a===120)?-27:0;
   if(marks)out+=dot(...pt(200,a),4.3,'#222636','stroke="white" stroke-width="1.3"');
   const axis={0:[221,-17],90:[19,-225],180:[-222,-15],270:[22,223]};
   let [x,y]=axis[a]||pt(231,a);
   x+=shiftX;y+=shiftY;
   if(degrees){
     const dual={0:[264,-17],90:[19,-271],180:[-266,-15],270:[22,271]};
     let [dx,dy]=radians?(dual[a]||pt(277,a)):[x,y];
     if(radians&&(shiftX||shiftY)){dx+=shiftX*.83;dy+=shiftY*.83}
     out+=label(dx,dy,a+'°',radians?'#6e7890':color,'degree',16);
   }
   if(!radians)continue;
   const [n,d]=Trig.edit(Trig.fromDeg(a),'rad').split('/');
   if(!d)out+=label(x,y,n,color,'',22);
   else {
    const w=2+n.length*5.25;
    out+=label(x,y-10.7,n,color,'',19)+line(x-w,y+1,x+w,y+1,color,1.35)+label(x,y+11.5,d,color,'',18);
   }
 }
 return out;
}
function render(svg,s,demo,id){
 const h=key=>s.layers.includes(key),ang=s.ang, v=Trig.values(ang), {rest,turns,pos,quadrant}=Trig.split(ang);
 const x=v.cos*200,y=-v.sin*200,q=s.q&&Trig.split(s.q).pos;
 const eq=!!demo?.points,show=!s.hide,scaled=show&&(h('deg')||h('rad'));
 const box=scaled&&h('deg')&&h('rad')?298:264;
 if(svg.dataset.box!==String(box)){
   svg.dataset.box=box;
   svg.setAttribute('viewBox',[-box,-box,box*2,box*2].join(' '));
 }
 const hasX=h('x')||h('cos'),hasY=h('y')||h('sin');
 
 let g='';
 if(h('quarter')||s.sign){
  for(let i=0;i<4;i++){
    const a=45+i*90,sign=s.sign?Math.sign(Trig.values(Trig.fromDeg(a))[s.sign]):0;
    if(sign||quadrant===i+1)g+='<path d="'+arc(197,i*90,i*90+90)+'L0 0Z" fill="'+(sign<0?'#ffe9e8':sign>0?'#d7f9ef':'#e6eeff')+'" opacity=".65"/>';
    const radius=([x,y].some(n=>Math.abs(Math.abs(n)-88)<15)&&(hasX||hasY))?103:125;
    if(h('quarter'))g+=label(...pt(radius,a),['I','II','III','IV'][i],quadrant===i+1?C.p:'#647498','',22);
    if(sign)g+=label(...pt(158,a),sign>0?'+':'−',sign>0?C.cos:C.sin,'',32);
  }
 }
 if(!eq&&!demo?.suppressSector)g+=sector(ang,rest,turns,id);
 if(h('tri')&&quadrant){
  g+='<path d="M0 0 H'+x+' V'+y+'Z" fill="#61a0ff" fill-opacity=".12" stroke="#6086d7" stroke-width="2"/>';
  if(Math.min(Math.abs(x),Math.abs(y))>22)g+='<path d="M'+(x-Math.sign(x)*15)+' 0v'+(Math.sign(y)*15)+'h'+(Math.sign(x)*15)+'" fill="none" stroke="#51648f" stroke-width="1.5"/>';
 }
 const refs=show&&h('axisValues')&&!demo;
 g+=axes(eq||!!demo?.suppressP,hasX?x:0,hasY?y:0,refs);
 if(!eq){
   if(scaled||h('marks'))g+=scaleLabels(show&&h('deg'),show&&h('rad'),h('marks'),pos,q,h('tg'),h('ctg'));
   if(s.trace!=null){const end=pt(200,s.trace);g+=line(0,0,...end,'#8894b5',1.9,dash)+dot(...end,6,'#a1aacc')}
   if(h('tg')||h('ctg'))g+=tangents(v,h('tg'),h('ctg'),!show);
   if(hasX){
    if(Math.abs(x)>1)g+=line(x,y,x,0,C.cos,2.1,dash)+line(0,0,x,0,C.cos,4.7);
    if(Math.abs(x)>22&&Math.abs(y)>18)g+=dot(x,0,4.6,C.cos);
    if(Math.abs(x)>70)g+=label(refs?Math.sign(x)*53:x*.54,y>0?-18:20,'cos α',C.cos,'',19);
   }
   if(hasY){
    if(Math.abs(y)>1)g+=line(x,y,0,y,C.sin,2.1,dash)+line(0,0,0,y,C.sin,4.7);
    if(Math.abs(y)>22&&Math.abs(x)>18)g+=dot(0,y,4.6,C.sin);
    if(Math.abs(y)>64)g+=label(x<0?32:-32,refs?Math.sign(y)*52:y*.45,'sin α',C.sin,'',19);
   }
 }
 if(refs)g+=referenceValues(x,y,hasX,hasY);
 if(demo?.svg)g+=demo.svg;
 if(!eq&&!demo?.suppressP){
   const close=q!=null&&Math.abs(Trig.delta(q,pos))<6;
   if(q!=null&&!close){
     const Q=pt(200,q);
     g+=line(0,0,...Q,C.q,2.8,'stroke-dasharray="9 4"')+marker(...Q,'Q',id,s.link==='free')+letter(q,'Q',C.q);
   }
   const overlap=(!quadrant&&((hasX&&!v.sin)||(hasY&&!v.cos)));
   g+=line(0,0,x,y,C.p,overlap?1.75:3.55,overlap?'stroke-dasharray="6 6"':'')+marker(x,y,'P',id,!s.locked)+letter(pos,close?'P, Q':'P',C.p);
 }
 g+=dot(0,0,4.6,'#293654');
 if(!eq){
  let a=[226,314,135,45].find(t=>Math.abs(Trig.delta(t,pos))>24&&(q==null||Math.abs(Trig.delta(t,q))>24));
  g+=label(...pt(26,a),'O','#323f5e','label',22);
 }
 const grid=svg.querySelector('[data-grid]');
 if(h('grid')!==grid.hasChildNodes())grid.innerHTML=h('grid')?'<rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#grid'+id+')"/>':'';
 svg.querySelector('[data-layer]').innerHTML=g;
 function letter(a,str,c){
   if(scaled||h('tg')||h('ctg')){
     const candidates=[9,-9,14,-14,19,-19];
     const dr=str.length>1?154:172;
     const good=t=>{
       const [u,v]=pt(dr,a+t);
       return Math.min(Math.abs(u),Math.abs(v))>(refs?45:30) &&
         (!hasX||Math.abs(u-x)>14||v*y<0)&&(!hasY||Math.abs(v-y)>16||u*x<0)&&
         (!q||Math.abs(Trig.delta(a+t,str==='Q'?pos:q))>5);
     };
     const diff=candidates.find(good)??9;
     return label(...pt(dr,a+diff),str,c,'point-label',str.length>1?20:24);
   }
   const n=Math.round(a/90)*90, dist=Trig.delta(n,a);
   const shift=Math.abs(dist)<8?(dist<0?-1:1)*(9-Math.abs(dist)):0;
   return label(...pt(str.length>1?237:229,a+shift),str,c,'point-label',str.length>1?21:26);
 }
}
globalThis.Geometry={render,backdrop,arc,pt,dot,line,C,table,colorVal};
})();
