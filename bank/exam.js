import catalogData from './catalog.js';
import { load } from './load.js';
import { read, save, reset, valid, evaluate, normalize } from './study.js';
import { practiceMenu } from './rounds.js';
import { diagram } from './diagrams.js';

import { practical, practicalIndex, practicalExercise } from './practical.js?v=study1';

const main = document.querySelector('#main');
const arrow = '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';

const available = [practical, ...catalogData];
practical.count = practical.tasks.reduce((sum, item) => sum + item.count, 0);
practical.topics = practical.tasks.map(item => [item.title, item.id + '/1']);
let data = read();
let current;
let generation = 0;
const entries = () => Object.entries(data.items).filter(([id]) => valid(id));
const linkTo = id => '#/oge/' + id;

function taskCount(count) {
  const word = new Intl.PluralRules('ru').select(count);
  return count + ' ' + ({ one: 'задача', few: 'задачи', many: 'задач' })[word];
}

function sectionCard(section) {
  const { number, title, count } = section;
  const items = entries().filter(([key]) => key.startsWith(number + '/'));
  const solved = items.filter(([,item]) => item.correct).length;
  const errors = items.filter(([,item]) => item.correct === false).length;
  const label = number === '1-5' ? count + ' блоков' : taskCount(count);
  const subject = section === practical ? 'practical' : number === 10 ? 'statistics'
    : (number >= 15 && number <= 19) || number >= 23 ? 'geometry' : 'algebra';
  const content = `
    <b>${section === practical ? '1–5' : number}</b>
    <span class="exam-label">
      <span class="exam-name">${title}</span>
      <small class="exam-count">${solved || errors ? 'Решено ' + solved + ' из ' + count + (errors ? ' / Повторить ' + errors : '') : label}</small>
      ${solved || errors ? `<progress value="${solved}" max="${count}" aria-label="Решено"></progress>` : ''}
    </span>`;
  return `<a class="exam ${subject}" href="#/oge/${number}">${content}${arrow}</a>`;
}

function catalog() {
  document.title = 'Банк заданий ОГЭ – Аксиома';
  main.innerHTML = `
    <div class="hub-intro">
      <h1 tabindex="-1">Банк заданий ОГЭ</h1>
      <label class="bank-search">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Поиск по банку" placeholder="Номер или тема">
      </label>
    </div>
    <div class="tools">
      <a href="#/review">Ошибки (${entries().filter(([,v]) => v.correct === false).length})</a>
      <a href="#/stars">Избранное</a>
      <a href="#/stats">Прогресс</a>
      <a href="#/set">Подборка</a>
      <a href="#/mock">Пробный вариант</a>
    </div>
    <div class="subjects-filter" role="group" aria-label="Фильтр по разделу">
      <button value="all">Все задания</button>
      <button value="practical">Практические</button>
      <button value="algebra">Алгебра</button>
      <button value="geometry">Геометрия</button>
      <button value="statistics">Вероятность и статистика</button>
    </div>
    <div class="exam-grid">${available.map(sectionCard).join('')}</div>
    <div id="results" class="rows"></div>
    <p id="empty" role="status" hidden>Ничего не найдено. Попробуй другую тему или номер.</p>`;
  const input = main.querySelector('input');
  input.value = history.state?.search || '';
  const buttons = [...main.querySelectorAll('.subjects-filter button')];
  let subject = history.state?.subject || 'all';
  function filter() {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.value === subject));
    const query = normalize(input.value);
    const aliases = { пифагор:'пифагор', резина:'шин', парабола:'парабол', проценты:'процент', вероятность:'вероятност' };
    const tokens = query.split(/\s+/).map(word => aliases[word] || word);
    const matches = text => tokens.every(word => normalize(text).includes(word));
    const cards = [...main.querySelectorAll('.exam')];
    const results = [];
    cards.forEach((card, i) => {
      const { number, title, topics } = available[i];
      if (subject !== 'all' && !card.classList.contains(subject)) {
        card.hidden = true;
        return;
      }
      const numeric = /^\d+$/.test(query);
      card.hidden = numeric ? !(i ? number === +query : +query >= 1 && +query <= 5) : !matches(title);
      if (!query || numeric) return;
      for (const [name,id] of topics) {
        if (matches(number + ' ' + name)) results.push(
          `<a href="#/oge/${number}/${id}${i ? '/similar' : ''}">№ ${i ? number : '1–5'} – ${escapeHtml(name)}</a>`);
      }
    });
    main.querySelector('#results').innerHTML = results.join('');
    main.querySelector('#empty').hidden = results.length || cards.some(card => !card.hidden);
  }
  for (const button of buttons) button.onclick = () => {
    subject = button.value;
    history.replaceState({subject, search: input.value}, '');
    filter();
  };
  input.oninput = () => {
    history.replaceState({ subject, search: input.value }, '');
    filter();
  };
  filter();
  main.onclick = event => {
    if (event.target.closest('a')) history.replaceState({subject, search: input.value, y: scrollY}, '');
  };
}

function controls({ number, tasks, groups }, position, label = 'Задача', similar = false) {
  const href = index => '#/oge/' + number + '/' + (similar || groups ? tasks[index - 1].id : index) + (similar ? '/similar' : '');
  const step = (index, direction) => `
    <a class="exercise-step ${direction}" href="${href(index)}" aria-label="${label} ${index}">${arrow}</a>`;
  return `
    <div class="exercise-controls">
      <details class="exercise-selector">
        <summary>${label} ${position} из ${tasks.length}</summary>
        <div class="exercise-index" aria-label="Выбор по номеру">
          ${tasks.map((_, i) => `<a href="${href(i + 1)}" aria-label="${label} ${i + 1}"
            ${i + 1 === position ? 'aria-current="page"' : ''}>${i + 1}</a>`).join('')}
        </div>
      </details>
      <div class="exercise-steps">
        ${position > 1 ? step(position - 1, 'previous') : ''}
        ${position < tasks.length ? step(position + 1, 'next') : ''}
      </div>
    </div>`;
}

function neighbors(section) {
  const index = available.findIndex(item => item.number === section.number);
  const previous = available[index - 1];
  const next = available[index + 1];
  return `<nav class="exam-pager" aria-label="Соседние номера ОГЭ">
    ${previous ? `<a class="previous" href="#/oge/${previous.number}">${arrow} ${previous === practical ? 'Задания № 1–5' : 'Задание № ' + previous.number}</a>` : ''}
    ${next ? `<a class="next" href="#/oge/${next.number}">Задание № ${next.number} ${arrow}</a>` : ''}
  </nav>`;
}

function graphTask(task) {
  const statements = task.kind === 'statements';
  const options = task.line ? task.formulas.map(lineFormula) : task.options;
  const label = i => task.letters === 'formulas' ? 'АБВГ'[i] : i + 1;
  return `
    <p>${formatMath(task.prompt)}</p>
    <div class="exam-graphs">
      ${task.images.map((src, i) => {
        const name = statements ? 'График параболы' : 'График ' + (task.letters === 'graphs' ? 'АБВГ'[i] : i + 1);
        return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${name}${task.line && task.graphs ? lineDescription(task.graphs[i]) : ' – ' + escapeHtml(task.group.title)}"></a>`;
      }).join('')}
    </div>
    <div class="options">
      ${options.map((option, i) => `<p><b>${label(i)})</b> ${formatMath(option)}</p>`).join('')}
    </div>
    ${statements ? '' : '<p>Запишите номера в порядке, соответствующем буквам.</p>'}`;
}

let fieldIndex = 0;
function answerForm(number, part) {
  const choice = number === 13 || part.options;
  const label = number === 19 ? 'Ответ' : number === 11 ? 'Номера подряд' : choice ? 'Номер ответа' : part.label ? 'Ответ (' + escapeHtml(part.label) + ')' : 'Ответ';
  // A decimal keyboard on some phones has no minus sign.
  const mode = number === 11 || number === 19 || choice ? 'numeric' : 'text';
  const hintId = 'format-' + (++fieldIndex);
  const numeric = !choice && ![11,19].includes(number) && part.label !== 'а:б';
  const field = `<label>${label}<input type="text" name="answer" inputmode="${mode}" ${numeric ? `aria-describedby="${hintId}"` : ''} autocomplete="off" maxlength="32" required></label>`;
  return `<form novalidate>
    <div class="entry">${field}<button class="primary" type="submit">Проверить</button></div>
    ${numeric ? `<small id="${hintId}" class="format">` + (session?.mock ? 'Целое число или десятичная дробь' : 'Число или дробь через /') + '</small>' : ''}
    <output aria-live="polite"></output>
  </form>`;
}

// Braces delimit fraction operands that may contain parentheses or powers.
function expressionLine(line) {
  if (line.includes('√')) return '<math>' + withRadicals(line, true) + '</math>';
  return escapeHtml(line).replace(/\{([^{}]+)\}\/\{([^{}]+)\}/g,
    '<math><mfrac><mtext>$1</mtext><mtext>$2</mtext></mfrac></math>');
}

function algebraTask(number, task) {
  const lines = task.expression || [];
  const formula = lines.length ? `
    <div class="algebra-expression${lines.length > 1 ? ' system' : ''}">
      ${lines.map(line => `<div>${expressionLine(line)}</div>`).join('')}
    </div>` : '';
  const figure = task.figure
    ? `<a class="answer-diagram" href="oge${number}/figures/${task.figure}.webp" target="_blank" rel="noopener">
         <img src="oge${number}/figures/${task.figure}.webp" alt="${escapeHtml(task.alt)}">
       </a>` : '';
  const options = task.options ? `<div class="task-options">${task.options.map((option, i) =>
    `<div><b>${i + 1})</b><span>${formatMath(option)}</span></div>`).join('')}</div>` : '';
  const check = task.solution
    ? `<details class="self-check"><summary>${number === 24 ? 'Показать доказательство' : 'Показать ответ'}</summary><p>${formatMath(task.solution)}</p></details>`
    : answerForm(number, task);
  if (number === 22) {
    return `<p>Постройте график функции</p>
      <div class="graph-definition">y = ${formula}</div>
      <p>${formatMath(task.question)}</p>${check}`;
  }
  return `<p>${formatMath(task.text)}</p>${formula}${figure}${options}${check}`;
}

function problem(number, task) {
  if (number === 13 || number === 20 || number === 22 || number === 23 || number === 24 || number === 25) return algebraTask(number, task);
  if (number === 19) {
    const single = task.answer.length === 1;
    const question = single ? 'Какое из следующих утверждений является истинным высказыванием?'
      : 'Какие из следующих утверждений являются истинными высказываниями?';
    const instruction = single ? 'В ответ запишите номер выбранного утверждения.'
      : 'В ответ запишите номера выбранных утверждений без пробелов, запятых и других дополнительных символов.';
    return `<p>${question}</p>
      ${task.options.map((text, i) => `<p><b>${i + 1})</b> ${escapeHtml(text)}</p>`).join('')}
      <p>${instruction}</p>` + answerForm(number, task);
  }
  if (task.html) {
    const options = task.options ? `<div class="task-options">${task.options.map((option, i) =>
      `<div><b>${i + 1})</b><span>${option}</span></div>`).join('')}</div>` : '';
    return `<div class="task-statement">${task.html}</div>${diagram(task)}${options}` + answerForm(number, task);
  }
  if (number === 11) return graphTask(task) + answerForm(number, task);
  const text = `<p>${formatMath(task.text ?? task.task)}</p>`;
  if (!task.figure && !task.parts) return text + answerForm(number, task);
  return text + `<div class="figures">
    ${(task.parts || [task]).map(part => `
      <div>
        <img src="oge${number}/figures/${part.figure}.webp" alt="${escapeHtml(part.alt || task.group.title + '. ' + (part.text || task.text || task.task || ''))}">
        ${answerForm(number, part)}
      </div>`).join('')}
  </div>`;
}

function exercise(section, position, similar) {
  const { number, title, tasks } = section;
  const task = tasks[position - 1];
  const navigation = similar
    ? controls({ number, tasks: tasks.filter(item => item.group === task.group) }, task.round, 'Вариант', true)
    : controls(section, position);
  document.title = 'ОГЭ № ' + number + ', задача ' + position + ' – Аксиома';
  main.innerHTML = `
    <nav class="crumb" aria-label="Навигация">
      <a href="#/oge">← Банк ОГЭ</a>
    </nav>
    <div class="exam-task">
      <div class="exam-task-heading">
        <h1 tabindex="-1">${title}</h1>
      </div>
      ${section.groups ? practiceMenu(section, task, similar) : ''}
      ${navigation}
      <article class="exercise-card sheet">

        <div class="exercise-content">${problem(number, task)}</div>
      </article>
      ${neighbors(section)}
    </div>`;
  main.querySelector('.practice select')?.addEventListener('change', event => {
    location.hash = event.target.value;
  });
  bindStudy(section, task, position);
  main.querySelectorAll('form').forEach((form, i) => {
    const part = task.parts ? task.parts[i] : task;
    const feedback = form.querySelector('output');
    form.addEventListener('input', () => {
      feedback.textContent = '';
      form.elements.answer.removeAttribute('aria-invalid');
      delete form.dataset.ok;
      main.querySelector('#advance').hidden = !session;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const next = main.querySelector('#advance');
      if (form.dataset.ok && !main.querySelector('form:not([data-ok])')) return next.click();
      const result = evaluate(number, part, form.elements.answer.value, session?.mock);
      feedback.className = result.correct ? 'right-text' : 'wrong-text';
      feedback.textContent = result.error || (result.correct
        ? result.fraction ? 'Верно! На ОГЭ запиши ответ десятичной дробью.' : 'Верно!'
        : 'Пока неверно. Проверь решение и попробуй ещё раз.');
      form.elements.answer.setAttribute('aria-invalid', String(Boolean(result.error)));
      if (result.error) {
        form.elements.answer.focus();
        return;
      }
      if (result.correct) form.dataset.ok = 'yes';
      else delete form.dataset.ok;
      const complete = !main.querySelector('form:not([data-ok])');
      if (complete || !result.correct) record(complete);
      if (complete) next.focus();
      if (!result.correct && !session?.mock) showHint(task, form, number);
      if (!result.correct) form.querySelector('input').focus();
    });
  });
}

function lineDescription(pair) {
  if (!pair) return '';
  const [k,b] = pair;
  return ` – прямая через точки (0; ${b}) и (1; ${k+b})`;
}

function showHint(task, form, number) {
  if (form.querySelector('details')) return;
  if (number === 19) {
    form.insertAdjacentHTML('beforeend', '<details class="clue"><summary>Подсказка</summary>Проверь каждое утверждение отдельно. Чтобы опровергнуть утверждение, достаточно одного контрпримера.</details>');
    return;
  }
  const clues = {
    6:'Выполни действия в скобках, затем умножение и деление. При умножении дробей можно сократить общие множители до вычисления произведения.',
    9:'Перенеси слагаемые с неизвестным в одну часть. Подставь найденное значение в исходное уравнение.',
    10:'Для равновозможных исходов раздели число подходящих исходов на общее число исходов.',
    11:'Сначала сравни направление ветвей или наклон прямых. Затем проверь пересечение с осью Oy.',
    13:'Отметь граничные точки на прямой. Проверь знак выражения внутри каждого промежутка и включение границ.',
    15:'Подпиши известные углы и стороны. Сумма внутренних углов треугольника равна 180°.',
    16:'Проведи радиусы к точкам на окружности. Проверь, какие треугольники стали равнобедренными.'
  };
  const hint = task.hint || clues[number] || 'Выпиши известные величины. Проверь, в каких единицах нужно дать ответ.';
  form.insertAdjacentHTML('beforeend', `<details class="clue"><summary>Подсказка</summary>${escapeHtml(hint)}
    <details><summary>Как проверить себя</summary>Перечитай вопрос. Оцени, каким должен быть знак и порядок числа. Проверь результат обратным действием.</details></details>`);
}

let session;
function record(correct) {
  const item = data.items[current];
  item.attempts = (item.attempts || 0) + 1;
  item.correct = correct;
  item.checkedAt = Date.now();
  if (session) {
    if (session.mock) session.results[current] ??= correct;
    else session.results[current] = correct;
    persist();
  }
  save(data);
  main.querySelector('#advance').hidden = !correct && !session && !current.startsWith('1-5/');
}

function bindStudy(section, task, position) {
  const block = section === practical;
  current = section.number + '/' + (block ? task.id + '/' + position : task.id);
  const title = block ? task.title + ' – блок ' + position :
    '№ ' + section.number + ' – ' + task.group.title + ', задача ' + position;
  const item = data.items[current] ||= {};
  Object.assign(item, { title, topic: block ? task.title : task.group.title });
  data.last = current;
  data.title = title;
  save(data);
  const index = session?.ids.indexOf(current) ?? -1;
  if (session) {
    for (const element of main.querySelectorAll('.practice,.exercise-controls,.exam-pager,.topic-links')) element.hidden = true;
  }
  const next = session ? (session.ids[index+1] ? sessionLink(index+1) : '#/finish') :
    main.querySelector('.exercise-step.next')?.hash || (block ? '#/oge/1-5' : '#/oge');
  const label = next === '#/finish' ? 'Завершить'
    : next === '#/oge' || next === '#/oge/1-5' ? 'К списку'
    : block && !session ? 'Следующий блок' : 'Следующая задача';
  const actions = document.createElement('div');
  actions.className = 'tools exercise-tools';
  actions.innerHTML = `<a id="advance" ${session ? '' : 'hidden'} href="${next}">${label} →</a>
    <button id="star"></button><button id="collect"></button>
    <button id="project">На проектор</button>`;
  const content = main.querySelector('.block-layout,article.sheet');
  content.after(actions);
  for (const [id,prop,on,off] of [['star','star','В избранном','В избранное'],['collect','selected','В подборке','В подборку']]) {
    const button = actions.querySelector('#'+id);
    function paint() {
      button.textContent = item[prop] ? on : off;
      button.setAttribute('aria-pressed', !!item[prop]);
    }
    button.onclick = () => { item[prop] = !item[prop]; save(data); paint(); };
    paint();
  }
  const project = actions.querySelector('#project');
  project.setAttribute('aria-pressed', 'false');
  project.onclick = () => {
    const active = document.body.classList.toggle('project');
    project.setAttribute('aria-pressed', active);
    project.textContent = active ? 'Обычный вид' : 'На проектор';
    content.scrollIntoView();
  };
  if (block && !session) {
    const duplicate = main.querySelector('.exam-pager .next');
    if (duplicate) duplicate.remove();
    actions.querySelector('#advance').hidden = false;
  }
  if (session) main.querySelector('h1').insertAdjacentHTML('afterend',
    `<p>${session.mock ? 'Пробный вариант' : 'Подборка'} – ${index+1} из ${session.ids.length}</p>`);
  const check = main.querySelector('.self-check');
  if (check) {
    const attempt = document.createElement('button');
    attempt.className = 'primary';
    attempt.textContent = 'Решение готово, сверить с образцом';
    check.hidden = true;
    check.before(attempt);
    attempt.onclick = () => {
      check.hidden = false;
      check.open = true;
      attempt.remove();
      check.querySelector('summary').focus();
    };
    check.insertAdjacentHTML('beforeend','<div class="tools"><button>Решено верно</button><button>Нужно повторить</button></div>');
    check.querySelectorAll('button').forEach((button,i) => button.onclick = () => {
      record(!i);
      check.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
    });
  }
  for (const img of main.querySelectorAll('.figures img')) {
    const a = document.createElement('a');
    a.href = img.src;
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = 'Открыть рисунок в полном размере';
    img.replaceWith(a);
    a.append(img);
  }
  const select = main.querySelector('.practice select');
  if (select && select.options.length > 10) {
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Найти прототип или круг';
    search.setAttribute('aria-label', search.placeholder);
    const original = select.cloneNode(true);
    search.oninput = () => {
      select.innerHTML = original.innerHTML;
      if (!search.value) return;
      for (const option of [...select.options]) {
        if (!normalize(option.text).includes(normalize(search.value))) option.remove();
      }
      select.add(new Option(select.length ? 'Выбери из найденных' : 'Нет совпадений', '', true, true), 0);
      select.options[0].disabled = true;
    };
    const details = document.createElement('details');
    details.innerHTML = '<summary>Поиск по прототипам</summary>';
    details.append(search);
    details.ontoggle = () => {
      if (details.open) search.focus();
      else {
        search.value = '';
        select.innerHTML = original.innerHTML;
      }
    };
    select.after(details);
  }
}

const sessionKey = 'axiom.run';
function persist() {
  try { sessionStorage.setItem(sessionKey, JSON.stringify(session)); } catch {}
}
function sessionLink(i) {
  return '#/run/' + session.ids[i];
}
function start(ids, mock = false) {
  session = { ids, mock, results:{}, started:Date.now() };
  persist();
  location.hash = sessionLink(0);
}
function panel(title, html) {
  main.innerHTML = `<nav class="crumb"><a href="#/oge">← Банк ОГЭ</a></nav><h1 tabindex="-1">${title}</h1>${html}`;
  document.title = title + ' – Аксиома';
}
function library(page) {
  const all = entries();
  const items = all.filter(([,v]) => page === 'review' ? v.correct === false : page === 'stars' ? v.star : v.selected);
  const title = {review:'Работа над ошибками', stars:'Избранное', set:'Подборка для класса'}[page];
  const empty = {review:'Здесь появятся задания с ошибками.',stars:'Нажми «В избранное» под задачей.',set:'Нажми «В подборку» под нужными задачами. Здесь появится общая ссылка.'};
  panel(title, items.length ? `<div class="tools"><button id="start">Начать</button>
    ${page === 'set' ? '<button id="copy">Скопировать ссылку</button><input id="url" aria-label="Ссылка на подборку" readonly>' : ''}</div>
    <div class="rows">${items.map(([id,item]) => `<a href="${linkTo(id)}">${escapeHtml(item.title)}</a>`).join('')}</div>` : `<p>${empty[page]}</p>`);
  if (!items.length) return;
  const ids = items.map(([id]) => id);
  main.querySelector('#start').onclick = () => start(ids);
  if (page === 'set') {
    const url = main.querySelector('#url');
    url.value = location.href.split('#')[0] + '#/list/' + ids.join(',');
    main.querySelector('#copy').onclick = async event => {
      url.select();
      try { await navigator.clipboard.writeText(url.value); event.target.textContent = 'Скопировано'; }
      catch { event.target.textContent = 'Скопируй выделенный текст'; }
    };
  }
}
function stats() {
  const topics = new Map();
  for (const [key,item] of entries()) {
    if (!item.attempts) continue;
    const name = '№ ' + key.split('/')[0] + ' – ' + item.topic;
    const row = topics.get(name) || { tries:0, solved:0, count:0 };
    row.tries += item.attempts;
    row.count++;
    if (item.correct) row.solved++;
    topics.set(name,row);
  }
  panel('Прогресс', `<p>Данные хранятся только в этом браузере. В зачёт идёт последняя попытка по каждой задаче или блоку.</p>
    <div class="rows">${[...topics].map(([name,row]) => `<div><strong>${escapeHtml(name)}</strong><br>Решено ${row.solved} из ${row.count} начатых / Попыток ${row.tries}</div>`).join('') || 'Пока нет попыток'}</div>
    <div class="tools"><a href="#/review">Повторить ошибки</a><button>Сбросить данные банка</button></div>`);
  main.querySelector('button').onclick = () => {
    if (!confirm('Удалить прогресс банка, избранное и подборку в этом браузере?')) return;
    if (!reset()) return alert('Не удалось удалить данные');
    data = read();
    session = null;
    persist();
    stats();
  };
}

const pick = list => list[Math.floor(Math.random() * list.length)];
function randomId(section) {
  const topic = section === practical ? pick(practical.tasks) : section;
  return section.number + '/' + (section === practical ? topic.id + '/' : '') + (1 + Math.floor(Math.random()*topic.count));
}
async function render(event) {
  const stamp = ++generation;
  main.onclick = null;
  if (!document.querySelector('#storage-warning:not([hidden])')) data = read();
  document.body.classList.remove('project','catalog');
  const hash = location.hash;
  if (hash === '#/random') history.replaceState(null, '', linkTo(randomId(pick(available))));
  let path = location.hash.slice(2);
  if (path.startsWith('run/') || path === 'finish') {
    if (!session) {
      try { session = JSON.parse(sessionStorage.getItem(sessionKey)); } catch {}
    }
    if (!session || (path !== 'finish' && !session.ids.includes(path.slice(4)))) path = 'oge';
    else if (path !== 'finish') path = 'oge/' + path.slice(4);
  } else session = null;
  const route = /^oge\/1-5(?:\/([a-z]+)(?:\/(\d+))?)?$/.exec(path);
  const [, number, index, similar] = /^oge\/(\d+)(?:\/(\d+)(\/similar)?)?$/.exec(path) || [];
  const meta = available.find(item => item.number === Number(number));
  if (['review','stars','set'].includes(path)) library(path);
  else if (path === 'stats') stats();
  else if (path === 'mock') {
    panel('Пробный вариант', '<p>Один блок № 1–5 и по одной задаче № 6–25. Проверка сразу после ответа. Для развёрнутых решений оцени себя по образцу. В итогах учитывается первая попытка за каждый блок или задачу. Это тренировка без экзаменационных баллов.</p><div class="tools"><button>Начать вариант</button></div>');
    main.querySelector('button').onclick = () => start(available.map(randomId), true);
  } else if (path.startsWith('list/')) {
    const ids = [...new Set(path.slice(5).split(',').filter(id => {
      if (!valid(id)) return false;
      const [n, part, index] = id.split('/');
      if (n === '1-5') return practical.tasks.some(t => t.id === part && +index <= t.count);
      return available.some(section => section.number === +n && +part <= section.count);
    }))];
    panel('Подборка', ids.length ? `<p>Задач и блоков в подборке – ${ids.length}</p><div class="tools"><button>Начать</button></div>` : 'Пустая подборка');
    if (ids.length) main.querySelector('button').onclick = () => start(ids);
  } else if (path === 'finish') {
    const result = session.results;
    const missed = session.ids.filter(id => !result[id]);
    panel('Результаты', `<p>Решено ${session.ids.length-missed.length} из ${session.ids.length}. Время в минутах – ${Math.ceil((Date.now()-session.started)/60000)}</p>
      ${missed.length ? '<h2>Ошибки и пропуски</h2>' : 'Всё верно!'}
      <div class="rows">${missed.map(id => `<a href="${linkTo(id)}">${escapeHtml(data.items[id]?.title || id)}</a>`).join('')}</div>`);
  } else if (route) {
    const topic = practical.tasks.find(item => item.id === route[1]);
    if (topic) {
      const position = Number(route[2] || 1);
      await practicalExercise(main, topic, position, controls, (n,q,v) => evaluate(n,q,v, session?.mock), record);
      if (stamp !== generation) return;
      if (main.querySelector('.block-layout')) bindStudy(practical,topic,position);
    } else practicalIndex(main, arrow, neighbors(practical));
  } else if (meta) {
    main.innerHTML = '<p role="status">Загружаем задание…</p>';
    const section = { ...meta, ...await load(meta.number) };
    if (stamp !== generation) return;
    const position = index ? section.tasks.findIndex(task => task.id === Number(index)) + 1 : 1;
    if (section.tasks[position-1]) exercise(section, position, Boolean(similar));
    else panel('Задача не найдена', `<a href="#/oge/${number}">К первой задаче</a>`);
  } else {
    document.body.classList.add('catalog');
    catalog();
  }
  if (!session && (route || meta) && main.querySelector('.crumb')) {
    const picker = document.createElement('select');
    picker.className = 'number-picker';
    picker.setAttribute('aria-label','Перейти к номеру ОГЭ');
    for (const section of available) {
      const n = section === practical ? '1–5' : section.number;
      picker.add(new Option('№ ' + n + ' – ' + section.title, '#/oge/' + section.number));
    }
    picker.value = '#/oge/' + (route ? '1-5' : number);
    picker.onchange = () => { location.hash = picker.value; };
    main.querySelector('.crumb').append(picker);
  }
  if (event) main.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo(0, document.body.classList.contains('catalog') ? history.state?.y || 0 : 0);
}

async function openPage(event) {
  const hash = location.hash;
  try {
    const number = Number(new URLSearchParams(location.search).get('task'));
    if ([15,16].includes(number)) {
      const { blocks,source } = await load(number);
      if (hash !== location.hash) return;
      const [,block,item] = /^#(\d+)\/(\d+)$/.exec(hash) || [];
      const task = blocks.find(b => b.number === Number(block))?.topics.flatMap(t => t.tasks).find(t => t.number === Number(item));
      history.replaceState(null,'',location.pathname + linkTo(number + '/' + (source.indexOf(task)+1 || 1)));
    }
    await render(event);
  } catch (error) {
    console.error(error);
    if (hash !== location.hash && !hash.startsWith('#/random') && !hash.match(/^#\d/)) return;
    panel('Не удалось загрузить задание','<div class="tools"><button>Повторить</button></div>');
    main.querySelector('button').onclick = () => location.reload();
  }
}
addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('project')) main.querySelector('#project')?.click();
});
history.scrollRestoration = 'manual';
addEventListener('hashchange', openPage);
openPage();
