const $ = id => document.getElementById(id);

function reveal(prompt, answer) {
  const box = document.createElement('details');
  box.innerHTML = `<summary>${prompt}</summary><div>${answer}</div>`;
  return box;
}

function rows(id, pairs) {
  for (const [prompt, answer] of pairs) $(id).append(reveal(prompt, answer));
}

function chooser(id, names, select) {
  const buttons = names.map((name,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      select(i);
    };
    $(id).append(button);
    return button;
  });
  buttons[0].click();
}

// Answers follow the four signs in the same order as exercises 400–403.
const signs = ['<','≤','>','≥'];
const plots = [
  ['Разминка','f(x)',1,1,['−2','3'],['(−2; 3)','[−2; 3]','(−∞; −2) ∪ (3; +∞)','(−∞; −2] ∪ [3; +∞)']],
  ['№ 400','x² + 4x − 5',1,1,['−5','1'],['(−5; 1)','[−5; 1]','(−∞; −5) ∪ (1; +∞)','(−∞; −5] ∪ [1; +∞)']],
  ['№ 401','−3x² − 6x',-1,1,['−2','0'],['(−∞; −2) ∪ (0; +∞)','(−∞; −2] ∪ [0; +∞)','(−2; 0)','[−2; 0]']],
  ['№ 402','x² − 4x + 4',1,0,['2'],['∅','{2}','(−∞; 2) ∪ (2; +∞)','ℝ']],
  ['№ 403','−x² + 2x − 2',-1,-1,[],['ℝ','ℝ','∅','∅']],
  ['А','−(x − 3)²',-1,0,['3'],['(−∞; 3) ∪ (3; +∞)','ℝ','∅','{3}']],
  ['Б','x² + 2x + 5',1,-1,[],['∅','∅','ℝ','ℝ']]
];

function graphReader(sketch) {
  let current = 0, sign = 0;
  function refresh() {
    const [,formula,a,d,labels,answers] = plots[current];
    const answer = reveal('Ответ', answers[sign]);
    $('graph-answer').replaceChildren(answer);
    $('function-name').textContent = formula + ' ' + signs[sign] + ' 0';
    const outside = (sign >= 2) === (a > 0);
    const range = d > 0 ? (outside ? 'outside' : 'inside') : (outside ? 'all' : 'none');
    const plot = $('plot');
    plot.innerHTML = sketch(a,d,labels,range,'reader');
    plot.querySelector('.signs').remove();
    plot.querySelector('svg').setAttribute('aria-label',`Ветви ${a > 0 ? 'вверх' : 'вниз'}. ` +
      (labels.length ? 'Нули функции ' + labels.join(' и ') : 'Нет общих точек с осью Ox.'));
    plot.className = '';
    answer.ontoggle = () => {
      if (!answer.isConnected) return;
      plot.classList.toggle('selected',answer.open);
      plot.classList.toggle('strict',answer.open && sign % 2 === 0);
    };
  }
  chooser('plots',plots.map(p => p[0]), i => { current = i; refresh(); });
  chooser('operators',signs, i => { sign = i; refresh(); });
}

export function setupSecondLesson({question, sketch, frac}) {
  rows('branches',[
    ['y = 3x² − 5x + 1','Вверх'],['y = 7 − 2x²','Вниз'],
    ['y = x − x²','Вниз'],['y = 1 + x²','Вверх']
  ]);
  rows('crossings',[['D = 16','2'],['D = 0','1'],['D = −7','0']]);
  rows('warm-sign',[
    ['a > 0, D < 0. Бывает ли f(x) < 0?', 'Нет'],
    ['a < 0, D < 0. Где график относительно оси Ox?', 'Ниже оси Ox'],
    ['a > 0, D = 0. Сколько решений у f(x) < 0?', 'Ни одного'],
    ['a < 0, D = 0. Возможно ли f(x) = 0?', 'Да']
  ]);
  graphReader(sketch);
  rows('two-roots',[
    ['1) x² + 6x − 7 < 0','(−7; 1)'],
    ['4) −x² + 4x − 3 < 0','(−∞; 1) ∪ (3; +∞)'],
    ['5) 3x² − 7x + 4 ≤ 0',`[1; ${frac(4,3)}]`],
    ['2) x² − 2x − 48 ≥ 0','(−∞; −6] ∪ [8; +∞)']
  ]);
  rows('special',[
    ['9) x² − 12x + 36 > 0','(−∞; 6) ∪ (6; +∞)'],
    ['12) 49x² − 14x + 1 ≤ 0',`{${frac(1,7)}}`],
    ['13) 2x² − x + 3 > 0','ℝ'],
    ['15) −4x² + 5x − 7 > 0','∅']
  ]);
  rows('extra',[
    ['Найди все целые решения неравенства 2x² − 7x − 4 < 0','0, 1, 2, 3'],
    ['Найди сумму целых решений неравенства x² − 3x − 10 ≤ 0','12'],
    ['(x − 3)(x + 5) > 2x + 1','(−∞; −4) ∪ (4; +∞)'],
    ['(x − 2)² ≤ x(x − 4) + 7','ℝ']
  ]);
  const practice = [
    [3,-1,-6,-5,'>','−x² − 6x − 5 > 0'],
    [6,2,3,1,'>','2x² + 3x + 1 > 0'],
    [7,4,-12,0,'≤','4x² − 12x ≤ 0'],
    [8,4,0,-9,'>','4x² − 9 > 0'],
    [10,4,-12,9,'≥','4x² − 12x + 9 ≥ 0'],
    [14,3,-4,5,'≤','3x² − 4x + 5 ≤ 0'],
    ['А',-1,-4,-4,'≥','−x² − 4x − 4 ≥ 0'],
    ['Б',-1,2,-5,'<','−x² + 2x − 5 < 0']
  ];
  const finalCheck = [
    [1,1,-5,6,'≥','x² − 5x + 6 ≥ 0'],
    [2,-1,6,-9,'≥','−x² + 6x − 9 ≥ 0'],
    [3,2,1,3,'<','2x² + x + 3 < 0']
  ];
  function mount(id, tasks, final) {
    for (const [number,a,b,c,op,label] of tasks) {
      $(id).append(question({number,a,b,c,op,label,final},(final ? 'final-' : 'second-')+number,true));
    }
  }
  mount('training',practice,false);
  mount('final-check',finalCheck,true);
  function updateScore() {
    const count = $('training').querySelectorAll('form[data-state="correct"]').length;
    $('score').textContent = `Выполнено ${count} из ${practice.length}`;
  }
  $('training').addEventListener('checked',updateScore);
  updateScore();
  rows('mistakes',[
    ['−x² + 5x − 6 > 0<br>Ответ ученика: (−∞; 2) ∪ (3; +∞)','Неверно. Ответ: (2; 3)'],
    ['x² − 8x + 16 > 0<br>Ответ ученика: ℝ','Неверно. Ответ: (−∞; 4) ∪ (4; +∞)'],
    ['x² − 25 ≤ 0<br>Ответ ученика: [−5; 5]','Верно'],
    ['x² + 2x + 5 > 0<br>Ответ ученика: ∅','Неверно. Ответ: ℝ']
  ]);
  options('reverse', ['(x + 2)(x − 5) ≥ 0','(x + 2)(x − 5) ≤ 0',
    '(x − 2)(x + 5) ≤ 0','(x + 2)(x − 5) < 0'],1);
  options('lines',[line(false,true),line(true,false),line(true,true),line(false,false)],2);
}

function options(id, choices, correct) {
  const box = $(id);
  const status = document.createElement('div');
  status.setAttribute('role','status');
  choices.forEach((choice,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span class="number">${i+1}</span>${choice}`;
    button.onclick = () => {
      for (const item of box.querySelectorAll('button')) item.removeAttribute('data-state');
      button.dataset.state = i === correct ? 'correct' : 'wrong';
      status.textContent = i === correct ? 'Верно!' : 'Пока неверно.';
    };
    box.append(button);
  });
  box.after(status);
}

function line(outside,closed) {
  const label = (outside ? 'Вне промежутка' : 'Между точками') +
    ' от −3 до 2, границы ' + (closed ? 'включены' : 'исключены');
  return `<svg viewBox="0 0 300 68" role="img" aria-label="${label}">
    <path d="M6 26H290l-8-5m8 5-8 5" fill="none" stroke="currentColor" stroke-width="2"/>
    <g stroke="var(--blue)" stroke-width="3" fill="${closed ? 'var(--blue)' : 'white'}">
      <path d="${outside ? 'M6 26H90M200 26H278' : 'M90 26H200'}" stroke-width="6"/>
      <circle cx="90" cy="26" r="6"/><circle cx="200" cy="26" r="6"/>
    </g>
    <g text-anchor="middle" fill="currentColor" font-size="21">
      <text x="90" y="56">−3</text><text x="200" y="56">2</text><text x="283" y="56">x</text>
    </g></svg>`;
}
