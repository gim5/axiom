// Orthographic model. All lengths are in millimetres, the axle is the Z axis.
const TAU = Math.PI * 2;
const {sin, cos, hypot} = Math;
// Height map for the grooves, shoulder blocks and fine sipes.
function tread(ctx){
  ctx.fillStyle='white';
  ctx.fillRect(0,0,1024,256);
  ctx.strokeStyle='#050505';
  function groove(width, ...p){
    ctx.lineWidth=width; ctx.beginPath();
    for(let i=0;i<p.length;i+=2) ctx.lineTo(p[i],p[i+1]);
    ctx.stroke();
  }
  for(const sign of [1,-1]){
    ctx.save();
    if(sign<0){ctx.translate(1024,65);ctx.scale(-1,1)}
    for(let y=-256;y<420;y+=128){
      groove(19,-4,y+2,166,y+23,239,y+55);
      groove(7,62,y+53,182,y+71,220,y+88);
      groove(5,69,y+72,164,y+85);
      groove(11,237,y+56,314,y+83,365,y+126);
      groove(5,259,y+114,322,y+130,355,y+161);
      groove(6,392,y+15,464,y+63);
      groove(4,390,y+34,434,y+65);
    }
    for(const x of [234,382]){
      groove(39,x,-128,x,256);
      ctx.strokeStyle='#555';groove(4,x-9,-128,x-9,256);ctx.strokeStyle='#050505';
    }
    ctx.restore();
  }
}

function sidewall(ctx,[b,p,d]){
  ctx.fillStyle='black';ctx.fillRect(0,0,4096,256);
  for(const y of [26,35,41,194,201,220,239]){
    ctx.fillStyle='#be0000';ctx.fillRect(0,y,4096,3);
  }
  for(let i=0;i<4096;i+=6){
    ctx.fillStyle='#760000';ctx.fillRect(i,45,2,18);
    ctx.fillRect(i,182,2,10);
  }
  ctx.textAlign='center';
  function label(x,y,size,str,ink='#fe001e'){
    ctx.font='bold '+size+'px Arial, sans-serif';
    ctx.fillStyle=ink;
    ctx.fillText(str,x,y);
  }
  label(2048,155,97,b+'/'+p+' R'+d,'#ffff00');
  for(const x of [1705,2391]){
    ctx.fillStyle='#fd2800';ctx.fillRect(x-29,114,58,4);
  }
  label(1024,159,94,'A X I O M');
  label(3072,145,57,'R A D I A L');
  label(0,145,53,'T U B E L E S S');label(4096,145,53,'T U B E L E S S');
  for(const x of [522,3574]){
    label(x,119,29,'RADIAL  /  TUBELESS');
    label(x,152,23,'STEEL BELTED RADIAL');
  }
  for(const x of [1430,2666]){
    label(x,115,26,'OUTSIDE');
    label(x,150,26,'ROTATION    ▸');
  }
}

function geometry([b,p,d]){
  const R=d*12.7,H=b*p/100,T=R+H,Z=b/2;
  const data=[];
  function quad(a,c,e,g){
    data.push(...a,...c,...e,...a,...e,...g);
  }
  // Lathe a profile. Its points contain radius, depth and ambient occlusion.
  function ring(path,kind,segments=144,cx=0,cy=0,begin=-Math.PI,end=Math.PI){
    for(let j=1;j<path.length;j++){
      const [r1,z1]=path[j-1], [r2,z2]=path[j];
      const len=hypot(r2-r1,z2-z1);
      const nr=(z1-z2)/len,nz=(r2-r1)/len;
      function pair(i){
        const a=begin+(end-begin)*i/segments,s=sin(a),c=cos(a);
        function point([r,z,ao=1,n]){
          const u=kind===0?z/b+.5:a/TAU+.5,v=kind===0?a/TAU*30:(T-r)/H;
          return [cx+s*r,cy+c*r,z,s*(n?sin(n):nr),c*(n?sin(n):nr),n?cos(n):nz,kind,ao,0,u,v];
        }
        return [point(path[j-1]),point(path[j])];
      }
      let last=pair(0);
      for(let i=1;i<=segments;i++){
        const next=pair(i);
        quad(last[0],last[1],next[1],next[0]);last=next;
      }
    }
  }
  const wall=[[R-1,Z*.85,.35,-.65],[R+H*.08,Z*.9,.87,-.53],
    [R+H*.35,Z,.97,-.02],[R+H*.57,Z*.985,1,.14],[T-H*.24,Z*.933,1,.38],[T-H*.195,Z*.905,1,.53]];
  ring(wall,1);
  ring(wall.map(([r,z,a,n])=>[r,-z,a,Math.PI-n]).reverse(),1);
  const road=[[T-H*.195,Z*.905,1,.53],[T-H*.12,Z*.84,1,.76],[T-H*.064,Z*.746,1,1.14],
    [T-H*.028,Z*.62,1,1.43],[T-H*.022,Z*.58,1,1.47],[T-H*.017,Z*.50,1,1.5],[T-H*.006,Z*.315,1,1.53],[T,Z*.12,1,1.56]];
  ring([...road,...road.map(([r,z,a,n])=>[r,-z,a,Math.PI-n]).reverse()],0,192);

  const z=Z*.88;
  ring([[R-15,-z,.25],[R-15,z-8,.5],[R-8,z,.8],[R,z],[R+2,z-3],[R+2,z-9,.55]],3);
  ring([[R-13,z-8,.5],[R-9,z-2,.94],[R-6,z+1],[R-2,z+1],[R,z-.8]],2);
  ring([[R-16,z-15,.4],[R-13,z-10,.6],[R-11,z-8]],4);
  ring([[R-14,-z,.5],[R+2,-z,.58]],4);
  ring([[0,z-57,.15],[R*.83,z-57,.21],[R*.91,z-67,.24],[R-14,z-64,.32]],3);
  ring([[R*.25,z-45,.3],[R*.45,z-45,.8],[R*.72,z-45,.95],[R*.81,z-45,.49],[R*.82,z-50,.34]],5);
  ring([[R*.16,z-32],[R*.35,z-32,.55],[R*.42,z-46,.62]],4);
  // Brake caliper.
  ring([[R*.59,z-44,.3],[R*.59,z-31,.54],[R*.64,z-25],[R*.8,z-25],[R*.85,z-31],[R*.85,z-52,.45]],6,26,0,0,1.03,2.1);
  ring([[R*.68,z-24],[R*.69,z-24]],8,18,0,0,1.37,1.78);
  ring([[R*.71,z-24],[R*.73,z-24]],8,18,0,0,1.37,1.78);

  // Five forked, chamfered spokes with a polished face and dark edges.
  function normalOf(points){
    const [a,c,e]=points;
    const u=c.map((x,i)=>x-a[i]),v=e.map((x,i)=>x-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=hypot(...n)||1;
    return n.map(x=>x*(n[2]<0?-1:1)/len);
  }
  function panel(points,kind){
    const normal=normalOf(points);
    quad(...points.map(p=>[...p,...normal,kind,1,0,0,0]));
  }
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    for(const dir of [-1,1]){
      function section(l,x,w,depth){
        const point=(dx,dz)=>[(x+dx)*dir*cos(a)+l*sin(a),l*cos(a)-(x+dx)*dir*sin(a),z+depth+dz];
        return [point(-w-6,-30),point(-w-4,-4),point(-w,0),point(w,0),point(w+5,-6),point(w+8,-30)];
      }
      const ribs=Array.from({length:15},(_,j)=>{
        const t=j/14;
        return section(R*(.19+.735*t),10+(R*.306-10)*t**1.6,10.5-2*Math.sin(t*3)+2*t**8,
          -16+43*t-24*t*t-7*t**10);
      });
      for(let m=0;m<5;m++){
        const kind=[3,4,2,2,3][m];
        let last;
        ribs.forEach((row,j)=>{
          const normal=normalOf([ribs[Math.max(0,j-1)][m],ribs[Math.min(14,j+1)][m],row[m+1]]);
          const point=i=>[...row[i],...normal,kind,.72+.28*Math.min(j/4,1),0,0,0];
          const pair=[point(m),point(m+1)];
          if(last)quad(last[0],pair[0],pair[1],last[1]);
          last=pair;
        });
      }
    }
  }
  ring([[0,z-11],[R*.22,z-11],[R*.25,z-15,.72],[R*.29,z-25,.35],[R*.29,z-37,.28]],2,96);
  for(let i=0;i<5;i++){
    const a=TAU*(i+.5)/5,x=R*.188*sin(a),y=R*.188*cos(a);
    ring([[0,z-9,.2],[11,z-9,.32],[13,z-10,.81]],3,32,x,y);
    ring([[0,z-7,.48],[6,z-7],[8,z-9,.58]],2,6,x,y);
    ring([[0,z-6,.4],[4,z-6,.16]],3,6,x,y);
  }
  ring([[0,z-5],[24,z-5],[27,z-10]],3,72);
  ring([[21,z-4],[23,z-4],[25,z-6]],2,72);
  ring([[0,z-1],[20,z-3],[21,z-5]],7,72);
  for(const dir of [-1,1]){
    panel([[0,13,z],[dir*13,-9,z],[dir*8,-9,z],[0,5,z]],8);
  }
  panel([[-6,-4,z+1],[6,-4,z+1],[8,-7,z+1],[-8,-7,z+1]],8);
  return new Float32Array(data);
}

// A small software rasterizer keeps the same model on computers without WebGL.
// Relief and pigments are baked once per marking, not once per frame.
function texture(width,paint,wall=false){
  const c=document.createElement('canvas');
  c.width=width;c.height=256;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  paint(ctx);
  const bytes=ctx.getImageData(0,0,width,256).data;
  const tex=new Int16Array(width*256);
  const end=bytes.length-1;
  for(let i=0;i<tex.length;i++){
    const j=i*4;
    const dx=bytes[(j+8)&end]-bytes[(j-8)&end];
    const dy=bytes[(j+width*8)&end]-bytes[(j-width*8)&end];
    const ink=wall?bytes[j+1]*.55+bytes[j+2]*.13:0;
    tex[i]=(wall ? .16*(dx+dy)+ink:.105*dx+.15*dy-.16*(255-bytes[j]));
  }
  return tex;
}
const ramp=x=>Math.min(1,Math.max(0,x));
function band(x,a,b,t){
  return ramp((x-a)/t+.5)*ramp((b-x)/t+.5);
}
function light(n,m,z,x,y,kind,ao,rim){
  const lambert=Math.max(0,-n*.48+m*.78+z*.39);
  const highlight=Math.max(0,-n*.286+m*.463+z*.839);
  if(kind<2){
    const edge=(1-Math.abs(z))**3;
    return ao*(17+lambert*39+highlight**16*34+edge*14+Math.max(n,0)*ramp(m+.3)*19)*(.52+.48*ramp(1+y/(rim+100)));
  }
  if(kind===5){
    const a=Math.atan2(y,x);
    return ao*(76+27*sin(2*a)+21*sin(4*a));
  }
  if(kind===6)return ao*(140+lambert*123);
  if(kind===7)return 130+116*ramp(.55+y/42-x/60);
  if(kind===8)return 245;
  const rx=2*n*z, ry=2*m*z;
  const h=ry+rx*.31+.14*y/rim;
  const env=16+92*ramp(h)+155*band(h,.43,.85,.11)+200*band(h,-.71,-.18,.18)
    +96*band(rx-.29*ry,-.89,-.58,.13)+211*band(rx+.46*ry,.47,.69,.085);
  const face=80+148*ramp(.55+.55*y/rim-.45*x/rim);
  const value=face*(.39+.38*lambert)+env*.54+highlight**24*73;
  return ao*value*(kind===2?1.18:kind===3?.22:.57);
}

function raster(mesh,frame,depth,treadMap,wallMap,yaw,pitch,scale,rim){
  const {width:w,data:rgba}=frame;
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),s=w*scale/800;
  const X=[],Y=[],Z=[],U=[],V=[],L=[];
  depth.fill(-1000);rgba.fill(0);
  let seed=1057;
  for(let i=0;i<mesh.length;i+=33){
    const k=mesh[i+6],wall=k===1;
    for(let j=0;j<3;j++){
      const p=i+11*j,x=mesh[p],y=mesh[p+1],z=mesh[p+2],z0=z*cy-x*sy;
      X[j]=w/2+s*(x*cy+z*sy);
      Y[j]=w/2-s*(y*cp-z0*sp);
      Z[j]=y*sp+z0*cp;
      const n=mesh[p+3],m=mesh[p+4],l=mesh[p+5],nz=l*cy-n*sy;
      L[j]=light(n*cy+l*sy,m*cp-nz*sp,m*sp+nz*cp,x,y,k,mesh[p+7],rim);
      U[j]=k===5?x:mesh[p+9]*(wall?4096:1024);
      V[j]=k===5?y:mesh[p+10]*256;
    }
    const x0=X[0],y0=Y[0],ax=X[1]-x0,ay=Y[1]-y0,bx=X[2]-x0,by=Y[2]-y0;
    const det=ax*by-bx*ay;
    if(Math.abs(det)<.001)continue;
    const xmin=Math.max(0,Math.ceil(Math.min(x0,X[1],X[2])));
    const xmax=Math.min(w-1,Math.floor(Math.max(x0,X[1],X[2])));
    const ymin=Math.max(0,Math.ceil(Math.min(y0,Y[1],Y[2])));
    const ymax=Math.min(w-1,Math.floor(Math.max(y0,Y[1],Y[2])));
    const da=by/det,db=-ay/det;
    for(let y=ymin;y<=ymax;y++){
      let a=((xmin-x0)*by-(y-y0)*bx)/det;
      let b=(ax*(y-y0)-ay*(xmin-x0))/det;
      for(let x=xmin;x<=xmax;x++,a+=da,b+=db){
        const c=1-a-b;
        if(a<-.00001||b<-.00001||c<-.00001)continue;
        const t=y*w+x,z=Z[0]*c+Z[1]*a+Z[2]*b;
        if(z<depth[t])continue;
        depth[t]=z;
        const j=t*4;
        let l=L[0]*c+L[1]*a+L[2]*b;
        let red=.92,green=.958,blue=1.04;
        seed=(Math.imul(seed,1664525)+1013904223)|0;
        if(k<2){
          const u=Math.floor(U[0]*c+U[1]*a+U[2]*b),v=Math.floor(V[0]*c+V[1]*a+V[2]*b);
          const bump=wall?wallMap[(u&4095)+4096*(v&255)]:treadMap[(u&1023)+1024*(v&255)];
          l+=bump*(bump>85?1:.27+l*.011)+(seed>>27)*.42;
          red=.86;green=.918;blue=1.03;
        }else if(k===5){
          const u=U[0]*c+U[1]*a+U[2]*b,v=V[0]*c+V[1]*a+V[2]*b;
          const radius=Math.sqrt(u*u+v*v);
          const row=(radius/rim-.48)*11;
          const col=Math.atan2(v,u)*24/TAU+.32*Math.floor(row);
          if(row>0&&row<3&&4*(col-Math.round(col))**2+(row%1-.5)**2<.018)l=15;
          else l+=sin(radius*3)*7;
        }else if(k===6){red=1.07;green=.175;blue=.057}
        else if(k===7){red=.4;green=.28;blue=1.12}
        else l+=(seed>>27)*.18;
        l=Math.max(5,l);
        rgba[j]=l*red;rgba[j+1]=l*green;rgba[j+2]=l*blue+2;rgba[j+3]=255;
      }
    }
  }
}

export function wheel(canvas){
  const ctx=canvas.getContext('2d');
  const treadMap=texture(1024,tread);
  let prev='',mesh,wallMap,frame,depth;
  return {draw(size,yaw,pitch,moving,scale){
    const px=Math.ceil(Math.min(moving?460:1440,canvas.clientWidth*(moving?1:2.2)));
    if(!px)return;
    if(!frame||canvas.width!==px){
      canvas.width=canvas.height=px;
      frame=ctx.createImageData(px,px);
      depth=new Float32Array(px*px);
    }
    if(String(size)!==prev){
      mesh=geometry(size);
      wallMap=texture(4096,ctx=>sidewall(ctx,size),true);
      prev=String(size);
    }
    raster(mesh,frame,depth,treadMap,wallMap,yaw,pitch,scale,size[2]*12.7);
    ctx.putImageData(frame,0,0);
  }};
}
