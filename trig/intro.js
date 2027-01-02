/* Number circle, § 11. The stadium stays in its own static SVG layer.
   All scenes use the same timeline and the board's existing ink layer. */
(()=>{
'use strict';
const M=NumberCircleModel,T=Trig,G=Geometry;
const {tau,bound,ease}=M, {pt,dot,line}=G;
const ink='#141629', blue='#215ee6', violet='#723dc2';
const label=(x,y,name,color=ink,size=27,italic=true)=>
 '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" dominant-baseline="central" style="font-size:'+size+'px;font-style:'+(italic?'italic':'normal')+'">'+name+'</text>';
const ring=(r=200,c='black',w=2.8)=>'<circle r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
const group=(children,attr)=>'<g '+attr+'>'+children+'</g>';
const fade=(children,p)=>group(children,'opacity="'+bound(p)+'"');
const path=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-linecap="round" stroke-width="'+w+'"/>';
const trace=(r,a,c,w)=>Math.abs(a)>=360?ring(r,c,w):a?path(G.arc(r,0,a),c,w):'';
const arrow=(r,a,sign,c)=>group('<path d="M0 -10 L7 6 L0 3 L-7 6 Z" fill="'+c+'"/>',
 'transform="translate('+pt(r,a)+') rotate('+(-a+(sign<0?180:0))+')"');
const letters=(r)=>[...'ABCD'].map((l,i)=>label(...pt(r,90*i),l)).join('');
const pin=(x,y,c)=>dot(x,y,17,c,'opacity=".14"')+dot(x,y,9,c,'stroke="white" stroke-width="3"');
const diameters=(r)=>line(-r,0,r,0,'#939ab1',1.8)+line(0,-r,0,r,'#939ab1',1.8)+
 dot(0,0,4,ink)+label(-17,19,'O',ink,23);
const anchors=(r)=>[0,90,180,270].map(a=>dot(...pt(r,a),4,ink)).join('');
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
const pi2=frac('π',2);
const fmt=x=>String(x).replace('-','−').replace('.',',');
const metres=x=>Math.abs(x).toLocaleString('ru-RU')+' м';
const tLabel=a=>T.format(a,'rad');
const unitNotes=[
 'Проследим путь за один круг. Длина дорожки равна 400 м.',
 'Оставим только траекторию бегуна. Её форма сохраняется при изменении масштаба.',
 'Примем радиус за единицу длины. Окружность радиуса 1 называют единичной.'
];
const notes={
 track:'Полные круги возвращают бегуна в точку A. По остатку пути определяем положение финиша.',
 sense:'От точки A положительное направление идёт против часовой стрелки, отрицательное – по часовой стрелке.',
 unit:'Радиус единичной окружности равен 1. Начальная точка A – правый конец горизонтального диаметра.',
 length:'При R = 1 длина окружности равна 2π, половины – π, четверти – '+pi2+'.',
 number:'Каждому действительному числу <i>t</i> ставим в соответствие точку <i>M(t)</i> единичной окружности. От A проходим путь длины |<i>t</i>| в направлении, заданном знаком числа. При <i>t</i> = 0 остаёмся в A. Так получаем числовую окружность.'
};
function track(s,p,id){
 const signed=M.distance(s,p), d=Math.abs(signed), sign=s.step===2&&s.scene==='sense'?-1:1;
 const laps=Math.floor(d/400),rest=d-laps*400,deg=sign*rest*.9;
 const end=p===1,marathon=s.scene==='track'&&s.step===5;
 const [x,y]=pt(165,deg),c=sign>0?'#ffe177':'#a0f4ff';
 const sprint=marathon&&p>.25&&p<.75;
 // At high speed display a lap counter rather than strobing the runner.
 const travel=rest===0&&d>0?360*sign:deg;
 let g=letters(233);
 if(sprint){
  g+=ring(165,c,5)+dot(0,0,73,'#133b43','opacity=".94"')+
   '<text x="0" y="-10" text-anchor="middle" dominant-baseline="central" style="stroke:none;fill:white;font:650 46px Inter">'+laps+'</text>'+
   '<text x="0" y="31" text-anchor="middle" style="stroke:none;fill:white;font:600 16px Inter">полных кругов</text>';
 }else{
  g+=trace(165,travel,'#8e3f24',10)+trace(165,travel,c,6);
  if(s.scene==='track'||s.step!==3)g+=path(G.arc(124,sign*10,sign*40),'white',3)+arrow(124,sign*40,sign,'white');
  if(end&&marathon){
   g+=line(x,y,-212,-46,ink,1.8)+label(-224,-54,'M',blue)+pin(x,y,blue);
  }else{
   g+=group(TrigStadium.runner(id,p===0||end ? .22 : (d/12)%1),
    'transform="translate('+x+' '+y+') rotate('+(-deg+(sign<0?180:0))+')"');
  }
 }
 const read=Math.floor(d);
 return {g,read,laps,rest:Math.floor(rest),sprint};
}
function unit(s,p){
 const stage=s.step===1?0:s.step===2?ease(p):ease(bound(2*p));
 const radial=s.step===3?ease(bound(2*p-1)):0,r=165+35*stage;
 let g=letters(233);
 if(s.step===1)g+=trace(165,360*p,'#943d28',9)+trace(165,360*p,'#ffec92',5)+pin(...pt(165,360*p),blue);
 if(stage)g+=fade(ring(r)+anchors(r)+diameters(r),stage);
 if(radial)g+=line(0,0,r*radial,0,blue,4)+pin(r*radial,0,blue)+
  (s.hide?'':fade(label(95,-23,'R = 1',blue),radial*3-2));
 return {g,field:1-stage};
}
function length(s,p){
 const n=[1,2,4][s.step-1],a=tau/n,r=[76,116,145][s.step-1],cy=-65;
 const bend=ease(p);
 // Source and unfolded copy share the same scale. The copy starts
 // exactly on the source, then moves below the circle as it straightens.
 const move=cy+(184-cy)*bend,rot=(n===1?90:-90-180/n)*(1-bend);
 const curve=u=>{
  const [x,y]=M.bend(a,u,bend);
  return [r*x,r*(1-bend-y)];
 };
 let g=group(ring(r)+diameters(r)+anchors(r)+trace(r,360/n,'#a4befb',6)+
  label(r+21,0,'A')+label(0,-r-20,'B')+label(-r-21,0,'C')+label(0,r+23,'D')+
  (s.hide?'':label(r*.5,-16,'1',ink,22,false)),'transform="translate(0 '+cy+')"');
 const marks=4/n;
 let copy=path('M'+Array.from({length:101},(_,i)=>curve(i/100-.5)).join(' L'),blue,6);
 for(let i=0;i<=marks;i++)copy+=dot(...curve(i/marks-.5),6,blue,'stroke="white" stroke-width="2"');
 g+=group(copy,'transform="translate(0 '+move+') rotate('+rot+')"');
 if(bend>.72){
  let ticks='';
  for(let i=0;i<=marks;i++)ticks+=label(r*a*(i/marks-.5),216,'ABCDA'[i],blue,24);
  if(!s.hide){
   const value=n===1?'2π':n===2?'π':'';
   ticks+=n===4?label(0,127,'π',blue,23,false)+line(-11,142,11,142,blue,1.5)+label(0,157,'2',blue,23,false):
    label(0,149,value,blue,28,false);
  }
  g+=fade(ticks,(bend-.72)/.28);
 }
 return {g};
}
function number(s,p){
 const full=s.ang.deg*p, sign=Math.sign(full),c=sign<0?violet:blue;
 const deg=full%360||sign*360, [x,y]=pt(200,deg);
 const near=Math.abs(deg-90*Math.round(deg/90))<11;
 let g=ring()+diameters(200)+letters(231)+anchors(200);
 for(let i=0;i<4;i++)g+=label(...pt(106,45+i*90),['I','II','III','IV'][i],'#79839f',23,false);
 g+=trace(200,deg,c,6);
 if(Math.abs(deg)>12)g+=arrow(200,deg-sign*8,sign,c);
 g+=group(pin(x,y,c)+dot(x,y,24,'transparent'),'data-handle="M"');
 if(!near)g+=label(...pt(232,deg),'M',c);
 else g+=label(...pt(165,deg+(sign||1)*8),'M',c);
 return {g};
}
const descriptions={
 track:'Бегун стартует из A против часовой стрелки. Длина дорожки – 400 м.',
 sense:'Изменим направление, сохранив длину пути. Отсчёт начинаем в A.',
 length:'Развернём выделенную дугу в отрезок той же длины.',
 number:'Знак числа задаёт направление, а модуль – длину пути от точки A.'
};
const finish=['Половина круга. Финиш в точке C.','Один круг. Бегун вернулся в A.','Два круга. Финиш снова в A.','Финиш в точке D.','Финиш в точке M, за 5 м до C.'];
const choiceTitle={track:'Дистанция',sense:'Движение от точки A',unit:'Построение',length:'Развернуть',number:'Число t'};
// § 11.2. One step is one arc, or one complete turn when reducing a number.
const eighth=frac('π',4),sixth=frac('π',6);
Object.assign(notes,{
 basic:'Началу A соответствует 0. Пройдя последовательно четыре четверти, получим B, C, D и снова A. Длина каждой четверти равна '+pi2+'.',
 divide:'Половина первой четверти имеет длину '+eighth+', треть – '+sixth+'. Две трети составляют '+frac('π',3)+'.',
 repeat:'Чтобы найти точку, соответствующую числу '+frac('mπ','n')+', отложим |m| дуг длины '+frac('π','n')+' в направлении, заданном знаком числа. Здесь m – целое число, n – натуральное.',
 eighths:'Разделив каждую четверть пополам, получаем восемь точек. Шаг равен 2π : 8 = '+eighth+'.',
 twelfths:'Разделив каждую четверть на три равные части, получаем двенадцать точек. Шаг равен 2π : 12 = '+sixth+'.',
 integers:'На единичной окружности точку M(1) находим, отложив от A дугу длины 1 против часовой стрелки. '+eighth+' &lt; 1 &lt; '+frac('π',3)+'.',
 names:'Одной точке соответствует бесконечно много чисел. Для любого целого k выполняется равенство M(t) = M(t + 2πk).',
 large:'Если t = 2πk + r, где k – целое число, то M(t) = M(r). Полные обороты не меняют конечную точку.'
});
Object.assign(choiceTitle,{basic:'Число t',divide:'Разделить дугу AB',repeat:'Число t',eighths:'Обход',twelfths:'Обход',integers:'Число t',names:'Начальная точка',large:'Число t'});
const exact=d=>tLabel(T.fromDeg(d));
const pointName=d=>T.edit(T.fromDeg(d),'rad');
function fractionAt(angle,d){
 const raw=pointName(d),[n,q]=raw.replace('−','').split('/'),[x,y]=pt(232,angle);
 if(!q)return label(x,y,raw,ink,24,false);
 const w=n.length*6+3;
 return label(x,y-13,n,ink,22,false)+line(x-w,y,x+w,y,ink,1.6)+label(x,y+13,q,ink,22,false)+
 (raw.startsWith('−')?label(x-w-10,y,'−',ink,22,false):'');
}
function points(s){
 const k=s.scene,i=s.step-1,v=M.find(k).choices[i],count=M.steps(s);
 const u=Math.round(s.progress*count*1e8)/1e8,j=Math.floor(u);
 // Pause briefly at each landmark so an exact label is visible.
 const f=ease(bound((u-j)/.78)),n=j+(f===1?1:0),end=n===count;
 const map=k==='eighths'||k==='twelfths',divide=k==='divide',ints=k==='integers',names=k==='names',large=k==='large';
 const target=map?(i?-360:360):divide?90:M.parse(v).deg;
 const sign=Math.sign(target),color=sign<0?violet:blue;
 let g=ring()+diameters(200)+anchors(200),caption='',insight='',formula='',pos=0;
 const drawArc=(a,b,c,w=6)=>{if(Math.abs(a-b)>1e-8)g+=Math.abs(b-a)>=359.999999?ring(200,c,w):path(G.arc(200,a,b),c,w)};
 if(!map)g+=letters(232);
 if(names){
  const turn=j<3?j+f:-(j-3+f);
  // Three positive and three negative turns start from the same fixed M.
  const turns=n<=3?n:3-n;
  pos=target+360*turn;
  caption='Сделаем три оборота в одну сторону и три в другую, каждый раз начиная отсчёт от M.';
  g+=line(0,0,...pt(200,target),'#9ca8c5',2,'stroke-dasharray="5 6"');
  drawArc(target,target+(j<3?360:-360)*(f||Number(j>0)),j<3?blue:violet);
  g+=dot(...pt(200,target),13,'#fff','stroke="#007c73" stroke-width="4"')+label(...pt(230,target),'M','#007c73');
  formula='k = '+fmt(turns)+'　 t = '+exact(target+turns*360);
  const a=exact(target);
  insight='<div class="aliasList">'+Array.from({length:n+1},(_,m)=>'<span>'+exact(target+(m<=3?m:3-m)*360)+'</span>').join('')+'</div>';
  if(end)insight+='<div class="decomp">t = '+a+' + 2πk,　k ∈ ℤ</div>';
 }else if(large){
  const laps=count-1,rest=target-sign*360*laps;
  caption='Выделим полные обороты. Оставшуюся часть пути отложим от A.';
  pos=j<laps?sign*360*f:rest*(end?1:f);
  drawArc(0,pos,color);
  const r=i===2?'20 − 6π':exact(rest);
  formula=tLabel(M.parse(v))+' = '+(sign<0?'−':'')+2*laps+'π '+(rest<0?'− '+exact(-rest):'+ '+(i===2?'('+r+')':r));
  insight='Полных оборотов '+Math.min(n,laps)+' из '+laps+'.';
  if(end)insight=['Остаток '+r+'. Точка во II четверти.','Остаток '+r+'. Та же точка, что и '+exact(330)+' в IV четверти.','20 − 6π ≈ 1,15. Это число между 0 и '+pi2+', поэтому точка в I четверти.'][i];
 }else{
  const step=ints?sign*180/Math.PI:target/count;
  pos=(j+f)*step;
  if(ints){
   caption='Один шаг по окружности равен её радиусу. Начинаем в A.';
   if(sign>0)for(const a of [45,60])g+=line(0,0,...pt(200,a),'#94a3bc',1.8,'stroke-dasharray="5 5"')+
    (s.hide?'':fractionAt(a,a));
  }
  if(divide)g+=trace(200,90,'#c7d7f8',6);
  if(map&&!s.hide)g+=fractionAt(0,0);
  for(let m=0;m<j+(f>0?1:0);m++){
   const a=m*step,b=(m+(m<j?1:f))*step;
   drawArc(a,b,m%2?'#008477':color);
   if(m<n){
    g+=dot(...pt(200,b),5,ink,'stroke="white" stroke-width="1.5"');
    if(!s.hide){
     if(map&&m+1<count)g+=fractionAt(b,(m+1)*step);
     if(divide&&m+1<count)g+=fractionAt(b,(m+1)*step);
     if(ints)g+=label(...pt(164,b),fmt((m+1)*sign),color,24,false);
    }
   }
  }
  if(map){
   caption='Каждую четверть делим '+(count===8?'пополам.':'на три равные части.');
   formula='Шаг '+exact(Math.abs(step))+'　 t = '+exact(n*step);
   insight=end?'Вернулись в A. Отмечено '+count+' различных точек.':'Отложено дуг '+n+' из '+count+'.';
  }else if(divide){
   caption='Длина первой четверти равна половине π. Отложим равные дуги от A.';
   formula=pi2+' : '+count+' = '+exact(step);
   insight=i?'Первая отметка – '+sixth+', вторая – '+exact(60)+'.':'Середина дуги AB соответствует числу '+eighth+'.';
  }else if(ints){
   formula='t = '+fmt(n*sign);
   insight=i===6?'7 − 2π ≈ 0,72. После полного оборота идём дальше по часовой стрелке.':eighth+' &lt; 1 &lt; '+exact(60)+'<br>0,785… &lt; 1 &lt; 1,047…';
  }else{
   const basic=k==='basic';
   caption=basic?'От A движемся по четвертям. После каждого полного круга отсчёт продолжается.':'Откладываем одинаковые дуги '+(sign<0?'по часовой стрелке.':'против часовой стрелки.');
   formula=fmt(sign*n)+' · '+exact(Math.abs(step))+' = '+exact(n*step);
   insight='Отложено дуг '+n+' из '+count+'.';
   if(end)insight=basic?'Конечная точка – '+'ABCD'[((target/90)%4+4)%4]+'. Полных оборотов '+Math.floor(Math.abs(target)/360)+'.':
    ['Точка L во II четверти.','Точка N в III четверти.','Точка S в IV четверти.'][i];
   if(end&&!basic)g+=label(...pt(231,pos),'LNS'[i],color);
  }
 }
 if(!names&&Math.abs(pos)>10)g+=arrow(200,pos-7*sign,sign,color);
 g+=pin(...pt(200,pos),names?(j<3?blue:violet):color);
 return {g,caption,formula,insight,completed:n};
}

// § 12. Draw in screen coordinates, but compute signs and labels in the mathematical plane.
const half=frac(1,2),root2=frac('√2',2),root3=frac('√3',2);
const math=text=>'<span class="planeMath">'+text+'</span>';
const horizontal='#07877c',vertical='#d34440';
const tint=(axis,text)=>'<span class="plane'+axis+'">'+text+'</span>';
const condition=(k,i)=>k==='sections'?(i?'x = −'+root2:'y = '+half):
 ['y &gt; '+half,'y &lt; '+half,'x &gt; −'+root2,'x &lt; −'+root2][i];
Object.assign(choiceTitle,{axes:'Точка',radius:'Четверть',diagonals:'Число t',thirds:'Число t',cycles:'Число t',sections:'Уравнение',arcs:'Неравенство'});
Object.assign(notes,{
 axes:'Центр окружности совпадает с началом координат. Радиус равен 1.'+math('A(1; 0), B(0; 1), C(−1; 0), D(0; −1)')+'Для каждой точки M(x; y) выполняются неравенства −1 ≤ x ≤ 1 и −1 ≤ y ≤ 1.',
 radius:'Расстояние от начала координат до M(x; y) равно 1. По теореме Пифагора получаем уравнение единичной окружности.'+math('x² + y² = 1'),
 diagonals:'В записи M(t) число t задаёт положение точки на окружности. В записи M(x; y) указаны её координаты на плоскости. В середине каждой четверти'+math('|x| = |y| = '+root2+'.'),
 thirds:'Угол 30° лежит напротив катета, равного половине гипотенузы. Для углов 30° и 60° получаем'+math('M('+sixth+') = M('+root3+'; '+half+')')+math('M('+exact(60)+') = M('+half+'; '+root3+').')+'В других четвертях учитываем знаки координат.',
 cycles:'Числам t и t + 2πk при целом k соответствует одна точка. Координаты при полном обороте не меняются.',
 sections:'Уравнение y = a задаёт горизонтальную прямую, x = a – вертикальную. Каждой точке пересечения с окружностью соответствует серия чисел t₀ + 2πk, где k ∈ ℤ.',
 arcs:'Для y &gt; a выбираем часть окружности выше прямой, для y &lt; a – ниже. Для x &gt; a берём часть справа, для x &lt; a – слева. Строгое неравенство исключает концы дуги. К обеим границам прибавляем одно и то же число 2πk, где k ∈ ℤ.'
});
function plane(s,def){
 const k=s.scene,i=s.step-1,v=def.choices[i];
 const u=Math.round(s.progress*def.parts*1e8)/1e8;
 const phase=m=>ease(bound((u-m+1)/.78));
 const n=Math.floor(u+.220000001);
 const axis='#697795',dash='stroke-dasharray="6 6"';
 let g='',caption='',insight='',formula='';
 for(let a=-150;a<=150;a+=50)if(a)g+=line(a,-200,a,200,'#e6eaf4',1.25)+line(-200,a,200,a,'#e6eaf4',1.25);
 g+=line(-243,0,244,0,axis)+line(0,243,0,-244,axis)+
  '<path fill="'+axis+'" d="M248 0l-14 -6v12Z M0 -248l-6 14h12Z"/>'+
  label(239,21,'x')+label(-19,-238,'y')+ring()+anchors(200);
 const axisLabels=()=>['A','B','C','D'].map((l,j)=>label(...[[211,23],[19,-214],[-217,21],[20,215]][j],l,ink,23)).join('');
 const origin=(x=-16,y=18)=>dot(0,0,4,ink)+label(x,y,'O',ink,22);
 if(k==='sections'||k==='arcs'){
  const arc=k==='arcs',x=arc?i>=2:i===1;
  const [a,b]=M.bounds[arc?i:2*i],h=x?-Math.sqrt(2)*100:-100;
  const side=['выше','ниже','правее','левее'][i],p=phase(1),q=phase(2);
  formula=condition(k,i);
  caption=x?'Зададим абсциссу. Проведём прямую параллельно оси Oy.':'Зададим ординату. Проведём прямую параллельно оси Ox.';
  g+=x?line(h,226,h,226-452*p,horizontal,4):line(-226,h,-226+452*p,h,vertical,4);
  g+=fade(pin(x?h:0,x?0:h,x?horizontal:vertical),p);
  if(arc&&phase(3)>0)g+=path(G.arc(200,a,a+(b-a)*phase(3)),violet,9);
  for(const angle of [a,b]){
   const [X,Y]=pt(200,angle);
   g+=fade(dot(X,Y,9,arc?'white':violet,'stroke="'+violet+'" stroke-width="4"')+
    label(...pt(234,angle),x?(Y<0?'M':'P'):(X>0?'M':'P'),violet),q);
  }
  g+=origin();
  if(n===1)insight='Прямая пересекает окружность в двух точках.';
  if(n>=2){
   if(arc){
    caption='Выберем часть окружности '+side+' прямой. Концы дуги исключаем, так как неравенство строгое.';
    insight='Обходим дугу против часовой стрелки.'+math(exact(a)+' &lt; t &lt; '+exact(b));
    if(n===4)insight='Учитываем все полные обороты.'+math(exact(a)+' + 2πk &lt; t &lt; '+exact(b)+' + 2πk')+'k ∈ ℤ';
   }else{
    const first=x?135:30,other=x?225:150;
    insight=math('M &nbsp; t = '+exact(first)+(n===3?' + 2πk':''))+math('P &nbsp; t = '+exact(other)+(n===3?' + 2πk':''));
    if(n===3)insight+=x?math('t = ±'+exact(135)+' + 2πk, k ∈ ℤ'):'k ∈ ℤ';
   }
  }
 }else{
  const axes=k==='axes',rad=k==='radius',cycles=k==='cycles',diagonal=k==='diagonals';
  const d=axes?i*90:rad?[37,143,217,323][i]:M.parse(v).deg;
  const a=((d%360)+360)%360, [X,Y]=pt(200,a);
  const ang=T.fromDeg(a),coords='('+tint('X',T.value(ang,'cos').slice(2))+'; '+tint('Y',T.value(ang,'sin').slice(2))+')';
  const start=cycles?[225,-60,180,0][i]:a;
  const p=phase(1),q=phase(2);
  if(axes||cycles)g+=axisLabels();
  if(axes){
   caption='Совместим центр с началом координат. Один радиус примем за единицу длины.';
   g+=line(0,0,X*p,Y*p,i%2?vertical:horizontal,6)+fade(pin(X,Y,blue),p);
   formula=n===2?v+coords:'O'+v+' = 1';
   insight=n===2?'На оси '+(i%2?'Oy абсцисса':'Ox ордината')+' равна нулю.':'Ось Ox горизонтальна, ось Oy вертикальна.';
  }else if(cycles){
   const laps=[5,-6,22,-9][i],rem=[' + '+exact(225),' − '+exact(60),' + π',''][i];
   caption='Выделим полные обороты и отложим оставшуюся дугу от A.';
   formula=n===3?'M'+coords:tLabel(M.parse(v))+(n?' = '+fmt(2*laps)+'π'+rem:'');
   g+=trace(200,Math.sign(laps)*360*p,'#657cbb',4)+trace(200,start*q,blue,6)+pin(...pt(200,start*q),blue);
   insight=n?'Полных оборотов '+Math.abs(laps)+'. '+(laps<0?'Движение по часовой стрелке.':'Движение против часовой стрелки.'):'';
   if(n===3 && a%90)g+=line(X,Y,X,0,horizontal,2,dash)+line(X,Y,0,Y,vertical,2,dash)+line(0,0,X,0,horizontal,5)+line(0,0,0,Y,vertical,5);
   if(n>=2)insight=math('M('+tLabel(M.parse(v))+') = M('+exact(a)+')');
  }else{
   const sx=Math.sign(X),sy=Math.sign(Y),ref=Math.round(Math.atan2(Math.abs(Y),Math.abs(X))*180/Math.PI);
   const from=sx>0?0:180;
   caption=rad?'Проведём радиус OM. Из M опустим перпендикуляр на Ox.':'Опустим из M перпендикуляр на Ox. Получим прямоугольный треугольник OPM.';
   g+=line(0,0,X,Y,blue,3)+label(...pt(231,a),'M',blue)+pin(X,Y,blue);
   g+=fade('<path d="M0 0 L'+X+' 0 L'+X+' '+Y+'Z" fill="#326cdd" opacity=".06"/>'+
    line(X,0,X-13*sx,0,horizontal)+line(X-13*sx,0,X-13*sx,13*sy,axis)+line(X-13*sx,13*sy,X,13*sy,axis)+
    label(X,-21*sy,'P',ink,22)+label(X/2,-21*sy,'|x|',horizontal,22)+label(X+(Math.abs(X)>135?52:26)*sx,Y/2,'|y|',vertical,22)+
    label(X*.55-16*sx,Y*.55+16*sy,'1',ink,22,false),p);
   g+=line(0,0,X*p,0,horizontal,6)+line(X,Y,X,Y*(1-p),vertical,5);
   g+=fade(line(X,Y,0,Y,vertical,2,dash)+line(0,0,0,Y,vertical,5),q);
   if(!rad)g+=fade(path(G.arc(38,from,from-sx*sy*ref),violet,2.5)+label(...pt(79,from-sx*sy*ref/2),ref+'°',violet,21,false),p);
   if(rad){
    formula=['OM = 1','OP = |x|, MP = |y|','OP² + MP² = OM²','x² + y² = 1'][n];
    insight=['Точка M лежит на окружности.','Длины катетов равны модулям координат.','Применим теорему Пифагора.','В любой четверти −1 ≤ x ≤ 1 и −1 ≤ y ≤ 1.'][n];
   }else{
    formula=n===4?'M'+coords:'t = '+exact(a);
    const small=ref===30?'y':'x',big=ref===30?'x':'y';
    const signs='В '+['I','II','III','IV'][Math.floor(a/90)]+' четверти '+(X>0?'x &gt; 0':'x &lt; 0')+', '+(Y<0?'y &gt; 0':'y &lt; 0')+'.';
    insight=diagonal?['','Углы при O и M равны 45°. Поэтому |x| = |y|.',math('2x² = 1, &nbsp; x² = '+half),math('|x| = |y| = '+root2),signs][n]:
     ['','Против угла 30° лежит катет, равный половине гипотенузы.'+math('|'+small+'| = '+half),math(big+'² = 1 − '+frac(1,4)+' = '+frac(3,4)),math('|'+big+'| = '+root3+', &nbsp; |'+small+'| = '+half),signs][n];
    if(n===4)insight+=math('M('+exact(a)+') = M'+coords);
   }
  }
  g+=axes||cycles?origin():origin(-18*Math.sign(X),-18*Math.sign(Y));
 }
 return {g,caption,formula,insight,completed:n};
}
function choices(def,btn){
 return def.choices.map((v,i)=>{
  let name=v,html=v;
  if(def.id==='track')name=html=metres(v);
  if(def.id==='sense')name=html=['Против часовой стрелки','По часовой стрелке','Остаться в A'][i];
  if(def.id==='length')name=html=['Вся окружность','Половина','Четверть'][i];
  if(['number','basic','repeat','large','names','integers'].includes(def.id))html=tLabel(M.parse(v));
  if(['diagonals','thirds','cycles'].includes(def.id))html=tLabel(M.parse(v));
  if(['sections','arcs'].includes(def.id))html=condition(def.id,i);
  return btn('pick-'+(i+1),name,'','outline',html);
 }).join('');
}
function Intro(api,go){
 const {$,b,btn,set,title,get,dialog,icon,board,id}=api;
 const svg=$('.graph'),aside=$('.demonstration'),dock=$('.demoDock');
 const stage=document.createElementNS(svg.namespaceURI,'g');
 stage.setAttribute('data-intro','');
 svg.insertBefore(stage,svg.querySelector('[data-ink]'));
 stage.innerHTML='<g data-field></g><g data-motion></g>';
 const field=stage.firstElementChild, motion=stage.lastElementChild;
 let frame=0,playing=false,drag=null,screen='',cachedChoice='';
 function fill(s,def){
  const section=M.list.filter(d=>d.section===def.section),n=section.indexOf(def)+1,k=s.scene;
  if(!field.hasChildNodes()&&['track','sense','unit'].includes(k))field.innerHTML=TrigStadium.field(id);
  aside.innerHTML='<div class="selectDemo">'+btn('list','Выбрать демонстрацию','layers','choose','<span>'+(def.section===12?'§ 12. Координаты':n>5?'Отыскание точек':'Числовая окружность')+'</span>'+icon('down'))+'</div>'+
   '<div class="introBody"><div class="stepcount">§ '+def.section+' &nbsp; / &nbsp; '+n+' из '+section.length+'</div><h2 class="caption">'+def.title+'</h2>'+
   '<p class="introText"></p><h3>'+choiceTitle[k]+'</h3>'+
   '<div class="introOptions '+k+'">'+choices(def,btn)+'</div>'+
   (k==='number'?'<form class="introInput"><label>t = <input aria-label="Число t" maxlength="18" spellcheck="false"></label><button class="outline" type="submit">Показать</button></form><p class="numError" role="alert" hidden></p>':'')+
   (M.steps(s)?'<div class="pointSteps">'+btn('partBack','На шаг назад','prev','outline')+'<span></span>'+btn('partNext','На шаг вперёд','next','outline')+'</div>':'')+
   '<div class="insight" aria-live="polite"></div></div>'+
   '<div class="lessonButtons">'+btn('formula','Скрыть формулу','eye','row','Скрыть формулу')+
   btn('note','В тетрадь','book','row','В тетрадь')+
   '<div class="navigate">'+btn('introPrev','Предыдущая демонстрация','back','outline','Назад')+
   (btn('introNext','Следующая демонстрация','','primary','Далее'+icon('back')))+'</div></div>';
  b('introPrev').disabled=def===M.list[0];
  dock.hidden=false;
  dock.innerHTML=btn('introStart','В начало','prev')+btn('introPlay','Воспроизвести','play','play')+
   '<input class="timeline" type="range" min="0" max="10000" value="0" aria-label="Ход демонстрации">'+
   btn('introEnd','К результату','next')+btn('introSpeed','Изменить скорость','','outline','1×');
  $('.timeline').oninput=e=>{pause();s.progress=e.target.valueAsNumber/10000;paint(s)};
  if(k==='number'){
   const input=$('.introInput input');
   const error=$('.numError');
   input.oninput=()=>{error.hidden=true};
   input.onfocus=()=>{pause();input.select()};
   $('.introInput').onsubmit=e=>{
    e.preventDefault();
    try{s.ang=M.parse(input.value);error.hidden=true;input.blur();run(true)}
    catch{error.textContent='Введите число от −200π до 200π, например −π/2';error.hidden=false;input.focus()}
   };
  }
  aside.scrollTop=0;cachedChoice='';
 }
 function paint(s){
  const k=s.scene,i=s.step-1,p=s.progress,done=p===1,def=M.find(k);
  let result,formula='',insight='',caption=descriptions[k],readable=def.title;
  if(M.steps(s)){
   result=def.section===12?plane(s,def):points(s);
   ({formula,insight,caption}=result);
   const count=M.steps(s),part=result.completed;
   set($('.pointSteps span'),'Шаг '+part+' из '+count);
   b('partBack').disabled=!p;b('partNext').disabled=done;
   readable+=', '+def.choices[i]+', шаг '+part+' из '+count;
  }else if(k==='track'||k==='sense'){
   result=track(s,p,id);
   const {read,laps,rest,sprint}=result;
   if(k==='track'){
    formula='<span class="raceRead">'+metres(read)+'</span><span class="laps">Полных кругов <b>'+laps+'</b></span>';
    insight=done?finish[i]:sprint?'Ускоренный показ полных кругов':p>0?'С начала круга пройдено '+metres(rest):'';
    if(done&&laps>1)insight='<div class="decomp">'+metres(read)+' = '+laps+' · 400 м'+(rest?' + '+metres(rest):'')+'</div>'+insight;
    readable+=', пройдено '+metres(read)+', полных кругов '+laps;
   }else{
    formula=['+100 м','−100 м','0 м'][i];
    insight=['Положительное направление. Финиш в B.','Отрицательное направление. Финиш в D.','Нулевой путь. Бегун остаётся в A.'][i];
    if(!done&&i!==2)insight=insight.split('.')[0]+'.';
    readable+=', '+def.choices[i]+' м';
   }
  }else if(k==='unit'){
   result=unit(s,p);caption=unitNotes[i];
   formula=['L = 400 м','L = 2πR','R = 1'][i];
   insight=i===2&&done?'A – начало отсчёта.':'';
  }else if(k==='length'){
   result=length(s,p);formula=['L = 2π · 1 = 2π',frac('2π',2)+' = π',frac('2π',4)+' = '+pi2][i];
   insight=['Точки A, B, C и D делят окружность на четыре равные дуги.','Дуга ABC составляет половину окружности.','Дуги AB, BC, CD и DA образуют четыре четверти. Граничные точки к четвертям не относят.'][i];
  }else{
   result=number(s,p);
   const t=tLabel(s.ang),pos=T.split(s.ang).pos,at=s.ang.p!=null&&pos%90===0?'ABCD'[pos/90]:null;
   formula='<i>t</i> '+(t.startsWith('≈')?'':'= ')+t;
   if(!done&&s.ang.deg)formula+='<span class="laps">'+(s.ang.deg>0?'Против часовой стрелки':'По часовой стрелке')+'</span>';
   if(done&&at&&!t.startsWith('≈'))formula+=' &nbsp; M('+t+') = '+at;
   insight=!s.ang.deg?'Начальная точка A соответствует нулю.':done?'Каждому числу соответствует ровно одна точка. Так получаем числовую окружность.':'Перемещайте точку M или задайте число t.';
   readable+=', t = '+T.edit(s.ang,'rad')+(done&&at?', точка '+at:'');
   const input=$('.introInput input');
   if(document.activeElement!==input)input.value=T.edit(s.ang,'rad');
  }
  field.setAttribute('opacity',result.field??1);
  field.style.display=k==='track'||k==='sense'||k==='unit'?'':'none';
  set(motion,result.g);
  set($('.formula'),s.hide?'':'<span>'+formula+'</span>');
  set($('.introText'),caption);
  const insightBox=$('.insight');
  insightBox.setAttribute('aria-live',playing?'off':'polite');
  set(insightBox,s.hide?'':insight);
  svg.setAttribute('aria-label',readable);
  $('.timeline').value=Math.round(p*10000);
  $('.timeline').setAttribute('aria-valuetext',Math.round(p*100)+' %');
  const fixed=!M.duration(s);
  $('.timeline').disabled=fixed;
  for(const key of ['introPlay','introStart','introEnd','introSpeed'])b(key).disabled=fixed;
  const action=playing?'Пауза':done?'Повторить':'Воспроизвести';
  set(b('introPlay'),icon(playing?'pause':done?'reset':'play'));title(b('introPlay'),action);
  set(b('introSpeed'),fmt(s.speed)+'×');
  const eye=(s.hide?'Показать ':'Скрыть ')+(k==='track'?'расстояние':'формулу');
  set(b('formula'),icon(s.hide?'blind':'eye')+eye);title(b('formula'),eye);
  const choice=k==='number'?T.edit(s.ang,'rad'):s.step;
  if(cachedChoice!==choice){
   cachedChoice=choice;
   def.choices.forEach((v,j)=>b('pick-'+(j+1)).setAttribute('aria-pressed',String(k==='number'?T.edit(M.parse(v),'rad')===choice:i===j)));
  }
 }
 function pause(){
  cancelAnimationFrame(frame);
  if(playing){playing=false;paint(get())}
 }
 function run(restart=false){
  const s=get(),duration=M.duration(s);
  pause();
  if(restart||s.progress===1)s.progress=0;
  if(!duration||matchMedia('(prefers-reduced-motion: reduce)').matches){
   s.progress=1;paint(s);return;
  }
  playing=true;paint(s);
  let previous=performance.now();
  function tick(now){
   if(!playing||get()!==s)return;
   s.progress=bound(s.progress+Math.max(0,now-previous)*s.speed/duration);
   previous=now;
   playing=s.progress<1;
   paint(s);
   if(playing)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function handle(k){
  const s=get(),def=M.find(s.scene);
  if(!def)return false;
  if(k.startsWith('pick-')){
   pause();
   if(s.scene==='number')$('.numError').hidden=true;
   s.step=+k.slice(5);
   M.init(s);
   run(true);return true;
  }
  switch(k){
   case 'partBack':case 'partNext':{
    pause();
    const count=M.steps(s),u=Math.round(s.progress*count*1e8)/1e8;
    s.progress=bound((k==='partBack'?Math.ceil(u)-1:Math.floor(u+0.220000001)+1)/count);
    paint(s);break;
   }
   case 'introPlay':playing?pause():run();break;
   case 'introSpeed':s.speed=({1:2,2:.5,.5:1})[s.speed];paint(s);break;
   case 'introStart':case 'introEnd':pause();s.progress=k==='introStart'?0:1;paint(s);break;
   case 'introPrev':case 'introNext':{
    const next=M.list[M.list.indexOf(def)+(k==='introNext'?1:-1)];
    if(next)go(next.id);else if(k==='introNext')go('coordinates');
    break;
   }
   case 'formula':s.hide=!s.hide;paint(s);break;
   case 'note':pause();dialog('В тетрадь','<div class="notebook">'+icon('check')+'<div>'+notes[s.scene]+'</div></div>');break;
   default:return false;
  }
  return true;
 }
 function pointer(e){
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return Math.hypot(x,y)<35?null:Math.atan2(-y,x)*180/Math.PI;
 }
 svg.addEventListener('pointerdown',e=>{
  if(get().scene!=='number'||board.active()||e.button!==0||drag)return;
  const a=pointer(e);if(a===null)return;
  pause();svg.setPointerCapture(e.pointerId);
  const s=get();
  drag={id:e.pointerId,raw:s.ang.deg*s.progress,last:s.ang.deg*s.progress};
  pointAt(a);
 });
 function pointAt(a){
  const s=get();
  if(a==null||drag.last==null){drag.last=a;return}
  drag.raw=Math.max(-36000,Math.min(36000,drag.raw+T.delta(drag.last,a)));
  drag.last=a;
  const snap=drag.lock=T.snap(drag.raw,drag.lock);
  s.ang=snap==null?T.parse(String(Math.round(drag.raw*Math.PI/180*1000)/1000),'rad'):T.fromDeg(snap);
  s.progress=1;paint(s);
 }
 svg.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)pointAt(pointer(e))});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(e.pointerId===drag?.id)drag=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {
  handle,pause,
  leave(){pause();screen='';drag=null},
  render(s){
   if(screen!==s.scene){
    screen=s.scene;fill(s,M.find(s.scene));
   }
   if(!M.duration(s))s.progress=1;
   paint(s);
   return {intro:true};
  }
 };
}
globalThis.NumberCircleIntro=Intro;
})();
