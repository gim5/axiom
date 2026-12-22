// Add a URL when the lesson is ready. Plans without a URL are never links.
const subjects = [
  { id: 'geometry', name: 'Геометрия', lessons: [
    { title: 'Длина окружности и площадь круга', url: 'circle.html', art: 'ring',
      detail: 'Два урока о дугах, секторах и выводе формул' },
    { title: 'Разбор нулевого варианта контрольной работы № 2', url: 'geometry-review.html', art: 'square', icon: 'polygon.svg',
      detail: 'Правильные многоугольники, круг и дуги' },
    { title: 'Декартовы координаты', url: 'coordinates.html', art: 'wave', icon: 'coordinates.svg',
      detail: '11 занятий с планом и дополнительными задачами, контрольная работа' },
    { title: 'Сложная планиметрия', url: 'book25.html', art: 'crystal',
      detail: '16 занятий и справочник для 8–9 классов' }
  ] },
  { id: 'algebra', name: 'Алгебра', lessons: [
    { title: 'Решение квадратных неравенств', url: 'quadratic-inequalities.html', art: 'wave',
      detail: 'Из 6 уроков доступны первые пять' },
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

function showLessons() {
  const subject = subjects.find(item => '#' + item.id === location.hash);
  for (const link of document.querySelectorAll('.tabs a')) {
    if (link.hash === '#' + (subject?.id || 'all')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('#list').innerHTML = (subject ? [subject] : subjects).map(item =>
    `<section><h2>${item.name}</h2>
      ${item.lessons.map(lessonRow).join('') || '<p>Уроки готовятся. Пока можно потренироваться на задачах по теории вероятностей.</p><a class="to-bank" href="bank.html#/oge/10">Решать задание № 10 →</a>'}
    </section>`
  ).join('');
}

addEventListener('hashchange', showLessons);
showLessons();
