// Add a URL when the lesson is ready. Plans without a URL are never links.
const subjects = [
  { id: 'geometry', name: 'Геометрия', lessons: [
    { title: 'Длина окружности и площадь круга', url: 'circle.html', art: 'ring',
      detail: 'Два урока о дугах, секторах и выводе формул' },
    { title: 'Разбор нулевого варианта контрольной работы № 2', url: 'geometry-review.html', art: 'square', icon: 'polygon.svg',
      detail: 'Правильные многоугольники, круг и дуги' },
    { title: 'Декартовы координаты', url: 'coordinates.html', art: 'wave', icon: 'coordinates.svg',
      detail: '11 уроков с дополнительными задачами и контрольная работа' },
    { title: 'Сложная планиметрия', url: 'book25.html', art: 'crystal',
      detail: '16 занятий и справочник для 8–9 классов' }
  ] },
  { id: 'algebra', name: 'Алгебра', lessons: [
    { title: 'Решение квадратных неравенств', url: 'quadratic-inequalities.html', art: 'wave',
      detail: '8 уроков' },
    { title: 'Системы уравнений с двумя переменными', detail: '5 уроков' }
  ] },
  { id: 'statistics', name: 'Вероятность и статистика', lessons: [
    { title: 'Испытания Бернулли', url: 'bernoulli.html', art: 'crystal', icon: 'bernoulli.webp',
      detail: 'Открыты все 5 уроков. От первого успеха до формулы Бернулли' }
  ] }
];

function lessonRow({ title, url, art, detail, icon }) {
  if (!url) return `<div class="planned">${title}<span>${detail ? detail + ' – ' : ''}В планах</span></div>`;
  return `<a href="${url}" class="lesson ${art || ''}">
    ${art ? `<img alt="" src="assets/${icon || art + '.webp'}" width="110" height="110">` : ''}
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
    `<section><h2>${item.name}</h2>
      ${item.lessons.map(lessonRow).join('') || '<p>Уроки готовятся. Пока можно потренироваться на задачах по теории вероятностей.</p><a class="to-bank" href="bank.html#/oge/10">Решать задание № 10 →</a>'}
    </section>`
  ).join('');
}

addEventListener('popstate', showLessons);
addEventListener('hashchange', showLessons);
document.querySelectorAll('.tabs a').forEach(link => link.href = location.pathname + link.hash);
showLessons();

