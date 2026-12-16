const root = value => `<math><msqrt><mtext>${value}</mtext></msqrt></math>`;
const quotient = (a,b) => `<math display="inline"><mstyle displaystyle="true"><mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac></mstyle></math>`;
const fraction = (a,b) => quotient(`<mtext>${a}</mtext>`,`<mtext>${b}</mtext>`);
const inverseRoot = (a,b) => quotient(`<mtext>${a}</mtext>`,`<msqrt><mtext>${b}</mtext></msqrt>`);
const section = (title,body) => `<section><h2>${title}</h2>${body}</section>`;
const panel = content => `<div class="panel">${content}</div>`;
const answer = (task,result) => `<details><summary>${task}</summary><div class="result">${result}</div></details>`;
const tasks = (title,items) => section(title,panel(items.map(pair => answer(...pair)).join('')));
const warm = items => tasks('Разминка на 5 минут',items);
const home = content => section('Домашнее задание',panel(content));
const choices = (names,id) => `<div class="switches">${names.map((name,i) =>
  `<button type="button" aria-controls="${id}-${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`;
function switcher(names,id,items) {
  return `<div class="switcher">${choices(names,id)}${items.map((item,i) =>
    `<div id="${id}-${i}" ${i ? 'hidden' : ''}>${item}</div>`).join('')}</div>`;
}

// Coordinates use x from −6 to 6 and y from −18 to 12.
function comparison() {
  const x = t => 200+28*t;
  const y = t => 110-8*t;
  const f = t => -t*t/2+1.5*t+9;
  return `<svg class="comparison" viewBox="0 0 400 270" role="img" aria-label="Прямая и парабола пересекаются при x, равном −5 и 4">
    <path class="axis" d="M12 110H387l-8 -5m8 5-8 5 M200 256V9l-5 8m5-8 5 8"/>
    <text x="378" y="133">x</text><text x="176" y="20">y</text><text x="180" y="131">0</text>
    <path stroke="#00765c" stroke-width="3" d="M32 ${y(-13)}L368 ${y(11)}"/>
    <path class="curve" d="M32 ${y(f(-6))} Q200 ${y(27)} 368 ${y(f(6))}"/>
    ${[-5,4].map(t=>`<path stroke="#535875" stroke-dasharray="4 3" d="M${x(t)} 110V${y(f(t))}"/>
    <circle cx="${x(t)}" cy="${y(f(t))}" r="5" fill="#17183b"/>
    <text x="${x(t)-8}" y="${t<0?100:132}">${t<0?'−5':'4'}</text>`).join('')}
  </svg>`;
}

// Each interval stores its endpoints and whether they belong to the set.
function line(ticks,segments,label) {
  const pos = n => 64+(n-ticks[0])*272/(ticks.at(-1)-ticks[0]);
  return `<svg class="set-line" viewBox="0 0 400 62" role="img" aria-label="${label}">
    <path class="axis" d="M10 19H386l-8 -5m8 5-8 5"/>
    ${segments.map(([a,b,left,right])=>`<path stroke="#00765c" stroke-width="5" d="M${a==null?10:pos(a)} 19H${b==null?376:pos(b)}"/>
    ${[[a,left],[b,right]].map(([n,closed])=>n==null?'':`<circle cx="${pos(n)}" cy="19" r="5" stroke="#00765c" stroke-width="3" fill="${closed?'#00765c':'white'}"/>`).join('')}`).join('')}
    ${ticks.map(n=>`<text x="${pos(n)}" y="49" text-anchor="middle">${String(n).replace('-','−')}</text>`).join('')}
    <text x="381" y="48">x</text></svg>`;
}

function assessment(n,variants) {
  const sheets = variants.map((items,i)=>`<article class="sheet">
    <h3>Самостоятельная работа № ${n} — вариант ${i+1}</h3>
    <p>Фамилия и имя __________________________________</p>
    <p>Решите неравенства${n===1?' 1–4':''}.</p>
    <ol>${items.map(item=>`<li>${item}</li>`).join('')}</ol>
  </article>`);
  return section(`Самостоятельная работа № ${n} на 15 минут`,panel(
    switcher(['Вариант 1','Вариант 2'],'work'+n,sheets)+
    '<button type="button" class="primary print-work">Печать обоих вариантов</button>'));
}

export function buildLessons(question,frac) {
  const half = frac(1,2);
  const third = frac(1,3);
  const training = () => section('Самопроверка','<div class="pair"></div>');
  // Coefficients describe the equivalent quadratic on the full real line.
  const practice = {
    3: [['x(x + 5) − 2 < 4x',1,1,-2,'<'],['11 − (x + 1)² ≤ x',-1,-3,10,'≤']],
    4: [[`D(y), y = ${root('9 − x²')}`,-1,0,9,'≥'],[`D(y), y = ${inverseRoot(1,'4x − x²')}`,-1,4,0,'>']],
    5: [['|2x − 1| > |x + 2|',3,-8,-3,'>'],['|3x + 1| ≤ |x − 5|',8,16,-24,'≤']],
    6: [[`${fraction('2x + 1','x − 4')} < 0`,2,-7,-4,'<'],['|x| (x² − 5x + 6) < 0',1,-5,6,'<']]
  };
  const thirdLesson = warm([
    ['Раскрой скобки в −(x + 2)²','−x² − 4x − 4'],
    ['Найди нули функции y = 3x² − 12x','0 и 4'],
    ['−2x > 6','x < −3'],
    ['Целые числа из (−2; 3]','−1, 0, 1, 2, 3']
  ]) + tasks('Проверяем домашнюю работу',[
    ['№ 405 (9, 11) — сравни ответы','9) {3} и 11) ∅']
  ]) + tasks('№ 406 — неполные квадратные неравенства',[
    ['1) x² ≤ 49','[−7; 7]'],
    ['2) x² > 5',`(−∞; −${root(5)}) ∪ (${root(5)}; +∞)`],
    ['3) 7x² ≤ 4x',`[0; ${frac(4,7)}]`],
    ['Можно ли разделить обе части на x?','Знак x неизвестен. При x = 0 делить нельзя.']
  ]) + tasks('№ 408 — приведи к стандартному виду',[
    ['1) x(x + 5) − 2 < 4x','x² + x − 2 < 0'],
    ['2) 11 − (x + 1)² ≤ x','−x² − 3x + 10 ≤ 0'],
    ['3) (2x + 1)² − (x + 1)(x − 7) ≤ 5',`3x² + 10x + 3 ≤ 0, ответ [−3; −${third}]`]
  ]) + training() + tasks('Сравниваем значения функций',[
    [`№ 410 (1) — когда −3x² + 6x + 1 больше −${frac(4,3)}?`,`(−${third}; ${frac(7,3)})`],
    [`№ 412 — когда −${half}x² + ${frac(3,2)}x + 9 > 2x − 1?`,comparison()+'(−5; 4)']
  ]) + tasks('Целые решения',[
    ['№ 414 (2) — перечисли целые решения x² − 10 < 0','−3, −2, −1, 0, 1, 2, 3'],
    ['№ 415 (2) — сколько целых решений у 4x² − 15x − 4 < 0?','4'],
    ['№ 416 (1) — наименьшее целое решение 42 − x² − x > 0','−6']
  ]);

  const ticks = [-2,0,3];
  const fourthLesson = warm([
    [`Когда определены ${root('A')}, ${fraction(1,'A')} и ${inverseRoot(1,'A')}?`,'A ≥ 0, A ≠ 0 и A > 0 соответственно'],
    ['[−3; 5] ∩ (1; 8)','(1; 5]'],
    ['(−∞; 2] ∩ [2; +∞)','{2}'],
    ['(−4; 0) ∩ [0; 3]','∅']
  ]) + tasks('№ 418 — составь неравенство по ответу',[
    ['1) (−∞; −4) ∪ (8; +∞)','(x + 4)(x − 8) > 0'],
    ['2) [−2; 9]','(x + 2)(x − 9) ≤ 0'],
    ['3) {7}','(x − 7)² ≤ 0']
  ]) + tasks('№ 419 — область определения',[
    [`1) y = ${root('−x² + 3x + 4')}`,'[−1; 4]'],
    [`3) y = ${inverseRoot(1,'x² + 4x − 12')}`,'(−∞; −6) ∪ (2; +∞)'],
    [`4) y = ${inverseRoot('x + 2','6x − 2x²')}`,'(0; 3)']
  ]) + training() + tasks('№ 424 — системы неравенств',[
    ['1) x² − x − 6 ≤ 0 и x > 0',
      line(ticks,[[-2,3,true,true]],'[−2; 3]')+line(ticks,[[0,null,false]],'x > 0')+
      line(ticks,[[0,3,false,true]],'Пересечение (0; 3]')+'(0; 3]'],
    ['3) x² − 9x − 10 ≤ 0 и 6x − x² < 0','[−1; 0) ∪ (6; 10]']
  ]) + assessment(1,[
    ['x² − 7x + 10 ≤ 0','−2x² + 5x + 3 < 0','x² − 8x + 16 > 0','x(x + 3) − 4 < 2x + 2','Сколько целых решений у неравенства x² − 2x − 8 < 0?'],
    ['x² − 5x + 4 ≤ 0','−2x² + 3x + 2 < 0','x² + 6x + 9 > 0','x(x − 4) − 3 < 2 − 8x','Сколько целых решений у неравенства x² + 2x − 8 < 0?']
  ]) + home('№ 409 (1, 2), № 413, № 415 (1), № 420, № 425 (1)<br>Дополнительно — № 422 (1) или № 427 (1)');

  const fifthLesson = warm([
    ['Сравни |−7| и |5|, затем (−7)² и 5²','7 > 5, 49 > 25'],
    [`Сравни ${root(13)} и ${root(17)}`,`${root(13)} < ${root(17)}`],
    ['Разложи (x − 1)² − 9 на множители','(x − 4)(x + 2)'],
    ['Если a > b ≥ 0, какой знак у a² − b²?','Положительный']
  ]) + tasks('Разбор ошибок',[
    ['При D = 0 решение всегда одно?','Нет. Например, (x − 4)² > 0 при x ≠ 4.'],
    ['Сколько целых чисел в (−2; 4)?','5']
  ]) + tasks('Как сравнить модули?',[
    ['|x − 3| < |2x + 1|',`(x − 3)² < (2x + 1)²<br>(−∞; −4) ∪ (${frac(2,3)}; +∞)`]
  ]) + section('Метод рационализации',panel(`
    <p>На области допустимых значений заменяем выражение более простым с тем же знаком и теми же нулями.</p>
    <div class="rule">|A| > |B| ⇔ (A − B)(A + B) > 0</div>
    <div class="rule">${root('A')} > ${root('B')} ⇔ A > B <small>при A ≥ 0 и B ≥ 0</small></div>`)) +
  training() + tasks('Сравниваем квадратные корни',[
    [`${root('x + 5')} > ${root('2x − 1')}`,`[${half}; 6)`],
    [`${root('x² − 4')} ≤ ${root('3x')}`,'[2; 4]'],
    ['№ 429 (1) — замена t = |x| в x² − 8|x| − 33 < 0','(−11; 11)']
  ]);

  const endpoints = [-4,-3,5];
  const sets = [
    ['(−4; −3) ∪ (5; +∞)',[[-4,-3],[5,null]]],
    ['[−4; −3] ∪ [5; +∞)',[[-4,-3,true,true],[5,null,true]]],
    ['(−∞; −4)',[[null,-4]]],
    ['(−∞; −4] ∪ {−3; 5}',[[null,-4,false,true],[-3,-3,true,true],[5,5,true,true]]]
  ];
  const sixthLesson = warm([
    [`Где равны нулю x², |x|, ${root('x')} и (x − 3)²?`,'0, 0, 0 и 3 соответственно'],
    ['Чем заменить |x − 2| − |x + 3| с сохранением знака?','−5(2x + 1)'],
    [`Чем заменить ${root('x + 4')} − ${root('2x − 1')}?`,`5 − x при x ≥ ${half}`],
    [`Совпадают ли знаки ${fraction('A','B')} и AB?`,'Да, при B ≠ 0.']
  ]) + section('Рационализация дробей',panel(`
    <p>При B ≠ 0 умножаем обе части на B² > 0.</p>
    <div class="rule">${fraction('A','B')} ≥ 0 ⇔ AB ≥ 0 <small>при B ≠ 0</small></div>`+
    answer(`${fraction('x − 2','x + 3')} ≥ 0`,'(−∞; −3) ∪ [2; +∞)'))) +
  tasks('№ 431 — неотрицательные множители',[
    ['1) |x| (x² + 3x − 10) < 0','(−5; 0) ∪ (0; 2)'],
    ['3) (x − 2)²(x² − 8x − 9) < 0','(−1; 2) ∪ (2; 9)'],
    [`5) ${fraction('x² + 7x − 8','(x − 4)²')} ≥ 0`,'(−∞; −8] ∪ [1; 4) ∪ (4; +∞)']
  ]) + training() +
  section('№ 433 — четыре неравенства',panel(
    `<div class="rule">F(x) = (x + 4)${root('x² − 2x − 15')}</div>`+
    answer('ОДЗ','(−∞; −3] ∪ [5; +∞)')+answer('Нули функции','−4, −3, 5')+
    switcher(['F(x) &gt; 0','F(x) ≥ 0','F(x) &lt; 0','F(x) ≤ 0'],'sign',
      sets.map(([label,segments])=>answer('Ответ',line(endpoints,segments,label)+label))))) +
  assessment(2,[
    ['|x − 3| ≤ |x + 1|','|2x + 1| > |x − 2|',`${root('x + 4')} ≥ ${root('2x − 1')}`,`${fraction('x − 3','x + 2')} ≤ 0`,'(x − 1)²(x² − 5x + 4) < 0'],
    ['|x + 4| ≤ |x − 2|','|2x − 1| > |x + 2|',`${root('x + 5')} ≥ ${root('2x + 1')}`,`${fraction('x + 3','x − 2')} ≤ 0`,'(x + 1)²(x² + 5x + 4) < 0']
  ]) + home('№ 430 (2), № 432 (1, 3, 4), № 434 (1, 4), № 443<br>Дополнительно — № 435 (1)');

  const titles = ['Неравенства, сводящиеся к квадратным','Применение квадратных неравенств',
    'Метод рационализации','Применение метода рационализации'];
  return [thirdLesson,fourthLesson,fifthLesson,sixthLesson].map((html,i)=>{
    const lesson = document.createElement('div');
    lesson.className = 'course';
    lesson.hidden = true;
    lesson.innerHTML = `<p class="lesson-title">${titles[i]}</p>` + html;
    document.querySelector('main footer').before(lesson);
    practice[i+3].forEach(([label,a,b,c,op],j)=>{
      const container = lesson.querySelector('.pair');
      container.append(question({label,a,b,c,op,number:j+1},`${i+3}-${j+1}`,true));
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
