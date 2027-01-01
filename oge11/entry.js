import {toolbar,draftButton} from '../trainer-studio.js?v=1';

function load(path){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=path;
    script.onload=resolve;
    script.onerror=reject;
    document.head.append(script);
  });
}

async function openPractice() {
  const task = new URLSearchParams(location.search).get('task');
  if (task === '19') {
    const tools=toolbar('Геометрические утверждения','quiz');
    tools.innerHTML='<button id="teacherLink">Учителю</button>';
    document.querySelector('main').id='app';
    document.title = 'Геометрические утверждения – Аксиома';
    await load('oge19/bank.js?v=1');
    openGeometry(draftButton);
  } else if (task === 'credit') {
    toolbar('Зачёт по свойствам функции','properties');
    await Promise.all(['linear','credit-data','credit'].map(name=>load('oge11/'+name+'.js?v=studio1')));
    openCredit(draftButton);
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
