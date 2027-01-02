// Add a URL when the lesson is ready. Plans without a URL are never links.
const subjects = [
  { id: 'geometry', name: 'Геометрия', lessons: [
    { title: 'Декартовы координаты', url: 'coordinates.html', icon: 'axes',
      detail: '11 уроков с дополнительными задачами и контрольная работа' },
    { title: 'Сложная планиметрия', url: 'book25.html', icon: 'triangle',
      detail: '16 занятий и справочник для 8–9 классов' }
  ] },
  { id: 'algebra', name: 'Алгебра', lessons: [
    { title: 'Решение квадратных неравенств', url: 'quadratic-inequalities.html', icon: 'parabola',
      detail: '8 уроков' },
    { title: 'Системы уравнений с двумя переменными', url: 'systems.html#l1-c01', icon: 'systems',
      detail: '5 уроков' },
    { title: 'Числовые последовательности', url: 'sequences.html#l1-c01', icon: 'sequences',
      detail: '20 уроков о последовательностях и прогрессиях' }
  ] },
  { id: 'statistics', name: 'Вероятность и статистика', lessons: [
    { title: 'Испытания Бернулли', url: 'bernoulli.html', icon: 'dice',
      detail: '5 уроков от первого успеха до формулы Бернулли' }
  ] }
];

function lessonRow({ title, url, detail, icon }) {
  if (!url) return `<div class="planned">${title}<span>${detail ? detail + ' – ' : ''}В планах</span></div>`;
  return `<a href="${url}" class="lesson">
    <img alt="" src="assets/topics/${icon}.webp" width="82" height="82">
    <div><h3>${title}</h3><p>${detail || ''}</p></div>
    <span class="open"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></span>
  </a>`;
}

function grades(lesson) {
  return lesson.url === 'book25.html' ? [8, 9] : [9];
}

function showLessons() {
  const subject = subjects.find(item => '#' + item.id === location.hash);
  for (const link of document.querySelectorAll('.tabs a')) {
    if (link.hash === '#' + (subject?.id || 'all')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const groups = subject ? [subject] : subjects;
  const options = [...new Set(groups.flatMap(g => g.lessons.flatMap(grades)))].sort((a,b) => a-b);
  const filter = document.querySelector('#grade');
  filter.parentElement.hidden = options.length < 2;
  const selected = Number(new URL(location.href).searchParams.get('grade'));
  filter.replaceChildren(new Option('Все классы', ''), ...options.map(n => new Option(n + ' класс', n)));
  if (options.includes(selected)) filter.value = selected;
  // Keep the selected grade on compatible subject links, including after Back.
  for (const link of document.querySelectorAll('.tabs a')) {
    const target = new URL(link.href);
    const group = subjects.find(g => '#' + g.id === target.hash);
    const compatible = !group || group.lessons.some(row => grades(row).includes(selected));
    if (filter.value && compatible) target.searchParams.set('grade', filter.value);
    else target.searchParams.delete('grade');
    link.href = target.href;
  }
  filter.onchange = () => {
    const url = new URL(location.href);
    if (filter.value) url.searchParams.set('grade', filter.value);
    else url.searchParams.delete('grade');
    history.pushState(null, '', url);
    showLessons();
  };
  document.querySelector('#list').innerHTML = groups.map(group => ({
    ...group, lessons: group.lessons.filter(row => !filter.value || grades(row).includes(selected))
  })).filter(item => item.lessons.length).map(item =>
    `<section aria-label="${item.name}">${subject ? '' : `<h2>${item.name}</h2>`}
      ${item.lessons.map(lessonRow).join('')}
    </section>`
  ).join('');
}

addEventListener('popstate', showLessons);
addEventListener('hashchange', showLessons);

showLessons();

document.querySelector('.to-top').onclick = () => { document.querySelector('.brand').focus(); window.scrollTo(0,0); };
