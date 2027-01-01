// А. Ю. Яковличев, 21.12.2026. Порядок вариантов в каждой теме совпадает с задачником.
import {tasks} from './workbook-tasks.js?v=dec21';

const ink = '#302b49', purple = '#6633b8', teal = '#087c73';
const {cos,sin,sqrt,hypot,PI} = Math;
const rad = x => x*PI/180;
const polar = a => [cos(a),sin(a)];
const midpoint = ([x,y],[u,v]) => [(x+u)/2,(y+v)/2];
const origin = [0,0];

function foot([x,y],[a,b],[c,d]) {
  const dx = c-a, dy = d-b, t = ((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy);
  return [a+t*dx,b+t*dy];
}

// Конструкции задаются в декартовых координатах. Масштаб для обеих осей общий.
// Все стили включены в SVG, чтобы при экспорте черновика не требовалась таблица стилей.
function drawing(owner) {
  const figure = owner.createElement('figure');
  figure.className = 'workbook-figure';
  const ns = 'http://www.w3.org/2000/svg';
  const svg = owner.createElementNS(ns,'svg');
  figure.append(svg);
  svg.setAttribute('class','practice-figure');
  svg.setAttribute('viewBox','0 0 400 278');
  svg.setAttribute('role','img');
  const bounds = [], shapes = [], marks = [], labels = [];
  let scale, left, bottom;
  const screen = ([x,y])=>[left+x*scale,bottom-y*scale];
  function draw(tag,attrs) {
    const node=owner.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    svg.append(node);
    return node;
  }
  function stroke(points,color,width=2.2,dash=false) {
    draw('polyline',{points:points.join(' '),fill:'none',stroke:color,
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':width,
      ...(dash?{'stroke-dasharray':'5 5'}:{})});
  }
  function line(a,b,color=purple,dash=false) {
    bounds.push(a,b);
    shapes.push(()=>stroke([screen(a),screen(b)],color,dash?1.8:2.2,dash));
  }
  function polygon(...points) {
    bounds.push(...points);
    shapes.push(()=>stroke([...points,points[0]].map(screen),ink,2.4));
  }
  function circle([x,y],r,color=purple,upper=false) {
    bounds.push([x-r,upper?y:y-r],[x+r,y+r]);
    shapes.push(()=>{
      const [cx,cy] = screen([x,y]), radius = r*scale;
      const attrs = {fill:'none',stroke:color,'stroke-width':2.2};
      if(upper)draw('path',{...attrs,d:'M'+(cx-radius)+' '+cy+' A'+radius+' '+radius+' 0 0 1 '+(cx+radius)+' '+cy});
      else draw('circle',{...attrs,cx,cy,r:radius});
    });
  }
  function mark(p,name,dx,dy,r=3,leader=false) {
    marks.push(()=>{
      const [cx,cy] = screen(p);
      if(leader)stroke([[cx,cy],[cx+.61*dx,cy+.61*dy]],teal,1.5);
      draw('circle',{cx,cy,r,fill:ink});
    });
    if(name)labels.push(()=>{
      const [x,y] = screen(p);
      draw('text',{x:x+dx,y:y+dy+6,'text-anchor':'middle','font-size':21,'font-style':'italic',
        'font-family':'Cambria,Times New Roman,serif',fill:ink,'paint-order':'stroke',stroke:'white',
        'stroke-width':4,'stroke-linejoin':'round'}).textContent=name;
    });
  }
  function right(p,a,b) {
    marks.push(()=>{
      const [x,y] = screen(p), [u,v] = screen(a), [w,z] = screen(b);
      const m = hypot(u-x,v-y), n = hypot(w-x,z-y), size = Math.min(10,m*.35,n*.35);
      if(size<4)return;
      const dx=(u-x)*size/m, dy=(v-y)*size/m, ex=(w-x)*size/n, ey=(z-y)*size/n;
      stroke([[x+dx,y+dy],[x+dx+ex,y+dy+ey],[x+ex,y+ey]],teal,1.8);
    });
  }
  function tick(a,b) {
    marks.push(()=>{
      const [x,y] = screen(midpoint(a,b)), [u,v] = screen(a);
      const k = 5/hypot(u-x,v-y), dx=(y-v)*k, dy=(u-x)*k;
      stroke([[x-dx,y-dy],[x+dx,y+dy]],teal,2.2);
    });
  }
  function render(title) {
    const xs=bounds.map(p=>p[0]), ys=bounds.map(p=>p[1]);
    const l=Math.min(...xs), r=Math.max(...xs), b=Math.min(...ys), t=Math.max(...ys);
    scale=Math.min(316/(r-l),202/(t-b));
    left=200-scale*(l+r)/2;
    bottom=139+scale*(b+t)/2;
    svg.setAttribute('aria-label',title);
    for(const callback of [...shapes,...marks,...labels])callback();
    return figure;
  }
  return {line,polygon,circle,mark,right,tick,render};
}

export function workbookFigure(id,index=0,owner=document) {
  const data = tasks[id][index].params;
  const {line,polygon,circle,mark,right,tick,render} = drawing(owner);
  switch(id) {
    case '8-1': {
      // Продолжение биссектрисы пересекает прямую BC на расстоянии CD от C.
      const [u,v,b] = data, d=v-b, gap=d-b;
      const x=(u*u+gap*gap-v*v)/(2*gap), h=sqrt(u*u-x*x);
      const A=origin, B=[x,h], C=[x+b,h], D=[d,0], middle=midpoint(A,B);
      polygon(A,B,C,D);
      line(middle,D);mark(middle);tick(A,middle);tick(middle,B);
      mark(A,'A',-13,16);mark(B,'B',-13,-15);mark(C,'C',13,-15);mark(D,'D',14,14);
      return render('Трапеция ABCD. Биссектриса угла ADC проходит через середину AB.');
    }
    case '8-2': {
      const [degrees,,m,n] = data, angle=rad(degrees);
      const x=2*n*cos(angle)**2, h=n*sin(2*angle);
      const A=origin, B=[x,h], C=[x+m-n,h], D=[m+n,0];
      polygon(A,B,C,D);
      line(midpoint(A,D),midpoint(B,C));
      line(midpoint(A,B),midpoint(C,D),teal);
      for(const p of [midpoint(A,B),midpoint(C,D),midpoint(A,D),midpoint(B,C)])mark(p);
      return render('Два отрезка соединяют середины противоположных сторон трапеции.');
    }
    case '8-3': {
      const [base,distance]=data, h=2*distance;
      const x=h*(base/distance<=1.2 ? .74 : .39);
      const A=origin, B=[x,h], C=[x+base,h], D=[base,0];
      const K=[(x+hypot(x,h))/2,distance], T=foot(K,A,B);
      polygon(A,B,C,D);line(A,K);line(B,K);
      line(K,T,teal,true);right(T,A,K);
      mark(A,'A',-12,16);mark(B,'B',-11,-16);mark(C,'C',12,-16);mark(D,'D',12,16);
      mark(K,'K',16,0);
      return render('Биссектрисы углов A и B параллелограмма ABCD пересекаются в точке K. Показан перпендикуляр из K к AB.');
    }
    case '8-4': {
      const [ao,y,r]=data, alpha=Math.asin(y/ao), beta=Math.asin(r/ao), h=y+r;
      // Направления AB и AC симметричны относительно AO.
      const A=origin, B=[h/Math.tan(alpha+beta),h], C=[h/Math.tan(alpha-beta),h];
      const D=[C[0]-B[0],0], O=[sqrt(ao*ao-y*y),y];
      polygon(A,B,C,D);line(A,C,ink);circle(O,r);
      mark(A,'A',-13,16);mark(B,'B',-12,-15);mark(C,'C',12,-15);mark(D,'D',13,16);
      mark(O,'O',14,0);
      return render('Параллелограмм ABCD с диагональю AC. Окружность с центром O вписана в треугольник ABC.');
    }
    case '8-5': {
      const [perimeter,area]=data, side=perimeter/4, h=area/side;
      const x=sqrt(side*side-h*h), a=(side+x)/2, b=(side-x)/2;
      const A=[-a,0], B=[-b,h], C=[b,h], D=[a,0], crossing=[0,h*a/side];
      polygon(A,B,C,D);circle([0,h/2],h/2);
      line(A,C,teal);line(B,D,teal);mark(crossing);
      return render('Равнобедренная трапеция с вписанной окружностью. Отмечено пересечение диагоналей.');
    }
    case '8-6': {
      const [base,r]=data, q=base/2, h=2*r*q*q/(r*r-q*q);
      const A=[-q,0], B=[0,h], C=[q,0], center=[0,-r];
      polygon(A,B,C);circle(center,r);circle([0,q*q/r],q*q/r,teal);
      for(const p of [A,C]){
        const contact=foot(center,B,p);
        line(p,contact,ink,true);mark(contact);
      }
      mark(A,'A',-17,0);mark(B,'B',0,-19);mark(C,'C',17,0);
      return render('Равнобедренный треугольник ABC. Одна окружность касается основания AC и продолжений боковых сторон, вторая вписана в треугольник.');
    }
    case '8-7': {
      const [d,b]=data, r=.77*d, e=sqrt(d*(2*r-d)), h=e+sqrt(b*(2*r-b));
      const A=origin, B=[0,h], C=[b,h], D=[d,0], E=[0,e], F=foot(E,C,D);
      polygon(A,B,C,D);circle([r,e],r);right(B,A,C);
      line(E,F,teal,true);right(F,C,E);
      mark(A,'A',-13,16);mark(B,'B',-13,-14);mark(C,'C',0,-19);mark(D,'D',5,20);mark(E,'E',-16,0);
      return render('Окружность проходит через C и D и касается прямой AB в точке E. Из E проведён перпендикуляр к CD.');
    }
    case '8-8': {
      const [r,R]=data, d=r+R, u=(r-R)/d, v=sqrt(1-u*u);
      const A=[r*u,r*v], B=[r*u,-r*v], C=[d+R*u,R*v], D=[d+R*u,-R*v];
      circle(origin,r);circle([d,0],R);
      line(A,C,ink);line(B,D,ink);line(A,B,teal);line(C,D,teal);
      mark(A,'A',-12,-15);mark(B,'B',-12,15);mark(C,'C',-7,-18);mark(D,'D',-7,18);
      return render('Две внешне касающиеся окружности. Прямые AC и BD касаются обеих окружностей. Отрезки AB и CD соединяют точки касания.');
    }
    case '8-9': {
      const [a,b]=data, angle=rad(104);
      // Центр O определён из равенств OA = OB = OC.
      const A=origin, B=[a*cos(angle),a*sin(angle)], C=[b,0];
      const O=[b/2,(a-b*cos(angle))/(2*sin(angle))], D=[a*a/b,0];
      const crossing=foot(B,A,O);
      polygon(A,B,C);line(A,O,teal);line(B,D);
      right(crossing,A,B);
      mark(A,'A',-14,13);mark(B,'B',-7,-18);mark(C,'C',14,13);
      mark(D,'D',10,20);mark(O,'O',0,O[1]>0?-18:18);
      return render('O обозначает центр описанной окружности треугольника ABC. BD перпендикулярна AO, D лежит на AC.');
    }
    case '9-1': {
      const [,beta,gamma]=data;
      const A=[-1,0], B=polar(rad(360-2*gamma)), C=polar(rad(2*beta-180)), D=[1,0];
      polygon(A,B,C,D);line(origin,B);line(origin,C);
      for(const point of [A,B,C,D])tick(origin,point);
      mark(A,'A',-14,13);mark(B,'B',-10,-16);mark(C,'C',10,-16);mark(D,'D',14,13);mark(origin,'M',0,19);
      return render('Выпуклый четырёхугольник ABCD. Середина M стороны AD равноудалена от всех четырёх вершин.');
    }
    case '9-2': {
      // При BE = AD отношения сторон одинаковы во всех вариантах.
      const base=sqrt(13), A=[2.5/base,6/base], B=origin, C=[base,0];
      const D=midpoint(B,C), E=[6/base,4/base], crossing=foot(A,B,E);
      polygon(A,B,C);line(B,E);line(A,D);
      right(crossing,A,E);tick(B,D);tick(D,C);
      mark(A,'A',-7,-18);mark(B,'B',-13,15);mark(C,'C',13,15);
      mark(D,'D',0,19);mark(E,'E',9,-16);
      return render('В треугольнике ABC биссектриса BE и медиана AD равны и перпендикулярны.');
    }
    case '9-3': {
      const [a,m]=data, tight=m/a<.16, c=m*(tight?2.16:1.55), b=m*m/c;
      // При BD · DC = MD² пересечение высот лежит на расстоянии MD²/AD от D.
      const A=[0,a], B=[-b,0], C=[c,0], D=origin, M=[0,m], H=[0,m*m/a];
      const F=foot(B,A,C);
      polygon(A,B,C);circle(midpoint(B,C),(b+c)/2,purple,true);
      line(A,D,teal);line(B,F,teal);right(D,tight?B:C,A);right(F,C,B);
      mark(A,'A',0,-19);mark(B,'B',-14,14);mark(C,'C',14,14);mark(D,'D',0,20,tight?1.5:3);
      mark(M,'M',-17,-8);mark(H,'H',tight?25:21,tight?21:6,tight?1.5:3,tight);
      return render('Полуокружность с диаметром BC пересекает высоту AD в точке M. Высоты треугольника ABC пересекаются в точке H.');
    }
    case '9-4': {
      const [d,b,a]=data, gap=d-b, u=a/gap, v=sqrt(1-u*u);
      const A=origin, B=[a*u,a*v], C=[a*u+b,a*v], D=[d,0];
      // Серединный перпендикуляр к AB параллелен касательной CD.
      // Используем пересечение, проекция которого на CD ближе к отрезку CD.
      const r=d*u-a/2, z=sqrt(r*r-a*a/4);
      const O=[a*u/2+z*v,a*v/2-z*u], contact=foot(O,C,D);
      polygon(A,B,C,D);circle(O,r);
      if(contact[0]>d)line(D,contact,ink,true);
      if(contact[0]<C[0])line(C,contact,ink,true);
      mark(contact);
      mark(A,'A',-14,-10);mark(B,'B',-6,-18);mark(C,'C',13,-14);mark(D,'D',15,9);
      return render('Трапеция ABCD. Окружность проходит через A и B и касается прямой CD.');
    }
    case '9-5': {
      const [m,n,square,denominator]=data, u=sqrt(square)/denominator, v=sqrt(1-u*u);
      const t=sqrt(m*n), x=(m+n)/2, O=[x,(t-x*u)/v], T=[t*u,t*v];
      const A=origin, B=[1.43*t*u,1.43*t*v], C=[1.24*n,0], M=[m,0], N=[n,0];
      polygon(A,B,C);circle(O,hypot(x-m,O[1]));mark(T);
      mark(A,'A',-15,9);mark(B,'B',-6,-18);mark(C,'C',14,12);
      mark(M,'M',-3,20);mark(N,'N',3,20);
      return render('На стороне AC треугольника ABC лежат точки M и N. Окружность проходит через них и касается луча AB.');
    }
    case '9-6': {
      const [ab,cd]=data;
      // Половины дуг AB и CD в сумме дают 60°, а синусы относятся как хорды.
      const alpha=Math.atan2(sqrt(3)*ab,2*cd+ab), beta=PI/3-alpha;
      const A=[-sin(alpha),cos(alpha)], B=[sin(alpha),cos(alpha)];
      const C=[sin(beta),-cos(beta)], D=[-sin(beta),-cos(beta)];
      const K=[0,cos(alpha)-sqrt(3)*sin(alpha)];
      circle(origin,1);polygon(A,B,C,D);line(A,C,teal);line(B,D,teal);
      mark(A,'A',-11,-16);mark(B,'B',11,-16);mark(C,'C',11,16);mark(D,'D',-11,16);
      if(Math.abs(K[1])>.55)mark(K,'K',0,Math.sign(K[1])*24);
      else mark(K,'K',18,0);
      return render('Вписанный четырёхугольник ABCD. Диагонали AC и BD пересекаются в точке K.');
    }
    case '9-7': {
      const [n,m]=data, height=sqrt(n*n-m*m);
      // В прямоугольном треугольнике с катетом m и гипотенузой n
      // биссектриса угла A делит второй катет в отношении n к m.
      const A=origin, B=[m,height], C=[m+.94*height,0], footB=[m,0];
      const ratio=C[0]/(n+C[0]);
      const bisector=[B[0]*ratio+C[0]*(1-ratio),height*ratio];
      polygon(A,B,C);
      line(B,footB,teal);right(footB,A,B);line(A,bisector);
      mark([m,height*m/(n+m)]);
      mark(A,'A',-13,15);mark(B,'B',0,-18);mark(C,'C',13,15);
      return render('В треугольнике ABC отмечена точка пересечения биссектрисы угла A с высотой из B.');
    }
    default: throw Error('Нет итогового чертежа для '+id);
  }
}
