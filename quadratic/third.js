// Each step is revealed by the teacher. Only the current diagram is visible.
function stages(items) {
  return `<div class="q-steps">${items.map(([name,body],i)=>`<div ${i?'hidden':''} data-step>
    <div class="q-caption">${name}</div>${body}</div>`).join('')}
    <div class="switches"><button type="button" disabled>Шаг назад</button>
    <span aria-live="polite">1 из ${items.length}</span><button type="button" class="primary">Следующий шаг</button></div></div>`;
}

function compare(simple,step) {
  // Quadratic Bézier control points give y=x² or y=−x²/2+3x/2+9 exactly.
  const [curve,line,left,right,y1,y2,axis,l,r] = simple
    ? ['M50 10Q200 370 350 10','M32 110H368',100,300,110,110,190,'−2','2']
    : ['M32 254Q200 -106 368 110','M32 214L368 22',60,312,198,54,110,'−5','4'];
  const arc = simple ? 'M100 110Q200 270 300 110' : 'M60 198Q186 -36 312 54';
  return `<figure><figcaption><b>${simple?'y = x²':'Парабола'}</b> и <strong>${simple?'y = 4':'прямая'}</strong></figcaption>
    <svg viewBox="0 0 400 270" role="img" aria-label="Графики функций${step?', пересечения при x = '+l+' и x = '+r:''}">
    <path class="axis" d="M12 ${axis}H387l-8 -5m8 5-8 5 M200 256V9l-5 8m5-8 5 8"/>
    <text x="378" y="${axis+23}">x</text><text x="175" y="21">y</text><text x="215" y="${axis+32}">0</text>
    <path stroke="#475569" stroke-width="3" d="${line}"/><path class="curve" d="${curve}"/>
    ${step===2?`<path d="${arc}" fill="none" stroke="#00765c" stroke-width="6"/>
      <path d="M${left} ${axis}H${right}" stroke="#c24b06" stroke-width="6"/>`:''}
    ${step?[[left,y1,l],[right,y2,r]].map(([x,y,n])=>`<path stroke="#535875" stroke-dasharray="4 3" d="M${x} ${axis}V${y}"/>
      <circle cx="${x}" cy="${y}" r="5"/><text text-anchor="middle" x="${x}" y="${axis+(y>axis?-12:26)}">${n}</text>
      ${step===2?`<circle cx="${x}" cy="${axis}" r="5" stroke="#c24b06" stroke-width="3" fill="white"/>`:''}`).join(''):''}
    </svg></figure>`;
}

function integers(a,b) {
  const x = n => 34+352*(n-Math.floor(a))/(Math.ceil(b)-Math.floor(a));
  return `<svg viewBox="0 0 420 86" role="img" aria-label="Целые точки внутри открытого промежутка">
    <path class="axis" d="M8 32H410l-8 -5m8 5-8 5"/>
    <path stroke="#c24b06" stroke-width="5" d="M${x(a)} 32H${x(b)}"/>
    ${[a,b].map(n=>`<circle cx="${x(n)}" cy="32" r="5" fill="white" stroke="#c24b06" stroke-width="2"/>`).join('')}
    ${Array.from({length:Math.ceil(b)-Math.floor(a)+1},(_,i)=>i+Math.floor(a)).map(n=>`<text x="${x(n)}" y="65" text-anchor="middle">${String(n).replace('-','−')}</text>
      ${n>a&&n<b?`<circle cx="${x(n)}" cy="32" r="5" fill="#c24b06"/>`:''}`).join('')}</svg>`;
}

export function thirdLesson({section,panel,answer,sketch,frac,root}) {
  let id = 0;
  const graph = (labels,range='inside',strict=true,a=1) =>
    `<div class="selected ${strict?'strict':''}">${sketch(a,labels.length-1,labels,range,'third-'+(++id))}</div>`;
  const pair = (a,b) => `<div class="pair"><div>${a}</div><div>${b}</div></div>`;
  const block = (title,content) => section(title,panel(content));
  const t = frac(1,3);
  const items = rows => '<ol class="q-items">'+rows.map(row=>`<li>${row}</li>`).join('')+'</ol>';
  return block('Разминка',
    answer('Раскрой скобки в −(x + 2)²','−x² − 4x − 4')+
    answer('Найди нули функции y = 3x² − 12x','3x(x − 4) = 0, поэтому x = 0 или x = 4.')+
    answer('Реши −2x > 6','x < −3')+
    answer('Реши x² − 9 ≤ 0',graph(['−3','3'],'inside',false)+'[−3; 3]')+
    answer('Назови целые числа из (−2; 3]','−1, 0, 1, 2, 3')) +
  block('Проверяем домашнюю работу',
    answer('Сверить ответы к № 405 и 407',`<table class="q-key"><thead><tr><th>Номер</th><th>Ответ</th></tr></thead><tbody>${[
      ['405 (1)','(−∞; −3) ∪ (−1; +∞)'],['405 (4)',`[−1; −${frac(2,3)}]`],['405 (5)','(−∞; 0) ∪ (5; +∞)'],
      ['405 (7)','ℝ'],['405 (9)','{3}'],['405 (11)','∅'],['407 (2)',`(−${root(3)}; ${root(3)})`],['407 (3)','[0; 4]']
    ].map(([n,v])=>`<tr><th>${n}</th><td>${v}</td></tr>`).join('')}</tbody></table>`))+
  block('Как решить второе неравенство?',pair('x² − 5x + 6 < 0','x(x − 5) < −6'))+
  block('№ 406 (1, 2, 3)',items(['x² ≤ 49','x² > 5','7x² ≤ 4x']))+
  block('№ 408 (1, 2, 3)',items([
    'x(x + 5) − 2 < 4x',
    '11 − (x + 1)² ≤ x',
    '(2x + 1)² − (x + 1)(x − 7) ≤ 5'
  ]))+
  section('Самопроверка','<div class="pair q-practice"></div>')+
  block('Сравниваем значения функций',
    stages([['Где парабола ниже прямой?',compare(true,0)],
      ['Что означают точки пересечения?',compare(true,1)+'x² = 4 при x = −2 и x = 2.'],
      ['Сравни значения при одном и том же x',compare(true,2)+'x² < 4 при −2 < x < 2.']])+
    answer('Как записать сравнение?', 'Выше: f(x) > g(x). Ниже: f(x) < g(x). В точке пересечения f(x) = g(x).<p>f(x) > g(x) ⇔ f(x) − g(x) > 0</p>'))+
  block('№ 412',
    `При каких значениях аргумента значения функции <span class="q-formula">y = −${frac(1,2)}x² + ${frac(3,2)}x + 9</span> больше соответствующих значений функции <span class="q-formula">y = 2x − 1</span>?`+
    answer('Показать графики',stages([
      ['Графики функций',compare(false,0)],
      ['Точки пересечения',compare(false,1)],
      ['Ответ: (−5; 4)',compare(false,2)],
      ['−x² − x + 20 > 0',pair(compare(false,2),graph(['−5','4'],'inside',true,-1))]
    ])))+
  block('№ 414 (2)', 'Перечисли целые решения x² − 10 < 0.'+
    answer('Между какими целыми числами лежит корень?',`9 < 10 < 16, поэтому 3 < ${root(10)} < 4.`)+
    answer('Отметить целые решения',`−${root(10)} < x < ${root(10)}`+integers(-Math.sqrt(10),Math.sqrt(10))+'Ответ: −3, −2, −1, 0, 1, 2, 3.'))+
  block('Дополнительная практика',answer('Открыть задания',
    '<div class="q-extra"></div>'+
    answer(`№ 410 (1) Когда −3x² + 6x + 1 > −${frac(4,3)}?`,
      `−9x² + 18x + 3 > −4 ⇔ 9x² − 18x − 7 < 0<p>Ответ: (−${t}; ${frac(7,3)})</p>`)+
    answer('№ 415 (2) Сколько целых решений у 4x² − 15x − 4 < 0?',
      `−${frac(1,4)} < x < 4`+integers(-0.25,4)+'Подходят 0, 1, 2, 3. Всего 4. Почему 0 входит, а 4 нет?')+
    answer('№ 416 (1) Найди наименьшее целое решение 42 − x² − x > 0',
      '−7 < x < 6'+integers(-7,6)+'Наименьшее целое решение: −6.'+
      answer('А наибольшее? Сколько их всего?','Наибольшее: 5. Всего 12.'))+
    answer('Есть ли наименьшее целое решение у x² − 9 > 0?', '(−∞; −3) ∪ (3; +∞). Для любого целого x < −3 подходит и x − 1. Наименьшего нет.')))+
  section('Итоговая проверка','<p>Реши (x − 1)² ≤ 2x + 1 и найди количество целых решений.</p><div class="pair q-final"></div>');
}

export function bindThird(lesson,question) {
  lesson.classList.add('q-third');
  for (const box of lesson.querySelectorAll('.q-steps')) {
    const slides = box.querySelectorAll('[data-step]');
    const [prev,next] = box.querySelectorAll('button');
    let index = 0;
    function show(i) {
      slides[index].hidden = true;
      slides[i].hidden = false;
      index = i;
      prev.disabled = i === 0;
      next.textContent = i === slides.length-1 ? 'Сначала' : 'Следующий шаг';
      box.querySelector('[aria-live]').textContent = `${i+1} из ${slides.length}`;
    }
    prev.onclick = () => show(index-1);
    next.onclick = () => show((index+1)%slides.length);
  }
  [
    ['x(x + 3) − 4 < 3x',0,-4,'<','x² − 4 < 0'],
    ['10 − (x − 1)² ≤ 2x',0,9,'≤','−x² + 9 ≤ 0'],
    ['(x + 2)² ≥ 2x + 12',2,-8,'≥','x² + 2x − 8 ≥ 0']
  ].forEach(([label,b,c,op,hint],i)=>{
    const form = question({a:i===1?-1:1,b,c,op,label,number:i+1},'3-'+(i+1),true);
    form.insertAdjacentHTML('beforeend',`<details><summary>Проверить преобразование</summary>${hint}</details>`);
    lesson.querySelector(i===2?'.q-extra':'.q-practice').append(form);
  });
  const count = document.createElement('form');
  count.className = 'exercise panel';
  count.innerHTML = `<label for="q-count"><span class="number">2</span>Количество целых решений</label>
    <div class="entry"><input id="q-count" inputmode="numeric" autocomplete="off" placeholder="Введи число">
    <button class="primary">Проверить</button></div><div class="message" role="status"></div>`;
  const input = count.querySelector('input'), msg = count.querySelector('.message');
  input.oninput = () => {count.dataset.state = ''; msg.textContent = ''; input.removeAttribute('aria-invalid');};
  count.onsubmit = event => {
    event.preventDefault();
    const s = input.value.trim();
    const valid = /^[0-9]+$/.test(s);
    const ok = valid && Number(s) === 5;
    count.dataset.state = ok?'correct':'wrong';
    msg.textContent = ok ? 'Верно' : 'Пока неверно';
    input.setAttribute('aria-invalid',String(!ok));
  };
  lesson.querySelector('.q-final').append(question({a:1,b:-4,c:0,op:'≤',label:'Множество решений',number:1,final:true},'3-final',true),count);
}
