import {m,prose,fmt,range,clamp,hallRow,hallSum,thickness,grains,distance,race} from './math.js';
import {table} from './table.js';

const row=content=>'<div class="row">'+content+'</div>';
const tabs=(labels,mode=0)=>row(labels.map((label,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+prose(label)+'</button>').join(''));
const svg=(box,title,body,cls='')=>'<svg class="scene '+cls+'" role="img" aria-label="'+title+'" viewBox="0 0 '+box+'">'+body+'</svg>';
const label=(x,y,text,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+text+'</text>';
const stat=(what,value)=>'<div><small>'+what+'</small><b>'+value+'</b></div>';
const stats=(...pairs)=>'<div class="stats">'+pairs.map(pair=>stat(...pair)).join('')+'</div>';
const split=(a,b)=>'<div class="split"><div>'+a+'</div><div class="side">'+b+'</div></div>';
const select=(key,name,values,value)=>'<label>'+name+' <select data-param="'+key+'">'+values.map(x=>'<option '+(x===value?'selected':'')+'>'+x+'</option>').join('')+'</select></label>';
const pick=(label,n,min,max,display=String)=>'<label class="choice">'+label+
  ' <select data-param="n">'+(Number.isInteger(n)?'':'<option selected disabled>'+display(n)+'</option>')+
  range(max-min+1).map(i=>{
    const v=i+min-1;
    return '<option value="'+v+'" '+(n===v?'selected':'')+'>'+display(v)+'</option>';
  }).join('')+'</select></label>';
const formula=text=>'<div class="formula">'+prose(text)+'</div>';
const choose=(state,start,max,min=0)=>clamp(state.n??start,min,max);

function hall(id,s) {
  const symmetry=id==='mirror',all=id==='allRows',count=all?16:9;
  const a=all?6:s.a??5,d=all?3:s.d??2;
  const middle=s.middle??5;
  const min=1,max=symmetry?Math.min(middle-1,count-middle):count;
  const n=choose(s,all?6:symmetry?1:4,max,min);
  const number=k=>hallRow(a,d,k);
  const h=all?22:34, w=all?9:Math.min(20,448/number(count)),height=h*(count+1.65);
  const selected=k=>symmetry?Math.abs(middle-k)===n:all&&s.mode?k<=n:k===n;
  let arrows='';
  const seats=range(count).map(k=>{
    const y=h*(k+.64), c=number(k);
    const tone=selected(k)?'current':symmetry?k===middle?'pinned':'':k===1?'pinned':'';
    const chairs=range(c).map(i=>{
      const x=300+w*(i-(c+1)/2),r=w*.35;
      return '<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+r*2+'" height="'+r*1.65+'" rx="'+r*.6+'"/>'+
        '<rect x="'+(x-r*1.12)+'" y="'+(y+r*.75)+'" width="'+r*2.24+'" height="'+Math.max(1.7,r*.48)+'" rx="1"/>';
    }).join('');
    if(!symmetry&&k<n)arrows+='<path d="M56 '+(y+5)+'v'+(h-10)+'m-4 -5 4 5 4 -5" fill="none" stroke="#00877c" stroke-width="2.5"/>';
    const value=symmetry?Math.abs(k-middle):k;
    const target=value>=min&&value<=max?' data-jump="'+value+'"':'';
    return '<g class="seats '+tone+'"'+target+'><rect class="seat-bg" x="6" y="'+(y-h*.47)+'" width="588" height="'+h*.94+'" rx="8"/>'+
      label(27,y+6,k)+chairs+label(566,y+6,c)+'</g>';
  }).join('');
  const pic=svg('600 '+height,'Амфитеатр. Номера рядов слева, количество мест справа.',
    label(27,18,'Ряд','legend')+label(562,18,'Мест','legend')+'<path d="M230 14 Q300 32 370 14" stroke="#bcacd9" fill="none" stroke-width="7" stroke-linecap="round"/>'+seats+arrows,'theatre');
  let right,expression,desc;
  if(symmetry){
    right=row(select('middle','Средний ряд',[3,4,5,6,7],middle))+
      row(pick('Ряды',n,min,max,j=>(middle-j)+' и '+(middle+j)))+
      stats(['Места',number(middle-n)+' и '+number(middle+n)]);
    expression='$a_'+(middle-n)+' + a_'+(middle+n)+' = 2a_'+middle+'$<br>$'+number(middle-n)+' + '+number(middle+n)+' = 2 · '+number(middle)+'$';
    desc='Средний ряд '+middle+'. Ряды '+(middle-n)+' и '+(middle+n)+'.';
  } else if(all){
    right=tabs(['Один ряд','Все до него'],s.mode)+row(pick('Ряд',n,min,max))+stats([s.mode?'Всего мест':'Мест в ряду',s.mode?hallSum(a,d,n):number(n)]);
    expression=s.mode?'$S_'+n+' = ['+a+' + '+number(n)+'|2] · '+n+' = '+hallSum(a,d,n)+'$':'$a_'+n+' = '+a+' + '+d+' · '+(n-1)+' = '+number(n)+'$';
    desc='Сектор цирка. Первый ряд содержит 6 мест. В каждом следующем на 3 места больше. Выбран ряд '+n+'.';
  } else {
    right=row(select('a','Первый ряд',[3,4,5,6,7],a)+select('d','Разность',[0,1,2,3],d))+
      row(pick('Выбранный ряд',n,min,max))+stats(['Переходов',n-1],['Мест',number(n)]);
    expression='$a_n = a_1 + d(n − 1)$<br>$a_'+n+' = '+a+' + '+d+' · '+(n-1)+' = '+number(n)+'$';
    desc='Амфитеатр. '+m('a_1 = '+a+', d = '+d+', n = '+n);
  }
  return {n,min,max,body:split(pic,right+(s.formula?formula(expression):'')),pad:desc,formula:true,animate:true};
}

function bricks(s){
  const n=choose(s,0,3),count=s.count??6,a=2;
  const W=34,H=32,w=(2*a+count-1)*W,h=count*H;
  const block=(k,i)=>'<rect x="'+((i-1)*W+1)+'" y="'+((k-1)*H+1)+'" width="32" height="30" rx="4"/>';
  const stack=range(count).map(k=>range(a+k-1).map(i=>block(k,i)).join('')).join('');
  const shift=n===1?w+28:n===2?w+28:0,turn=n>=2?180:0;
  const copy='<g class="copy" style="transform:translateX('+shift+'px) rotate('+turn+'deg);transform-origin:'+w/2+'px '+h/2+'px">'+stack+'</g>';
  const scene=svg('840 300','Два одинаковых ступенчатых набора. Поворот второй копии дополняет первую до прямоугольника.',
    '<g transform="translate('+(420-(n===1||n===2?w+14:w/2))+' '+(148-h/2)+')"><g fill="url(#blocks)">'+stack+'</g>'+
    (n?copy:'')+(n===3?label(w/2,h+30,'2 + '+(count+1)+' = '+(count+3))+label(-24,h/2+6,count):'')+'</g>'+
    '<defs><linearGradient id="blocks" x2="0" y2="1"><stop stop-color="#aa89eb"/><stop offset="1" stop-color="#7746c9"/></linearGradient></defs>','bricks');
  const msg=['Ступенчатая кладка','Вторая копия','Поворот на 180°','Прямоугольник'][n];
  const expression=n===3?'$2S_'+count+' = ('+a+' + '+(count+1)+') · '+count+'$ &emsp; $S_'+count+' = ['+((count+3)*count)+'|2] = '+hallSum(a,1,count)+'$':
    '$S_'+count+' = '+range(count).map(k=>a+k-1).join(' + ')+'$';
  return {n,min:0,max:3,body:row(select('count','Рядов',[4,5,6,7],count)+'<b>'+msg+'</b>')+scene+
    (s.formula?formula(expression):''),animate:true,formula:true,pad:'Кладка. '+prose(expression),next:['Создать копию','Повернуть','Совместить'][n]};
}

function pairs(s) {
  const n=choose(s,0,3),i=s.pair??1;
  const top=['a_1','(a_1 + d)','(a_1 + 2d)','…','(a_1 + (n − 2)d)','(a_1 + (n − 1)d)'];
  const bottom=['a_n','(a_n − d)','(a_n − 2d)','…','(a_n − (n − 2)d)','(a_n − (n − 1)d)'];
  const body='<div class="pair-grid"><div class="lhs">'+m('S_n =')+(n?m('S_n ='):'')+(n>=2?m('2S_n ='):'')+'</div>'+
    top.map((x,k)=>{
      const sign=k?'<span class="plus">+ </span>':'';
      const cell=text=>'<span>'+sign+m(text)+'</span>';
      return '<button data-pair="'+k+'" '+(k===3?'disabled':'')+' aria-pressed="'+(k===i&&n>0)+'">'+cell(x)+
        (n?cell(bottom[k]):'')+(n>=2?cell(k===3?'…':'(a_1 + a_n)'):'')+'</button>';
    }).join('')+'</div>';
  const line=['$S_n$ в прямом порядке','Два способа записи $S_n$','Суммы пар в каждом столбце','Выражение, записанное в правой части последнего равенства, является суммой $n$ слагаемых, каждое из которых равно $a_1 + a_n$.'][n];
  return {n,min:0,max:3,body:'<p>'+prose(line)+'</p>'+body+(n===3?formula('$2S_n = (a_1 + a_n)n$ &emsp; $S_n = [a_1 + a_n|2] · n$'):''),
    pad:prose(line)+' '+m(top[i])+(n?' + '+m(bottom[i]):''),next:['Обратная запись','Сложить попарно','Разделить на два'][n]};
}

function partial(s) {
  const n=choose(s,4,7,1);
  const strip=k=>'<div class="strip">'+m('S_'+k+' =')+range(k).map(j=>'<b class="'+(j===n?'last':s.show?'cancelled':'')+'">'+m('a_'+j)+'</b>').join('')+'</div>';
  const out=n===1?'$S_1 = a_1$':'$S_'+n+' − S_'+(n-1)+' = a_'+n+'$';
  return {n,min:1,max:7,body:row(pick('Номер члена',n,1,7))+'<div class="strips">'+strip(n)+(n>1?strip(n-1):'')+'</div>'+
    (n===1||s.show?formula(out):''),toggle:n>1&&(s.show?'Показать общую часть':'Вычесть общую часть'),pad:m('S_'+n)+(n>1?' − '+m('S_'+(n-1)):'')};
}

function paper(s) {
  const n=choose(s,0,42);
  const mm=thickness(n),unit=mm<10?'мм':mm<1000?'см':mm<1e6?'м':'км';
  const size=mm/({'мм':1,'см':10,'м':1000,'км':1e6}[unit]);
  const h=7+Math.min(n,6)*17, y=195-h, count=Math.min(16,2**n);
  const stack=range(count).map(k=>'<path d="M66 '+(y+k*h/count)+'l213 28 113 -60" fill="none" stroke="#7558b7" opacity=".6"/>').join('');
  const pic=svg('460 264','Схематический разрез сгибаемого листа. Точная толщина указана отдельно.',
    '<defs><linearGradient id="sheet-top" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#c1b2f3"/></linearGradient></defs>'+
    '<path d="M66 195l213 28v-'+h+'l-213 -28z" fill="#dbcefb"/>'+
    '<path d="M279 223l113 -60v-'+h+'l-113 60z" fill="#9981db"/>'+stack+
    '<path d="M66 '+y+'l113 -60 213 28 -113 60z" fill="url(#sheet-top)" stroke="#8164c6" stroke-width="2"/>'+
    '<path d="M48 '+y+'h-9V195h9" fill="none" stroke="#098679" stroke-width="3"/>'+
    label(230,254,'Схема без масштаба','legend'));
  const desc='Идеальный сгиб. Начальная толщина 0,1 мм. Сгибов '+n+', номер члена '+(n+1)+'.';
  return {n,min:0,max:42,animate:true,ms:550,next:n<42?'Согнуть лист':null,formula:true,pad:desc,
    body:split(pic,row(pick('Сгибов',n,0,42))+stats(['Номер члена',n+1])+
    '<div class="big">'+(n===42?'≈ '+fmt(size,0):fmt(size,6))+' '+unit+'</div>'+
    '<small>Толщина при идеальном складывании</small>'+
    (s.formula?formula('$b_'+(n+1)+' = 0,1 · 2^'+n+'$ мм'):''))};
}

function points(s) {
  const neg=!!s.mode,values=neg?[5,-.5,.05,-.005,.0005]:[2,1,.5,.25,.125,.0625];
  const n=choose(s,2,values.length,2),scale=s.show?Math.abs(values[n-2]):values[0];
  const y0=neg?164:267,sy=(neg?118:204)/scale;
  const x=k=>42+k*88, y=k=>y0-values[k-1]*sy;
  const dot=k=>{
    if(y(k)<26||y(k)>290)return '';
    return '<circle cx="'+x(k)+'" cy="'+y(k)+'" r="'+(k===n?9:6)+'" fill="'+(k===n?'#6633b8':k===n-1?'#008778':'#ad99d8')+'"/>'+
      label(x(k),y(k)+(values[k-1]<0?30:-17),fmt(values[k-1]),'point');
  };
  const graph=svg('640 326','Дискретные значения членов последовательности. Оси n и b с индексом n.',
    '<path class="axis" d="M54 301V18m-6 10 6 -10 6 10M45 '+y0+'H617m-10 -6 10 6 -10 6"/>'+
    label(28,26,'bₙ')+label(623,y0+24,'n')+label(32,y0+7,'0')+
    range(values.length).map(k=>'<g class="point-col" data-jump="'+Math.max(k,2)+'">'+
      '<rect x="'+(x(k)-40)+'" y="12" width="80" height="312" rx="8" fill="transparent"/>'+
      '<path class="gridline" d="M'+x(k)+' 27V294"/>'+label(x(k),318,k)+dot(k)+'</g>').join(''));
  const q=neg?'−0,1':'[1|2]';
  return {n,min:2,max:values.length,pad:m('q = '+q)+', '+m('b_'+(n-1)+' = '+fmt(values[n-2])+', b_'+n+' = '+fmt(values[n-1])),
    body:tabs(['$q = [1|2]$','$q = −0,1$'],s.mode)+split(graph,
      row(pick('Номера членов',n,2,values.length,k=>(k-1)+' и '+k))+
      stats([m('b_'+(n-1)),fmt(values[n-2])],[m('b_'+n),fmt(values[n-1])])+
      formula('$|b_'+n+'| = '+fmt(Math.abs(values[n-1]))+'$')),toggle:s.show?'Все точки':'Увеличить пару'};
}

function chess(s) {
  const n=choose(s,1,64,1),{term,total}=grains(n);
  const board='<div class="chess">'+range(64).map(k=>'<button class="'+(k<=n?'filled':'')+'" aria-pressed="'+(k===n)+'" aria-label="Клетка '+k+'" data-jump="'+k+'">'+k+'</button>').join('')+'</div>';
  const counters=stats(['Зёрен на клетке '+n,fmt(term)],['Сумма до клетки '+n+' включительно',fmt(total)]);
  return {n,min:1,max:64,animate:true,ms:370,formula:true,pad:'Клетка '+n+'. '+m('b_'+n+' = 2^'+(n-1))+', '+m('S_'+n+' = 2^'+n+' − 1'),
    body:split(board,counters+(s.formula?formula('$b_'+n+' = 2^'+(n-1)+'$ &emsp; $S_'+n+' = 2^'+n+' − 1$'):''))};
}

function shift(s) {
  const n=choose(s,0,4);
  const terms=['b_1','b_1q','b_1q^2','b_1q^3','…','b_1q^{n−1}','b_1q^n'];
  const line=mult=>{
    if(n<2){
      const initial=mult?['b_1q','b_1q^2','b_1q^3','b_1q^4','…','b_1q^{n−1}','b_1q^n']:
        ['b_1','b_1q','b_1q^2','b_1q^3','…','b_1q^{n−2}','b_1q^{n−1}'];
      return '<div class="algebra-row">'+m(mult?'S_nq =':'S_n =')+initial.map((v,k)=>m((k?'+ ':'')+v)).join('')+'</div>';
    }
    const cells=terms.map((v,k)=>{
      if((!mult&&k===6)||(mult&&k===0))return '<span></span>';
      const faded=k!==0&&k!==6&&n>=3;
      return '<span class="'+(faded?'cross':'')+'">'+m((k>(mult?1:0)?'+ ':'')+v)+'</span>';
    });
    return '<div class="algebra-row">'+m(mult?'S_nq =':'S_n =')+cells.join('')+'</div>';
  };
  const expr=['$S_n = b_1 + b_2 + b_3 + … + b_n$','Умножим обе части этого равенства на $q$:','Найдём разность $S_nq − S_n$.',
    '$S_nq − S_n = b_1q^n − b_1$','$S_n(q − 1) = b_1(q^n − 1)$'][n];
  return {n,min:0,max:4,pad:prose(expr),body:'<p>'+prose(expr)+'</p><div class="algebra">'+(n?line(true):'')+line(false)+'</div>'+
    (n===4?formula('При $q ≠ 1$ &ensp; $S_n = [b_1(q^n − 1)|q − 1]$'):''),
    next:['Умножить на q','Сдвинуть','Вычесть','Вынести множители'][n]};
}

const track=(key,name,x,end=8,marks=false)=>'<div class="track"><div><b>'+name+'</b><output data-distance="'+key+'">'+fmt(x)+' м</output></div>'+
  '<div class="rail" data-track="'+key+'" style="--pos:'+100*x/end+'%"><div class="done"></div>'+
  (marks?[4,6,7,7.5].map(k=>'<i style="left:'+100*k/end+'%"></i>').join(''):'')+
  '<span></span></div><div class="ends"><span>0 м</span><span>'+fmt(end)+' м</span></div></div>';

function path(s) {
  const q=s.mode===1 ? .25 : .5,n=choose(s,0,6),{last,covered,left}=distance(n,q);
  const title='Путь 8 м. После каждого отрезка остаётся '+m(s.mode?'[1|4]':'[1|2]')+' предыдущего расстояния.';
  const proof= s.mode?'$6 + 1,5 + 0,375 + … = [6|1 − 0,25] = 8$ м':'$4 + 2 + 1 + [1|2] + … = [4|1 − 0,5] = 8$ м';
  return {n,min:0,max:6,animate:true,next:n<6?(s.mode?'Пройти три четверти':'Пройти половину'):null,formula:true,pad:title+' Пройдено '+fmt(covered)+' м.',
    body:row(tabs(['Остаётся $[1|2]$','Остаётся $[1|4]$'],s.mode)+
    '<button data-toggle="show" aria-pressed="'+!!s.show+'">'+(s.show?'Скрыть таблицу':'Таблица расстояний')+'</button>')+
    '<div class="night">'+track('path','Пройдено из 8 м',covered,8,!s.mode)+
    stats(['Последний отрезок',last===null?'Нет':fmt(last)+' м'],['Пройдено',fmt(covered)+' м'],['Осталось',fmt(left)+' м'])+'</div>'+
    '<div class="path-detail">'+
    (s.show?'<table class="path-data"><thead><tr><th>n</th><th>Отрезок, м</th><th>Пройдено, м</th><th>Осталось, м</th></tr></thead><tbody>'+
    [0,...range(n)].map(k=>{const z=distance(k,q);return '<tr><td>'+k+'</td><td>'+(k?fmt(z.last):'')+'</td><td>'+fmt(z.covered)+'</td><td>'+fmt(z.left)+'</td></tr>'}).join('')+'</tbody></table>':'')+
    (s.formula?formula('$d_n = 8q^n$ &ensp; $S_n = 8(1 − q^n)$ &ensp; $b_n = 8(1 − q)q^{n−1}$ при $n ≥ 1$<br>'+proof):'')+'</div>'};
}

function limit(s) {
  const n=choose(s,4,8,1),q=[.5,1,-1][s.mode||0],sums=range(n).map(k=>q===1?4*k:4*(1-q**k)/(1-q));
  const terms=range(n).map(k=>'<div class="sum-term"><small>'+m('S_'+k)+'</small><b>'+fmt(sums[k-1])+'</b></div>');
  const text=q===1?'Каждое слагаемое равно 4. Суммы неограниченно растут.':q===-1?'Суммы чередуются. Одного предельного значения нет.':'Каждая конечная сумма меньше 8. При увеличении номера суммы приближаются к 8.';
  return {n,min:1,max:8,body:row(tabs(['$q = [1|2]$','$q = 1$','$q = −1$'],s.mode)+pick('Слагаемых',n,1,8))+
    formula('$b_1 = 4$ &emsp; $q^'+n+' = '+fmt(q**n)+'$')+'<div class="terms">'+terms.join('')+'</div>'+
    (s.show?'<p>'+text+'</p>':''),toggle:s.show?'Скрыть вывод':'Сравнить суммы',
    pad:m('b_1 = 4, q = '+fmt(q)+', n = '+n)};
}

function clocks(s) {
  const n=choose(s,0,8),t=s.time??n/4,{slow,fast}=race(t);
  return {n,min:0,max:8,animate:true,clock:true,time:t,formula:true,pad:'За '+fmt(t,2)+' с пройдено '+fmt(slow,2)+' м и '+fmt(fast,2)+' м.',
    body:'<div class="night"><div class="clock">Общее время <strong>'+fmt(t,2)+' с</strong></div>'+
      track('slow','По секунде на отрезок',+slow.toFixed(2),8,true)+track('fast','Постоянная скорость 4 м/с',+fast.toFixed(2),8,true)+'</div>'+
      (s.formula?formula('Время на отрезки<br>$1 + 1 + 1 + …$ &emsp; $1 + [1|2] + [1|4] + … = 2$ с'):'')+
      (n===8?'<p>При замедлении остаётся 2 м. При постоянной скорости цель достигнута за 2 с.</p>':'')};
}

function zeno(s) {
  const n=choose(s,0,5),t=n===5?100/9:(100/9)*(1-.1**n);
  const expr='$10 + 1 + 0,1 + … = [10|1 − 0,1] = [100|9]$ с';
  return {n,min:0,max:5,animate:true,pad:'Фора 100 м. Ахиллес бежит со скоростью 10 м/с, черепаха движется со скоростью 1 м/с.',
    body:'<div class="night"><div class="clock">Фора 100 м <strong>'+(n===5?m('[100|9]'):fmt(t))+' с</strong></div>'+
      track('slow','Ахиллес, 10 м/с',10*t,120)+track('fast','Черепаха, 1 м/с',100+t,120)+'</div>'+
      (n===5?formula(expr+'<br>По скорости сближения &ensp; $[100|10 − 1] = [100|9]$ с'):'<p>Между ними <b>'+fmt(100-9*t)+' м</b></p>'),
    next:['Пройти 100 м','Пройти 10 м','Пройти 1 м','Пройти 0,1 м','Момент встречи'][n]};
}

function digits(s) {
  const n=choose(s,0,4);
  const lines=range(Math.min(n,3)).map(k=>'<div>0,'+'00'.repeat(k-1)+'<b>45</b>'+'<span>'+'00'.repeat(4-k)+'</span></div>').join('');
  return {n,min:0,max:4,pad:'0,(45) = 0,454545…',body:'<div class="digits"><div>0,45454545…</div>'+lines+'</div>'+
    (n>=3?formula('$b_1 = 0,45$ &emsp; $q = 0,01$'):'')+
    (n===4?formula('$S = [0,45|1 − 0,01] = [0,45|0,99] = [45|99] = [5|11]$'):''),
    next:['Выделить период','Добавить слагаемое','Добавить слагаемое','Найти сумму'][n]};
}

export function modelView(id,s) {
  if(['index','describe','direct','recursive','order'].includes(id))return table(id,s);
  if(['hall','mirror','allRows'].includes(id))return hall(id,s);
  return ({bricks,pairs,partial,paper,points,chess,shift,path,limit,race:clocks,zeno,digits})[id](s);
}

const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const resetIcon=icon('M3 11a9 9 0 1 1 2.4 7.1M3 4v7h7');
const undoIcon=icon('M9 5l-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2');
const startIcon=icon('M7 4l12 8-12 8z');
const pauseIcon=icon('M8 5v14M16 5v14');

export function modelControls(data,s,playing,manual) {
  if(data.min===undefined)return '';
  const {min,max,n,next,clock,time,animate}=data;
  const actions=[];
  if(clock&&!playing)actions.push(pick('Момент',time*4,0,8,k=>fmt(k/4,2)+' с'));
  if(data.toggle)actions.push('<button data-toggle="show">'+data.toggle+'</button>');
  if(next&&!playing)actions.push('<button class="primary" data-action>'+next+'</button>');
  if(animate&&!manual){
    const name=playing?'Пауза':n===max?'Повторить':clock?'Старт':'Воспроизвести';
    actions.push('<button class="'+(playing||!next?'primary':'icon-action')+'" data-play title="'+name+'" aria-label="'+name+'">'+
      (playing?pauseIcon:startIcon)+(playing||!next?name:'')+'</button>');
  }
  if(data.formula)actions.push('<button data-toggle="formula" aria-pressed="'+!!s.formula+'">Формула</button>');
  if(n>min&&!playing&&'next' in data){
    actions.push('<button class="icon-action" data-undo title="Отменить действие" aria-label="Отменить действие">'+undoIcon+'</button>');
  }
  actions.push('<button class="icon-action" data-reset title="Сбросить" aria-label="Сбросить">'+resetIcon+'</button>');
  return '<div class="row model-actions">'+actions.join('')+'</div>';
}
