import {thirdLesson,bindThird} from './third.js?v=41';
const root = value => `<math><msqrt><mtext>${value}</mtext></msqrt></math>`;
const quotient = (a,b) => `<math display="inline"><mstyle displaystyle="true"><mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac></mstyle></math>`;
const fraction = (a,b) => quotient(`<mtext>${a}</mtext>`,`<mtext>${b}</mtext>`);
const inverseRoot = (a,b) => quotient(`<mtext>${a}</mtext>`,`<msqrt><mtext>${b}</mtext></msqrt>`);
const section = (title,body) => `<section><h2>${title}</h2>${body}</section>`;
const panel = content => `<div class="panel">${content}</div>`;
const answer = (task,result) => `<details><summary>${task}</summary><div class="result">${result}</div></details>`;
const tasks = (title,items) => section(title,panel(items.map(pair => answer(...pair)).join('')));
const home = content => section('Домашнее задание',panel(content));
const choices = (names,id) => `<div class="switches">${names.map((name,i) =>
  `<button type="button" aria-controls="${id}-${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`;
function switcher(names,id,items) {
  return `<div class="switcher">${choices(names,id)}${items.map((item,i) =>
    `<div id="${id}-${i}" ${i ? 'hidden' : ''}>${item}</div>`).join('')}</div>`;
}

// Each interval stores its endpoints and whether they belong to the set.
function line(ticks,segments,label,color) {
  const pos = n => 64+(n-ticks[0])*272/(ticks.at(-1)-ticks[0]);
  return `<svg class="set-line" viewBox="0 0 400 58" role="img" aria-label="${label}">
    <path class="axis" d="M10 19H386l-8 -5m8 5-8 5"/>
    ${ticks.map(n=>`<path class="axis" d="M${pos(n)} 14v10"/>
      <text x="${pos(n)}" y="49" text-anchor="middle">${String(n).replace('-','−')}</text>`).join('')}
    ${segments.map(([a,b,left,right])=>`<path stroke="${color}" stroke-width="5" d="M${a==null?10:pos(a)} 19H${b==null?376:pos(b)}"/>
    ${[[a,left],[b,right]].map(([n,closed])=>n==null?'':`<circle cx="${pos(n)}" cy="19" r="5" stroke="${color}" stroke-width="3" fill="${closed?color:'white'}"/>`).join('')}`).join('')}
    <text x="381" y="48">x</text></svg>`;
}

function intersection(ticks,rows) {
  const colors = ['#2654ba','#00765c','#c24b06'];
  return rows.map(([label,segments],i)=>`<div class="q-set">
    <span>${i===2?'Ответ: ':''}${label}</span>${line(ticks,segments,label,colors[i])}</div>`).join('');
}

function system(first,second) {
  return `<span class="q-system">
    <svg aria-hidden="true" viewBox="0 0 16 80" preserveAspectRatio="none">
      <path fill="none" stroke="currentColor" stroke-width="2" d="M15 1Q8 1 8 10V30Q8 40 1 40Q8 40 8 50V70Q8 79 15 79"/>
    </svg>
    <span>${first},<br>${second}.</span></span>`;
}

// Equal spacing keeps the sign of each interval legible, regardless of root distance.
function track(points, signs, op='') {
  const closed = op==='≥' || op==='≤';
  const cells = [...signs].map((sign,i)=>{
    const selected = op && (sign==='+' ? '≥>'.includes(op) : '≤<'.includes(op));
    const mark = i<points.length ? `<span class="cut ${closed?'solid':''}"><span>${points[i]}</span></span>` : '';
    return `<span class="zone ${selected?'take':''}"><b>${sign}</b></span>${mark}`;
  }).join('');
  return `<div class="track">${cells}</div>`;
}

function axis(points, signs, op='', result='') {
  return `<div class="sign-axis" data-step="0">
    <div class="switches">${['Точки','Знаки',...(result?['Ответ']:[])].map((t,i)=>
      `<button type="button" aria-pressed="${i===0}">${t}</button>`).join('')}</div>
    ${track(points, signs, op)}
    <output hidden>${result}</output></div>`;
}

// One trial at a time. Leave the interval chart for the class to construct.
function ratioProbe() {
  return `<div class="probe" data-kind="ratio">
    <div class="switches" role="group" aria-label="Выберите значение x">
      ${[-4,-3,-2,0,1,2,3,4,5].map(x=>`<button type="button" aria-pressed="false" value="${x}">${String(x).replace('-','−')}</button>`).join('')}
    </div><output>Выберите значение x</output><button type="button" class="primary reveal-sign" hidden>Проверить знак</button></div>`;
}

function bindProbe(box) {
  const sign = n => n > 0 ? '+' : n < 0 ? '−' : '0';

  for (const button of box.querySelectorAll('.switches button')) {
    button.onclick = () => {
      for (const other of box.querySelectorAll('.switches button')) other.setAttribute('aria-pressed',String(other===button));
      const x = Number(button.value);
      const a = x+3, b = x-1, c = x-3;
      const result = b === 0 ? 'Дробь не определена' :
        `Числитель: ${sign(a*c)}, знаменатель: ${sign(b)}, дробь: ${sign(a*c/b)}`;
      const output=box.querySelector('output');
      const reveal=box.querySelector('.reveal-sign');
      output.textContent=`x = ${button.textContent}. Предположите знак или назовите особый случай.`;
      reveal.hidden=false;
      reveal.onclick=()=>{
        output.textContent=`x = ${button.textContent}. ${result}`;
        reveal.hidden=true;
      };
    };
  }
}

function ogeCard() {
  const ray = (a,b,outer=false,closed=false) => line([a,b],outer ?
    [[null,a,false,closed],[b,null,closed,false]] : [[a,b,closed,closed]],
    (outer?'Вне промежутка ':'Между ')+a+' и '+b+(closed?', включая границы':', без границ'),'#2654ba');
  const right = (a,closed=false)=>line([a,a+1],[[a,null,closed,false]],'x '+(closed?'≥ ':'> ')+a,'#2654ba');
  const reverse = 'Укажите неравенство по рисунку.';
  const data = [
    ['(x + 9)(x − 4) < 0',['(−9; 4)','(−∞; −9) ∪ (4; +∞)','(−∞; −9)','(−∞; 4)'],1],
    ['(x + 3)(x − 6) > 0',['(6; +∞)','(−3; +∞)','(−∞; −3) ∪ (6; +∞)','(−3; 6)'],3],
    ['x² − 25 < 0',['(−∞; +∞)','нет решений','(−5; 5)','(−∞; −5) ∪ (5; +∞)'],3],
    ['6x − x² > 0',[right(0),ray(0,6,true),ray(0,6),right(6)],3],
    ['8x − x² ≤ 0',['[8; +∞)','[0; 8]','(−∞; 0] ∪ [8; +∞)','[0; +∞)'],3],
    ['x − x² ≥ 0',[right(1,true),ray(0,1,true,true),right(0,true),ray(0,1,false,true)],4],
    ['x − x² < 0',['(0; 1)','(0; +∞)','(1; +∞)','(−∞; 0) ∪ (1; +∞)'],4],
    [reverse+ray(0,7),['x² − 49 < 0','x² − 7x < 0','x² − 49 > 0','x² − 7x > 0'],2],
    [reverse+ray(0,6,true),['x² − 6x < 0','x² − 6x > 0','x² − 36 < 0','x² − 36 > 0'],2],
    [reverse+ray(0,4,true,true),['x² − 16 ≤ 0','x² − 4x ≤ 0','x² − 4x ≥ 0','x² − 16 ≥ 0'],3]
  ];
  return switcher(data.map((_,i)=>i+1),'interval-oge',data.map(([q,options,key])=>
    `<div class="oge-choice" data-key="${key}"><div class="rule">${q}</div>
    <div class="pair">${options.map((opt,i)=>`<button type="button" value="${i+1}">${i+1}) ${opt}</button>`).join('')}</div>
    <output aria-live="polite"></output></div>`));
}

function bindIntervals(lesson) {
  lesson.querySelectorAll('.sign-axis').forEach(box=>{
    const buttons = box.querySelectorAll('button');
    buttons.forEach((button,index)=>button.onclick=()=>{
      box.dataset.step=index;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      box.querySelector('output').hidden=index!==2;
    });
  });
  lesson.querySelectorAll('.comparison button').forEach(button=>{
    button.onclick=()=>{
      const show=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(show));
      button.textContent=show?'Скрыть знаки':'Показать знаки';
      button.closest('.comparison').classList.toggle('show-signs',show);
    };
  });
  lesson.querySelectorAll('.sign-grid button').forEach(button=>{
    button.onclick=()=>{
      const show=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(show));
      button.closest('tr').querySelectorAll('span').forEach(s=>s.hidden=!show);
    };
  });
  lesson.querySelectorAll('.oge-choice').forEach(box=>{
    for (const button of box.querySelectorAll('button')) button.onclick=()=>{
      const ok=button.value===box.dataset.key;
      box.querySelectorAll('button').forEach(b=>b.removeAttribute('data-result'));
      button.dataset.result=ok?'correct':'wrong';
      box.querySelector('output').textContent=ok?'Верно!':'Проверьте нули, границы и знак между нулями.';
    };
  });
}

export function buildLessons(question,frac,sketch) {
  const training = (title='Самопроверка') => section(title,'<div class="pair"></div>');
  // Coefficients describe the equivalent quadratic on the full real line.
  const practice = {
    3: [],
    4: [[`D(y), y = ${root('x² − 16')}`,1,0,-16,'≥'],[`D(y), y = ${inverseRoot(1,'4x − x²')}`,-1,4,0,'>']],
    5: [
      ['(x + 2)(x − 1)(x − 4) < 0',[-2,1,4],'<'],
      ['x(x + 3)(x − 2) ≥ 0',[-3,0,2],'≥'],
      ['(x² − 4)(x − 5) ≤ 0',[-2,2,5],'≤'],
      ['(x² − 1)(x² − 9) > 0',[-3,-1,1,3],'>']
    ],
    6: [
      ['(x − 2)²(x + 1) ≤ 0',[-1,2,2],'≤'],
      ['x³ − 6x² + 9x > 0',[0,3,3],'>'],
      ['x⁴ − 5x² + 4 ≤ 0',[-2,-1,1,2],'≤']
    ],
    7: [
      [`${fraction('x − 1','x + 3')} ≥ 0`,[1],'≥',[-3]],
      [`${fraction('x² − 4','x − 1')} < 0`,[-2,2],'<',[1]],
      [`${fraction('x + 4','(x − 2)²')} > 0`,[-4],'>',[2,2]]
    ],
    8: [
      [`${fraction('x³ − 4x','x² − 1')} ≤ 0`,[-2,0,2],'≤',[-1,1]],
      [`${fraction('x³ − 9x','x² − 6x + 9')} ≥ 0`,[-3,0,3],'≥',[3,3]]
    ]
  };
  const diagram = (id,labels,range,strict=false,a=1) =>
    `<div class="selected ${strict?'strict':''}">${sketch(a,labels.length-1,labels,range,'fourth-'+id)}</div>`;
  const exercise = (title,prompt,items) => section(title,panel(
    `<p class="q-prompt">${prompt}</p>`+items.map(([n,task,result])=>
      answer(`<span class="q-index">${n})</span>${task}`,result)).join('')));
  const fourthLesson = tasks('Разминка',[
    [`При каких значениях a имеют смысл выражения ${root('a')}, ${fraction(1,'a')} и ${inverseRoot(1,'a')}?`,
      `${root('a')} при a ≥ 0, ${fraction(1,'a')} при a ≠ 0, ${inverseRoot(1,'a')} при a > 0`],
    ['[−3; 5] ∩ (1; 8)',intersection([-3,1,5,8],[
      ['[−3; 5]',[[-3,5,true,true]]],['(1; 8)',[[1,8]]],['(1; 5]',[[1,5,false,true]]]])],
    ['(−∞; 2] ∩ [2; +∞)',intersection([1,2,3],[
      ['(−∞; 2]',[[null,2,false,true]]],['[2; +∞)',[[2,null,true]]],['{2}',[[2,2,true,true]]]])],
    ['(−4; 0) ∩ [0; 3]',intersection([-4,0,3],[
      ['(−4; 0)',[[-4,0]]],['[0; 3]',[[0,3,true,true]]],['∅',[]]])]
  ]) + exercise('№ 418 (1, 2, 3)','Составьте квадратное неравенство с указанным множеством решений.',[
    [1,'(−∞; −4) ∪ (8; +∞)',diagram('outside',['−4','8'],'outside',true)+'Например, (x + 4)(x − 8) > 0'],
    [2,'[−2; 9]',diagram('inside',['−2','9'],'inside')+'Например, (x + 2)(x − 9) ≤ 0'],
    [3,'{7}',diagram('point',['7'],null)+'Например, (x − 7)² ≤ 0']
  ]) + section('Область определения функции',`<div class="pair q-domains">
    ${panel(answer('y = '+root('9 − x²'),'9 − x² ≥ 0'+diagram('root',['−3','3'],'inside',false,-1)+'D(y) = [−3; 3]'))}
    ${panel(answer('y = '+inverseRoot(1,'9 − x²'),'9 − x² > 0'+diagram('denominator',['−3','3'],'inside',true,-1)+'D(y) = (−3; 3)'))}
  </div>`) + exercise('№ 419 (1, 3, 4)','Найдите область определения функции.',[
    [1,'y = '+root('−x² + 3x + 4'),'[−1; 4]'],
    [3,'y = '+inverseRoot(1,'x² + 4x − 12'),'(−∞; −6) ∪ (2; +∞)'],
    [4,'y = '+inverseRoot('x + 2','6x − 2x²'),'(0; 3)']
  ]) + training() + exercise('№ 424 (1, 3)','Решите систему неравенств.',[
    [1,system('x² − x − 6 ≤ 0','x > 0'),intersection([-2,0,3],[
      ['[−2; 3]',[[-2,3,true,true]]],['(0; +∞)',[[0,null]]],['(0; 3]',[[0,3,false,true]]]])],
    [3,system('x² − 9x − 10 ≤ 0','6x − x² < 0'),intersection([-1,0,6,10],[
      ['[−1; 10]',[[-1,10,true,true]]],['(−∞; 0) ∪ (6; +∞)',[[null,0],[6,null]]],
      ['[−1; 0) ∪ (6; 10]',[[-1,0,true,false],[6,10,false,true]]]])]
  ]) + home('<p>№ 409 (1, 2), № 413, № 415 (1), № 420 (2), № 425 (1)</p><p>Дополнительно – № 420 (1)</p>');

  const list = items => '<ol class="sheet-tasks">'+items.map(t=>'<li>'+t+'</li>').join('')+'</ol>';
  const drill = items => items.map(([q,a],i)=>answer((i+1)+') '+q,a)).join('');
  const extra = (name,html) => panel('<details><summary>'+name+'</summary>'+html+'</details>');
  const board = [
    ['(7 − x)(x² − 49) ≥ 0','−(x − 7)²(x + 7) ≥ 0<br>Ответ: (−∞; −7] ∪ {7}'],
    ['(5 − x)(x² − 25) ≥ 0','(−∞; −5] ∪ {5}'],
    ['(8 − x)(x² − 64) ≥ 0','(−∞; −8] ∪ {8}'],
    ['(4 − x)(x² + x − 20) ≥ 0','(−∞; −5] ∪ {4}'],
    ['(1 − x)(x² + 5x − 6) ≥ 0','(−∞; −6] ∪ {1}'],
    ['(x² + 3x − 4)(x² − 6x + 5) ≥ 0','(−∞; −4] ∪ {1} ∪ [5; +∞)'],
    ['(x² − x − 6)(x² − 8x + 15) ≥ 0','(−∞; −2] ∪ {3} ∪ [5; +∞)'],
    ['(x² + x − 42)(x² + x − 12) ≤ 0','[−7; −4] ∪ [3; 6]'],
    ['(x² − 4x − 21)(x² − 9x + 14) ≤ 0','[−3; 2] ∪ {7}'],
    ['x²(−x² − 64) ≤ 64(−x² − 64)','(−∞; −8] ∪ [8; +∞)']
  ];
  const warm = section('Разминка',panel(
    '<p>Назовите нуль и знаки слева и справа от него.</p>'+
    drill([['x − 3',axis([3],'−+')],['3 − x',axis([3],'+−')],
      ['2x + 5',axis(['−2,5'],'−+')],['4 − 3x',axis([fraction('4','3')],'+−')]])+
    '<p>Как изменятся знаки при умножении на −2?</p>'+
    drill([['(x + 3)(x − 1)',axis(["−3",1],'+−+')+answer('После умножения',axis(["−3",1],'−+−'))],
      ['(x + 3)²',axis(["−3"],'++')+answer('После умножения',axis(["−3"],'−−'))],
      ['x² + 2x + 3','(x + 1)² + 2 > 0. После умножения всюду минус.']])));
  const signs = section('Почему знаки чередуются?',panel(`
    <div class="rule">(x + 3)(x − 1)(x − 3) > 0</div>
    <p>Найдите нули множителей и отметьте их на числовой прямой.</p>
    <p>Назовите знаки каждого множителя на промежутках. Для проверки нажмите на множитель.</p>
    <table class="sign-grid"><thead><tr><th>x</th><th>(−∞;−3)</th><th>(−3;1)</th><th>(1;3)</th><th>(3;+∞)</th></tr></thead>
    <tbody>${['x + 3','x − 1','x − 3','Итог'].map((name,i)=>
      '<tr><th><button type="button" aria-expanded="false">'+name+'</button></th>'+
      [...['−+++','−−++','−−−+','−+−+'][i]].map(s=>'<td><span class="'+(s==='+'?'positive':'negative')+'" hidden>'+s+'</span></td>').join('')+'</tr>').join('')}</tbody></table>
    <p>Какие промежутки войдут в ответ? Сколько множителей меняют знак при переходе через каждый нуль?</p>
    ${answer('Сверка','Внутри промежутка знаки множителей постоянны. При переходе через каждый нуль знак меняет один множитель, поэтому меняется знак произведения.'+axis(['−3',1,3],'−+−+','>','(−3; 1) ∪ (3; +∞)'))}`)) +
    section('Алгоритм для различных простых корней',panel(list([
      'Оставьте справа ноль. Разложите левую часть на множители.',
      'Отметьте нули по возрастанию. При > и < точки выколите, при ≥ и ≤ закрасьте.',
      'Проверьте знак в каждом промежутке или определите его справа и меняйте при переходе через каждый простой корень.',
      'Выберите промежутки нужного знака. При нестрогом неравенстве добавьте нули. Запишите ответ.'
    ])));
  const fifthLesson = warm + section('Что изменит третий множитель?',panel(`
    <div class="rule">(x + 3)(x − 1) > 0</div>
    <div class="rule">(x + 3)(x − 1)(x − 3) > 0</div>
    <p>Как определить, где второе произведение положительно, если параболу уже использовать нельзя?</p>`)) +
  signs + section('Какой знак справа?',panel(
    '<p>Возьмите x = 8. Назовите знак произведения устно.</p>'+drill([
      ['(x − 2)(x + 5)(x − 7)','+'],['(2 − x)(x + 5)(x − 7)','−'],
      ['(2 − x)(x + 5)(7 − x)','+'],['−(2 − x)(x + 5)(7 − x)','−']
    ]))) + tasks('У доски',[
    ['1) (x + 5)(x − 2)(x − 4) > 0',axis(['−5',2,4],'−+−+','>','(−5; 2) ∪ (4; +∞)')],
    ['2) (x + 5)(x − 2)(x − 4) ≤ 0',axis(['−5',2,4],'−+−+','≤','(−∞; −5] ∪ [2; 4]')],
    ['3) (4 − x)(x + 2)(x − 1) ≥ 0','(−∞; −2] ∪ [1; 4]'],
    ['4) x(x + 4)(x − 2)(x − 5) < 0','(−4; 0) ∪ (2; 5)']
  ]) + training('Самопроверка – два задания на выбор') +
  tasks('Какой способ удобнее?',[
    ['x² − 7x + 8 < 0. Нужно ли раскладывать на множители?','Нет. Удобно использовать параболу.'],
    ['(x² − 9)(x − 2) ≥ 0. Стоит ли раскрывать скобки?','Удобнее сохранить произведение. Ответ: [−3; 2] ∪ [3; +∞)']
  ]) + extra('Дополнительно','<ol class="sheet-tasks"><li>(x + 5)(x − 2)(x − 4) < 0</li><li>x(3 − x)(x + 1) ≥ 0</li><li>(x² − 16)(x − 1) ≤ 0</li><li>Сколько целых решений у неравенства (x² − 1)(x² − 25) < 0?</li></ol>');

  const sixthLesson = tasks('Разминка',[
    ['(3 − x)(x + 1) > 0','(−1; 3)'],
    ['(x − 2)² сравните с нулём при >, ≥, <, ≤','По порядку – ℝ ∖ {2}, ℝ, ∅, {2}']
  ]) + section('Всегда ли знаки чередуются?',panel(`
    <div class="comparison">
      <div class="rule">(x + 3)<strong>(x − 1)</strong>(x − 3)</div>
      ${track(['−3',1,3],'−+−+')}
      <div class="rule">(x + 3)<strong>(x − 1)²</strong>(x − 3)</div>
      ${track(['−3',1,3],'+−−+')}
      <button type="button" class="primary" aria-expanded="false">Показать знаки</button>
    </div>
    <ol class="steps">
      <li>Изменились ли нули произведения?</li>
      <li>Как ведёт себя знак каждого произведения при переходе через 1?</li>
      <li>Почему во втором случае знак сохраняется?</li>
    </ol>`)) + section('Кратность корня',panel(`
    <p>Откройте строки. Когда меняется знак?</p>
    <table class="sign-grid"><thead><tr><th>Множитель</th><th>x &lt; 2</th><th>x = 2</th><th>x &gt; 2</th></tr></thead>
    <tbody>${['x − 2','(x − 2)²','(x − 2)³','(x − 2)⁴'].map((name,i)=>
      `<tr><th><button type="button" aria-expanded="false">${name}</button></th>
      <td><span hidden>${i%2?'+':'−'}</span></td><td><span hidden>0</span></td><td><span hidden>+</span></td></tr>`).join('')}</tbody></table>
    ${answer('Сравните знаки слева и справа от 2 у (x − 2)⁷, (x − 2)¹² и (2 − x)⁵.','− → + | + → + | + → −')}
    <p>Кратность корня показывает, сколько раз повторяется его линейный множитель. При нечётной кратности знак меняется, при чётной сохраняется.</p>`)) +
    section('Когда в ответе появится отдельная точка?',panel(
      ['<','≤','>','≥'].map((op,i)=>answer('(x + 2)(x − 1)² '+op+' 0',
        axis(['−2',1],'−++',op,['(−∞; −2)','(−∞; −2] ∪ {1}','(−2; 1) ∪ (1; +∞)','[−2; +∞)'][i]))).join('')
    )) + tasks('Разложите на множители',[
      ['2x³ − 8x','2x(x − 2)(x + 2)'],
      ['x³ + 2x² + x','x(x + 1)²']
    ]) + tasks('У доски',[
      ['x³ − 4x ≤ 0','(−∞; −2] ∪ [0; 2]'],
      ['(x − 2)(x² − 4) ≤ 0','(x − 2)²(x + 2) ≤ 0<br>(−∞; −2] ∪ {2}'],board[0],
      ['(x² − 4)(x² − 9) ≤ 0','[−3; −2] ∪ [2; 3]']
    ]) + section('Каков знак общего множителя?',panel(answer(board[9][0],
      '−x² − 64 < 0 при любом x. При делении знак меняется.<br>x² ≥ 64<br>Ответ: '+board[9][1]))) +
    training('Самопроверка – № 1, остальные по желанию') +
    extra('Дополнительно – разложение и ОГЭ № 20',drill([
      ['x³ − 3x² − 4x + 12','(x − 3)(x − 2)(x + 2)'],
      ['x⁴ − 5x² + 4','(x² − 4)(x² − 1)'],
      ...[1,2,3,4,5,6].map(i=>board[i])
    ])) +
    home(list(['(9 − x)(x² − 81) ≥ 0','(x² + x − 2)(x² + x − 20) ≤ 0',
      'x²(−x² − 25) ≤ 25(−x² − 25)'])+
      answer('По желанию',list(['(3 − x)(x² + 4x − 21) ≥ 0','(x² − 2x − 8)(x² − 9x + 20) ≥ 0']))+
      '<p>ОГЭ № 13. Решения запишите в тетради. Выберите один ответ в каждом задании.</p>'+ogeCard());

  const seventhLesson = extra('Сверка домашнего задания',list([
    '(−∞; −9] ∪ {9}','[−5; −2] ∪ [1; 4]','(−∞; −5] ∪ [5; +∞)'
  ])+answer('По желанию',list(['(−∞; −7] ∪ {3}','(−∞; −2] ∪ {4} ∪ [5; +∞)']))) + tasks('Разминка',[
    ['Разложите x² + x − 6 и x² − 7x + 10','(x + 3)(x − 2) и (x − 5)(x − 2)'],
    ['При каких x выражение (x − 2)² положительно?','x ≠ 2']
  ]) + section('Что изменится при делении?',panel(`
    <div class="rule">(x − 4)(x + 2) ≤ 0</div>
    <div class="rule">${fraction('x − 4','x + 2')} ≤ 0</div>
    ${answer('Сравните ответы. Что происходит при x = −2?',
      line([-2,4],[[-2,4,true,true]],'От −2 до 4 включительно','#00765c')+'[−2; 4]'+
      line([-2,4],[[-2,4,false,true]],'От −2 исключительно до 4 включительно','#2654ba')+'(−2; 4]')}
    ${answer('Можно ли сразу умножить обе части на x + 2 и получить x − 4 ≤ 0?',
      'Нет. При x = −3 знаменатель отрицателен. Полученное неравенство верно, но исходная дробь равна 7.')}
    ${answer('Почему знаки дроби и произведения совпадают при x ≠ −2?',
      'Умножение на положительное число (x + 2)² сохраняет знак.')}
    `)) + section('Назовите точки устно',panel(
      '<p>Какие точки выколоты? Какие закрашены?</p>'+drill([
        [fraction('x − 3','x + 5')+' ≥ 0','○ −5 ● 3'],
        [fraction('x + 2','x − 4')+' < 0','○ −2 ○ 4'],
        [fraction('(x − 1)²','x + 3')+' ≤ 0','○ −3 ● 1'],
        [fraction('x − 2','(x + 1)²')+' ≥ 0','○ −1 ● 2'],
        [fraction('(x − 2)(x + 3)','x − 2')+' ≥ 0','● −3 ○ 2']
      ]))) + tasks('Решите в тетради',[
        [fraction('x + 3','x − 5')+' > 0','(−∞; −3) ∪ (5; +∞)'],
        [fraction('2 − x','x + 4')+' ≥ 0','(−4; 2]']
      ]) + section('Когда меняется знак дроби?',panel(`
    <div class="rule">${fraction('(x + 3)(x − 3)','x − 1')} ≥ 0</div>
    ${ratioProbe()}
    ${answer('Сверка','[−3; 1) ∪ [3; +∞)')}
    ${answer('Сравните '+fraction('x − 2','x − 2')+' и '+fraction('x − 2','(x − 2)²')+' слева и справа от 2.',
      'В обеих дробях x ≠ 2. У первой знак сохраняется (1 + 1 = 2), у второй меняется (1 + 2 = 3).')}`)) +
  section('Метод интервалов для дробей',panel(list([
      'Запишите ограничения исходных знаменателей до сокращения. Перенесите всё влево и приведите к общей дроби.',
      'Разложите числитель и знаменатель на множители. Отметьте нули и запрещённые значения. Запрещённые точки всегда выколоты.',
      'Определите знаки пробными точками или по кратности. Для каждого значения сложите кратности в числителе и знаменателе.',
      'Выберите промежутки. При ≥ и ≤ добавьте только допустимые нули числителя.'
    ]))) + tasks('У доски',[
      [fraction('x − 2','(x + 1)²')+' < 0','(−∞; −1) ∪ (−1; 2)'],
      [fraction('(x + 2)²(x − 5)','x − 1')+' ≤ 0','{−2} ∪ (1; 5]'],
    ]) + tasks('Найдите ошибку',[
      [fraction('(x − 2)(x + 1)','x − 2')+' ≥ 0<br>Ответ ученика: [−1; +∞)','При x = 2 исходная дробь не определена. Ответ: [−1; 2) ∪ (2; +∞)'],
      [fraction('x² + x − 6','x² − 7x + 10')+' ≤ 0<br>Ответ ученика: [−3; 5)','x ≠ 2, x ≠ 5. Ответ: [−3; 2) ∪ (2; 5)']
    ]) + training('Самопроверка – одно задание на выбор') + extra('Дополнительно',drill([
      [fraction('2','x − 1')+' ≥ 1',fraction('3 − x','x − 1')+' ≥ 0 ⇒ (1; 3]'],
      [fraction('x² − 9','x² − 4x + 4')+' ≤ 0','[−3; 2) ∪ (2; 3]'],
      [fraction('x⁴ − 1','x² + 1')+' < 0','(−1; 1)']
    ]));

  const eighthLesson = tasks('Разминка',[
    ['(x + 3)(x − 2)² ≤ 0','(−∞; −3] ∪ {2}'],
    [fraction('x − 5','x + 2')+' ≥ 0','(−∞; −2) ∪ [5; +∞)']
  ]) + section('Самостоятельная работа № 2',panel('15 минут')) +
    tasks('У доски',[
      board[8],
      [fraction('x² − 5x + 6','(x − 2)²')+' ≤ 0','(2; 3]']
    ]) + training('Самопроверка – одно задание на выбор') +
    extra('Дополнительно',drill([board[7],
      [fraction('(x + 1)²(x − 2)³','(x − 4)²(x + 3)')+' > 0','(−∞; −3) ∪ (2; 4) ∪ (4; +∞)']
    ])) + tasks('Какой способ выбрать? Объясните устно',[
      ['x² − 7x + 3 > 0','Парабола'],
      ['(x − 4)(x + 2)(x − 7) ≤ 0','Метод интервалов'],
      ['(x − 5)² < 0','Квадрат неотрицателен'],
      [fraction('x + 3','x − 2')+' ≥ 0','Метод интервалов'],
      ['(x² + 5)(x − 3) > 0','Первый множитель всегда положителен']
    ]) + home(list([
    fraction('(x − 2)²(x + 1)','x − 4')+' ≤ 0',
    fraction('x² − 6x + 9','x² − 1')+' ≥ 0',
    fraction('x² + x − 12','(x − 3)²')+' ≤ 0'
  ]));

  const titles = ['Неравенства, сводящиеся к квадратным','Применение квадратных неравенств',
    'Метод интервалов','Кратные корни и неравенства высших степеней',
    'Дробно-рациональные неравенства','Метод интервалов. Закрепление'];
  return [thirdLesson({section,panel,answer,sketch,frac,root}),fourthLesson,fifthLesson,sixthLesson,seventhLesson,eighthLesson].map((html,i)=>{
    const lesson = document.createElement('div');
    lesson.className = i===1 ? 'course q-fourth' : 'course';
    lesson.hidden = true;
    lesson.innerHTML = `<p class="lesson-title">${titles[i]}</p>` + html;
    document.querySelector('main footer').before(lesson);
    lesson.querySelectorAll('.probe').forEach(bindProbe);
    if (i>=2) bindIntervals(lesson);
    if (i===0) bindThird(lesson,question);
    practice[i+3].forEach(([label,a,b,c,op],j)=>{
      const data = Array.isArray(a) ? {roots:a,op:b,poles:c} : {a,b,c,op};
      lesson.querySelector('.pair').append(question({...data,label,number:j+1},`${i+3}-${j+1}`,true));
    });
    for (const group of lesson.querySelectorAll('.switcher')) {
      const buttons = group.querySelectorAll(':scope > .switches > button');
      for (const button of buttons) button.onclick = () => {
        for (const other of buttons) {
          other.setAttribute('aria-pressed',String(other===button));
          const item = document.getElementById(other.getAttribute('aria-controls'));
          item.hidden = other!==button;
          if (item.hidden) item.querySelectorAll('details').forEach(box=>box.open=false);
        }
      };
    }
    return lesson;
  });
}
