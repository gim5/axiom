import {m,prose,range} from './math.js';
import {tasks} from './tasks.js';

const sets={
  multiples:['Кратные 19','Двузначные числа, кратные 19',[19,38,57,76,95],'a',true],
  even:['Чётные','Чётные натуральные числа',[2,4,6,8,10]],
  cubes:['Кубы','Кубы однозначных натуральных чисел',[1,8,27,64,125,216,343,512,729],'a',true],
  primes:['Простые','Простые числа',[2,3,5,7,11],'p'],
  words:['Описание','Рассмотрим последовательность, у которой первый член равен 1, а каждый следующий член на 3 больше предыдущего. Такой способ задания последовательности называют <b>описательным</b>.',[1,4,7,10,13,16,19]],
  power:['Степени двойки','Последовательности можно задавать с помощью формул. Например, равенство $x_n = 2^n$, где переменная $n$ принимает все натуральные значения, задаёт последовательность $(x_n)$ натуральных степеней числа 2:',[2,4,8,16,32],'x',false,k=>'2^'+k],
  odd:['Нечётные','$a_n = 2n − 1$',[1,3,5,7,9],'a',false,k=>'2 · '+k+' − 1'],
  sign:['Чередование','$y_n = (−1)^n$',[-1,1,-1,1,-1],'y',false,k=>'(−1)^'+k],
  constant:['Постоянная','$c_n = 7$',[7,7,7,7,7],'c',false,()=>7],
  negative:['Отрицательные','Отрицательные целые числа',[-1,-2,-3,-4,-5]],
  triple:['По одному члену','$a_1 = 1$, $a_{n+1} = 3a_n$',[1,3,9,27,81]],
  two:['По двум членам','№ 698. '+tasks['698.2'].text,[-2,6,0,18,18]]
};
const choices={
  index:['multiples','even','primes','cubes'],describe:['words','cubes'],
  direct:['power','odd','sign','constant'],recursive:['triple','two'],
  order:['even','negative','sign','constant']
};
const value=x=>String(x).replace('-','−');
export function table(id,s) {
  const keys=choices[id], key=keys[s.mode]||keys[0];
  const [,title,values,symbol='a',finite,substitute]=sets[key];
  const count=values.length,rec=id==='recursive',order=id==='order';
  const n=Math.min(count,Math.max(order?2:1,s.n??(rec?1:order?2:3)));
  const show=!!s.show,initial=key==='two'?2:1;
  const tabs=keys.map((k,i)=>'<button data-mode="'+i+'" aria-pressed="'+(k===key)+'">'+sets[k][0]+'</button>').join('');
  const number=rec?Math.max(n,initial):n;
  const slots=range(count).map(k=>{
    const active=k===number,known=!rec||k<=number;
    const prev=rec&&number>initial&&k<number&&k>=number-initial||order&&k===n-1;
    const masked=(!known||id==='direct'&&active&&!show);
    const pending=rec&&k===number+1;
    const hint=pending?'aria-label="Вычислить член с номером '+k+'" ':'';
    return '<button class="column '+(prev?'used':pending?'pending':'')+'" data-col="'+k+'" aria-pressed="'+active+'" '+hint+
      ((rec&&k>number+1)||(order&&k===1)?'disabled':'')+'><span>'+k+'</span><span>'+
      (masked?'':value(values[k-1]))+'</span></button>';
  }).join('');
  const at=k=>symbol+'_'+k;
  const term='<span class="math"><i>'+symbol+'</i><sub class="idx">'+number+'</sub></span>';
  const v=value(values[number-1]),prev=value(values[number-2]);
  let result=term+' = <b class="val">'+v+'</b>',actions='';
  if(id==='direct'){
    result=term+' = '+(show?m(substitute(number)+' = ')+ '<b class="val">'+v+'</b>':'…');
    actions='<button data-toggle="show">'+(show?'Скрыть подстановку':'Подставить номер')+'</button>';
  }
  if(rec){
    const calc=number===initial?(initial===2?'a_1 = −2,   a_2 = 6':'a_1 = 1'):
      at(number)+' = '+(initial===1?'3'+at(number-1):'3'+at(number-2)+' + '+at(number-1))+' = '+v;
    result=m(calc);
    if(number<count)actions='<button class="primary" data-compute="'+(number+1)+'">Вычислить '+m(at(number+1))+'</button>';
  }
  if(order){
    const a=values[n-2],b=values[n-1];
    result=m(at(n-1)+' = '+prev)+' &ensp; <b class="idx">'+(a>b?'&gt;':a<b?'&lt;':'=')+'</b> &ensp; '+m(v+' = '+at(n));
    actions='<button data-toggle="show">'+(show?'Скрыть наблюдение':'Сравнить все пары')+'</button>';
    if(show)result+='<p>'+({negative:'Значения убывают.',even:'Значения возрастают.',sign:'Знаки чередуются. Есть и рост, и убывание.',constant:'Все значения равны.'})[key]+'</p>';
  }
  if(id==='index')actions='<button data-toggle="show">'+(show?'Скрыть вид':'Конечная или бесконечная?')+'</button>';
  const definition='Последовательности бывают конечными и бесконечными. Например, последовательность чётных натуральных чисел является бесконечной последовательностью, а последовательность двузначных чисел, кратных 19, является конечной последовательностью.';
  const note=show&&id==='index'?(['even','multiples'].includes(key)?definition:(finite?'Конечная последовательность. Последний член '+m(at(count)+' = '+values.at(-1))+'.':'Бесконечная последовательность. Последнего члена нет.')):'';
  return {body:'<div class="row">'+tabs+'</div><div class="lead">'+prose(title)+'</div>'+
    '<div class="columns" style="--num:'+count+'"><div class="labels"><span>Номер '+m('n')+'</span><span>Значение '+m(at('n'))+'</span></div>'+
    slots+(finite?'':'<div class="tail"><span>…</span><span>…</span></div>')+'</div>'+
    '<div class="result" aria-live="polite">'+result+'</div><div class="row">'+actions+'<button data-reset>Сброс</button></div>'+
    (note?'<p>'+note+'</p>':''),pad:prose(title)+' &emsp; '+result,key,n:number,page:key==='two'?212:undefined};
}
