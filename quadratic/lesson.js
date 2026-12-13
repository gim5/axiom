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
  syntax: 'Проверь запись. Между границами поставь ; и не забудь скобки.',
  wrong: 'Пока неверно. Проверь знаки на промежутках и их границы.',
  correct: 'Верно!'
};

function question(problem, i) {
  const form = document.createElement('form');
  form.className = 'panel exercise';
  form.innerHTML = `
    <label for="answer-${i}"><span class="number">${i+1}</span><span class="expression">${problem.label}</span></label>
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
  $(i < 2 ? '#warmup' : '#practice').append(form);
}
exercises.forEach(question);

const display = x => String(x).replace('-', '−').replace('.', ',');
const value = x => roots.reduce((p,r) => p*(x-r),1)/5;
const X = x => 330 + 50*x;
const Y = x => 150 - 20*value(x);
function graph() {
  const points = Array.from({length:201}, (_,i) => {
    const x = -6 + i/25;
    return X(x) + ',' + Y(x);
  });
  $('#curve').innerHTML = `
    <svg viewBox="0 0 460 300" role="img" aria-label="График функции пересекает ось x при −5, −2 и 1. Слева кривая уходит вниз, справа вверх.">
      <defs><pattern id="grid" width="50" height="25" x="30" y="0" patternUnits="userSpaceOnUse">
        <path d="M50 0H0V25" fill="none" stroke="#d8dbef"/></pattern></defs>
      <rect width="460" height="300" fill="url(#grid)"/>
      <path class="axis" d="M12 150H448m-8-5 8 5-8 5M330 288V12m-5 8 5-8 5 8"/>
      <text x="445" y="176">x</text><text x="347" y="22">y</text><text x="316" y="174">0</text>
      <polyline class="curve" points="${points.join(' ')}"/>
      ${roots.map(r => `<circle class="zero" cx="${X(r)}" cy="150" r="5"/>
        <text x="${X(r)}" y="178">${display(r)}</text>`).join('')}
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

function model() {
  const a = Number($('input[name=a]:checked').value);
  const d = Number($('input[name=d]:checked').value);
  const middle = 135 + a*d*48;
  const direction = a > 0 ? 'вверх' : 'вниз';
  const position = a > 0 ? 'выше' : 'ниже';
  const sign = a > 0 ? '+' : '−';
  const opposite = a > 0 ? '−' : '+';
  const zeros = d > 0 ? [150,310] : d === 0 ? [230] : [];
  const labels = d > 0 ? ['x₁','x₂'] : ['x₀'];
  const extent = Math.sqrt((middle-135+a*111)*a/48)*80;
  const end = 135-a*111;
  $('#model').innerHTML = `
    <svg viewBox="0 0 460 270" role="img" aria-label="Парабола, ветви ${direction}" aria-describedby="explain">
      <path class="axis" d="M15 135H444m-9-5 9 5-9 5"/>
      <text x="440" y="163">x</text>
      <path class="curve" d="M${230-extent} ${end} Q230 ${2*middle-end} ${230+extent} ${end}"/>
      ${zeros.map((x,i) => `<circle class="zero" cx="${x}" cy="135" r="5"/>
        <text x="${x}" y="${135+26*a}">${labels[i]}</text>`).join('')}
      <g class="signs">
        <text x="60" y="${142-31*a}">${sign}</text>
        <text x="400" y="${142-31*a}">${sign}</text>
        ${d > 0 ? `<text x="230" y="${142+24*a}">${opposite}</text>` : ''}
      </g>
    </svg>`;
  $('#explain').textContent = d > 0
    ? 'Два пересечения. Между корнями знак функции противоположен знаку a, за корнями совпадает с ним.'
    : d === 0 ? 'Одна точка касания. По обе стороны от неё знак функции совпадает со знаком a.'
    : 'Пересечений нет. Вся парабола лежит ' + position + ' оси Ox.';
}
$('.lab').addEventListener('change',model);
model();
