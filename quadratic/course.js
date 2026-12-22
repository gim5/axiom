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

function assessment(n,variants) {
  const sheets = variants.map((items,i)=>`<article class="sheet">
    <h3>Самостоятельная работа № ${n} – вариант ${i+1}</h3>
    <p>Фамилия и имя __________________________________</p>
    <p>Решите неравенства.</p>
    <ol>${items.map(item=>`<li>${item}</li>`).join('')}</ol>
  </article>`);
  return section(`Самостоятельная работа № ${n} на 15 минут`,panel(
    switcher(['Вариант 1','Вариант 2'],'work'+n,sheets)+
    '<button type="button" class="primary print-work">Печать обоих вариантов</button>'));
}

// One trial at a time. Leave the interval chart for the class to construct.
function probe(kind) {
  return `<div class="probe" data-kind="${kind}">
    <div class="switches" role="group" aria-label="Выбери значение x">
      ${[-4,-3,-2,0,1,2,3,4,5].map(x=>`<button type="button" aria-pressed="false" value="${x}">${String(x).replace('-','−')}</button>`).join('')}
    </div><output>Выбери значение x</output></div>`;
}

function bindProbe(box) {
  const sign = n => n > 0 ? '+' : n < 0 ? '−' : '0';
  const kind = box.dataset.kind;
  for (const button of box.querySelectorAll('button')) {
    button.onclick = () => {
      for (const other of box.querySelectorAll('button')) other.setAttribute('aria-pressed',String(other===button));
      const x = Number(button.value);
      const a = x+3, b = x-1, c = x-3;
      const middle = kind === 'square' ? b*b : b;
      const result = kind === 'ratio'
        ? (b === 0 ? 'Дробь не определена' : `Числитель: ${sign(a*c)}, знаменатель: ${sign(b)}, дробь: ${sign(a*c/b)}`)
        : `Множители: ${[a,middle,c].map(sign).join(', ')}. Произведение: ${sign(a*middle*c)}`;
      box.querySelector('output').textContent = `x = ${button.textContent}. ${result}`;
    };
  }
}

export function buildLessons(question,frac,sketch) {
  const training = () => section('Самопроверка','<div class="pair"></div>');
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
      [`${fraction('x − 1','x + 3')} ≥ 0`,[1],'≥',[-3]],
      [`${fraction('x² − 4','x − 1')} < 0`,[-2,2],'<',[1]],
      [`${fraction('x + 4','(x − 2)²')} > 0`,[-4],'>',[2,2]]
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

  const fifthLesson = section('Что изменит третий множитель?',panel(`
    <div class="rule">(x + 3)(x − 1) > 0</div>
    <div class="rule">(x + 3)(x − 1)(x − 3) > 0</div>
    <p>Первое неравенство удобно решить с помощью параболы. А у второго три разных нуля. Может ли парабола пересечь ось Ox трижды?</p>
    <p>При x = 2 и x = 4 первые два множителя положительны. В обоих ли случаях подходит x?</p>`)) +
  section('Где может измениться знак?',panel(`
    <p>Сравни x = 4 и x = 5. Придумай ещё одно число из того же промежутка. Придётся ли проверять каждое число?</p>
    ${probe('product')}
    <p>Каждый линейный множитель меняет знак только при переходе через свой нуль. Между соседними нулями знаки всех множителей постоянны. Поэтому достаточно одной пробы на каждом промежутке.</p>`)) +
  section('Алгоритм решения неравенств методом интервалов',panel(`
    <ol class="steps">
      <li><strong>Перенеси</strong> все слагаемые влево, оставив справа ноль. Если нужно, приведи дроби к общему знаменателю.</li>
      <li><strong>Разложи на линейные множители</strong> многочлен или числитель и знаменатель дроби. Множители постоянного знака учти отдельно.</li>
      <li><strong>Найди</strong> нули выражения и значения переменной, при которых оно не определено.</li>
      <li><strong>Отметь точки на прямой.</strong> При строгом неравенстве выколи все точки, при нестрогом закрась допустимые нули. Нули исходного знаменателя всегда выкалывай.</li>
      <li><strong>Определи знаки</strong> на промежутках одним из двух способов.
        <p><strong>Способ 1. Пробные точки.</strong> Выбери по числу из каждого промежутка, подставь в выражение и определи его знак.</p>
        <p><strong>Способ 2. Чередование знаков.</strong> Определи знак на крайнем правом промежутке и двигайся влево. Если множитель встречается нечётное число раз, при переходе через его нуль меняй знак. Если чётное, сохраняй. Считай повторы и в числителе, и в знаменателе.</p>
      </li>
      <li><strong>Выдели</strong> промежутки с нужным знаком. При нестрогом неравенстве добавь все закрашенные точки.</li>
      <li><strong>Запиши ответ</strong> с помощью числовых промежутков и отдельных точек.</li>
    </ol>`)) +
  tasks('У доски',[
    ['1) (x + 3)(x − 1)(x − 3) > 0','(−3; 1) ∪ (3; +∞)'],
    ['2) (x + 3)(x − 1)(x − 3) ≤ 0','(−∞; −3] ∪ [1; 3]'],
    ['3) (4 − x)(x + 2)(x − 1) ≥ 0','(−∞; −2] ∪ [1; 4]'],
    ['4) x(x + 4)(x − 2)(x − 5) < 0','(−4; 0) ∪ (2; 5)']
  ]) + training() +
  tasks('Какой способ удобнее?',[
    ['x² − 7x + 8 < 0. Нужно ли раскладывать на множители?','Нет. Удобно использовать параболу.'],
    ['(x² − 9)(x − 2) ≥ 0. Стоит ли раскрывать скобки?','Удобнее сохранить произведение. Ответ: [−3; 2] ∪ [3; +∞)']
  ]) + home('<ol class="sheet-tasks"><li>(x + 5)(x − 2)(x − 4) < 0</li><li>x(3 − x)(x + 1) ≥ 0</li><li>(x² − 16)(x − 1) ≤ 0</li><li>Сколько целых решений у неравенства (x² − 1)(x² − 25) < 0?</li></ol>');

  const sixthLesson = section('Всегда ли знаки чередуются?',panel(`
    <div class="rule">(x + 3)(x − 1)(x − 3) > 0</div>
    <div class="rule">(x + 3)(x − 1)²(x − 3) > 0</div>
    <p>Нули остались прежними. Сравни знаки при x = 0 и x = 2. Что происходит с квадратом при переходе через 1?</p>
    ${probe('square')}
    <p>Множитель чётной степени сохраняет знак при переходе через свой нуль. Саму точку проверяй отдельно.</p>`)) +
  section('Нуль или запрет?',panel(`
    <div class="rule">${fraction('(x + 3)(x − 3)','x − 1')} ≥ 0</div>
    <p>Сравни знаки дроби и произведения из первого примера при x ≠ 1. Что произойдёт при x = 1?</p>
    ${probe('ratio')}
    <p>Отметь на оси нули числителя и знаменателя. Нули знаменателя всегда выкалывай, даже при нестрогом знаке. На каждом промежутке сравни знаки числителя и знаменателя.</p>`)) +
  tasks('У доски',[
    ['1) (x + 2)(x − 1)² ≤ 0','(−∞; −2] ∪ {1}'],
    ['2) (x + 2)(x − 1)² > 0','(−2; 1) ∪ (1; +∞)'],
    [`3) ${fraction('x − 4','x + 2')} ≤ 0`,'(−2; 4]'],
    [`4) ${fraction('(x + 3)(x − 3)','x − 1')} ≥ 0`,'[−3; 1) ∪ [3; +∞)'],
    [`5) ${fraction('x − 2','(x + 1)²')} < 0`,'(−∞; −1) ∪ (−1; 2)']
  ]) + training() +
  tasks('Проверь ответ ученика',[
    [`${fraction('(x − 2)(x + 1)','x − 2')} ≥ 0<br>Ответ ученика: [−1; +∞)`,'Неверно. Ответ: [−1; 2) ∪ (2; +∞)']
  ]) + assessment(2,[
    ['(x + 1)(x − 2)(x − 5) > 0','(x − 3)²(x + 2) ≤ 0',`${fraction('x + 4','x − 1')} ≥ 0`,`${fraction('x(x − 3)','x + 2')} < 0`],
    ['(x + 5)(x + 2)(x − 1) < 0','(x + 3)²(x − 2) ≥ 0',`${fraction('x − 4','x + 1')} ≤ 0`,`${fraction('x(x + 3)','x − 2')} > 0`]
  ]) + home(`<ol class="sheet-tasks"><li>(x − 5)(x + 1)² ≥ 0</li><li>${fraction('x + 2','x − 3')} < 0</li><li>${fraction('x² − 9','x + 1')} ≤ 0</li><li>${fraction('x − 4','(x − 2)²')} ≥ 0</li></ol>`);

  const titles = ['Неравенства, сводящиеся к квадратным','Применение квадратных неравенств',
    'Метод интервалов','Метод интервалов. Кратные нули и дроби'];
  return [thirdLesson({section,panel,answer,sketch,frac,root}),fourthLesson,fifthLesson,sixthLesson].map((html,i)=>{
    const lesson = document.createElement('div');
    lesson.className = i===1 ? 'course q-fourth' : 'course';
    lesson.hidden = true;
    lesson.innerHTML = `<p class="lesson-title">${titles[i]}</p>` + html;
    document.querySelector('main footer').before(lesson);
    lesson.querySelectorAll('.probe').forEach(bindProbe);
    if (i===0) bindThird(lesson,question);
    practice[i+3].forEach(([label,a,b,c,op],j)=>{
      const data = Array.isArray(a) ? {roots:a,op:b,poles:c} : {a,b,c,op};
      lesson.querySelector('.pair').append(question({...data,label,number:j+1},`${i+3}-${j+1}`,true));
    });
    for (const group of lesson.querySelectorAll('.switcher')) {
      const buttons = group.querySelectorAll('button');
      for (const button of buttons) button.onclick = () => {
        for (const other of buttons) {
          other.setAttribute('aria-pressed',String(other===button));
          const item = document.getElementById(other.getAttribute('aria-controls'));
          item.hidden = other!==button;
          if (item.hidden) item.querySelectorAll('details').forEach(box=>box.open=false);
        }
      };
    }
    const print = lesson.querySelector('.print-work');
    if (print) print.onclick = () => {
      lesson.classList.add('printing');
      window.print();
      lesson.classList.remove('printing');
    };
    return lesson;
  });
}
