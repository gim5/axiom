// Procedural architectural model. X and Y are the plan coordinates, Z is height.
import {find,inside,contains} from './land.js';
const tau=Math.PI*2;
const {sin,cos,min,max}=Math;
export function village(site){
  const mesh=[];
  let id=0,seed=753;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const choice=a=>a[Math.floor(rand()*a.length)];
  let X=0,Y=0,c=1,s=0;
  function origin(x=0,y=0,turn=0){
    X=x;Y=y;c=cos(turn*tau/4);s=sin(turn*tau/4);
  }
  function world([x,y,z]){return [X+x*c-y*s,Y+y*c+x*s,z]}
  function face(color,...points){
    const p=points.map(world);
    const [a,b,d]=p;
    const u=b.map((v,i)=>v-a[i]),v=d.map((n,i)=>n-a[i]);
    let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
    const l=Math.hypot(nx,ny,nz)||1;
    const light=.76+.12*nz/l+.28*max(0,(-.63*nx+.4*ny+nz)/l);
    const r=(color>>16)*light,g=(color>>8&255)*light,b1=(color&255)*light;
    for(let i=2;i<p.length;i++)mesh.push(...a,...p[i-1],...p[i],r,g,b1,id);
  }
  function rect(x,y,z,w,h,color){
    face(color,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
  }
  function box(x,y,z,w,h,t,color,top=color){
    const A=[x,y,z],B=[x+w,y,z],C=[x+w,y+h,z],D=[x,y+h,z];
    const [a,b,c,d]=[A,B,C,D].map(([u,v])=>[u,v,z+t]);
    face(color,A,B,b,a);face(color,B,C,c,b);face(color,C,D,d,c);face(color,D,A,a,d);
    face(top,a,b,c,d);
  }
  // Faceted crowns, bushes, and small details with consistent scene lighting.
  function ball(x,y,z,w,h,t,color,n=7){
    const phase=rand()*tau;
    let last;
    const layers=n>=7?4:3;
    for(let j=0;j<=layers;j++){
      const lat=(j/layers-.5)*Math.PI;
      const row=[];
      for(let i=0;i<n;i++){
        const a=tau*i/n+phase+j*.27,r=cos(lat)*(.91+.15*rand());
        row.push([x+w*r*cos(a),y+h*r*sin(a),z+t*sin(lat)]);
      }
      if(last)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j>1)face(color,last[i],last[k],row[i]);
        if(j<layers)face(color,last[k],row[k],row[i]);
      }
      last=row;
    }
  }
  function post(x,y,z,w,t,color){box(x-w/2,y-w/2,z,w,w,t,color)}
  const white=0xfff3d9,wood=0x9b5931,dark=0x52332b,slate=0x40536d,glass=0x497691;
  function roof(x,y,w,h,z,rise,color,trim,step=.52){
    const a=x-.25,b=x+w+.25,f=y+h+.28,k=y-.28,mid=y+h/2;
    for(const dir of [-1,1]){
      const e=dir<0?k:f;
      function sheet(lo,hi,offset,ink){
        const edge=z+offset,ridge=edge+rise;
        const u=[lo,e,edge],v=[hi,e,edge],m=[lo,mid,ridge],n=[hi,mid,ridge];
        if(dir>0)face(ink,v,u,m,n);else face(ink,u,v,n,m);
      }
      sheet(a,b,0,color);
      const count=Math.ceil((b-a)/step);
      for(let i=1;i<count;i++){
        const q=a+(b-a)*i/count;
        sheet(q-.024,q+.024,.036,trim);
      }
      box(a,e-.07,z-.16,b-a,.14,.18,trim);
      for(const q of [a,b]){
        const v=[q,e,z],u=[q,mid,z+rise];
        face(trim,v,u,[q,mid,z+rise-.19],[q,e,z-.19]);
      }
    }
    for(const q of [x,x+w]){
      const triangle=[[q,y,z-.18],[q,y+h,z-.18],[q,mid,z+rise-.05]];
      face(wood,...(q===x?triangle.reverse():triangle));
    }
    box(a-.03,mid-.085,z+rise-.05,b-a+.06,.17,.13,trim);
  }
  function chimney(x,y,z){
    box(x,y,z,.6,.59,1.7,0xaa5641);
    box(x-.08,y-.08,z+1.6,.76,.75,.19,0xf5dbc2);
    box(x+.07,y+.07,z+1.79,.46,.45,.18,slate);
  }
  function windowAt(x,y,w,z=1,h=1.42){
    box(x,y,z,w,.1,h,white);
    for(let i=0;i<2;i++){
      const l=x+.09+i*(w-.12)/2;
      box(l,y+.095,z+.09,w/2-.15,.045,h-.18,glass);
      box(l,y+.14,z+h*.66,w/2-.15,.02,h*.21,0x93bed1);
    }
    box(x-.1,y,z-.05,w+.2,.24,.14,white);
    box(x-.05,y,z+h,w+.1,.18,.1,white);
  }
  function door(x,y,w=1.2){
    box(x,y,.18,w,.14,2.08,white);
    box(x+.1,y+.14,.19,w-.2,.07,1.96,0x46656b);
    box(x+.2,y+.21,1.25,w-.4,.03,.69,0x92b2bf);
    box(x+.22,y+.21,.97,.11,.08,.08,0xffcb6d);
    box(x-.22,y+.12,.015,w+.44,.43,.18,0xc0ad95);
  }
  function home(o){
    const [x,y,w,h]=o.rects[0],[a,b,l,m]=o.rects[1];
    const red=0xcc5032,edge=0x983722;
    for(const [u,v,f,g] of o.rects){
      box(u,v,0,f,g,.38,0x88776b);
      box(u,v,.38,f,g,2.84,0xf1d1a2);
      for(const j of [u,u+f-.19])for(const k of [v,v+g-.19])box(j-.03,k-.03,.36,.25,.25,2.88,white);
      for(let n=0;n<11;n++)box(u,v+g,.5+n*.235,f,.014,.028,0xd5a980);
    }
    for(const u of [x+1,x+4.1,x+7.25]){
      origin(u+1.6,y,2);windowAt(0,0,1.6);
    }
    for(const u of [x,x+w]){
      origin(u,u===x?y:y+h,u===x?1:-1);
      windowAt(.92,0,1.48);windowAt(h-2.37,0,1.48);
    }
    origin();
    for(let u=x+.65;u+1.6<x+w;u+=2.69)if(u+1.6<a||u>a+l)windowAt(u,y+h,1.6);
    windowAt(a+2.03,b+m,1.41);
    door(a+.44,b+m);
    roof(x,y,w,h,3.2,2.08,red,edge);
    origin(a+l,b-2,1);roof(0,0,m+2,l,3.18,1.3,red,edge);
    origin();
    face(0xefd4a7,[a+l,b+m+.01,3.02],[a,b+m+.01,3.02],[a+l/2,b+m+.01,4.4]);
    windowAt(a+1.6,b+m+.02,.8,3.17,.65);
    chimney(x+w-2.25,y+h*.34,4.15);
    // Roof lights and a slim flashing around them.
    for(const u of [x+w-3.5,x+w-2.16]){
      const z=v=>5.28-v*2.08/(h/2+.28),mid=y+h/2;
      for(const [off,color] of [[0,0xf3dcbd],[.09,0x49788e]]){
        const lo=u+off,hi=u+1.04-off,p=.65+off,q=2.1-off;
        face(color,[hi,mid+q,z(q)+.06+off],[lo,mid+q,z(q)+.06+off],[lo,mid+p,z(p)+.06+off],[hi,mid+p,z(p)+.06+off]);
      }
    }
  }
  function hut(o){
    const [x,y,w,h]=o.rects[0],odd=o.turn%2!==0;
    const l=odd?h:w,m=odd?w:h,garage=o.kind==='garage',bath=o.kind==='bath';
    origin(x+w/2,y+h/2,o.turn);
    const a=-l/2,b=-m/2,z=garage?2.54:bath?2.65:2.26;
    box(a,b,0,l,m,.22,0x988470);
    box(a,b,.22,l,m,z-.23,garage?0xe5d6b7:bath?0xc0793e:0xa95436);
    if(!garage)for(let j=0;j<10;j++){
      const v=.28+j*(z-.25)/10;
      box(a-.02,b-.028,v,l+.04,m+.056,.045,bath?0x97592d:0x743c2e);
    }
    for(const u of [a,-a])for(const v of [b,-b])post(u,v,.17,.15,z-.18,garage?white:wood);
    if(garage){
      box(-1.72,-b,0,3.44,.15,2.32,0x6a7280);
      for(let i=0;i<8;i++)box(-1.58,-b+.15,.04+i*.267,3.16,.045,.244,0xc9d2d6);
      for(let i=-1;i<=1;i++)box(i-.38,-b+.198,1.69,.76,.02,.17,slate);
    }else{
      door(a+.56,-b);
      windowAt(-a-1.96,-b,1.33,1.01,1.05);
      if(bath)windowAt(-.65,-b,1.3,1.01,1.05);
    }
    roof(a,b,l,m,z,bath?1.32:1.04,garage?slate:bath?0xa13d2a:0x39716a,garage?0x293449:bath?0x763426:0x255050);
    if(bath)chimney(-a-1.6,-.93,z+.48);
    origin();
  }
  function greenhouse([x,y,w,h]){
    box(x,y,.03,w,h,1.34,0x86bfbc);
    for(const dir of [1,-1]){
      const edge=dir===1?y+h:y,mid=y+h/2;
      const panel=(a,b,z,col)=>{
        const list=[[a,edge,1.38+z],[b,edge,1.38+z],[b,mid,2.17+z],[a,mid,2.17+z]];
        face(col,...(dir===1?list.reverse():list));
      };
      panel(x,x+w,0,0x9fdae3);
      for(let u=x;u<=x+w;u++){
        panel(u-.033,u+.033,.018,white);
        post(u,edge,.03,.077,1.36,white);
      }
      box(x,edge-.05,1.27,w,.1,.13,white);
      face(0x77bcbf,[x,edge,1.32],[x,mid,2.16],[x,mid,1.32]);
      face(0x77bcbf,[x+w,edge,1.32],[x+w,mid,2.16],[x+w,mid,1.32]);
    }
    box(x,y+h/2-.06,2.12,w,.12,.1,white);
  }
  function tree(x,y,pine){
    post(x,y,0,.4,3.4,wood);
    if(pine){
      for(let i=0;i<4;i++){
        const r=1.85-.31*i;
        const v=a=>[x+cos(a)*r,y+sin(a)*r,1+i*.98];
        for(let j=0;j<10;j++)face(i%2?0x357750:0x256246,v(j*tau/10),v((j+1)*tau/10),[x,y,4.3+i*.74]);
      }
      return;
    }
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      ball(x+1.05*cos(a),y+1.05*sin(a),2.72+rand()*.36,1.29,1.18,1.32,choice([0x519039,0x739f34,0x88af32,0x459443]));
    }
    ball(x,y,3.84,1.56,1.58,1.47,0x8db738,9);
    for(let j=0;j<24;j++){
      const a=j*tau/12+rand()*.21,r=j<12?2.05:1.26;
      ball(x+r*cos(a),y+r*sin(a),j<12?2.9+rand()*.75:4.22+rand()*.27,.17,.17,.19,0xf44217,5);
    }
  }
  function gazebo([x,y,w,h]){
    box(x,y,0,w,h,.32,wood);
    for(let i=0;i<=w;i+=.5)for(let j=0;j<=h;j+=.5){
      if((i===0||i===w||j===h||j===0)&&(j!==0||Math.abs(i-w/2)>1))post(x+i,y+j,.27,.12,1,white);
    }
    for(const u of [x,x+w])for(const v of [y,y+h])post(u,v,0,.24,2.8,white);
    roof(x,y,w,h,2.69,1.2,0x438281,0x235566);
  }
  // Soil plinth, garden rows and paving.
  box(0,0,-1.05,30,20,.78,0xaa7049);
  box(0,0,-.28,30,20,.28,0x689436,0x9fbf58);
  for(let i=0;i<500;i++){
    const x=rand()*29.84,y=rand()*19.94;
    rect(x,y,.009,rand()*.16,.07,choice([0xaaca57,0x9abb4a,0x89b14b]));
  }
  for(const [x,y,w,h] of [...site.courts,...site.walks]){
    const d=site.tile;
    rect(x,y,.02,w,h,0xa9a393);
    for(let a=x;a<x+w;a+=d)for(let b=y;b<y+h;b+=d)
      rect(a+.024,b+.024,.04,d-.048,d-.048,choice([0xd8ceba,0xe7d9bb,0xddd4c5,0xd7d3c4]));
  }
  const garden=find(site,'garden');
  if(garden){
    id=site.items.indexOf(garden)+1;
    const [, ,w,h]=garden.rects[0],glass=find(site,'glass').rects[0];
    rect(0,0,.01,w,h,0xc28b52);
    for(let y=.35;y<h;y+=1.46)for(let x=.35;x<w-.2;x+=1.5){
      if(inside([glass[0]-1.3,glass[1]-1.15,glass[2]+1.3,glass[3]+1.15],x,y))continue;
      rect(x,y,.05,1.29,1.08,0x73432a);
      const color=choice([0x5b9c3d,0x84b039,0x478331,0x92be48]);
      for(let j=0;j<2;j++)ball(x+.34+j*.6,y+.53,.24,.34,.43,.44,color,5);
    }
  }
  for(const [i,o] of site.items.entries()){
    id=i+1;
    if(o.kind==='home')home(o);
    if(['bath','shed','garage'].includes(o.kind))hut(o);
    if(o.kind==='glass')greenhouse(o.rects[0]);
    if(o.points)for(const [x,y] of o.points)tree(x,y,o.kind==='pines');
    if(o.kind==='gazebo')gazebo(o.rects[0]);
    if(o.kind==='grill'){
      box(15.5,18,0,2.5,1.5,.9,0x94452c);
      box(15.45,17.95,.9,2.6,1.6,.22,slate);
      for(let i=0;i<9;i++)box(15.6+i*.26,18,1.12,.08,1.5,.09,0x9a9da7);
    }
    if(o.kind==='flowers')for(const [x,y,w,h] of o.rects){
      box(x,y,0,w,h,.16,wood,0x5a8034);
      for(let j=x+.34;j<x+w;j+=.67)for(let k=y+.33;k<y+h;k+=.64){
        ball(j,k,.32,.38,.38,.35,0x478338,5);
        ball(j,k,.62,.22,.21,.23,choice([0xff4471,0xffb834,0xff794d,0xfff2d5]),5);
      }
    }
  }
  id=0;
  // Timber fence, with the opening left clear at the gate.
  for(const [x,y,l,turn] of [[0,0,30,0],[30,0,20,1],[30,20,30,2],[0,20,20,3]]){
    origin(x,y,turn);
    for(let i=0;i<l;i++){
      const [u,v]=world([i+.5,0,0]),[a,b,d,e]=site.gate;
      if(u>=a&&u<=d&&v>=b&&v<=e)continue;
      for(const z of [.29,.88])box(i,-.05,z,1,.1,.11,wood);
      for(let j=0;j<3;j++)box(i+j/3,.013,0,.241,.077,1.16,0xe7b272,0xffe6af);
      if(i%2===0)post(i,0,0,.17,1.31,0xc39259);
    }
  }
  origin();
  const [a,b,d,e]=site.gate;
  for(const [x,y] of [[a,b],[d,e]]){
    post(x,y,.03,.53,1.92,0xae6845);
    post(x,y,1.93,.7,.18,slate);post(x,y,2.10,.29,.29,0xffdb77);post(x,y,2.39,.38,.08,slate);
  }
  for(let i=0;i<190;i++){
    const x=.5+rand()*29,y=.5+rand()*19;
    if(site.items.some(o=>contains(o,x,y))||[...site.walks,...site.courts].some(r=>inside(r,x,y)))continue;
    if(min(x,30-x,y,20-y)>1.3&&rand()<.8)continue;
    const r=rand()*.46+.23;
    ball(x,y,r*.54,r,r,r,choice([0x51903e,0x75af3d,0x3e8039]),6);
    if(rand()<.49)for(let j=0;j<3;j++)ball(x+rand()*.4-.2,y+rand()*.4-.2,r*1.35,.105,.105,.14,choice([0xff7162,0xffdb58,0xfff8ec]),4);
  }
  return new Float32Array(mesh);
}
