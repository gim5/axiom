/* One radian on the unfolded axis has the same screen length as OP.
   A sliding window keeps long rotations inexpensive. */
(()=>{
 const RAD=Math.PI/180;
 function draw(el,s,demo){
  const series=demo?.solutions||[],eq=series.length>0;
  if((!s.layers.includes('unroll')&&!eq)||s.hide){el.hidden=true;return}
  el.hidden=false;
  const graph=el.parentElement.querySelector('.graph');
  const r=Math.min(graph.clientWidth,graph.clientHeight)/graph.viewBox.baseVal.width*200;
  const unit=Math.max(.15,r*RAD),width=el.clientWidth||600;
  const pts=eq?[]:[s.ang,...(s.q?[s.q]:[])];
  const degs=pts.map(p=>p.deg);
  const mid=eq?0:s.ang.deg;
  const from=eq?-360:Math.max(mid-360*64,Math.min(0,...degs)), to=eq?720:Math.min(mid+360*64,Math.max(0,...degs));
  const pad=eq?width/3:Math.max(70,(width-(to-from)*unit)/2);
  const X=d=>Math.round(pad+(d-from)*unit);
  const total=X(to)+pad;
  const tag=(d,str,top,c='var(--sub)')=>'<span style="left:'+X(d)+'px;top:'+top+'px;color:'+c+'">'+str+'</span>';
  let html='<div class="axis-line" style="width:'+total+'px">';
  const first=Math.ceil(from/90)*90;
  for(let d=first;d<=to;d+=90){
   html+=tag(d,'<b></b>',42);
   if(eq||degs.every(a=>Math.abs(d-a)*unit>58))html+=tag(d,Trig.format(Trig.fromDeg(d),'rad'),51);
  }
  if(eq)series.forEach(({deg,period,color,label},i)=>{
   for(let j=-7;j<8;j++){
    const d=deg+j*period;
    if(d<from||d>to)continue;
    const caption=j===0?label:Number.isInteger(d)&&d%15===0?Trig.format(Trig.fromDeg(d),'rad'):'';
    html+=tag(d,'<strong></strong>',42,color);
    if(caption)html+=tag(d,caption,1,color);
   }
  });
  else pts.forEach((p,i)=>{
    const x=X(p.deg),color=i?'#7546c8':'#2563eb';
    const a=Math.max(0,Math.min(total,X(0)));
    html+='<i style="left:'+Math.min(a,x)+'px;width:'+Math.abs(a-x)+'px;background:'+color+';top:'+(i?44:40)+'px"></i>';
    html+=tag(p.deg,'<strong></strong>',42,color)+tag(p.deg,(i?'Q':'P')+' '+Trig.format(p,'rad'),i?52:1,color);
    if(p.deg)html+=tag(p.deg,p.deg<0?'◀':'▶',28,color);
  });
  html+='</div>';
  if(el.cached!==html){
    el.innerHTML=html;el.cached=html;
    const focus=X(eq?90:s.ang.deg);
    if(eq||focus>el.scrollLeft+width-50||focus<el.scrollLeft+50||total<=width+3)el.scrollLeft=focus-width/2;
  }
 }
 globalThis.NumberLine=draw;
})();
