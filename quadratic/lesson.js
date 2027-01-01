import {buildLessons} from './course.js?v=studio1';
import {setupSecondLesson} from './second.js?v=studio1';
import {diagnose} from './check.js?v=intervals6';

const $ = selector => document.querySelector(selector);
const forms = $('#forms');
$('#notation').onclick = () => forms.showModal();
forms.onclick = event => {
  if (event.target !== forms) return;
  const box = forms.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) forms.close();
};
const roots = [-5, -2, 1];
const exercises = [
  {roots, op:'>', label:'f(x) > 0'},
  {roots, op:'≤', label:'f(x) ≤ 0'},
  {a:2, b:-1, c:-1, op:'>', label:'2x² − x − 1 > 0'},
  {a:-9, b:6, c:-1, op:'<', label:'−9x² + 6x − 1 < 0'},
  {a:3, b:-1, c:1, op:'<', label:'3x² − x + 1 < 0'},
  // Multiply by five to keep the arithmetic exact.
  {a:1, b:10, c:25, op:'≤', label:'0,2x² + 2x + 5 ≤ 0'},
  {a:1, b:-5, c:6, op:'≤', label:'x² − 5x + 6 ≤ 0'},
  {a:1, b:2, c:5, op:'>', label:'x² + 2x + 5 > 0'}
];
const solved = new Set();
const messages = {
  empty: 'Введи ответ перед проверкой.',
  syntax: 'Не удалось прочитать ответ. Проверь запись.',
  boundary: 'Проверь границы. При строгом неравенстве нули исключаем, при нестрогом – включаем.',
  correct: 'Верно!'
};

function question(problem, i, practice = false) {
  const numbered = practice || i < 2;
  const form = document.createElement('form');
  form.className = numbered ? 'panel exercise' : 'exercise';
  const label = numbered
    ? '<span class="number">'+(practice ? problem.number : i+1)+'</span><span class="expression">'+problem.label+'</span>'
    : 'Ответ';
  form.innerHTML = `
    <label for="answer-${i}">${label}</label>
    <div class="entry">
      <input id="answer-${i}" type="text" spellcheck="false" maxlength="180" autocomplete="off"
        placeholder="Введи ответ" aria-describedby="message-${i}">
      <button class="primary" type="submit">Проверить</button>
    </div>
    <div class="symbols" role="group" aria-label="Символы для ответа"></div>
    <div class="message" id="message-${i}" role="status"></div>`;
  const input = form.querySelector('input');
  const message = form.querySelector('.message');
  const hint = document.createElement('details');
  hint.hidden = true;
  hint.innerHTML = '<summary>Подсказка</summary><p></p>';
  if (practice && !problem.final) form.append(hint);
  function feedback(result) {
    hint.hidden = true;
    hint.open = false;
    form.dataset.state = result;
    input.setAttribute('aria-invalid', String(Boolean(result && result !== 'correct')));
    if (practice) {
      message.textContent = messages[result] || '';
      if (problem.roots) {
        if (result === 'pole') message.textContent = 'Исключите нули исходного знаменателя.';
        if (result === 'isolated') message.textContent = 'Проверьте, не потеряли ли вы отдельную точку.';
        if (result === 'right') message.textContent = 'Проверьте знак справа от последней точки.';
        if (result === 'parity') message.textContent = 'При чётной кратности знак по обе стороны одинаков.';
        if (result === 'boundary') message.textContent = problem.poles
          ? 'Проверьте, какие нули числителя входят в ответ.' : 'Проверьте, какие нули входят в ответ.';
        if (result === 'wrong') message.textContent = 'Проверьте знак на каждом промежутке пробным числом.';
      } else if (!problem.final) {
        const d = problem.b**2 - 4*problem.a*problem.c;
        if (result === 'boundary') {
          message.textContent = d === 0 ? 'Проверь точку касания. Подходит ли она?' :
            'Проверь границы. Допускает ли знак равенство нулю?';
        }
        if (result === 'wrong') {
          const side = ['<','≤'].includes(problem.op) ? 'ниже' : 'выше';
          message.textContent = d < 0 ? 'Проверь направление ветвей и положение графика относительно оси Ox.' :
            d === 0 ? 'Проверь знак функции по обе стороны от точки касания.' :
            `Проверь корни. Где график ${side} оси Ox?`;
        }
      } else if (['wrong','boundary'].includes(result)) {
        message.textContent = 'Пока неверно.';
      }
      form.dispatchEvent(new Event('checked', {bubbles:true}));
      return;
    }
    if (result === 'correct') solved.add(i);
    else solved.delete(i);
    const tangent = problem.a && problem.b**2 === 4*problem.a*problem.c;
    if (result === 'boundary' && tangent) {
      message.textContent = 'Парабола касается оси Ox. Подходит ли точка касания при знаке ' + problem.op + '?';
    } else if (result === 'wrong') {
      message.textContent = i < 2
        ? 'Передвигай точку между нулями и за крайними нулями. Где график ' +
          (problem.op === '>' ? 'выше оси Ox?' : 'ниже оси Ox или на ней?')
        : notes[i-2].hint;
    } else {
      message.textContent = messages[result] || '';
    }
    $('#finished').hidden = solved.size !== exercises.length;
  }
  input.addEventListener('input', () => {
    if (form.dataset.state) feedback('');
  });
  for (const key of ['(',')','[',']',';','−','/','∞','∪','ℝ','∅',...(problem.roots ? ['{','}'] : [])]) {
    const button = document.createElement('button');
    button.type = 'button';
    if (key === '/') {
      button.innerHTML = frac('□','□');
      button.setAttribute('aria-label','Дробная черта');
    } else button.textContent = key;
    button.addEventListener('mousedown', event => event.preventDefault());
    button.onclick = () => {
      input.focus({preventScroll:true});
      input.setRangeText(key, input.selectionStart, input.selectionEnd, 'end');
      input.dispatchEvent(new Event('input'));
    };
    form.querySelector('.symbols').append(button);
  }
  form.onsubmit = event => {
    event.preventDefault();
    const result = diagnose(problem,input.value,true);
    feedback(result);
    if (result !== 'correct' && message.textContent && !problem.final && practice) {
      hint.querySelector('p').textContent = message.textContent;
      hint.hidden = false;
    }
    message.textContent = result === 'correct' ? 'Верно' : 'Пока неверно';
  };
  return form;
}

for (let i=0; i<2; i++) $('#warmup').append(question(exercises[i],i));

const display = x => String(x).replace('-', '−').replace('.', ',');
const value = x => roots.reduce((p,r) => p*(x-r),1);
const X = x => 334 + 42*x;
const Y = x => 150 - 82*Math.atan(value(x)/12);

function graph() {
  const points = Array.from({length:221}, (_,i) => {
    const x = -7.5 + i/20;
    return X(x) + ',' + Y(x);
  });
  $('#curve').innerHTML = `
    <svg viewBox="0 0 500 300" role="img" aria-label="График определён на всей числовой прямой. Пересекает ось x при −5, −2 и 1. Слева кривая уходит вниз, справа вверх.">
      <defs>
        <pattern id="grid" width="42" height="25" x="40" y="0" patternUnits="userSpaceOnUse">
          <path d="M42 0H0V25" fill="none" stroke="#d8dbef"/>
        </pattern>
        <marker id="arrow" markerUnits="userSpaceOnUse" markerWidth="17" markerHeight="16" refX="12" refY="8" orient="auto-start-reverse">
          <path d="M1 1L16 8 1 15 4 8Z" fill="var(--blue)"/>
        </marker>
      </defs>
      <rect width="500" height="300" fill="url(#grid)"/>
      <path class="axis" d="M12 150H488m-8-5 8 5-8 5M334 288V12m-5 8 5-8 5 8"/>
      <text x="482" y="176">x</text><text x="352" y="22">y</text><text x="320" y="176">0</text>
      <polyline class="curve" marker-start="url(#arrow)" marker-end="url(#arrow)" points="${points.join(' ')}"/>
      <g class="ends"><text x="410" y="24">x → +∞</text><text x="95" y="287">x → −∞</text></g>
      ${roots.map(r => `<circle class="zero" cx="${X(r)}" cy="150" r="5"/>
        <text x="${X(r)+(r===-2 ? -10 : 10)}" y="178">${display(r)}</text>`).join('')}
      <path id="guide"/>
      <circle id="point" r="8"/>
    </svg>`;
  const probe = $('#probe');
  function move() {
    const x = Number(probe.value);
    $('#point').setAttribute('cx',X(x));
    $('#point').setAttribute('cy',Y(x));
    $('#guide').setAttribute('d',`M${X(x)} 150V${Y(x)}`);
    const sign = value(x) > 0 ? '>' : value(x) < 0 ? '<' : '=';
    $('#reading').textContent = 'f(' + display(x) + ') ' + sign + ' 0';
  }
  probe.oninput = move;
  move();
}
graph();

// d is the sign of the discriminant. Each diagram has its own vertical scale.
function rootLabel(label,x,y) {
  if (typeof label === 'string') return `<text x="${x}" y="${y}">${label}</text>`;
  return `<g class="root-fraction" transform="translate(${x} ${y-10})">
    ${label.negative ? '<text x="-14" y="5">−</text>' : ''}
    <text y="-3">${label.top ?? 1}</text><path d="M-7 0H7" stroke="currentColor"/>
    <text y="15">${label.bottom}</text></g>`;
}

function sketch(a,d,labels = d > 0 ? ['x₁','x₂'] : ['x₀'], selection, index) {
  const sign = a > 0 ? '+' : '−';
  const vertex = 76 + 32*a*d;
  const end = 76 - 64*a;
  const radius = 52*Math.sqrt(2+d);
  const xs = d > 0 ? [78,182] : d === 0 ? [130] : [];
  const description = d > 0
    ? 'Между корнями знак ' + (a > 0 ? 'минус' : 'плюс') + ', снаружи противоположный.'
    : d === 0 ? 'Парабола касается оси. Знак по обе стороны одинаковый.'
    : 'Вся парабола ' + (a > 0 ? 'выше' : 'ниже') + ' оси.';
  const path = `M${130-radius} ${end} Q130 ${2*vertex-end} ${130+radius} ${end}`;
  // Horizontal slices in sketch coordinates. Extend rays to the edges of the axis.
  const ranges = {outside:[[10,78],[182,239]], inside:[[78,182]], all:[[10,239]]};
  const intervals = ranges[selection] || [];
  const offsets = selection === 'inside' ? [-25,25] : [-radius*0.86,radius*0.86];
  const projection = offsets.map(dx => {
    const y = vertex - 32*a*(dx/52)**2;
    return `M${130+dx} ${y}V76`;
  }).join(' ');
  const overlay = intervals.length ? `
    <defs><clipPath id="part-${index}">
      ${intervals.map(([l,r]) => `<rect x="${l}" width="${r-l}" height="152"/>`).join('')}
    </clipPath></defs>
    <g class="selection">
      <path d="${path}" clip-path="url(#part-${index})"/>
      ${intervals.map(([l,r]) => `<path class="interval" d="M${l} 76H${r}"/>`).join('')}
      <path class="projection" d="${projection}"/>
    </g>` : '';
  return `<svg class="sketch" viewBox="0 0 260 152" role="img"
    aria-label="Ветви ${a > 0 ? 'вверх' : 'вниз'}. ${description}">
    <path class="axis" d="M8 76H250m-8-5 8 5-8 5"/>
    <text class="axis-name" x="244" y="99">x</text>
    <path class="curve" d="${path}"/>
    ${overlay}
    ${xs.map((x,i) => `<circle class="zero" cx="${x}" cy="76" r="4.8"/>
      ${rootLabel(labels[i], d > 0 ? x+(i ? 10 : -10) : x, 82+24*a)}`).join('')}
    <g class="signs">
      <text x="29" y="${84-22*a}">${sign}</text>
      <text x="222" y="${84-22*a}">${sign}</text>
      ${d > 0 ? `<text x="130" y="${84+16*a}">${a > 0 ? '−' : '+'}</text>` : ''}
    </g>
  </svg>`;
}

$('#cases').innerHTML = [1,-1].map(a => `
  <tr><th scope="row">a ${a > 0 ? '&gt;' : '&lt;'} 0</th>
    ${[1,0,-1].map(d => `<td>${sketch(a,d)}</td>`).join('')}
  </tr>`).join('');

function setupTable() {
  const cells = [...document.querySelectorAll('#cases td')];
  const next = $('#case-next');
  const back = $('#case-back');
  const reset = $('#case-reset');
  let shown = 0;
  function reveal(count) {
    shown = count;
    cells.forEach((cell, index) => {
      cell.classList.toggle('revealed', index < shown);
      cell.classList.toggle('upcoming', index === shown);
    });
    const target = cells[shown];
    let status = 'Открыто ' + shown + ' из ' + cells.length;
    if (target) {
      const row = target.parentElement.cells[0].textContent;
      const column = target.closest('table').tHead.rows[0].cells[target.cellIndex].textContent;
      status += '. Далее ' + row + ', ' + column;
    }
    $('#case-count').textContent = status;
    back.disabled = reset.disabled = shown === 0;
    next.disabled = shown === cells.length;
  }
  next.onclick = () => reveal(shown + 1);
  back.onclick = () => reveal(shown - 1);
  reset.onclick = () => reveal(0);
  reveal(0);
}
setupTable();

function frac(top,bottom) {
  return `<math><mfrac><mrow><mtext>${top}</mtext></mrow><mrow><mtext>${bottom}</mtext></mrow></mfrac></math>`;
}

const notes = [
  {
    polynomial:'2x² − x − 1', a:'2', d:1,
    discriminant:'D = (−1)² − 4 · 2 · (−1) = 9 > 0',
    zeros:`x₁ = ${frac('1 − 3','4')} = −${frac('1','2')}<br>x₂ = ${frac('1 + 3','4')} = 1`,
    labels:[{bottom:2, negative:true},'1'], selection:'outside',
    guide:'Спроецируй обе части графика выше оси на Ox. Нули исключи.',
    hint:'Проверь знак при x = 0 и при x = 2. Где график выше оси Ox?'
  },
  {
    polynomial:'−9x² + 6x − 1', a:'−9', d:0,
    equivalent:'9x² − 6x + 1 = 0',
    discriminant:'D = (−6)² − 4 · 9 · 1 = 0',
    zeros:`x₀ = ${frac('6','2 · 9')} = ${frac('1','3')}`, labels:[{bottom:3}], selection:'all',
    guide:'По обе стороны от точки касания график ниже оси. Саму точку исключи.',
    hint:'У исходной параболы ветви направлены вниз. Сравни знак функции слева и справа от точки касания.'
  },
  {
    polynomial:'3x² − x + 1', a:'3', d:-1,
    discriminant:'D = (−1)² − 4 · 3 · 1 = −11 < 0',
    zeros:'Действительных корней нет.', selection:'none',
    guide:'Вся парабола выше оси. Участков ниже оси нет.',
    hint:'Подставь x = 0. Может ли функция сменить знак, если её график не пересекает ось Ox?'
  },
  {
    polynomial:'0,2x² + 2x + 5', a:'0,2', d:0,
    discriminant:'D = 2² − 4 · 0,2 · 5 = 0',
    zeros:`x₀ = ${frac('−2','2 · 0,2')} = −5`, labels:['−5'], selection:'point',
    guide:'Ниже оси точек нет. При знаке ≤ подходит сама точка касания.',
    hint:'Сравни значение в вершине со значениями по обе стороны от неё. Для одной точки можно ввести число.'
  },
  {
    polynomial:'x² − 5x + 6', a:'1', d:1,
    discriminant:'D = (−5)² − 4 · 1 · 6 = 1 > 0',
    zeros:`x₁ = ${frac('5 − 1','2')} = 2<br>x₂ = ${frac('5 + 1','2')} = 3`,
    labels:['2','3'], selection:'inside',
    guide:'Спроецируй на Ox дугу ниже оси. Включи оба нуля.',
    hint:'Сравни знаки при x = 0 и x = 2,5. Где парабола ниже оси?'
  },
  {
    polynomial:'x² + 2x + 5', a:'1', d:-1,
    discriminant:'D = 2² − 4 · 1 · 5 = −16 < 0',
    zeros:'Действительных корней нет.', selection:'all',
    guide:'Вся парабола выше оси. Её проекция занимает всю числовую прямую.',
    hint:'При x = 0 значение равно 5. Может ли оно стать отрицательным или нулевым при D < 0?'
  }
];

function example(note,index) {
  const problem = exercises[index+2];
  const a = Math.sign(problem.a);
  const math = line => `<div class="math">${line}</div>`;
  const steps = [
    ['Введём функцию', math('y = ' + note.polynomial)],
    ['Опишем график', `
      ${math(`a = ${note.a} ${a > 0 ? '> 0' : '< 0'}`)}
      <p>График – парабола, ветви направлены ${a > 0 ? 'вверх ↑' : 'вниз ↓'}.</p>`],
    ['Найдём нули функции', `
      ${math(note.polynomial + ' = 0')}
      ${note.equivalent ? `<p>Умножим обе части уравнения на −1.</p>${math(note.equivalent)}` : ''}
      ${math(note.discriminant)}
      ${note.d < 0 ? `<p>${note.zeros}</p>` : math(note.zeros)}`],
    ['Схематичное изображение параболы', `<p>Отметим знаки функции. Ищем значения x, при которых ${
      problem.op === '>' ? 'график выше оси Ox.' : problem.op === '<' ? 'график ниже оси Ox.' :
      'график ниже оси Ox или на ней.'}</p>`],
    ['Выберем решения на оси Ox', `<p>${note.guide} Запиши ответ самостоятельно.</p>`]
  ];

  const card = document.createElement('article');
  card.className = 'panel example';
  card.innerHTML = `
    <h3 id="title-${index}">Пример ${index+1}. <strong>${problem.label}</strong></h3>
    <div class="working">
      <ol aria-live="polite" id="steps-${index}">
        ${steps.map(([title,body],i) => `
          <li ${i ? 'hidden' : ''}>
            <span class="step-index">${i+1})</span>
            <div><b>${title}</b>${body}</div>
          </li>`).join('')}
      </ol>
      <div class="drawing${problem.op === '≤' ? '' : ' strict'}" hidden>${sketch(a,note.d,note.labels,note.selection,index)}</div>
    </div>
    <div class="step-controls">
      <button type="button" class="previous" aria-controls="steps-${index}">Назад</button>
      <span></span>
      <button type="button" class="advance" aria-controls="steps-${index}">Следующий пункт →</button>
    </div>`;
  const form = question(problem,index+2);
  form.setAttribute('aria-labelledby','title-'+index);
  card.append(form);
  $('#practice').append(card);
  const items = card.querySelectorAll('li');
  const previous = card.querySelector('.previous');
  const advance = card.querySelector('.advance');
  let visible = 1;
  function show(n) {
    visible = n;
    items.forEach((item,i) => item.hidden = i >= n);
    const drawing = card.querySelector('.drawing');
    drawing.hidden = n < 4;
    drawing.classList.toggle('selected', n === steps.length);
    previous.disabled = n === 1;
    advance.disabled = n === steps.length;
    card.querySelector('.step-controls span').textContent = n + ' из ' + steps.length;
  }
  previous.onclick = () => show(visible-1);
  advance.onclick = () => show(visible+1);
  show(1);
  return expanded => show(expanded ? steps.length : 1);
}

const examples = notes.map(example);
const all = $('#all-steps');
all.onclick = () => {
  const expanded = !$('#practice li[hidden]');
  examples.forEach(toggle => toggle(!expanded));
  updateToggle();
};
function updateToggle() {
  all.textContent = $('#practice li[hidden]') ? 'Показать все пункты' : 'Свернуть пункты';
}
$('#practice').addEventListener('click', event => {
  if (event.target.closest('.step-controls')) updateToggle();
});

setupSecondLesson({question, sketch, frac});
export const lessons = [$('#first-lesson'), $('#second-lesson'), ...buildLessons(question, frac, sketch)];
const links = [...document.querySelectorAll('.toolbar a')];
export function selectLesson() {
  const index = Math.max(0, links.findIndex(link => link.hash === location.hash));
  lessons.forEach((lesson,i) => {
    lesson.hidden = i !== index;
    if (i === index) links[i].setAttribute('aria-current','page');
    else links[i]?.removeAttribute('aria-current');
  });
  document.title = 'Решение квадратных неравенств – Урок ' + (index+1) + ' – Аксиома';
  $('footer a:last-child').href = links[index].hash;
  if (index || location.hash === '#top') window.scrollTo(0,0);
}
for (const link of [...links, $('footer a:last-child')]) {
  link.addEventListener('click', () => {
    if (link.hash === location.hash) window.scrollTo(0,0);
  });
}
selectLesson();
