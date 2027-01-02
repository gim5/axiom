import {siteFor,names,number,find,area,nearest} from './land.js';
export const fmt=n=>String(+n.toFixed(5)).replace('.',',');
const sq='м²';
// Transcribed by variant, in source column order. For heating the first
// two columns are capital costs, for paint the first column is kg per m².
const offers=[
  [[.6,5,2400,400],[.4,4,2300,600]],
  [[.25,4,2800,700],[.3,3,2000,300]],
  [[23000,12204,1.6,4.7],[19000,10000,4.7,4.9]],
  [[22000,14832,1.1,4.6],[17000,11000,4.6,4.3]],
  [[24000,18280,1.2,5.6],[20000,15000,5.6,3.8]],
  [[22000,14580,1.4,5.5],[15000,13000,5.5,3.8]],
  [[.25,6,3000,500],[.4,5,1900,800]],
  [[.5,6,2300,600],[.4,4,1700,300]],
  [[23000,17672,1.4,4.6],[17000,13000,4.6,4.3]],
  [[18000,9980,1.2,4.8],[13000,10500,6.4,4.4]],
  [[.4,3,1500,200],[.3,4,2800,800]],
  [[.6,3,1400,300],[.4,4,2300,800]],
  [[28000,16540,1.1,4.8],[22000,14444,5.8,4.4]],
  [[25000,17552,1.3,5.2],[21000,15000,5.2,4.1]]
];
export function cost(index){
  const pair=offers[index],paint=pair[0][0]<1;
  if(paint){
    const shops=pair.map(([rate,kg,price,delivery])=>{
      const mass=232*rate,count=Math.ceil(mass/kg),sum=count*price+delivery;
      return {sum,text:`232 · ${fmt(rate)} = ${fmt(mass)} кг. Нужно ${count} банок по ${kg} кг. <br>${count} · ${price} + ${delivery} = ${sum} ₽.`};
    });
    const answer=Math.min(...shops.map(x=>x.sum));
    return {title:'Покраска забора',unit:'₽',pair,paint,answer,
      hint:'Для каждого магазина найди массу краски на весь забор, раздели на массу одной банки и округли вверх. Доставку прибавь один раз.',
      solution:shops.map((x,i)=>`<b>Магазин ${i+1}</b><br>${x.text}`).join('<br>')+`<br>Выгоднее заплатить ${answer} ₽.`};
  }
  const [gas,power]=pair.map(([device,mount,usage,price])=>({total:device+mount,rate:Math.round(usage*price*100)}));
  const diff=gas.total-power.total,saving=power.rate-gas.rate;
  const answer=diff*100/saving;
  return {title:'Отопление дома',unit:'ч',pair,paint,answer,
    hint:'Вычти начальные затраты на электроотопление из затрат на газовое. Затем раздели эту разницу на экономию за один час.',
    solution:`Газ дороже при установке на ${gas.total} − ${power.total} = ${diff} ₽.<br>
      За час электричество стоит ${fmt(pair[1][2])} · ${fmt(pair[1][3])} = ${fmt(power.rate/100)} ₽, газ стоит ${fmt(pair[0][2])} · ${fmt(pair[0][3])} = ${fmt(gas.rate/100)} ₽.<br>
      Экономия за час составляет ${fmt(saving/100)} ₽.<br>${diff} : ${fmt(saving/100)} = ${answer} ч.`};
}
export function priceTable({pair,paint}){
  const units=paint?['Расход, кг/м²','В банке, кг','Цена банки, ₽','Доставка, ₽']:['Котёл, ₽','Монтаж и прочее, ₽','Расход за час','Тариф'];
  return `<div class="table-wrap"><table><caption>${paint?'Покраска забора площадью 232 м²':'Отопление дома'}</caption>
    <thead><tr><th>${paint?'Магазин':'Источник'}</th><th>${paint?'№ 1':'Газ'}</th><th>${paint?'№ 2':'Электричество'}</th></tr></thead>
    <tbody>${units.map((u,i)=>`<tr><th scope="row">${u}</th>${pair.map((row,j)=>{
      const unit=paint||i<2?'':i===2?(j?' кВт·ч':' м³'):(j?' ₽/кВт·ч':' ₽/м³');
      return '<td>'+fmt(row[i])+unit+'</td>';
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const types=[
  ['flowers','gazebo%','all:2.5'],['home','shed%','all:3.5'],
  ['garage-home','flowers%','path:12'],['flowers-home','garage%','path:15'],
  ['home-garage','home','path:5'],['gate-shed','open','all:4'],
  ['home-garage','garage','buildings'],['perimeter','bath','garden%'],
  ['home-glass','paving%','court:3'],['home-shed','paving%','all:8'],
  ['home','glass<','court:9'],['home','bath<','all:6'],
  ['open','shed>','court:7'],['open','garage>','path:8']
];
function compute(site,type){
  const size=k=>area(find(site,k).rects);
  const paths=area(site.walks),court=area(site.courts);
  const sections=site.walks.map(r=>area([r])).join(' + ');
  const pathSum=`Полосы дорожек без перекрытий занимают ${sections} = ${paths} м².`;
  const total=`Весь участок занимает 30 · 20 = 600 м².`;
  if(type.includes('-')){
    const hot=type.split('-');
    const [a,b]=nearest(site,...hot);
    const x=Math.abs(a[0]-b[0]),y=Math.abs(a[1]-b[1]);
    return {title:'Расстояние',unit:'м',hot,answer:Math.hypot(x,y),segment:[a,b],
      hint:'Ищи ближайшие точки границ. Если они лежат наискось, посчитай клетки по горизонтали и вертикали и примени теорему Пифагора.',
      solution:x*y?`Между ближайшими углами по горизонтали ${x/2} кл., по вертикали ${y/2} кл. Катеты равны ${x} м и ${y} м. По теореме Пифагора получаем √(${x}² + ${y}²) = ${Math.hypot(x,y)} м.`:
        `Кратчайший отрезок проходит параллельно линии сетки. Расстояние в клетках умножаем на 2. Получаем ${(x+y)/2} · 2 = ${x+y} м.`};
  }
  if(type.includes(':')){
    const [kind,p]=type.split(':'),pack=Number(p);
    const all=kind==='all',byArea=pack%1!==0;
    const surface=kind==='path'?paths:kind==='court'?court:paths+court;
    const count=byArea?surface:surface/site.tile**2;
    const answer=Math.ceil(count/pack);
    return {title:'Плитка',unit:'уп.',answer,hot:all?['path','court']:[kind],
      hint:(kind==='path'?'Учитывай только дорожки. ':kind==='court'?'Нужна только площадка перед гаражом. ':'Сложи площади дорожек и площадок. ')+
        (byArea?'Дели площадь на площадь покрытия одной упаковки.':'Сначала вычисли число плиток. Понадобятся целые упаковки.'),
      solution:(kind==='court'?'':pathSum+' ')+(kind==='path'?'':`Площадь площадок в сумме ${court} м². `)+
        (all?`Итого ${surface} м². `:'')+(byArea?'':`На плитку приходится ${fmt(site.tile**2)} м². Нужно ${count} шт. `)+
        `Делим ${count} на ${fmt(pack)}${count%pack?' и округляем вверх':''}. Получаем ${answer} уп.`};
  }
  if(type==='perimeter')return {title:'Периметр дома',unit:'м',hot:['home'],answer:36,
    hint:'Пройди вдоль всей внешней границы, включая выступ. Каждая сторона клетки равна 2 м.',
    solution:'Длины шести сторон в метрах дают 10 + 6 + 6 + 2 + 4 + 8 = 36 м.'};
  if(type==='open')return {title:'Открытый грунт',unit:sq,hot:['garden','glass'],answer:size('garden')-size('glass'),
    hint:'Посчитай площадь огорода целиком и вычти площадь теплицы.',
    solution:`Огород занимает ${size('garden')/4} кл., теплица занимает 3 кл. Остаётся (${size('garden')/4} − 3) · 4 = ${size('garden')-12} м².`};
  if(type.endsWith('<')||type.endsWith('>')){
    const k=type.slice(0,-1),base=k==='glass'?'shed':k==='bath'?'garage':'glass';
    const diff=Math.abs(size(k)-size(base)),answer=diff*100/size(base);
    return {title:'Сравнение площадей',unit:'%',hot:[k,base],answer,
      hint:'За 100% возьми площадь того объекта, с которым сравнивают. Найди разность площадей.',
      solution:`Площади составляют ${size(k)} и ${size(base)} м². Разность равна ${diff} м². База сравнения равна ${size(base)} м². Получаем ${diff} : ${size(base)} · 100% = ${answer}%.`};
  }
  if(type.endsWith('%')||type==='buildings'){
    const k=type.slice(0,-1),garden=k==='garden',built=type==='buildings',paved=k==='paving';
    const hot=garden?['garden','glass']:built?['home','garage','shed','bath']:paved?['court','path']:[k];
    const whole=garden?size('garden'):600;
    const part=garden?size('glass'):paved?paths+court:hot.reduce((n,name)=>n+size(name),0);
    const raw=part*100/whole,answer=Math.round(raw);
    const intro=garden?'Теплица занимает 12 м², огород занимает 120 м².':
      total+' '+(built?'Строения занимают 68 + 48 + 24 + 36 = 176 м².':paved?pathSum+` Вместе с площадкой получаем ${paths} + ${court} = ${part} м².`:`Выделенная часть занимает ${part/4} кл., то есть ${part} м².`);
    return {title:'Доля площади',unit:'%',answer,hot,
      hint:'Определи, какая площадь составляет 100%. Раздели площадь части на площадь целого и умножь на 100.',
      solution:`${intro} ${part} : ${whole} · 100% ${raw===answer?'=':'≈'} ${answer}%.`};
  }
  const answer=size(type);
  return {title:'Площадь на плане',unit:sq,hot:[type],answer,
    hint:'У одной клетки две стороны по 2 м. Разбей сложную фигуру на прямоугольники.',
    solution:`Площадь клетки равна 2 · 2 = 4 м². ${find(site,type).rects.map(([, ,w,h])=>`${w/2} · ${h/2}`).join(' + ')} = ${answer/4} кл. Площадь равна ${answer/4} · 4 = ${answer} м².`};
}
export function tasks(block,index){
  const site=siteFor(block);
  const words=block.questions[0].body[1].alt.split('Объекты ')[1].split(' /')[0].replace('жилой дом','дом').split(' ');
  const hot=words.map(w=>Object.keys(names).find(k=>names[k].endsWith(w)));
  const digits=hot.map(k=>number(site,k));
  const guide={
    'Прибор':'Ворота слева. Если войти на участок, справа окажется гараж. Напротив крыльца дома стоит беседка, рядом с ней мангал.',
    'Авдеево':'Если войти через ворота снизу, баня будет справа, а гараж слева. Теплица стоит внутри огорода, яблони растут перед домом.',
    'Сосновка':'Ворота справа. При входе слева окажется гараж, справа сарай. Дорожка ведёт к бане, а теплица стоит на огороде.'
  };
  const first={hot,title:'Объекты на плане',unit:'',answer:Number(digits.join('')),
    hint:'Встань мысленно у ворот лицом к участку. Начни с построек по обе стороны от входа.',
    solution:guide[site.title]+'<br>'+hot.map((k,i)=>`<b>${digits[i]}</b> (${names[k]})`).join(', ')+'.',
    list:hot.map(k=>names[k])};
  return [first,...types[index].map(t=>compute(site,t)),cost(index)].map((t,i)=>{
    const original=block.questions[i].body.filter(x=>typeof x==='string');
    return {...t,question:i===0?'Выбери объекты на плане по порядку или введи четыре цифры подряд.':i===4?original.at(-1):original.join(' ')};
  });
}
