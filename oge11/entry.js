'use strict';

async function openPractice() {
  const task = new URLSearchParams(location.search).get('task');
  if (task === '19') {
    const content = document.querySelector('#geometry').content.cloneNode(true);
    document.body.replaceChildren(content);
    document.querySelector('#graphStyle').disabled = true;
    document.title = 'Геометрические утверждения — Аксиома';
    openGeometry();
  } else if (task === 'credit') {
    for (const name of ['linear', 'credit-data', 'credit']) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'oge11/' + name + '.js?v=vertex';
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    openCredit();
  } else if (['11', '15', '16'].includes(task)) {
    location.replace('bank.html#/oge/' + task);
  } else {
    location.replace('index.html#practice');
  }
}
openPractice().catch(error => {
  console.error(error);
  document.querySelector('main').textContent = 'Не удалось открыть занятие. Обнови страницу.';
});
