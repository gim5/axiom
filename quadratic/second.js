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
  ['№ 403','−x² + 2x − 2',-1,-1,[],['ℝ','ℝ','∅','∅']]
];

function graphReader(sketch) {
  let current = 0, sign = 0;
  function refresh() {
    const [,formula,a,d,labels,answers] = plots[current];
    $('plot').innerHTML = sketch(a,d,labels);
    const svg = $('plot').querySelector('svg');
    svg.querySelector('.signs').remove();
    svg.setAttribute('aria-label',`Ветви ${a > 0 ? 'вверх' : 'вниз'}. ` +
      (labels.length ? 'Нули функции ' + labels.join(' и ') : 'Нет общих точек с осью Ox.'));
    $('function-name').textContent = formula + ' ' + signs[sign] + ' 0';
    $('graph-answer').replaceChildren(reveal('Ответ', answers[sign]));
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
  graphReader(sketch);
  rows('two-roots',[
    ['1) x² + 6x − 7 < 0','(−7; 1)'],
    ['3) −x² − 6x − 5 > 0','(−5; −1)'],
    ['5) 3x² − 7x + 4 ≤ 0',`[1; ${frac(4,3)}]`],
    ['7) 4x² − 12x ≤ 0','[0; 3]']
  ]);
  rows('special',[
    ['9) x² − 12x + 36 > 0','(−∞; 6) ∪ (6; +∞)'],
    ['12) 49x² − 14x + 1 ≤ 0',`{${frac(1,7)}}`],
    ['13) 2x² − x + 3 > 0','ℝ'],
    ['15) −4x² + 5x − 7 > 0','∅']
  ]);
  rows("extra",[
    ["6) 2x² + 3x + 1 > 0",`(−∞; −1) ∪ (−${frac(1,2)}; +∞)`],
    ["8) 4x² − 9 > 0",`(−∞; −${frac(3,2)}) ∪ (${frac(3,2)}; +∞)`]
  ]);
  const practice = [
    [2,1,-2,-48,'≥','x² − 2x − 48 ≥ 0'],
    [4,-1,4,-3,'<','−x² + 4x − 3 < 0'],
    [10,4,-12,9,'≥','4x² − 12x + 9 ≥ 0'],
    [14,3,-4,5,'≤','3x² − 4x + 5 ≤ 0']
  ];
  for (const [number,a,b,c,op,label] of practice) {
    $('training').append(question({number,a,b,c,op,label},'second-'+number,true));
  }
  rows('mistakes',[
    ['При D < 0 решений нет.','x² + 1 > 0 при любом x.'],
    ['В строгом неравенстве нули функции входят в ответ.','При x = 2 неравенство x² − 4 > 0 неверно.'],
    ['Дискриминант нужно вычислять всегда.','x² − 9 = (x − 3)(x + 3).']
  ]);
}
