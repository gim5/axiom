import {openPad, pencil} from './pad.js?v=2';

const $ = s => document.querySelector(s);
const root = $('#first-lesson');
const forms = [...root.querySelectorAll('.exercise')];
const examples = [...root.querySelectorAll('.example')];
if (forms.length === 8 && examples.length === 6) setup();

function setup(){
  const shell = document.createElement('div');
  shell.className='ax-top';
  shell.innerHTML='<a href="lessons.html#algebra" aria-label="Уроки алгебры"><img src="assets/topics/parabola.webp" alt="">Квадратные неравенства</a><span>Урок 1</span><small></small><button aria-label="Содержание" aria-haspopup="dialog"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/></svg><span>Содержание</span></button><button aria-label="На весь экран">⛶</button>';
  root.before(shell);
  const drawer=document.createElement('dialog');
  drawer.className='ax-menu';
  drawer.setAttribute('aria-label','Содержание');
  drawer.innerHTML='<div><b>Содержание</b><button aria-label="Закрыть">×</button></div><nav></nav><strong>Урок 1</strong><section></section><a href="lessons.html#algebra">← Уроки алгебры</a>';
  document.body.append(drawer);
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.onclick=e=>{if(e.clientX<drawer.getBoundingClientRect().left && e.detail)drawer.close()};
  for(const node of $('.toolbar').children){
    const link=node.cloneNode(true);
    link.textContent=node.textContent.trim().split(' ').pop()+(node.disabled?' 🔒':'');
    link.setAttribute('aria-label',node.textContent);
    link.onclick=()=>drawer.close();
    drawer.querySelector('nav').append(link);
  }
  const copy=document.createElement('button');
  copy.textContent='Скопировать ссылку';
  copy.onclick=async()=>{
    const url=new URL(location.href);
    url.searchParams.delete('stage');
    url.searchParams.set('card',index+1);
    if(index===4)url.searchParams.set('example',selected+1);
    try{await navigator.clipboard.writeText(url.href);copy.textContent='Ссылка скопирована'}
    catch{prompt('Ссылка на задание',url.href)}
  };
  drawer.append(copy);
  const [menu,screen]=shell.querySelectorAll('button');
  menu.onclick=()=>{copy.textContent='Скопировать ссылку';drawer.showModal();drawer.querySelector('section [aria-current]').focus()};
  screen.onclick=()=>$('.lesson-screen:not(.screen-size)').click();
  function sync(){
    const on=document.fullscreenElement || document.documentElement.classList.contains('board-view');
    screen.textContent=on?'↙':'⛶';
    screen.title=on?'Выйти из полноэкранного режима':'На весь экран';
    screen.setAttribute('aria-label',screen.title);
  }
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('boardchange',sync);
  const graph=$('#graph'), theory=$('#parabola'), practice=$('#solve');
  const chart=document.createElement('section');
  chart.append(...[...theory.children].slice(3));
  theory.after(chart);
  graph.querySelector('h2').remove();
  const rule=graph.querySelector('p');
  const info=document.createElement('details');
  info.innerHTML='<summary>Как определить знак функции?</summary>';
  info.append(rule,graph.querySelector('figcaption'));
  graph.querySelector('figure').append(info);
  chart.querySelector('p').remove();
  chart.className='ax-chart';
  theory.querySelector('h2').textContent='В тетрадь';
  theory.querySelector('p').remove();
  const definition=theory.querySelector('.definition');
  definition.querySelector('p').innerHTML='<b>Квадратное неравенство</b> имеет один из четырёх видов';
  const notation=$('#notation');
  notation.innerHTML=['&gt;','&lt;','≥','≤'].map(sign=>'<span><i>ax</i>² + <i>bx</i> + <i>c</i> '+sign+' 0</span>').join('');
  definition.lastElementChild.innerHTML='<i>x</i> – переменная, <i>a, b, c</i> – числа, <strong><i>a</i> ≠ 0</strong>.';
  const note=document.createElement('p');
  note.innerHTML='График функции <i>y = ax² + bx + c</i> при <i>a ≠ 0</i> – парабола.';
  definition.append(note);
  const titles=['При каких значениях x функция положительна?','При каких значениях x функция неположительна?','В тетрадь','Графический способ','Практика'];
  const list=document.createElement('div');
  list.className='ax-problems';
  practice.querySelector('.practice-title').replaceWith(list);
  list.innerHTML='<h2>Решите неравенства</h2>';
  let selected=0;
  function selectExample(j,save=true){
    selected=j;
    examples.forEach((card,n)=>{
      card.hidden=n!==j;
      list.querySelectorAll('.ax-pick')[n].setAttribute('aria-pressed',j===n);
    });
    if(save){
      const url=new URL(location.href);
      url.searchParams.set('card','5');
      url.searchParams.set('example',j+1);
      history.replaceState(history.state,'',url);
      if(matchMedia("(max-width:800px)").matches) examples[j].scrollIntoView({block:"start"});else window.scrollTo(0,0);
    }
  }
  const bottom=document.createElement('div');
  bottom.className='ax-bottom';
  bottom.innerHTML='<button>‹　Назад</button><button>Далее　→</button>';
  const [back,next]=bottom.children;
  let index=0;
  forms.forEach((f,i)=>{
    const launch=document.createElement('button');
    launch.type='button';
    launch.className='ax-pencil';
    launch.title='Открыть черновик';
    launch.setAttribute('aria-label',launch.title);
    launch.innerHTML=pencil;
    const label=i<2?f.querySelector('.expression'):examples[i-2].querySelector('strong');
    const condition=i<2?titles[i]:label.textContent;
    launch.onclick=()=>openPad('quadratic-1-'+i,condition,i<2?$('#curve svg'):null);
    if(i<2){
      const h=document.createElement('h2');
      h.textContent=condition;
      f.prepend(h);
      f.querySelector('label').append(launch);
     }else{
      const j=i-2,card=examples[j];
      const row=document.createElement('div');
      row.innerHTML='<button class="ax-pick"><span>'+(j+1)+')</span><b></b></button>';
      row.querySelector('b').textContent=condition;
      row.firstChild.onclick=()=>selectExample(j);
      launch.setAttribute('aria-label','Черновик примера '+(j+1));
      row.append(launch);list.append(row);
      const detail=document.createElement('details');
      detail.innerHTML='<summary>Разбор</summary>';
      detail.append(card.querySelector('.working'),card.querySelector('.step-controls'));
      card.append(detail);
      card.querySelector('h3').firstChild.textContent='';
      const local=launch.cloneNode(true);
      local.onclick=launch.onclick;
      card.querySelector('h3').append(local);
      const show=document.createElement('button');
      show.type='button';
      show.textContent='Все шаги';
      show.onclick=()=>{
        const expand=!!detail.querySelector('li[hidden]');
        const btn=detail.querySelector(expand?'.advance':'.previous');
        for(let n=0;n<5&&!btn.disabled;n++)btn.click();
      };
      detail.querySelector('.step-controls').append(show);
      detail.addEventListener('click',()=>{show.textContent=detail.querySelector('li[hidden]')?'Все шаги':'Сначала'});
    }
    f.querySelector('input').addEventListener('focus',()=>f.classList.add('ax-typing'));
    const msg=f.querySelector('.message');
    new MutationObserver(()=>{
      if(msg.textContent && !['Верно','Пока неверно'].includes(msg.textContent))
        msg.textContent=f.dataset.state==='correct'?'Верно':'Пока неверно';
    }).observe(msg,{childList:true});
  });
  const steps=titles.map((title,i)=>{
    const b=document.createElement('button');
    b.textContent=(i+1)+')　'+title;
    b.onclick=()=>{drawer.close();go(i)};
    drawer.querySelector('section').append(b);
    return b;
  });
  function go(i,save=true){
    if(i<0||i>=titles.length)return;
    index=i;
    forms.forEach(f=>f.classList.remove("ax-typing"));
    const section=[graph,graph,theory,chart][i]||practice;
    for(const el of [graph,theory,chart,practice])el.hidden=el!==section;
    forms.slice(0,2).forEach((el,j)=>el.hidden=i!==j);
    if(i===4)selectExample(selected,false);
    steps.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    shell.querySelector('small').textContent=(i+1)+' из '+titles.length;
    back.disabled=!i;
    next.textContent=i===4?'К урокам　→':'Далее　→';
    (i<2?$("#warmup"):section).append(bottom);
    if(save){
      const url=new URL(location.href);
      url.searchParams.set('card',i+1);
      if(i===4)url.searchParams.set('example',selected+1);else url.searchParams.delete('example');
      history.replaceState(history.state,'',url);
      try{sessionStorage.setItem('ax:q1',i)}catch{}
      window.scrollTo(0,0);
      section.tabIndex=-1;
      section.focus({preventScroll:true});
    }
  }
  back.onclick=()=>go(index-1);
  next.onclick=()=>index===4?location.assign('lessons.html#algebra'):go(index+1);
  document.addEventListener('keydown',e=>{
    if(root.hidden||$('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable=true]')||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const keys=e.altKey?['PageUp','PageDown']:['ArrowLeft','ArrowRight'];
    if(keys.includes(e.key)){e.preventDefault();go(index+(e.key===keys[0]?-1:1))}
  },true);
  function route(){
    document.body.classList.toggle('ax-one',!root.hidden);
    shell.hidden=root.hidden;
    if(drawer.open)drawer.close();
    if(root.hidden)return;
    const params=new URLSearchParams(location.search);
    let initial=Number(params.get('card'))-1;
    if(params.has('stage'))initial=[0,2,3,4][Number(params.get('stage'))-1]??0;
    if(!Number.isInteger(initial)||initial<0||initial>9){
      try{initial=Number(sessionStorage.getItem('ax:q1'))||0}catch{initial=0}
    }
    const j=initial>4?initial-4:Number(params.get('example'))-1;
    selected=Number.isInteger(j)&&j>=0&&j<6?j:0;
    go(Math.min(initial,4),false);sync();
  }
  window.addEventListener('hashchange',route);
  route();
}
