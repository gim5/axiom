export const mm=n=>String(+n.toFixed(5)).replace('.',',');
export const marking=([b,p,d])=>b+'/'+p+' R'+d;
export const height=([b,p])=>b*p/100;
export const diameter=([b,p,d])=>(2*b*p+2540*d)/100;

// Accessible transcription of the 20 table images. Columns are rim sizes,
// rows begin with the width, cells hold one or more aspect ratios.
const tables={
  eb554cdc0e:'14 15 16|185 60 55 -|195 55 55,50 -|205 - 50 50|215 - - 45',
  '0c4d9e8be5':'13 14 15|165 70 65 -|175 65 65,60 -|185 65,60 60 55|195 60 55 55,50',
  d13de3166b:'16 17 18|205 60 55 -|215 60 55 -|225 55 50 45|235 - 50 45',
  '24903a52e3':'15 16 17 18|195 65 60 55 -|205 60 55,60 50 45|215 60 55 50 40,45|225 - 50 50,45 40',
  f28419f300:'16 17 18|215 65 60 -|225 65,60 55 -|235 60 55,50 50',
  '7c6bf1775c':'16 17 18|205 55 - -|215 55,50 45 40|225 50,45 45,40 40',
  e74db15de3:'16 17 18|225 55 50 -|235 55,50 50,45 45|245 - 45 40',
  '535992d577':'14 15 16|185 70 65 -|195 70 65,60 60|205 - 60 55,50',
  c216900b4d:'17 18 19|235 65 60 -|245 65 60,55 50|255 - 55 50,45',
  e523c5825f:'16 17 18|205 55 50 -|215 50 50,45 -|225 50 45 45,40',
  '9074b9589c':'12 13 14|175 70 65 -|185 - 60 -|195 - 60 -',
  '3cfd17cda9':'17 18 19|225 60 55 -|245 55 50,45 45|275 50 45 40',
  a1f1965a0a:'17 18 20|265 70 65 -|275 70,65 65,60 55|285 65,60 60 50',
  '596b2d8593':'18 19 20|245 45 40 -|265 45,40 30 35,30|275 40 35,30 30',
  a536646591:'17 18 19 20|215 65 60 - -|225 60 55,60 50 -|235 - 55 50 45',
  '392c652012':'16 17 18|205 60 55 -|215 60,55 50 45|225 - 45,40 40',
  d4b85176d8:'14 15 16|185 70 65 -|195 65 65,60 -|205 60 60,55 55,50|215 60 55 50|225 - 50 50',
  f930de3eb8:'14 15 16|165 70 60,65 -|175 65 60 -|185 60 55 50|195 60 55 45|205 - - 45',
  '9925edd602':'14 15 16 17|175 70 65 - -|185 70 60 55 -|195 65 60 50,55 45|205 60 55 50 45|215 - - 45 40',
  eedacc3598:'17 18 19 20|245 70 - - -|255 70 65 - -|265 65 60,65 - -|275 65 60 55 50|285 - 60 55 50'
};
export function grid(block){
  const first=block.questions[0].body;
  const [disks,...rows]=tables[first[1].image.split('.')[0]].split('|').map(s=>s.split(' '));
  const d=first.at(-1).match(/\d+/)[0],idx=disks.indexOf(d);
  return {disks,rows,d,idx,min:+rows.find(row=>row[idx+1]!=='-')[0]};
}
const tire=text=>text.match(/(\d+)\/(\d+) R(\d+)/).slice(1).map(Number);
const diff=(a,b)=>+Math.abs(diameter(a)-diameter(b)).toFixed(2);
const pct=(a,b)=>+(100*diff(a,b)/diameter(a)).toFixed(1);
const result=(s)=>mm(diameter(s))+' мм';
const disk=s=>mm(25.4*s[2]);
const calc=s=>`${s[2]} · 25,4 + 2 · ${s[0]} · ${mm(s[1]/100)} = ${result(s)}`;
const fraction=(a,b)=>`<span class="fraction"><span>${a}</span><span>${b}</span></span>`;
const increase=(a,b)=>diameter(b)>diameter(a)?'увеличится':'уменьшится';
function task(kind,s,other,table){
  const [b,p,d]=s;
  const common={kind,size:s,other,unit:'мм'};
  switch(kind){
    case 'table':
      return {...common,table,answer:table.min,title:'Допустимая ширина',
        question:`Какова наименьшая ширина шины для диска диаметром ${table.d} дюймов?`,
        hint:`Найди столбец «${table.d}». Двигайся сверху вниз до первой ячейки с маркировкой.`,
        solution:`В столбце «${table.d}» первая разрешённая шина стоит в строке <strong>${table.min} мм</strong>. Это наименьшая ширина.`};
    case 'height':
      return {...common,answer:height(s),title:'Высота боковины',
        question:`Сколько миллиметров составляет высота боковины шины <strong>${marking(s)}</strong>?`,
        hint:`Высота составляет ${p}% от ширины. Чтобы найти ${p}% от числа, умножь его на ${mm(p/100)}.`,
        solution:`H = ${b} · ${mm(p/100)} = <strong>${mm(height(s))} мм</strong>`};
    case 'disk':
      return {...common,answer:d*254/10,title:'Диаметр диска',
        question:`Каков диаметр металлического диска в миллиметрах, если на шине указано <strong>${marking(s)}</strong>?`,
        hint:'Число после R дано в дюймах. В каждом дюйме 25,4 мм.',
        solution:`d = ${d} · 25,4 = <strong>${disk(s)} мм</strong>`};
    case 'diameter':
      return {...common,answer:diameter(s),title:'Диаметр колеса',
        question:`Найди полный диаметр колеса с шиной <strong>${marking(s)}</strong>. Ответ дай в миллиметрах.`,
        hint:'Проведи мысленно прямую через центр. На ней лежат две боковины и диск. Все три размера нужны в миллиметрах.',
        solution:`d = ${d} · 25,4 = ${disk(s)} мм<br>H = ${b} · ${mm(p/100)} = ${mm(height(s))} мм<br>D = ${disk(s)} + 2 · ${mm(height(s))} = <strong>${result(s)}</strong>`};
    case 'change':{
      const answer=diff(s,other);
      const [big,small]=[diameter(s),diameter(other)].sort((a,b)=>b-a);
      return {...common,answer,title:'Замена колёс',
        question:`На сколько миллиметров ${increase(s,other)} диаметр колеса при такой замене?`,
        hint:'Найди оба диаметра по формуле D = d + 2H. Из большего вычти меньший.',
        solution:`До замены<br>${calc(s)}<br>После замены<br>${calc(other)}<br>${mm(big)} − ${mm(small)} = <strong>${mm(answer)} мм</strong>.`};
    }
    case 'percent':{
      const answer=pct(s,other);
      const [big,small]=[diameter(s),diameter(other)].sort((a,b)=>b-a);
      return {...common,answer,title:'Один оборот',unit:'%',
        question:`На сколько процентов ${increase(s,other)} путь за один оборот колеса? Округли до десятых.`,
        hint:'За оборот машина проходит путь πD. Во сколько раз меняется диаметр, во столько же меняется путь. Сравни разницу диаметров с исходным диаметром.',
        solution:`До замены<br>${calc(s)}<br>После замены<br>${calc(other)}<br>Разница диаметров равна ${mm(big)} − ${mm(small)} = ${mm(diff(s,other))} мм. За оборот колесо проходит πD. Множитель π сокращается, поэтому делим разницу на исходный диаметр.<br>${fraction(mm(diff(s,other)),mm(diameter(s)))} · 100% ≈ <strong>${mm(answer)}%</strong>`};
    }
  }
}

export function exam(block){
  const s=tire(block.condition.at(-1));
  const q=block.questions.map(item=>item.body.at(-1));
  const tasks=[task('table',s,null,grid(block)),task('height',tire(q[1])),task('diameter',s),
    task('change',s,tire(q[3])),task('percent',s,tire(q[4]))];
  return tasks.map((item,i)=>({...item,question:block.questions[i].body.at(-1),answer:block.questions[i].answer}));
}
export function practice(s,block){
  const bank=exam(block);
  const a=bank[4].size,b=bank[4].other;
  return [task('height',s),task('disk',s),task('diameter',s),task('table',a,null,grid(block)),
    task('change',a,b),task('percent',a,b)];
}
export function mistake(t,value){
  const [b,p,d]=t.size, h=height(t.size),small=d*25.4;
  const near=n=>Math.abs(value-n)<.00001;
  if(value<0)return 'В ответе нужна положительная величина. Проверь знак.';
  if(t.kind==='height'){
    if(near(p))return 'Второе число показывает процент от ширины. Переведи этот процент в миллиметры.';
    if(near(b))return 'Ты указал ширину. Найди указанную долю от неё.';
    if(near(2*h))return 'Ты учёл две боковины. Здесь нужна высота одной.';
    if(near(b*p))return 'Процент означает сотую часть. Раздели произведение на 100.';
  }
  if(t.kind==='disk'&&near(d))return 'Это размер в дюймах. Переведи его в миллиметры.';
  if(t.kind==='diameter'){
    if(near(small+h))return 'Учтена только одна боковина. Под диском есть ещё одна такой же высоты.';
    if(near(small))return 'Получился диаметр диска. Добавь высоту шины сверху и снизу.';
    if(near(2*h+d))return 'Нельзя складывать дюймы с миллиметрами. Переведи диаметр диска в миллиметры.';
    if(near(diameter(t.size)/2))return 'Получился радиус. Вопрос о диаметре.';
  }
  if(t.kind==='percent'){
    if(near(diff(t.size,t.other)))return 'Это разница в миллиметрах. Какую часть первоначального диаметра она составляет?';
    if(near(pct(t.other,t.size)))return 'Проверь знаменатель. За 100% принимаем диаметр колеса до замены.';
    if(Math.abs(value-t.answer)<.051)return 'Округли результат до одного знака после запятой.';
  }
  return 'Пока неверно. '+t.hint;
}
