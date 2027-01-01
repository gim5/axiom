// Construction coordinates are in the units of the problem. A single scale on
// both axes keeps circles, angles and side ratios intact at any screen size.
const NS = 'http://www.w3.org/2000/svg';
const ink = '#302b49', purple = '#6633b8', teal = '#087c73';
const radians = angle => angle * Math.PI / 180;
const onCircle = (r, angle) => [r * Math.cos(radians(angle)), r * Math.sin(radians(angle))];

export function practiceFigure(key, description, owner = document) {
  const svg = owner.createElementNS(NS, 'svg');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',description);
  svg.setAttribute('viewBox','0 0 400 278');
  svg.setAttribute('class','practice-figure');
  let scale, sx, sy;
  function fit(x,y,w,h) {
    scale = Math.min(308 / w, 202 / h);
    sx = 200 - (x + w/2)*scale;
    sy = 139 + (y + h/2)*scale;
  }
  const screen = ([x,y]) => [sx+x*scale, sy-y*scale];
  function add(tag,attrs) {
    const node = owner.createElementNS(NS,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    svg.append(node);
    return node;
  }
  function line(points, color=ink, fill='none') {
    add('polyline',{points:points.map(screen).join(' '),fill,stroke:color,
      'stroke-width':color===ink?2.3:2.7,'stroke-linecap':'round','stroke-linejoin':'round'});
  }
  function polygon(...points){line([...points,points[0]],ink,'#f7f4ff')}
  function circle(center,r) {
    const [cx,cy] = screen(center);
    add('circle',{cx,cy,r:r*scale,stroke:purple,fill:'none','stroke-width':2.3});
  }
  function label(name,pt,dx=0,dy=0,color=ink) {
    const [x,y]=screen(pt);
    add('text',{x:x+dx,y:y+dy+6,'text-anchor':'middle','font-size':21,
      'font-style':/^[A-Z]$/.test(name)?'italic':'normal',fill:color,
      'font-family':'Cambria,Times New Roman,serif','paint-order':'stroke',
      stroke:'white','stroke-width':4,'stroke-linejoin':'round'}).textContent=name;
  }
  function mark(name,pt,dx=0,dy=0){
    const [cx,cy]=screen(pt);
    add('circle',{cx,cy,r:3.3,fill:ink});
    label(name,pt,dx,dy);
  }
  function length(name,a,b,dx,dy){
    label(name,[(a[0]+b[0])/2,(a[1]+b[1])/2],dx,dy,teal);
  }
  function square([x,y],right=1) {
    const d = 10 / scale;
    line([[x,y+d],[x+right*d,y+d],[x+right*d,y]],teal);
  }
  const origin = [0,0];
  switch(key) {
    case '8-1':
    case '8-9': {
      const first=key==='8-1', b=first?15:25, h=first?7.2:12, x=first?5.4:9;
      const apex=[x,h], end=[b,0], foot=[x,0];
      fit(0,0,b,h);
      polygon(origin,apex,end);
      line([apex,foot],purple);
      square(foot);
      if(first) {
        length('9',origin,apex,-16,-6);
        length('12',end,apex,18,-6);
        label('15',[b/2,0],0,22);
      }else{
        length('9',origin,foot,0,20);
        length('16',end,foot,0,20);
        // Right angle at the apex, with unit legs (−3,−4)/5 and (4,−3)/5.
        const d=11/scale/5;
        line([[x-3*d,h-4*d],[x+d,h-7*d],[x+4*d,h-3*d]],teal);
      }
      break;
    }
    case '8-2': {
      fit(0,0,24,7);
      const a=[0,7], b=[24,0], m=[12,3.5];
      polygon(origin,a,b);square(origin);line([origin,m],purple);
      mark('M',m,0,-20);
      length('7',origin,a,-18,0);length('24',origin,b,0,21);
      break;
    }
    case '8-3': {
      const [x,y]=onCircle(1,54);
      const b=[x,y], c=[x+1.65,y], d=[1.65,0], e=[1,0];
      fit(0,0,c[0],y);
      polygon(origin,b,c,d);line([b,e],purple);
      mark('A',origin,-12,16);mark('B',b,-8,-18);mark('C',c,10,-18);
      mark('D',d,10,16);mark('E',e,0,18);label('54°',origin,43,-21);
      break;
    }
    case '8-4':
    case '8-6': {
      const named=key==='8-6';
      // Isosceles example with perimeter 40 and area 34: half-base a
      // satisfies a²(400 − 40a) = 34² on the decreasing branch.
      let a=9.7;
      for(let j=0;j<5;j++)a-=(a*a*(400-40*a)-34**2)/(800*a-120*a*a);
      const base = named?11:2*a, x=named?53/11:a, h=named?Math.sqrt(49-x*x):34/a;
      const apex=[x,h], end=[base,0], r=named?base*h/26:1.7, center=[named?5:a,r];
      fit(0,0,base,h);
      polygon(origin,apex,end);
      circle(center,r);
      if(named){
        mark('A',apex,0,-18);mark('B',origin,-10,17);mark('C',end,11,17);
        const touch=[5,0];
        add('circle',{cx:screen(touch)[0],cy:screen(touch)[1],r:3.3,fill:purple});
        length('5',origin,touch,0,21);length('6',end,touch,0,21);
        const f=[5*x/7,5*h/7];
        add('circle',{cx:screen(f)[0],cy:screen(f)[1],r:3.3,fill:purple});
        length('2',apex,f,-14,-8);
      }else{
        line([center,[a,0]],purple);
        length('r',center,[a,0],14,0);
      }
      break;
    }
    case '8-5':
    case '9-4':
    case '9-4-extra': {
      const tangent=key==='8-5', extra=key==='9-4-extra';
      const h=tangent?6:extra?24:15, b=tangent?4:extra?11:15, d=tangent?12:extra?21:23;
      const B=[0,h], C=[b,h], D=[d,0], H=[b,0];
      fit(0,extra?-1:0,extra?29:d,extra?26:h);
      polygon(origin,B,C,D);square(origin);
      if(extra){
        circle([16,12],13);line([C,H],purple);square(H,-1);
        mark('A',origin,-11,15);mark('B',B,-12,-15);mark('C',C,-7,-19);
        mark('D',D,9,21);mark('H',H,-11,16);
      }else if(tangent){
        circle([3,3],3);line([[3,3],[3,0]],purple);
        length('6',origin,B,-16,0);length('10',C,D,16,-10);label('3',[3,1.5],14,0);
      }else{
        length('15',B,C,0,-17);length('23',origin,D,0,19);length('17',C,D,19,-6);
      }
      break;
    }
    case '8-7':
    case '9-5-extra': {
      const first=key==='8-7', a=first?4:9, b=first?25:16;
      const r=(b-a)/2, o=(a+b)/2, t=Math.sqrt(a*b);
      const A=[a,0], B=[b,0], T=[t*t/o,r*t/o];
      fit(0,-r,b,2*r);
      circle([o,0],r);line([origin,B]);line([origin,T],purple);
      mark('P',origin,-14,0);mark('A',A,-10,17);mark('B',B,15,0);mark('T',T,-5,-19);
      length(first?'21':'7',A,B,0,17);
      if(first)length('4',origin,A,0,19);else length('12',origin,T,0,-17);
      break;
    }
    case '8-8': {
      fit(-4,0,25,18);
      circle([0,4],4);circle([12,9],9);
      line([[-3,0],[20,0]],purple);
      line([origin,[0,4]]);line([[12,0],[12,9]]);
      length('4',origin,[0,4],-15,0);length('9',[12,0],[12,9],15,0);
      break;
    }
    case '9-1':
    case '9-1-extra': {
      const extra=key.endsWith('extra'), b=extra?26:29, a=extra?10:20, c=extra?24:21;
      const top=[a*a/b,a*c/b], M=[b/2,0], end=[b,0], bottom=[b/2,-b/2];
      fit(0,-b/2,b,b);circle(M,b/2);
      line([origin,top,end]);line([origin,end],purple);
      mark('A',origin,-17,0);mark(extra?'B':'C',top,-7,-18);mark(extra?'C':'B',end,17,0);
      if(extra){line([origin,bottom,end]);mark('D',bottom,0,21)}
      else mark('M',M,0,18);
      length(String(a),origin,top,-18,-6);length(String(c),end,top,15,-9);
      break;
    }
    case '9-2':
    case '9-2-extra': {
      const extra=key.endsWith('extra'), a=extra?16:15, b=extra?24:25, c=extra?20:28;
      const x=(a*a+c*c-b*b)/(2*c), h=Math.sqrt(a*a-x*x);
      const A=[x,h], C=[c,0], D=[c*a/(a+b),0];
      fit(0,0,c,h);polygon(origin,A,C);line([A,D],purple);
      mark('A',A,0,-18);mark('B',origin,-14,15);mark('C',C,12,16);mark('D',D,0,18);
      if(extra){length('8',origin,D,0,18);length('12',D,C,0,18)}
      break;
    }
    case '9-3':
    case '9-3-extra': {
      const extra=key.endsWith('extra'), x=extra?4:5, b=extra?13:25, h=extra?6:10;
      const C=[b,0], T=[x,h], H=[x,0];
      fit(0,0,b,extra?2*h:b/2);
      add('path',{d:'M'+screen(origin)+' A'+b*scale/2+' '+b*scale/2+' 0 0 1 '+screen(C),
        fill:'none',stroke:ink,'stroke-width':2.3});
      line([origin,C]);line([H,extra?[x,2*h]:T],purple);square(H);
      mark('B',origin,-14,13);mark('C',C,14,13);mark('T',T,extra?-12:-5,-16);
      mark('H',H,0,20);
      if(extra){
        const A=[4,12], K=[4,3];
        line([origin,A,C]);line([origin,[8.32,6.24]],teal);
        mark('A',A,0,-18);mark('K',K,13,9);
      }
      break;
    }
    case '9-5': {
      fit(-13,-13,26,26);circle(origin,13);
      const A=[-12,5], B=[12,5], M=[0,5], T=[0,-13];
      line([A,B]);line([M,T],purple);line([[-12,-13],[12,-13]]);
      mark('O',origin,17,0);mark('A',A,-15,-9);mark('B',B,15,-9);
      mark('T',T,0,20);mark('M',M,0,-18);
      break;
    }
    case '9-6':
    case '9-6-extra': {
      const angle=key==='9-6'?35:30;
      const A=onCircle(1,90+angle), C=onCircle(1,90-angle), B=onCircle(1,315), D=onCircle(1,225);
      const K=[0,A[1]+(B[1]-A[1])*(-A[0])/(B[0]-A[0])];
      fit(-1,-1,2,2);circle(origin,1);line([A,B]);line([C,D]);
      mark('A',A,-12,-15);mark('C',C,12,-15);mark('B',B,13,16);
      mark('D',D,-13,16);mark('K',K,20,0);
      if(key!=='9-6')line([B,D],teal);
      break;
    }
    case '9-7':
    case '9-7-extra': {
      const extra=key.endsWith('extra'), r=extra?8.125:11;
      const A=extra?origin:onCircle(r,115), B=extra?[5,12]:onCircle(r,220),
        C=extra?[14,0]:onCircle(r,280), O=extra?[7,4.125]:origin;
      fit(O[0]-r,O[1]-r,2*r,2*r);circle(O,r);
      polygon(A,B,C);
      mark('A',A,-16,extra?9:-13);mark('B',B,-12,extra?-18:15);mark('C',C,11,extra?10:19);
      if(extra){const D=[6.5,0];line([B,D],purple);mark('D',D,0,19)}
      else length('11',B,C,0,28);
      break;
    }
    default: throw Error('Нет чертежа для '+key);
  }
  return svg;
}
