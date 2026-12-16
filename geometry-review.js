'use strict';

const tasks = [...document.querySelectorAll('article')];
const links = [...document.querySelectorAll('.controls a')];

for (const task of tasks) {
  const steps = [...task.querySelectorAll('li')];
  for (const part of task.querySelectorAll('h2, .answer, li, span')) {
    for (const node of [...part.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const template = document.createElement('template');
      template.innerHTML = formatMath(node.data);
      node.replaceWith(template.content);
    }
  }

  const solution = task.querySelector('ol');
  solution.setAttribute('aria-live', 'polite');
  const panel = document.createElement('div');
  solution.replaceWith(panel);
  const button = document.createElement('button');
  panel.append(solution, button);
  let count = 0;
  function reveal() {
    steps.forEach((step, index) => step.hidden = index >= count);
    if (count === 0) button.textContent = 'Показать решение';
    else if (count === steps.length) button.textContent = 'Скрыть решение';
    else button.textContent = 'Следующий шаг';
    button.classList.toggle('primary', count < steps.length);
  }
  button.onclick = () => {
    count = (count + 1) % (steps.length + 1);
    reveal();
    button.scrollIntoView({ block: 'nearest' });
  };
  reveal();
}

function showTask() {
  const current = Math.max(0, links.findIndex(link => link.hash === location.hash));
  tasks.forEach((task, index) => {
    task.hidden = index !== current;
    if (index === current) links[index].setAttribute('aria-current', 'step');
    else links[index].removeAttribute('aria-current');
  });
}

addEventListener('hashchange', showTask);
showTask();

const toggle = document.querySelector('#screen');
toggle.hidden = !document.fullscreenEnabled;
toggle.onclick = () => document.fullscreenElement
  ? document.exitFullscreen()
  : document.querySelector('main').requestFullscreen();
document.addEventListener('fullscreenchange', () => {
  toggle.textContent = document.fullscreenElement ? 'Выйти из режима' : 'На весь экран';
});
