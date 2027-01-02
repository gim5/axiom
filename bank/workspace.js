// The task source and the study session own grading. This module only deals
// with presenting the current sheet, choosing another one and drawing.
const paths = {
  review: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
  stars: 'M12 3l2.9 5.9 6.5 1-4.7 4.5 1.1 6.5L12 18l-5.8 2.9 1.1-6.5-4.7-4.5 6.5-1z',
  stats: 'M4 20V4m0 16h17M9 15v-4m5 4V6m5 9V9',
  set: 'M4 7h16v13H4zM7 4h10M9 13.5h6M12 10.5v6',
  mock: 'M6 4h12a2 2 0 0 1 2 2v14H4V6a2 2 0 0 1 2-2zM9 9h6m-6 4h6m-6 4h3',
  menu: 'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  back: 'M20 12H4m7-7-7 7 7 7',
  full: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  exit: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  close: 'M5 5l14 14M5 19 19 5',
  pencil: 'M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4M5 15l4 4',
  copy: 'M9 8h11v13H9zM5 16H4V3h11v1'
};

export const symbol = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

function button(icon, label, withText = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.title = label;
  b.setAttribute('aria-label', label);
  b.innerHTML = symbol(icon);
  if (withText) b.append(label);
  return b;
}

function condition(sources) {
  const result = document.createElement('div');
  for (const source of sources) {
    const part = source.cloneNode(true);
    part.querySelectorAll('form, details, [hidden], a, svg, img, button:not(.option)').forEach(e => e.remove());
    part.querySelectorAll('.option').forEach(e => {
      const row = document.createElement('span');
      row.append(...e.childNodes, ' ');
      e.replaceWith(row);
    });
    part.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    part.querySelectorAll('p, div').forEach(e => e.append(' '));
    result.append(...part.childNodes, ' ');
  }
  return result;
}

// Embed the original local drawings in a single SVG. PNG export serializes
// that SVG into a data URL, so external image references would disappear.
async function drawing(sources) {
  const diagram = sources[0].querySelector('svg.task-diagram');
  if (diagram) {
    const copy = diagram.cloneNode(true);
    copy.style.cssText = 'font:17px Cambria,serif;text-anchor:middle;fill:currentColor;color:#242039';
    return copy;
  }
  const images = sources.flatMap(source => [...source.querySelectorAll('img')]);
  if (!images.length) return null;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  const columns = sources[0].querySelector('.exam-graphs') && images.length > 1 ? 2 : 1;
  const width = 480 / columns;
  let height = 0;
  let y = 0;
  for (const [i,img] of images.entries()) {
    await img.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1500 / img.naturalWidth);
    canvas.width = img.naturalWidth * scale;
    canvas.height = img.naturalHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const item = document.createElementNS(ns, 'image');
    const h = Math.round(width * img.naturalHeight / img.naturalWidth);
    if (i % columns === 0) y = height;
    item.setAttribute('width',width);
    item.setAttribute('height',h);
    item.setAttribute('x',width * (i % columns));
    item.setAttribute('y',y);
    item.setAttribute('href',canvas.toDataURL());
    svg.append(item);
    height = Math.max(height, y + h + 8);
  }
  svg.setAttribute('viewBox','0 0 480 ' + (height - 8));
  return svg;
}

function pencil(key, sources, name) {
  const b = button('pencil',name);
  b.className = 'open-pad';
  b.onclick = async () => {
    b.disabled = true;
    try {
      const [{openPad}, figure] = await Promise.all([
        import('../quadratic/pad.js?v=6'), drawing(sources)
      ]);
      if (!b.isConnected || document.querySelector('dialog[open]')) return;
      b.disabled = false;
      b.focus({preventScroll:true});
      openPad('bank-'+key.replaceAll('/','-'), condition(sources), figure, {geometry:true});
    } catch {
      if (!b.isConnected) return;
      b.parentElement.querySelector('.pad-error')?.remove();
      b.insertAdjacentHTML('afterend','<small role="alert" class="pad-error">Не удалось открыть черновик. Попробуйте ещё раз.</small>');
    } finally { b.disabled = false; }
  };
  return b;
}

function answerCells(field) {
  const decimal = field.hasAttribute('aria-describedby') || !!field.closest('.block-answer');
  const ratio = !decimal && field.inputMode !== 'numeric';
  if (decimal) field.inputMode = 'decimal';
  const pattern = decimal ? /^-?\d*(,\d*)?$/ : ratio ? /^\d*(:\d*)?$/ : /^\d*$/;
  const wrap = document.createElement('span');
  wrap.className = 'answer-cells';
  field.replaceWith(wrap);
  wrap.append(field);
  const grid = document.createElement('span');
  grid.setAttribute('aria-hidden','true');
  wrap.append(grid);
  let previous = field.value;
  let start = 0, end = 0;
  function paint() {
    start = field.selectionStart;
    end = field.selectionEnd;
    const count = Math.max(10, field.value.length + 1);
    while (grid.childElementCount < count) grid.append(document.createElement('span'));
    while (grid.childElementCount > count) grid.lastChild.remove();
    Array.from(grid.children).forEach((cell,i) => {
      cell.textContent = field.value[i] === '-' ? '−' : field.value[i] || '';
      cell.className = i >= start && i < end ? 'selected' : i === start ? 'current' : '';
    });
    const active = grid.children[start];
    wrap.scrollLeft = Math.max(0, active.offsetLeft + active.offsetWidth - wrap.clientWidth);
  }
  field.addEventListener('input', () => {
    const value = field.value.replaceAll('.',',').replaceAll('−','-');
    if (!pattern.test(value) || value.length > field.maxLength) {
      if (value.includes('/')) {
        field.setCustomValidity(ratio ? 'Запиши отношение через двоеточие' : 'Запиши ответ без дробной черты');
        field.reportValidity();
        field.setCustomValidity('');
      }
      field.value = previous;
      field.setSelectionRange(start,end);
    } else if (value !== field.value) {
      const cursor = field.selectionStart;
      field.value = value;
      field.setSelectionRange(cursor,cursor);
    }
    previous = field.value;
    paint();
  }, true);
  for (const event of ['focus','keyup','select','selectionchange']) field.addEventListener(event,paint);
  grid.addEventListener('click', event => {
    const index = Array.prototype.indexOf.call(grid.children,event.target);
    if (index < 0) return;
    field.focus({preventScroll:true});
    field.setSelectionRange(index,index);
    paint();
  });
  paint();
}

function addKeys(field) {
  answerCells(field);
  if (field.inputMode === 'numeric') return;
  const keys = document.createElement('div');
  keys.className = 'answer-keys';
  keys.setAttribute('role','group');
  keys.setAttribute('aria-label','Символы ответа');
  const symbols = field.hasAttribute('aria-describedby') || field.closest('.block-answer') ? ['−',','] : [':'];
  for (const key of symbols) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = key;
    b.onpointerdown = e => e.preventDefault();
    b.onclick = () => {
      field.focus({preventScroll:true});
      field.setRangeText(key, field.selectionStart, field.selectionEnd, 'end');
      field.dispatchEvent(new Event('input',{bubbles:true}));
    };
    keys.append(b);
  }
  field.closest('.entry,.block-answer').after(keys);
}

// Retain unsubmitted input across changes of problem in the current document.
// A fresh test never reuses answers from practice or a previous test.
const drafts = new Map();
function prepareInput(content, key) {
  const fields = content.querySelectorAll('input[name=answer]');
  fields.forEach((field, i) => {
    const id = key + '/' + i;
    field.value = drafts.get(id) || '';
    field.addEventListener('input', () => drafts.set(id,field.value));
    addKeys(field);
  });
  const choices = content.querySelectorAll('.task-options > div');
  if (!choices.length || fields.length !== 1) return;
  const field = fields[0];
  choices.forEach((opt,i) => {
    const choice = document.createElement('button');
    choice.className = 'option';
    choice.type = 'button';
    choice.append(...opt.childNodes);
    opt.replaceWith(choice);
    const value = String(i+1);
    choice.onclick = () => {
      field.value = value;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    };
    const sync = () => choice.setAttribute('aria-pressed',String(field.value.trim() === value));
    field.addEventListener('input',sync);
    sync();
  });
}

function syncScreen() {
  const b = document.querySelector('#project');
  if (!b) return;
  const active = Boolean(document.fullscreenElement) || document.body.classList.contains('project');
  b.setAttribute('aria-pressed', String(active));
  b.setAttribute('aria-label', b.title = active ? 'Выйти из полноэкранного режима' : 'На весь экран');
  b.innerHTML = symbol(active ? 'exit' : 'full');
}
document.addEventListener('fullscreenchange',syncScreen);
document.addEventListener('keydown', e => {
  if (!document.body.classList.contains('ax-one') || document.querySelector('dialog[open]') ||
      e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
  if (e.key === 'Escape') { document.body.classList.remove('project'); syncScreen(); }
  if (e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  const selector = e.key === 'ArrowLeft' ? '.previous' : e.key === 'ArrowRight' ? '.next' : '';
  const link = selector && (document.querySelector('.exercise-tools ' + selector) ||
    (selector === '.next' && document.querySelector('#advance[href^="#/run/"],#advance[href^="#/oge/1-5/"]')));
  if (link) {
    e.preventDefault();
    link.click();
  }
});

function menu(main, drawer, key, session) {
  const open = button('menu','Содержание');
  open.innerHTML += '<span>Содержание</span>';
  open.setAttribute('aria-haspopup','dialog');
  const close = button('close','Закрыть');
  const header = document.createElement('div');
  header.innerHTML = '<b>Содержание</b>';
  header.append(close);
  drawer.setAttribute('aria-label','Содержание');
  drawer.append(header);
  if (session) {
    const index = document.createElement('nav');
    index.className = 'exercise-index';
    index.setAttribute('aria-label', session.mock ? 'Пробный вариант' : 'Подборка');
    session.ids.forEach((id,i) => {
      const link = document.createElement('a');
      link.textContent = i+1;
      link.href = '#/run/' + id;
      if (id === key) link.setAttribute('aria-current','page');
      index.append(link);
    });
    drawer.append(index);
  } else {
    const select = main.querySelector('.number-picker');
    const options = main.querySelector('.practice,.topic-links');
    const list = main.querySelector('.exercise-index');
    const pager = main.querySelector('.exam-pager');
    drawer.append(select, options, list, pager);
    const pdf = main.querySelector('.topic-heading .example-link');
    if (pdf) drawer.append(pdf);
  }
  const copy = button('copy','Скопировать ссылку',true);
  copy.onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    if (new URLSearchParams(location.search).get('guest') === '1') url.search = '?guest=1';
    url.hash = session ? '#/oge/' + key : location.hash;
    try {
      await navigator.clipboard.writeText(url.href);
      copy.textContent = 'Ссылка скопирована';
    } catch { prompt('Ссылка на задание',url.href); }
  };
  drawer.append(copy);
  close.onclick = () => drawer.close();
  drawer.onclick = event => {
    if (event.target.closest('a') || (event.detail && event.clientX < drawer.getBoundingClientRect().left)) drawer.close();
  };
  open.onclick = () => {
    copy.innerHTML = symbol('copy') + 'Скопировать ссылку';
    drawer.showModal();
    const active = drawer.querySelector('a[aria-current=page]');
    active?.scrollIntoView({block:'nearest'});
  };
  return open;
}

function positionDiagrams(content) {
  const figures = content.querySelector('.figures');
  if (figures && figures.childElementCount > 1) return;
  const graphic = content.querySelector('.figures a,.answer-diagram,.exam-graphs,.task-diagram');
  if (!graphic) return;
  if (figures) figures.replaceWith(figures.querySelector('form'));
  const question = document.createElement('div');
  question.className = 'prompt';
  graphic.remove();
  question.append(...content.childNodes);
  content.classList.add('with-diagram');
  if (graphic.matches('.exam-graphs')) content.classList.add('matching');
  content.append(graphic,question);
}

export function resetWorkspace(main) {
  main.querySelector('.bank-menu')?.close();
  document.querySelector('dialog.ax-pad[open]')?.close();
  document.body.classList.remove('ax-one');
}

export function mountWorkspace(main, key, session) {
  const find = selector => main.querySelector(selector);
  const title = find('h1');
  const block = find('.block-layout');
  const content = find('.exercise-content');
  const actions = find('.exercise-tools');
  const info = find('.exercise-selector summary').textContent;
  const count = session ? (session.ids.indexOf(key)+1) + ' из ' + session.ids.length : info;
  const previous = find('.exercise-step.previous');
  const padId = session?.mock ? 'mock-' + session.started + '-' + key : key;
  const next = find('.exercise-step.next');
  const drawer = document.createElement('dialog');
  drawer.className = 'bank-menu';
  const top = document.createElement('div');
  top.className = 'bank-top';
  const back = find('.crumb a');
  back.innerHTML = symbol('back') + '<span>Банк ОГЭ</span>';
  back.setAttribute('aria-label','Банк ОГЭ');
  const number = block ? '1–5' : key.split('/')[0];
  const heading = title.textContent;
  title.textContent = '№ ' + number + ' ' + heading;
  const counter = document.createElement('small');
  counter.textContent = count;
  const screen = button('full','На весь экран');
  screen.id = 'project';
  screen.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.body.classList.contains('project')) document.body.classList.remove('project');
    else {
      try { await document.documentElement.requestFullscreen(); }
      catch { document.body.classList.add('project'); }
    }
    syncScreen();
  };
  const practice = find('.practice');
  const bar = document.createElement('div');
  bar.className = 'task-meta';
  const name = document.createElement('span');
  name.textContent = session ? (session.mock ? 'Пробный вариант' : 'Подборка') :
    block ? 'Задания № 1–5' : practice.querySelector('p').textContent.replace(/^Прототип: «(.*)»$/,'$1');
  bar.append(name);
  if (!session && practice) bar.append(practice.querySelector('a'));
  bar.append(find('#star'),find('#collect'));
  if (!block) {
    bar.append(pencil(padId,[content],'Открыть черновик'));
    prepareInput(content, (session?.started || 'study')+'/'+key);
    positionDiagrams(content);
  } else {
    block.querySelectorAll('.block-question').forEach((section,i) => {
      const sources = [section.querySelector('.exercise-content'),content];
      addKeys(section.querySelector('input'));
      section.querySelector('h2').append(pencil(padId+'-'+(i+1),sources,'Черновик задания '+(i+1)));
    });
  }
  top.append(back,title,counter,menu(main,drawer,key,session),screen);
  const sheet = block || find('article.sheet');
  const source = find('.source');
  if (!session) {
    if (previous) {
      previous.append('Назад');
      actions.prepend(previous);
    }
    if (!block && next) {
      next.prepend('Далее');
      actions.append(next);
    } else if (!block) {
      const end = document.createElement('a');
      end.className = 'exercise-step next';
      end.href = '#/oge';
      end.textContent = 'К списку';
      actions.append(end);
    }
  } else if (session.ids.indexOf(key) > 0) {
    const back = document.createElement('a');
    back.href = '#/run/' + session.ids[session.ids.indexOf(key) - 1];
    back.className = 'exercise-step previous';
    back.textContent = 'Назад';
    actions.prepend(back);
  }
  if (block) {
    const list = document.createElement('a');
    list.href = '#/oge/1-5';
    list.textContent = 'Все прототипы';
    if (!session) bar.replaceChild(list,name);
    main.replaceChildren(top,bar,sheet,actions,source,drawer);
  } else {
    sheet.prepend(bar);
    sheet.append(actions);
    main.replaceChildren(top,sheet,drawer);
  }
  document.body.classList.add('ax-one');
  syncScreen();
}
