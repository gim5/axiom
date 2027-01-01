import {lessons,selectLesson} from './lesson.js?v=studio1';
import {openPad,pencil} from './pad.js?v=6';
import {coursePages} from './course-studio.js?v=1';

const $ = s => document.querySelector(s);
const root = lessons[0];
const forms = [...root.querySelectorAll('.exercise')];
const examples = [...root.querySelectorAll('.example')];
if (forms.length === 8 && examples.length === 6) setup();

function setup(){
  const decks=lessons.map((lesson,i)=>i?coursePages(lesson,i+1,save):firstPages(save));
  const links=[...$('.toolbar').children];
  const cleanURL=()=>{
    const url=new URL(location.pathname,location.origin);
    if(new URLSearchParams(location.search).get('guest')==='1')url.searchParams.set('guest','1');
    return url;
  };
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
  const tabs=links.map((node,i)=>{
    const link=node.cloneNode(true);
    link.removeAttribute('aria-current');
    link.textContent=i+1;
    link.setAttribute('aria-label',node.textContent);
    link.title=lessons[i].dataset.topicTitle||node.textContent;
    if(node.disabled){
      link.innerHTML+='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3"/></svg>';
    }else{
      const url=cleanURL();
      url.hash=node.hash;
      url.searchParams.set('card','1');
      link.href=url.href;
      link.onclick=e=>{
        if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
        e.preventDefault();
        drawer.close();
        if(i===lesson)return;
        history.pushState(null,'',link.href);
        route();
        window.scrollTo(0,0);
      };
    }
    drawer.querySelector('nav').append(link);
    return link;
  });
  let lesson,index,steps,pages;
  const bottom=document.createElement('div');
  bottom.className='ax-bottom';
  bottom.innerHTML='<button>‹　Назад</button><button>Далее　→</button>';
  const [back,next]=bottom.children;
  function urlForPage(){
    const url=cleanURL();
    url.hash=links[lesson].hash;
    url.searchParams.set('card',index+1);
    pages[index].write?.(url.searchParams);
    return url;
  }
  function save(){
    history.replaceState(history.state,'',urlForPage());
  }
  const copy=document.createElement('button');
  copy.textContent='Скопировать ссылку';
  copy.onclick=async()=>{
    const url=urlForPage();
    try{await navigator.clipboard.writeText(url.href);copy.textContent='Ссылка скопирована'}
    catch{prompt('Ссылка на задание',url.href)}
  };
  drawer.append(copy);
  const [menu,screen]=shell.querySelectorAll('button');
  menu.onclick=()=>{copy.textContent='Скопировать ссылку';drawer.showModal();drawer.querySelector('section [aria-current]').focus()};
  screen.onclick=()=>$('.lesson-screen:not(.screen-size)').click();
  function sync(){
    const on=document.fullscreenElement || document.documentElement.classList.contains('board-view');
    screen.replaceChildren($('.lesson-screen:not(.screen-size) svg').cloneNode(true));
    screen.title=on?'Выйти из полноэкранного режима':'На весь экран';
    screen.setAttribute('aria-label',screen.title);
  }
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('boardchange',sync);

  function go(i,params){
    if(!pages[i])return;
    index=i;
    try{sessionStorage.setItem('ax:q'+(lesson+1),index)}catch{}
    const page=pages[i];
    for(const entry of pages)entry.section.hidden=entry.section!==page.section;
    document.querySelectorAll('.ax-typing').forEach(el=>el.classList.remove('ax-typing'));
    page.show?.(params);
    steps.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    shell.querySelector('small').textContent=(i+1)+' из '+pages.length;
    back.disabled=!i;
    next.textContent=i===pages.length-1?'К урокам　→':'Далее　→';
    (page.target||page.section).append(bottom);
    if(!params){
      save();
      window.scrollTo(0,0);
      page.section.tabIndex=-1;
      page.section.focus({preventScroll:true});
    }
  }
  back.onclick=()=>go(index-1);
  next.onclick=()=>index===pages.length-1?location.assign('lessons.html#algebra'):go(index+1);
  document.addEventListener('focusin',e=>{
    if(e.target.matches('form.exercise input'))e.target.form.classList.add('ax-typing');
  });
  // Wait for the click to land before hiding symbols or the control below
  // the input could move between pointerdown and pointerup.
  document.addEventListener('click',e=>{
    document.querySelectorAll('.ax-typing').forEach(form=>{
      if(!form.contains(e.target))form.classList.remove('ax-typing');
    });
  });
  document.addEventListener('keydown',e=>{
    if($('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable=true],[role=slider]')||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    const keys=e.altKey?['PageUp','PageDown']:['ArrowLeft','ArrowRight'];
    if(keys.includes(e.key)){e.preventDefault();go(index+(e.key===keys[0]?-1:1))}
  });
  function route(){
    selectLesson();
    if(drawer.open)drawer.close();
    lesson=lessons.findIndex(el=>!el.hidden);
    pages=decks[lesson];
    shell.querySelector(':scope > span').textContent='Урок '+(lesson+1);
    const title=lessons[lesson].dataset.topicTitle;
    drawer.querySelector('strong').textContent='Урок '+(lesson+1)+(title?' – '+title:'');
    tabs.forEach((b,j)=>j===lesson?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
    steps=pages.map(({title},i)=>{
      const b=document.createElement('button');
      b.textContent=(i+1)+')　'+title;
      b.onclick=()=>{drawer.close();go(i)};
      return b;
    });
    drawer.querySelector('section').replaceChildren(...steps);
    const params=new URLSearchParams(location.search);
    let initial=Number(params.get('card'))-1;
    if(params.has('stage')){
      const legacy=Number(params.get('stage'));
      initial=lesson?pages.findIndex(p=>p.legacy===legacy):[0,2,3,4][legacy-1];
    }
    if(!lesson&&Number.isInteger(initial)&&initial>=5&&initial<=9)initial=4;
    if(!params.has('stage')&&!params.has('card')){
      try{initial=Number(sessionStorage.getItem('ax:q'+(lesson+1)))}catch{}
    }
    go(pages[initial]?initial:0,params);
    sync();
  }
  document.body.classList.add('ax-one');
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);
  route();
}

function firstPages(changed){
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
      changed();
      if(matchMedia("(max-width:800px)").matches) examples[j].scrollIntoView({block:"start"});else window.scrollTo(0,0);
    }
  }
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
  });
  return titles.map((title,i)=>{
    const section=[graph,graph,theory,chart,practice][i];
    return {title,section,target:i<2?$('#warmup'):section,
      show(params){
        forms.slice(0,2).forEach((el,j)=>el.hidden=i!==j);
        if(i!==4)return;
        const old=Number(params?.get('card'));
        const n=old>5 && old<=10 ? old-5 : Number(params?.get('example'))-1;
        selectExample(Number.isInteger(n)&&n>=0&&n<examples.length?n:selected,false);
      },
      write(params){if(i===4)params.set('example',selected+1)}
    };
  });
}
