import {village} from './village.js';

// A z-buffer for the orthographic camera doubles as a precise object picker.
// The static sun pass uses the same triangles as the on-screen model.
const {cos,sin,min,max,ceil,floor}=Math;
const sunSize=1024, resolution=25;
function render(mesh,w,h,project,image,ids,shadow){
  const depths=new Float32Array(w*h).fill(-1000);
  const a=[],b=[],c=[];
  if(ids)ids.fill(0);
  for(let i=0;i<mesh.length;i+=13){
    project(a,mesh[i],mesh[i+1],mesh[i+2]);
    project(b,mesh[i+3],mesh[i+4],mesh[i+5]);
    project(c,mesh[i+6],mesh[i+7],mesh[i+8]);
    const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1];
    const det=ux*vy-vx*uy;
    if(Math.abs(det)<.001)continue;
    const x0=max(0,ceil(min(a[0],b[0],c[0]))),x1=min(w-1,floor(max(a[0],b[0],c[0])));
    const y0=max(0,ceil(min(a[1],b[1],c[1]))),y1=min(h-1,floor(max(a[1],b[1],c[1])));
    const dp=vy/det,dq=-uy/det;
    for(let y=y0;y<=y1;y++){
      let p=((x0-a[0])*vy-(y-a[1])*vx)/det;
      let q=(ux*(y-a[1])-uy*(x0-a[0]))/det;
      for(let x=x0;x<=x1;x++,p+=dp,q+=dq){
        const r=1-p-q;
        if(p<-.00001||q<-.00001||r<-.00001)continue;
        const z=r*a[2]+p*b[2]+q*c[2],t=y*w+x;
        if(depths[t]>z)continue;
        depths[t]=z;
        if(!image)continue;
        const Z=mesh[i+2]*r+mesh[i+5]*p+mesh[i+8]*q;
        const X=mesh[i]*r+mesh[i+3]*p+mesh[i+6]*q,Y=mesh[i+1]*r+mesh[i+4]*p+mesh[i+7]*q;
        const u=floor((X+Z*.63+3)*resolution),v=floor((Y-Z*.40+5)*resolution);
        const j=v*sunSize+u,ref=Z+.135;
        const shade=(shadow[j]>ref)+(shadow[j-2]>ref)+(shadow[j+2]>ref)
          +(shadow[j-sunSize*2]>ref)+(shadow[j+sunSize*2]>ref);
        const k=1-shade*.071;
        image[t*4]=mesh[i+9]*k;
        image[t*4+1]=mesh[i+10]*k;
        image[t*4+2]=mesh[i+11]*(k*.74+.26)+shade*2+3;
        image[t*4+3]=255;
        ids[t]=mesh[i+12];
      }
    }
  }
  return depths;
}
export function camera(canvas){
  const ctx=canvas.getContext('2d');
  let current,mesh,shadow,ids,frame;
  function paint(site,angle,tilt,zoom,flatten,moving){
    if(current!==site){
      current=site;mesh=village(site);
      shadow=render(mesh,sunSize,sunSize,(v,x,y,z)=>{
        v[0]=(x+z*.63+3)*resolution;v[1]=(y-z*.4+5)*resolution;v[2]=z;
      });
    }
    const w=4*Math.ceil(min(moving?620:1660,canvas.clientWidth*(moving?1.12:2.25))/4);
    if(w===0)return;
    const h=w*.75;
    if(canvas.width!==w||!ids){
      canvas.width=w;canvas.height=h;
      ids=new Uint8Array(w*h);frame=ctx.createImageData(w,h);
    }
    const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt);
    const unit=w*zoom/(37.8-3.8*flatten);
    frame.data.fill(0);
    render(mesh,w,h,(v,x,y,z)=>{
      x-=15;y-=10;
      const back=y*ca+x*sa,up=(z-1.6)*(1-flatten*.97);
      v[0]=w/2+(x*ca-y*sa)*unit;
      v[1]=h/2+(back*st-up*ct)*unit;
      v[2]=back*ct+up*st;
    },frame.data,ids,shadow);
    ctx.putImageData(frame,0,0);
  }
  return {paint,hit:(u,v)=>ids?.[floor(v*canvas.height)*canvas.width+floor(u*canvas.width)]||0};
}
