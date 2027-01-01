import {read, valid} from './bank/study.js';
import {resumeLessons} from './systems/state.js';

function stored(state, key) {
  try { return JSON.parse(state[key]) || {}; } catch { return {}; }
}

export function dashboard(root, state) {
  const bank = read();
  const items = Object.entries(bank.items).filter(([id,item]) => valid(id) && item);
  const answers = items.filter(([,item]) => typeof item.correct === 'boolean')
    .sort((a,b) => (b[1].checkedAt || 0) - (a[1].checkedAt || 0));
  const solved = answers.filter(([,item]) => item.correct).length;
  const errors = answers.length - solved;
  const favorites = items.filter(([,item]) => item.star).length;
  const attempts = answers.reduce((sum,[,item]) => sum + Number(item.attempts || 1),0);
  const resume = valid(bank.last);
  root.innerHTML = `
    <div class="ax-resume"><div><small>${resume ? 'Последнее задание' : 'Подготовка к ОГЭ'}</small>
      <strong></strong></div><a class="ax-main" href="bank.html#/oge">${resume ? 'Продолжить' : 'Открыть банк'} →</a></div>
    <div class="ax-grid ax-numbers">
      <a href="bank.html#/stats"><b>${solved}</b>Решено</a>
      <a href="bank.html#/review"><b>${errors}</b>С ошибками</a>
      <a href="bank.html#/stars"><b>${favorites}</b>Избранное</a>
      <a href="bank.html#/stats"><b>${attempts}</b>Попыток</a>
    </div>
    <h3>Мои занятия</h3><div class="ax-grid ax-courses"></div>
    <h3>Достижения в банке ОГЭ</h3><div class="ax-grid ax-awards"></div>
    <h3>Последние ответы в банке ОГЭ</h3>
    <div class="ax-grid ax-filters"></div><div class="ax-history"></div>
    <button class="ax-more">Показать ещё</button>`;
  const find = selector => root.querySelector(selector);
  find('.ax-resume strong').textContent = resume ? bank.title || bank.last : 'Банк заданий';
  if (resume) find('.ax-main').href += '/' + bank.last;

  function card(parent, title, detail, href) {
    const node = document.createElement(href ? 'a' : 'div');
    if (href) node.href = href;
    const label = document.createElement('span');
    label.textContent = title;
    const info = document.createElement('strong');
    info.textContent = detail;
    node.append(label,info);
    find(parent).append(node);
    return node;
  }
  const cards = Object.values(stored(state,'axioma.geometry.v1').stats || {});
  const round = stored(state,'axioma.credit.v1').round;
  const lessons = stored(state,'pixel.planimetry-course.v1');
  card('.ax-courses','Банк ОГЭ','Прогресс по темам →','bank.html#/stats');
  card('.ax-courses','Геометрические утверждения',cards.length ?
    'Верно ' + cards.filter(row=>row?.[3]).length + ' из ' + cards.length : 'К карточкам →','trainers.html?task=19');
  card('.ax-courses','Зачёт по функциям',round?.items ?
    'Ответов ' + round.answers.length + ' из ' + round.items.length : 'Выбрать вариант →','trainers.html?task=credit');
  card('.ax-courses','Планиметрия',lessons.length ? 'Занятий пройдено ' + lessons.length : 'Открыть курс →','book25.html');
  for (const row of resumeLessons()) {
    const when = new Date(row.time).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
    card('.ax-courses', 'Системы уравнений, урок '+row.n+'. '+row.title,
      'Продолжить на этом устройстве ('+when+')', 'systems.html#'+row.id);
  }

  for (const [goal,name] of [[1,'Первое решение'],[10,'Десятка'],[50,'Полсотни']]) {
    const earned = solved >= goal;
    const badge = card('.ax-awards',name,earned ? '✓ Получено' : solved + ' из ' + goal);
    if (earned) badge.className = 'earned';
  }

  const history = find('.ax-history');
  const more = find('.ax-more');
  function select(button, result) {
    for (const filter of find('.ax-filters').children) filter.setAttribute('aria-pressed',filter === button);
    const rows = answers.filter(([,item]) => result === undefined || item.correct === result);
    history.textContent = rows.length ? '' : result === false ? 'Нет ошибок для исправления.' : 'Здесь появятся проверенные ответы.';
    let offset = 0;
    function next() {
      for (const [id,item] of rows.slice(offset,offset+5)) {
        const row = card('.ax-history',item.title || id,item.correct ? 'Верно' : 'Ошибка','bank.html#/oge/'+id);
        row.className = item.correct ? 'ax-right' : 'ax-wrong';
        const meta = document.createElement('small');
        const date = new Date(item.checkedAt);
        meta.textContent = 'Попыток ' + (item.attempts || 1);
        if (item.checkedAt && Number.isFinite(date.getTime())) {
          meta.textContent += ' / ' + date.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
        }
        row.firstChild.append(meta);
      }
      offset += 5;
      more.hidden = offset >= rows.length;
    }
    more.onclick = next;
    next();
  }
  for (const [name,result] of [['Все'],['Ошибки',false],['Решено',true]]) {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => select(button,result);
    find('.ax-filters').append(button);
  }
  find('.ax-filters').firstChild.click();
}
