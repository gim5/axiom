import {check} from './check.js';

const $ = selector => document.querySelector(selector);
const roots = [-5, -2, 1];
const exercises = [
  {roots, op:'>', label:'f(x) > 0'},
  {roots, op:'≤', label:'f(x) ≤ 0'},
  {a:2, b:-1, c:-1, op:'>', label:'2x² − x − 1 > 0'},
  {a:-9, b:6, c:-1, op:'<', label:'−9x² + 6x − 1 < 0'},
  {a:3, b:-1, c:1, op:'<', label:'3x² − x + 1 < 0'},
  // Multiply by five to keep the arithmetic exact.
  {a:1, b:10, c:25, op:'≤', label:'0,2x² + 2x + 5 ≤ 0'}
];
const solved = new Set();
const messages = {
  empty: 'Введи ответ перед проверкой.',
  syntax: 'Не удалось прочитать ответ. Проверь запись.',
  wrong: 'Пока неверно. Проверь знаки на промежутках и их границы.',
  correct: 'Верно!'
};

function question(problem, i) {
  const form = document.createElement('form');
  form.className = i < 2 ? 'panel exercise' : 'exercise';
  const label = i < 2
    ? '<span class="number">'+(i+1)+'</span><span class="expression">'+problem.label+'</span>'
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
  function feedback(result) {
    if (result === 'correct') solved.add(i);
    else solved.delete(i);
    form.dataset.state = result;
    input.setAttribute('aria-invalid', String(Boolean(result && result !== 'correct')));
    message.textContent = messages[result] || '';
    $('progress').value = solved.size;
    $('#count').textContent = 'Решено ' + solved.size + ' из ' + exercises.length;
    $('#finished').hidden = solved.size !== exercises.length;
  }
  input.addEventListener('input', () => {
    if (form.dataset.state) feedback('');
  });
  for (const key of ['(',')','[',']',';','−','/','∞','∪','ℝ','∅']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = key;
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
    feedback(check(problem,input.value));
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
function sketch(a,d,labels = d > 0 ? ['x₁','x₂'] : ['x₀']) {
  const sign = a > 0 ? '+' : '−';
  const vertex = 76 + 32*a*d;
  const end = 76 - 64*a;
  const radius = 52*Math.sqrt(2+d);
  const xs = d > 0 ? [78,182] : d === 0 ? [130] : [];
  const description = d > 0
    ? 'Между корнями знак ' + (a > 0 ? 'минус' : 'плюс') + ', снаружи противоположный.'
    : d === 0 ? 'Парабола касается оси. Знак по обе стороны одинаковый.'
    : 'Вся парабола ' + (a > 0 ? 'выше' : 'ниже') + ' оси.';
  return `<svg class="sketch" viewBox="0 0 260 152" role="img"
    aria-label="Ветви ${a > 0 ? 'вверх' : 'вниз'}. ${description}">
    <path class="axis" d="M8 76H250m-8-5 8 5-8 5"/>
    <text class="axis-name" x="244" y="99">x</text>
    <path class="curve" d="M${130-radius} ${end} Q130 ${2*vertex-end} ${130+radius} ${end}"/>
    ${xs.map((x,i) => `<circle class="zero" cx="${x}" cy="76" r="4.8"/>
      <text x="${d > 0 ? x+(i ? 10 : -10) : x}" y="${82+24*a}">${labels[i]}</text>`).join('')}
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
    discriminant:'D = (−1)² − 4 × 2 × (−1) = 9 > 0',
    zeros:`x₁ = ${frac('1 − 3','4')} = −${frac('1','2')}<br>x₂ = ${frac('1 + 3','4')} = 1`,
    labels:['−½','1']
  },
  {
    polynomial:'−9x² + 6x − 1', a:'−9', d:0,
    equivalent:'9x² − 6x + 1 = 0',
    discriminant:'D = (−6)² − 4 × 9 × 1 = 0',
    zeros:`x₀ = ${frac('6','2 × 9')} = ${frac('1','3')}`, labels:['⅓']
  },
  {
    polynomial:'3x² − x + 1', a:'3', d:-1,
    discriminant:'D = (−1)² − 4 × 3 × 1 = −11 < 0',
    zeros:'Действительных корней нет.'
  },
  {
    polynomial:'0,2x² + 2x + 5', a:'0,2', d:0,
    discriminant:'D = 2² − 4 × 0,2 × 5 = 0',
    zeros:`x₀ = ${frac('−2','2 × 0,2')} = −5`, labels:['−5']
  }
];

function example(note,index) {
  const problem = exercises[index+2];
  const a = Math.sign(problem.a);
  const steps = [
    ['Введём функцию', 'y = ' + note.polynomial],
    ['Определим направление ветвей', `a = ${note.a} ${a > 0 ? '> 0' : '< 0'}`,
      'График — парабола, ветви направлены ' + (a > 0 ? 'вверх ↑' : 'вниз ↓') + '.'],
    ['Найдём нули функции', note.polynomial + ' = 0',
      note.equivalent ? 'Умножим обе части уравнения на −1.' : '', note.equivalent],
    ['Вычислим дискриминант и определим корни', note.discriminant,
      note.d < 0 ? note.zeros : '', note.d < 0 ? '' : note.zeros],
    ['Сделаем эскиз параболы', '', 'Отметим знаки функции и выберем значения x, при которых ' +
      (problem.op === '>' ? 'график выше оси Ox.' : problem.op === '<' ? 'график ниже оси Ox.' :
      'график ниже оси Ox или на ней.')]
  ];

  const card = document.createElement('article');
  card.className = 'panel example';
  card.innerHTML = `
    <h3 id="title-${index}">Пример ${index+1}. <strong>${problem.label}</strong></h3>
    <div class="working">
      <ol aria-live="polite" id="steps-${index}">
        ${steps.map(([title,formula,text,extra],i) => `
          <li ${i ? 'hidden' : ''}>
            <span class="step-index">Шаг ${i+1}</span>
            <div><b>${title}</b>
              ${formula ? `<div class="math">${formula}</div>` : ''}
              ${text ? `<p>${text}</p>` : ''}
              ${extra ? `<div class="math">${extra}</div>` : ''}
            </div>
          </li>`).join('')}
      </ol>
      <div class="drawing${problem.op === '≤' ? '' : ' strict'}" hidden>${sketch(a,note.d,note.labels)}</div>
    </div>
    <div class="step-controls">
      <button type="button" class="previous" aria-controls="steps-${index}">Назад</button>
      <span></span>
      <button type="button" class="advance" aria-controls="steps-${index}">Следующий шаг →</button>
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
    card.querySelector('.drawing').hidden = n < steps.length;
    previous.disabled = n === 1;
    advance.disabled = n === steps.length;
    card.querySelector('.step-controls span').textContent = n + ' из ' + steps.length;
  }
  previous.onclick = () => show(visible-1);
  advance.onclick = () => show(visible+1);
  show(1);
  return show;
}

const examples = notes.map(example);
const all = $('#all-steps');
all.onclick = () => {
  const expanded = !$('#practice li[hidden]');
  examples.forEach(show => show(expanded ? 1 : 5));
  updateToggle();
};
function updateToggle() {
  all.textContent = $('#practice li[hidden]') ? 'Показать все шаги' : 'Свернуть шаги';
}
$('#practice').addEventListener('click', event => {
  if (event.target.closest('.step-controls')) updateToggle();
});
