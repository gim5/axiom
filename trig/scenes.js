/* Each construction starts from an independent preset. Numeric readings are
   rebuilt from the same angles as the drawing, including during dragging. */
(() => {
  'use strict';
  const blue = '#255fea', violet = '#7945ce', teal = '#07877c', coral = '#df504b';
  const ink = '#445270', ochre = '#b17610';
  const frac = (a,b) => '<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
  const half = frac(1,2), r2 = frac('√2',2), r3 = frac('√3',2), hpi = frac('π',2);
  const c = (color,body) => '<span style="color:'+color+'">'+body+'</span>';
  const C = text => c(teal,text), S = text => c(coral,text);
  const P = c(blue,'<i>P</i>'), Q = c(violet,'<i>Q</i>');
  const sc = S('sin α'), cc = C('cos α'), tc = c(violet,'tg α');
  const ident = C('cos² α')+' + '+S('sin² α')+' = 1';
  const formatPoint = (name,a) => {
    const x = Trig.value(a,'cos'), y = Trig.value(a,'sin');
    const approx = x.startsWith('≈') || y.startsWith('≈');
    return name+(approx?' ≈ ':' = ')+'('+C(x.slice(2))+'; '+S(y.slice(2))+')';
  };
  const pq = s => formatPoint(P,s.ang)+'<br>'+formatPoint(Q,s.q);
  const loc = s => {
    const {cos,sin} = Trig.values(s.ang);
    if (!cos || !sin) return 'Точка '+P+' на оси '+(!cos?'<i>Oy</i>. Абсцисса':'<i>Ox</i>. Ордината')+' равна нулю.';
    return ['','I','II','III','IV'][Trig.split(s.ang).quadrant]+' четверть. '+
      C('<i>x</i> '+(cos>0?'&gt;':'&lt;')+' 0')+', '+S('<i>y</i> '+(sin>0?'&gt;':'&lt;')+' 0')+'.';
  };
  const asAngle = s => {
    const d = Trig.format(s.ang,'deg'), r = Trig.format(s.ang,'rad')+' рад';
    if(d.startsWith('≈')&&!r.startsWith('≈')) return 'α = '+r+' '+d;
    return 'α '+(d.startsWith('≈')?'':'= ')+d+' '+(r.startsWith('≈')?'':'= ')+r;
  };

  // Geometry uses mathematical coordinates with radius 200, y pointing up.
  const R = 200, O = [0,0], A = [R,0];
  const point = a => { const {cos,sin}=Trig.values(a); return [R*cos,R*sin]; };
  const plus = ([x,y],[u,v]) => [x+u,y+v];
  const times = ([x,y],k) => [k*x,k*y];
  const diff = (p,q) => plus(p,times(q,-1));
  const len = v => Math.hypot(...v);
  const normal = ([x,y]) => [-y,x];
  const unit = v => times(v,1/(len(v)||1));
  const at = p => p[0].toFixed(4)+' '+(-p[1]).toFixed(4);
  const path = (d,color,width=2.5,dashes='') =>
    '<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"'+
    (dashes?' stroke-dasharray="'+dashes+'"':'')+'/>';
  function line(a,b,color,width,dashes) {
    return len(diff(a,b))<0.6?'':path('M'+at(a)+' L'+at(b),color,width,dashes);
  }
  function arrow(a,b,color,width=3) {
    const v=diff(b,a), n=len(v);
    if(n<3) return '';
    const p=times(unit(v),Math.min(9,n/2));
    const u=diff(b,p), side=times(normal(p),0.45);
    return line(a,b,color,width)+path('M'+at(plus(u,side))+' L'+at(b)+' L'+at(diff(u,side)),color,width);
  }
  const dot = (p,color,r=5) =>
    '<circle cx="'+p[0]+'" cy="'+(-p[1])+'" r="'+r+'" fill="'+color+'" stroke="#fff" stroke-width="2"/>';
  const label = (p,color,text) =>
    '<text x="'+p[0]+'" y="'+(-p[1])+'" text-anchor="middle" dominant-baseline="central" fill="'+color+
    '" style="font:italic 21px Cambria,Times New Roman,serif;paint-order:stroke;stroke:white;stroke-width:4px">'+text+'</text>';
  const segmentTick = (a,b,co=ink) => {
    const middle=times(plus(a,b),.5), w=times(unit(normal(diff(a,b))),6);
    return line(plus(middle,w),diff(middle,w),co,2.4);
  };
  const markA = () => dot(A,blue,5.5)+label([221,17],blue,'A');
  function bend(t) {
    // At time t, the copy has constant curvature t / R. Its turning
    // angle is exactly t, so its full arc length is always (R / t) t.
    const theta=Math.PI*(1-t/2);
    const end = t<1e-6 ? O : [
      R*(1+(Math.sin(theta+t)-Math.sin(theta))/t),
      R*(Math.cos(theta)-Math.cos(theta+t))/t
    ];
    const arc = t<1e-6 ? line(A,O,violet,5) :
      path('M'+at(A)+' A'+(R/t)+' '+(R/t)+' 0 0 0 '+at(end),violet,5);
    return line(O,A,blue,3.5)+(t>.15?line(A,end,ink,2,'5 6'):'')+arc+markA()+
      dot(end,violet,6)+(t>.8?label(plus(end,[14,18]),violet,'P'):'');
  }
  const piArc = path('M200 0 A200 200 0 0 0 -200 0',violet,4.5);
  const circleArc = path('M200 0 A200 200 0 0 0 -200 0 A200 200 0 0 0 200 0',violet,4.5);
  const translation = 'α = '+frac('π<i>d</i>',180)+', &nbsp; <i>d</i> = '+frac('180α','π');
  const radNote = 'Угол в один радиан опирается на дугу длиной в один радиус.<br>'+
    'π рад = 180°<br>Если <i>d</i> – число градусов, α – число радиан, то<br>'+translation+
    '.<br>Длина дуги <i>s</i> = <i>R</i>|α|, где <i>R</i> – радиус.';
  const radian = {
    id:'radian', title:'Поворот и радиан', goal:'Как измерить угол длиной дуги?', note:radNote,
    steps:[
      {caption:'Начало отсчёта',preset:{deg:0,locked:true},suppressP:true,suppressSector:true,
       text:'Начнём с точки <i>A</i>(1; 0). Возьмём радиус <i>OA</i> за единицу длины.',
       formula:'<i>OA</i> = 1', draw:()=>line(O,A,blue,4)+markA()},
      {caption:'Переносим радиус',preset:{deg:'1rad',unit:'rad',locked:true},suppressP:true,suppressSector:true,
       text:'Изогнём копию радиуса вдоль окружности, сохраняя её длину. Сравните дугу с пунктирной хордой, соединяющей те же точки.',
       formula:c(violet,'<i>s</i>')+' = <i>OA</i> = 1',draw:(s,t)=>bend(t)},
      {caption:'Один радиан',preset:{deg:'1rad',unit:'rad',locked:true},
       text:'Соединим конец дуги с центром. Центральный угол, который опирается на дугу длиной в один радиус, равен одному радиану.',
       formula:'∠<i>AOP</i> = 1 рад ≈ 57,3°',
       draw:s=>line(O,A,blue,3.5)+path('M200 0 A200 200 0 0 0 '+at(point(s.ang)),violet,4.5)+markA()},
      {caption:'Полуоборот',preset:{deg:180,unit:'rad',locked:true},
       text:'Длина единичной окружности равна 2π. За пол-оборота точка проходит дугу длиной π.',
       formula:'180° = π рад',draw:()=>piArc+markA()},
      {caption:'Полный оборот',preset:{deg:360,unit:'rad',locked:true,layers:['unroll']},
       text:'Точка вернулась в начало. На прямой видно расстояние между отметками 0 и 2π.',
       formula:'360° = 2π рад',draw:()=>circleArc},
      {caption:'Перевод углов',preset:{deg:180,unit:'deg',locked:true},
       text:'Обозначим число градусов через <i>d</i>, число радиан через α. Одна и та же доля полуоборота даёт обе формулы.',
       formula:translation,draw:()=>piArc+markA()},
      {caption:'Две записи',preset:{deg:120},
       text:'Переключите градусы на радианы. При смене единиц точка остаётся на месте. Проверьте это для другого угла.',
       formula:asAngle},
      {caption:'Направление поворота',preset:{deg:-30,layers:['unroll']},
       text:'Проведите точку через начало отсчёта. Повороту против часовой стрелки соответствует положительное приращение угла, по часовой стрелке – отрицательное.',
       formula:asAngle}
    ]
  };
  const coordinates = {
    id:'coordinates', title:'Координаты точки', goal:'Как связаны проекции точки, косинус и синус?',
    note:'На единичной окружности '+P+' = ('+cc+'; '+sc+').<br>Косинус – абсцисса точки, синус – ордината. Длины проекций равны |cos α| и |sin α|.',
    steps:[
      {caption:'Абсцисса',preset:{layers:['x']},
       text:'Опустим перпендикуляр из '+P+' на ось <i>Ox</i>. Абсцисса его основания равна косинусу угла.',
       formula:s=>C('<i>x</i> = cos α')+' '+Trig.value(s.ang,'cos')},
      {caption:'Ордината',preset:{layers:['y']},
       text:'Теперь проведём перпендикуляр к оси <i>Oy</i>. Ордината его основания равна синусу угла.',
       formula:s=>S('<i>y</i> = sin α')+' '+Trig.value(s.ang,'sin')},
      {caption:'Обе проекции',preset:{layers:['x','y']},
       text:'Первой в скобках запишем горизонтальную координату, второй – вертикальную.',
       formula:s=>P+' = ('+cc+'; '+sc+')<br>'+formatPoint(P,s.ang)},
      {caption:'На оси',preset:{deg:90,layers:['x','y','quarter']},
       text:s=>loc(s)+' Точка на оси не принадлежит ни одной четверти.',
       formula:s=>formatPoint(P,s.ang)},
      {caption:'При переходе через ось',preset:{deg:150,layers:['x','quarter']},
       text:s=>loc(s)+' Проведите точку через <i>Oy</i> и проследите за знаком косинуса.',
       formula:s=>formatPoint(P,s.ang)},
      {caption:'Знак и длина',preset:{deg:210,layers:['x','y','tri']},
       text:s=>Trig.split(s.ang).quadrant?loc(s)+' Катеты имеют длины |cos α| и |sin α|.':
          loc(s)+' Один катет равен нулю, треугольник вырождается.',
       formula:s=>formatPoint(P,s.ang)}
    ]
  };

  const legs = ['x','tri'];
  function equalSides(s) {
    const p=point(s.ang), h=[p[0],0];
    return segmentTick(O,h)+segmentTick(h,p);
  }
  function equilateral(s) {
    const p=point(s.ang);
    const vertical=s.ang.deg===30;
    const m=vertical?[p[0],-p[1]]:[-p[0],p[1]];
    const h=times(plus(p,m),.5);
    return line(O,m,ink,2.4,'7 5')+line(m,h,vertical?coral:teal,3.5)+
      line(h,p,vertical?coral:teal,3.5)+line(h,O,vertical?teal:coral,3.5)+
      segmentTick(m,h)+segmentTick(h,p)+dot(m,ink)+label(times(m,1.12),ink,'P′');
  }
  function reflect(s) {
    const p=point(s.ang), q=point(s.q);
    return line(p,q,ink,2,'7 6')+line(q,[q[0],0],teal,2.2,'5 5')+
      line(q,[0,q[1]],coral,2.2,'5 5');
  }
  const table = {
    id:'table',title:'Табличные значения',goal:'Как получить точные значения из двух треугольников?',
    note:'При 30° &nbsp; '+C('cos 30° = '+r3)+', '+S('sin 30° = '+half)+'.<br>'+
         'При 45° &nbsp; cos 45° = sin 45° = '+r2+'.<br>'+
         'При 60° &nbsp; '+C('cos 60° = '+half)+', '+S('sin 60° = '+r3)+'.',
    steps:[
      {caption:'Два равных катета',preset:{deg:45,locked:true,layers:legs},draw:equalSides,
       text:'Один острый угол равен 45°, значит и второй равен 45°. Обозначим длину каждого катета через <i>a</i> и применим теорему Пифагора.',
       formula:'<i>a</i>² + <i>a</i>² = 1²'},
      {caption:'Угол 45°',preset:{deg:45,locked:true,layers:legs},draw:equalSides,
       text:'Из 2<i>a</i>² = 1 получаем <i>a</i>² = '+half+'. Длина положительна, поэтому берём положительный корень.',
       formula:C('cos 45°')+' = '+S('sin 45°')+' = '+r2},
      {caption:'Угол 30°',preset:{deg:30,locked:true,layers:legs},draw:equilateral,
       text:'Отразим '+P+' относительно <i>Ox</i>. Угол <i>POP′</i> равен 60°, а два радиуса равны, значит треугольник равносторонний. Ось делит сторону <i>PP′</i> пополам.',
       formula:'<i>PP′</i> = 1, &nbsp; '+S('sin 30° = '+half)},
      {caption:'Второй катет',preset:{deg:30,locked:true,layers:legs},draw:equilateral,
       text:'Квадрат горизонтального катета равен разности квадратов гипотенузы и вертикального катета. Извлечём корень.',
       formula:C('cos² 30°')+' = 1 − '+frac(1,4)+' = '+frac(3,4)+'<br>'+C('cos 30° = '+r3)},
      {caption:'Угол 60°',preset:{deg:60,locked:true,layers:['x','y']},draw:equilateral,
       text:'Теперь отразим '+P+' относительно <i>Oy</i>. Половина стороны лежит по горизонтали, а высота направлена вертикально. Катеты поменялись ролями.',
       formula:C('cos 60° = '+half)+', &nbsp; '+S('sin 60° = '+r3)},
      {caption:'Отражение относительно Oy',preset:{deg:30,layers:['x','y'],link:'pi-a'},draw:reflect,
       text:'При отражении относительно <i>Oy</i> абсцисса меняет знак, ордината сохраняется. Сравните координаты точек.',
       formula:pq},
      {caption:'Отражение относительно Ox',preset:{deg:30,layers:['x','y'],link:'neg'},draw:reflect,
       text:'Отразим точку относительно <i>Ox</i>. Измените угол с 30° на 150°. Точка '+Q+' перейдёт из IV четверти в III.',
       formula:pq}
    ]
  };
  const tanRatio = tc+' = '+frac(sc,cc);
  const tanSquare = '1 + '+c(violet,'tg² α')+' = '+frac(1,C('cos² α'));
  const axisTan = 'При cos α = 0 прямая <i>OP</i> параллельна касательной <i>x</i> = 1.';
  const tangent = {
    id:'tangent',title:'Тангенс и тождества',goal:'Как найти тангенс по координатам точки?',
    note:tanRatio+' при cos α ≠ 0.<br>'+c(ochre,'ctg α')+' = '+frac(cc,sc)+' при sin α ≠ 0.<br>'+
      ident+'.<br>'+tanSquare+' при cos α ≠ 0.',
    steps:[
      {caption:'Касательная',preset:{deg:45,layers:['tg']},
       text:s=>Trig.values(s.ang).tg===null?axisTan:
          'Продлим прямую <i>OP</i> до пересечения с касательной <i>x</i> = 1. Ордината точки пересечения равна тангенсу угла.',
       formula:s=>tc+' '+Trig.value(s.ang,'tg')},
      {caption:'Подобие треугольников',preset:{deg:45,layers:['x','tri','tg']},
       text:s=>{
         const {cos,sin}=Trig.values(s.ang);
         if(!cos) return axisTan+' Тангенс не определён.';
         if(!sin) return 'На оси <i>Ox</i> треугольники вырождаются, тангенс равен нулю.';
         if(cos<0) return 'Точка пересечения лежит на продолжении радиуса за центр. Для перехода к абсциссе 1 обе координаты делим на отрицательное число cos α.';
         return 'Два прямоугольных треугольника с общим острым углом подобны. Их основания равны cos α и 1. Чтобы получить ординату на касательной, разделим sin α на cos α.';
       },formula:s=>!Trig.values(s.ang).cos?tc+' не определён':tanRatio+' '+Trig.value(s.ang,'tg')},
      {caption:'Где тангенс не определён',preset:{deg:90,layers:['tg']},
       text:s=>Trig.values(s.ang).tg===null?axisTan+' Пересечения нет. Немного измените угол.':
         'При приближении к вертикали точка пересечения уходит за границу чертежа. На разных сторонах от 90° знаки тангенса различны.',
       formula:s=>tc+' '+Trig.value(s.ang,'tg')},
      {caption:'Котангенс',preset:{deg:45,layers:['ctg','x','y']},
       text:s=>Trig.values(s.ang).ctg===null?'При sin α = 0 прямая <i>OP</i> параллельна касательной <i>y</i> = 1.':
            'Для пересечения с прямой <i>y</i> = 1 разделим обе координаты на sin α. Абсцисса полученной точки равна котангенсу.',
       formula:s=>c(ochre,'ctg α')+(Trig.values(s.ang).ctg===null?'':' = '+frac(cc,sc))+' '+Trig.value(s.ang,'ctg')},
      {caption:'Основное тождество',preset:{layers:['x','y','tri']},
       text:s=>Trig.split(s.ang).quadrant?'Длины катетов равны |cos α| и |sin α|, гипотенуза равна 1. По теореме Пифагора сумма квадратов катетов равна 1.':
          'Один катет исчез. Одна координата равна 0, другая равна 1 или −1, поэтому равенство сохраняется.',
       formula:ident},
      {caption:'Деление на квадрат косинуса',preset:{deg:45,layers:['x','tri','tg']},
       text:s=>Trig.values(s.ang).cos?'Разделим каждый член основного тождества на cos² α. Квадрат отношения синуса к косинусу заменим квадратом тангенса.':
          'Сейчас cos α = 0. Делить на cos² α нельзя, тангенс не определён.',
       formula:s=>Trig.values(s.ang).cos?tanSquare+', &nbsp; cos α ≠ 0':cc+' = 0'}
    ]
  };
  const tgRepeat = c(violet,'tg(α + π) = tg α');
  const evenOdd = C('cos(−α) = cos α')+'<br>'+S('sin(−α) = −sin α');
  const opposite = C('cos(α + π) = −cos α')+'<br>'+S('sin(α + π) = −sin α');
  const period = C('cos(α + 2π) = cos α')+'<br>'+S('sin(α + 2π) = sin α');
  const symmetry = {
    id:'symmetry',title:'Симметрия и период',goal:'Что меняется при отражении, полуобороте и полном обороте?',
    note:evenOdd+'<br>'+opposite+'<br>'+period+'<br>'+tgRepeat+' при cos α ≠ 0.',
    steps:[
      {caption:'Отражение относительно Ox',preset:{unit:'rad',link:'neg',layers:['x','y']},draw:reflect,
       text:'Точкам '+P+' и '+Q+' соответствуют углы α и −α. Их абсциссы совпадают, а ординаты противоположны.',
       formula:evenOdd},
      {caption:'Полуоборот',preset:{unit:'rad',link:'pi+a',layers:['x','y']},draw:reflect,
       text:'Добавим к α угол π. Точка перейдёт на другой конец диаметра. Обе координаты меняют знак.',
       formula:opposite},
      {caption:'Период тангенса',preset:{deg:45,unit:'rad',link:'pi+a',layers:['tg','unroll']},
       text:s=>Trig.values(s.ang).cos?'Обе точки лежат на одной прямой через центр. При добавлении π отношение координат сохраняется.':
         'У обеих точек абсцисса равна нулю. Значения тангенса для этих углов не существует.',
       formula:s=>Trig.values(s.ang).cos?tgRepeat+' '+Trig.value(s.ang,'tg'):tc+' не определён'},
      {caption:'Полный оборот',preset:{deg:60,unit:'rad',link:'tau+a',layers:['unroll']},
       text:'На прямой отметки углов α и α + 2π разделены расстоянием 2π. На окружности они задают одну точку. Повторный оборот сохраняет обе координаты.',
       formula:period}
    ]
  };
  function quarterTurn(s) {
    const p=point(s.ang), q=point(s.q), u=times(p,.55), v=times(q,.55);
    const tri=diff(v,times(unit(q),4)), w=times(unit(p),10);
    return line(p,[p[0],0],teal,2,'6 6')+line(p,[0,p[1]],coral,2,'6 6')+
      line(q,[q[0],0],teal,2,'6 6')+line(q,[0,q[1]],coral,2,'6 6')+
      path('M'+at(u)+' A110 110 0 0 0 '+at(v),violet,2.8)+
      path('M'+at(plus(tri,w))+' L'+at(v)+' L'+at(plus(plus(tri,w),times(unit(q),8))),violet,2.8);
  }
  const cofunc = C('cos('+hpi+' − α)')+' = '+sc+'<br>'+S('sin('+hpi+' − α)')+' = '+cc;
  const shifted = C('cos('+hpi+' + α)')+' = −'+sc+'<br>'+S('sin('+hpi+' + α)')+' = '+cc;
  const reduction = {
    id:'reduction',title:'Приведение',goal:'Как по движению точки определить функцию и знак?',
    note:'Отражение относительно прямой <i>y</i> = <i>x</i><br>'+cofunc+'<br>Поворот на '+hpi+' против часовой стрелки<br>'+shifted,
    steps:[
      {caption:'Отражение относительно Oy',preset:{unit:'rad',link:'pi-a',layers:['x','y']},draw:reflect,
       text:'Углу π − α соответствует точка '+Q+'. При отражении относительно вертикальной оси меняется знак первой координаты.',
       formula:s=>P+' = (<i>x</i>; <i>y</i>), &nbsp; '+Q+' = (−<i>x</i>; <i>y</i>)<br>'+formatPoint(Q,s.q)},
      {caption:'Отражение относительно y = x',preset:{unit:'rad',link:'half-a',layers:['x','y']},
       draw:s=>line([-163,-163],[-31,-31],ink,2.3,'8 5')+line(O,[163,163],ink,2.3,'8 5')+reflect(s),
       text:'Отразим '+P+' относительно прямой <i>y</i> = <i>x</i>. Угол новой точки равен '+hpi+' − α. Сравните первые и вторые координаты.',formula:pq},
      {caption:'Координаты меняются местами',preset:{unit:'rad',link:'half-a',layers:['x','y']},
       draw:s=>line([-163,-163],[-31,-31],ink,2.3,'8 5')+line(O,[163,163],ink,2.3,'8 5')+reflect(s),
       text:'Переход (<i>x</i>; <i>y</i>) → (<i>y</i>; <i>x</i>) меняет местами косинус и синус. Знаки самих координат сохраняются.',
       formula:cofunc},
      {caption:'Поворот на 90°',preset:{unit:'rad',link:'half+a'},draw:quarterTurn,
       text:'При повороте против часовой стрелки направление вправо переходит в направление вверх, а вверх – влево. Поэтому (<i>x</i>; <i>y</i>) → (−<i>y</i>; <i>x</i>).',
       formula:pq},
      {caption:'Откуда берётся минус',preset:{unit:'rad',link:'half+a'},draw:quarterTurn,
       text:'Абсцисса '+Q+' равна ординате '+P+' с противоположным знаком. Ордината '+Q+' равна абсциссе '+P+'. Запишем это через функции.',
       formula:shifted}
    ]
  };

  function arcBetween(s,double=false) {
    const angle=double?s.ang:s.beta;
    const d=Trig.split(angle).rest*(s.link==='diff'?-1:1);
    if(Math.abs(d)<4) return '';
    const p=times(point(s.ang),.68), q=times(point(s.q),.68);
    const tangent=times(unit(normal(q)),Math.sign(d)), end=diff(q,times(tangent,9)), side=times(unit(q),4);
    const mid=Math.atan2(p[1],p[0])+d*Math.PI/360;
    const r=double?160:Math.abs(d)>50?161:112;
    const labelAngle=Math.abs(Math.sin(mid))<.1&&Math.abs(d)>40 ? mid+.18 : mid;
    const pos=[r*Math.cos(labelAngle),r*Math.sin(labelAngle)];
    const mark=(Math.abs(d)>19 && Math.min(...pos.map(Math.abs))>14)
      ?label(pos,violet,double?'α':s.link==='diff'?'−β':'β'):'';
    return path('M'+at(p)+' A136 136 0 '+(Math.abs(d)>180?1:0)+' '+(d<0?1:0)+' '+at(q),violet,2.8)+
      path('M'+at(plus(end,side))+' L'+at(q)+' L'+at(diff(end,side)),violet,2.8)+mark;
  }
  // e=(cos α,sin α), f=(-sin α,cos α); H is the projection onto e.
  function components(s,stage) {
    const e=point(s.ang), f=normal(e), q=point(s.q), h=times(e,Trig.values(s.beta).cos);
    const axes = [e,f].map((v,i)=>arrow(times(v,-1.07),times(v,1.08),i?ochre:blue,1.9)).join('');
    let svg = axes+arcBetween(s);
    if(stage===1) {
      // Mark the positive halves of the rotated basis, away from P and Q.
      const tags=[ [diff(times(e,.83),times(f,.1)),blue,'e'], [plus(times(f,.83),times(e,.1)),ochre,'f'] ];
      for(const [p,col,name] of tags) {
        if(Math.min(...p.map(Math.abs))>14 && len(diff(p,q))>35) svg+=label(p,col,name);
      }
      return svg+(len(diff(f,q))>10?dot(f,ochre,6):'');
    }
    if(stage===3 || stage===4) {
      const alongX=stage===3, color=alongX?teal:coral;
      const proj = v=>alongX?[v[0],0]:[0,v[1]];
      const hp=proj(h), qp=proj(q);
      svg+= line(h,hp,color,2,'6 5')+line(q,qp,color,2,'6 5')+
        arrow(O,hp,color,3.8)+arrow(hp,qp,color,3.8)+dot(hp,color,4.2)+dot(qp,color,4.2);
    }
    const a=diff(O,h), b=diff(q,h);
    if(len(a)>20 && len(b)>20) {
      const v=times(unit(a),13), w=times(unit(b),13);
      svg+=path('M'+at(plus(h,v))+' L'+at(plus(plus(h,v),w))+' L'+at(plus(h,w)),ink,2);
    }
    svg+=arrow(O,h,blue,3.6)+arrow(h,q,ochre,3.6);
    if(len(a)>20 && len(b)>20 && len(diff(h,e))>20) {
      const anchor = plus(plus(h,times(unit(b),-23)),times(unit(h),5));
      svg+=dot(h,ink)+label(anchor,ink,'H');
    }
    return svg;
  }
  const cosSum = C('cos(α + β)')+' = cos α cos β − sin α sin β';
  const sinSum = S('sin(α + β)')+' = sin α cos β + cos α sin β';
  const cosDiff = C('cos(α − β)')+' = cos α cos β + sin α sin β';
  const sinDiff = S('sin(α − β)')+' = sin α cos β − cos α sin β';
  const sumPreset = {deg:30,beta:45,link:'sum'};
  const addition = {
    id:'addition',title:'Сложение и разность',goal:'Как сложить проекции двух отрезков, чтобы найти координаты новой точки?',
    note:[cosSum,sinSum,cosDiff,sinDiff].join('<br>'),
    steps:[
      {caption:'Повернём оси',preset:{...sumPreset},draw:s=>components(s,1),
       text:'Повернём оси на α. Синяя единичная стрелка <i>e</i> направлена к '+P+', охристая <i>f</i> повёрнута ещё на 90°. От первой оси отложим угол β до '+Q+'.',
       formula:'<i>e</i> = (cos α; sin α)<br><i>f</i> = (−sin α; cos α)'},
      {caption:'Два слагаемых',preset:{...sumPreset},draw:s=>components(s,2),
       text:s=>{
         const b=Trig.values(s.beta);
         if(!b.cos || !b.sin) return 'Одна из проекций равна нулю. Точка '+Q+' лежит на повёрнутой оси, треугольник вырождается.';
         return 'Спроецируем '+Q+' на первую ось в точку <i>H</i>. Пройдём от <i>O</i> к <i>H</i> на cos β вдоль <i>e</i>, затем на sin β вдоль <i>f</i>. Отрицательный знак меняет направление.';
       },formula:'<b>OQ</b> = <b>e</b> cos β + <b>f</b> sin β'},
      {caption:'Горизонтальные проекции',preset:{...sumPreset},draw:s=>components(s,3),
       text:'Абсциссы единичных векторов равны cos α и −sin α. Умножим их на cos β и sin β соответственно, затем сложим.' ,
       formula:cosSum},
      {caption:'Вертикальные проекции',preset:{...sumPreset},draw:s=>components(s,4),
       text:'Теперь используем ординаты sin α и cos α. Сумма вертикальных проекций равна ординате '+Q+'.',
       formula:sinSum},
      {caption:'Сумма углов',preset:{...sumPreset},draw:s=>components(s,5),
       text:s=>'Углу α + β соответствует '+formatPoint(Q,s.q)+'. Проверьте сумму для 30° и 60°.',
       formula:cosSum+'<br>'+sinSum},
      {caption:'Разность углов',preset:{deg:30,beta:60,link:'diff'},draw:s=>components(s,5),
       text:s=>'Заменим β на −β. Косинус сохранится, синус сменит знак. Для разности получаем '+formatPoint(Q,s.q)+'.',
       formula:cosDiff+'<br>'+sinDiff}
    ]
  };
  const sinDouble = S('sin 2α')+' = 2 sin α cos α';
  const cosDouble = C('cos 2α')+' = cos² α − sin² α';
  const altC = C('cos 2α')+' = 2 cos² α − 1';
  const altS = C('cos 2α')+' = 1 − 2 sin² α';
  const twice = {link:'double'};
  const doubleDraw = s => arcBetween(s,true)+line(point(s.q),[point(s.q)[0],0],teal,2.2,'6 5')+
     line(point(s.q),[0,point(s.q)[1]],coral,2.2,'6 5');
  const doubleAngle = {
    id:'double',title:'Двойной угол',goal:'Что получится при сложении двух одинаковых углов?',
    note:[sinDouble,cosDouble,altC,altS].join('<br>'),
    steps:[
      {caption:'Повторяем поворот',preset:{...twice},draw:doubleDraw,
       text:'Положим β = α. После первого поворота получаем '+P+', после второго – '+Q+'. Измените α и сравните положения точек.',
       formula:s=>'α + α = 2α<br>'+formatPoint(Q,s.q)},
      {caption:'Синус двойного угла',preset:{...twice},draw:doubleDraw,
       text:'В формуле синуса суммы заменим β на α. Оба произведения равны.',
       formula:S('sin 2α')+' = sin α cos α + cos α sin α<br>'+sinDouble},
      {caption:'Косинус двойного угла',preset:{...twice},draw:doubleDraw,
       text:'В формуле косинуса суммы каждое произведение станет квадратом. Знак между слагаемыми сохранится.',
       formula:C('cos 2α')+' = cos α cos α − sin α sin α<br>'+cosDouble},
      {caption:'Через косинус',preset:{...twice},draw:doubleDraw,
       text:'Из основного тождества выразим sin² α = 1 − cos² α. Подставим и раскроем скобки.',
       formula:C('cos 2α')+' = cos² α − (1 − cos² α)<br>'+altC},
      {caption:'Через синус',preset:{...twice},draw:doubleDraw,
       text:s=>'Теперь заменим cos² α на 1 − sin² α. Все три записи дают абсциссу точки '+Q+', сейчас '+C('cos 2α')+' '+Trig.value(s.q,'cos')+'.',
       formula:C('cos 2α')+' = (1 − sin² α) − sin² α<br>'+altS}
    ]
  };
  const list = [radian,coordinates,table,tangent,symmetry,reduction,addition,doubleAngle];
  function build(id,step,s,t=1) {
    const scene=list.find(scene=>scene.id===id);
    if(!scene) return null;
    const data=scene.steps[Math.max(0,Math.min(scene.steps.length-1,Math.trunc(step)-1||0))];
    const get=v=>typeof v==='function'?v(s):v;
    return {
      title:scene.title, goal:scene.goal, caption:data.caption,
      text:get(data.text), formula:get(data.formula), note:get(data.note??scene.note),
      svg:data.draw?'<g pointer-events="none">'+data.draw(s,Math.min(1,Math.max(0,t)))+'</g>':'',
      suppressP:!!data.suppressP, suppressSector:!!data.suppressSector
    };
  }
  globalThis.Scenes=Object.freeze({list,build});
})();
