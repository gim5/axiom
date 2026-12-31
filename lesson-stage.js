// Navigate the existing lesson DOM without rebuilding exercises or changing their state.
(() => {
  const main = document.querySelector('main');
  const studio = () => document.body.classList.contains("ax-one");
  const heading = main.querySelector('.lesson-heading');
  const topic = document.body.dataset.topic;

  const routeBar = main.querySelector('.toolbar,.chapters,.lesson-nav,.controls');
  const dock = document.createElement('div');
  dock.className = 'stage-dock';
  dock.setAttribute('role','group');
  dock.setAttribute('aria-label','Переходы по уроку');
  const paths = {
    list:'M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10',
    prev:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7', close:'M6 6l12 12M6 18L18 6',
    link:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'
  };
  function action(parent,icon,label,fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label',label);
    b.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[icon]+'"/></svg>';
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  const menu = action(dock,'list','Содержание урока',openContents);
  menu.className = 'stage-picker';
  menu.setAttribute('aria-haspopup','dialog');
  const title = document.createElement('span');
  menu.append(title);
  const prev = action(dock,'prev','Назад',()=>go(current-1));
  const next = action(dock,'next','Далее',()=>go(current+1));
  const dialog = document.createElement('dialog');
  dialog.className = 'stage-dialog';
  dialog.setAttribute('aria-label','Содержание урока');
  dialog.innerHTML = '<div class="stage-head"><strong>Содержание</strong></div><div class="stage-list"></div><div class="stage-share"><span role="status"></span></div>';
  document.body.append(dialog);
  action(dialog.firstElementChild,'close','Закрыть',()=>dialog.close());
  const list = dialog.querySelector('.stage-list');
  const share = dialog.lastElementChild;
  const copy = action(share,'link','Скопировать ссылку на этап',async () => {
    const url = new URL(location.pathname+location.hash,location.origin);
    url.searchParams.set('stage',String(current+1));
    try {
      await navigator.clipboard.writeText(url.href);
      share.firstElementChild.textContent = 'Ссылка скопирована';
    } catch {
      const field = document.createElement('input');
      field.readOnly = true;
      field.setAttribute('aria-label','Ссылка на этап');
      field.value = url.href;
      share.firstElementChild.replaceChildren(field);
      field.select();
    }
  });
  copy.append('Скопировать ссылку');
  dialog.onclick = e => { if(e.target===dialog) dialog.close(); };
  const tools = heading.querySelector('.screen-tools');
  (routeBar || heading.closest('.lesson-intro') || heading).after(dock);
  let steps = [], current = -1, pinned = null;
  const get = selector => [...main.querySelectorAll(selector)].filter(el=>el.getClientRects().length);
  function collect() {
    const selector = topic==='axes' ? 'article > section > h3,article > details.reserve > summary'
      : topic==='dice' ? 'section h2,section h3'
      : topic==='triangle' ? '#course-content h2'
      : 'h2,#second-lesson > details > summary';
    return get(selector).filter(el=>!el.closest('dialog,.papers,.classwork,[hidden]')).map(node=>{
      const clone=node.cloneNode(true);
      clone.querySelectorAll('button,[role=status],.q-score').forEach(el=>el.remove());
      return {node,label:clone.textContent.trim().replace(/\s+/g,' ')};
    }).filter(s=>s.label);
  }
  function selected(i) {
    if (i===current && i>=0) return;
    current=i;
    const label=steps[i]?.label || main.querySelector('h1')?.textContent || 'Содержание';
    const lesson=main.querySelector(".toolbar a[aria-current],.chapters a[aria-current]");
    title.textContent=i===0 ? (lesson && innerWidth>720 ? lesson.textContent.trim()+' – Содержание' : 'Содержание') : label;
    title.title=label;
    menu.setAttribute('aria-label','Содержание урока, '+label);
    prev.disabled=i<=0;
    next.disabled=i>=steps.length-1;
    prev.title=steps[i-1]?.label || 'Назад';
    next.title=steps[i+1]?.label || 'Далее';
    copy.hidden=!steps.length;
  }
  function track() {
    if (!steps.length || dock.hidden || dialog.open) return;
    if (pinned && Math.abs(scrollY-pinned.y)<3) return;
    pinned=null;
    const edge=dock.offsetHeight+32;
    let i=0;
    for (let j=1;j<steps.length;j++) {
      if(steps[j].node.getBoundingClientRect().top<=edge) i=j;
    }
    selected(i);
  }
  function go(i) {
    if(studio()) return;
    const step=steps[i];
    if (!step) return;
    if (step.node.matches('summary')) step.node.parentElement.open=true;
    const top=scrollY+step.node.getBoundingClientRect().top-dock.offsetHeight-20;
    window.scrollTo({top,behavior:'instant'});
    pinned={y:scrollY};
    selected(i);
    if(!step.node.hasAttribute('tabindex')) step.node.tabIndex=-1;
    step.node.focus({preventScroll:true});
  }
  function openContents(){
    list.replaceChildren();
    share.firstElementChild.replaceChildren();
    steps.forEach((s,i)=>{
      const b=document.createElement('button');
      b.type='button';
      const n=document.createElement('span');
      n.textContent=String(i+1);
      b.append(n,s.label);
      if(i===current) b.setAttribute('aria-current','step');
      b.onclick=()=>{dialog.close();go(i)};
      list.append(b);
    });
    const links=[...main.querySelectorAll('.toolbar a,.chapters a,.course-nav a,.lesson-nav a,.parts a')].filter(a=>!a.closest('[hidden]'));
    if(links.length){
      const nav=document.createElement('nav');
      nav.setAttribute('aria-label','Разделы темы');
      links.forEach(a=>{
        const link=document.createElement('a');
        link.href=a.hash;
        link.textContent=a.textContent;
        if(a.hasAttribute('aria-current')) link.setAttribute('aria-current','page');
        link.onclick=()=>dialog.close();
        nav.append(link);
      });
      list.append(nav);
    }
    dialog.showModal();
    list.querySelector('[aria-current=step]')?.focus();
  }
  function revealLesson(){
    const active=routeBar?.querySelector('a[aria-current]');
    if (!active || !routeBar.clientWidth || routeBar.scrollWidth<=routeBar.clientWidth) return;
    const rect=active.getBoundingClientRect();
    const bounds=routeBar.getBoundingClientRect();
    if (rect.left<bounds.left || rect.right>bounds.right) {
      routeBar.scrollLeft += rect.left-bounds.left-(bounds.width-rect.width)/2;
    }
  }
  window.addEventListener('resize',revealLesson);
  function refresh(){
    if(studio()){dock.hidden=true;steps=[];current=-1;return;}
    revealLesson();
    if(dialog.open) dialog.close();
    const winter=topic==='dice' && !document.getElementById('unit-3').hidden;
    const catalog=topic==='triangle' && main.querySelector('.course-card');
    dock.hidden=Boolean(winter || catalog);
    if(tools) (dock.hidden?heading:dock).append(tools);
    if(dock.hidden) {steps=[];current=-1;return;}
    steps=collect();
    current=-1;
    pinned=null;
    selected(0);
    track();
  }
  // Explicit keyboard shortcuts only, so inputs and graph controls keep their arrow keys.
  document.addEventListener('keydown',e=>{
    if(dock.hidden || dialog.open || e.defaultPrevented || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if(e.target.closest('input,textarea,select,dialog,[contenteditable=true]')) return;
    if(e.key==='PageDown' || e.key==='PageUp'){
      e.preventDefault();
      go(current+(e.key==='PageDown'?1:-1));
    }
  });
  prev.setAttribute('aria-keyshortcuts','Alt+PageUp');
  next.setAttribute('aria-keyshortcuts','Alt+PageDown');
  let pending=false;
  window.addEventListener('scroll',()=>{
    if(!pending) requestAnimationFrame(()=>{pending=false;track()});
    pending=true;
  },{passive:true});
  window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{
    refresh();
    if((document.fullscreenElement===document.documentElement || document.documentElement.classList.contains('board-view')) && !dock.hidden) window.scrollTo(0,0);
  }));
  function realign(){
    if(studio()) return;
    requestAnimationFrame(revealLesson);
    if (document.fullscreenElement && document.fullscreenElement!==document.documentElement) return;
    const index=current;
    requestAnimationFrame(()=>{
      if(dock.hidden) return;
      if(index<=0) window.scrollTo(0,0);
      else go(index);
    });
  }
  document.addEventListener('fullscreenchange',realign);
  document.addEventListener('boardchange',realign);
  dock.addEventListener('click',event=>{
    if(!event.target.closest('.screen-size') || current<1) return;
    const i=current;
    requestAnimationFrame(()=>go(i));
  },true);
  window.addEventListener('load',()=>{
    refresh();
    const url=new URL(location.href);
    const stage=Number(url.searchParams.get('stage'));
    if(url.searchParams.has('stage')){
      url.searchParams.delete('stage');
      history.replaceState(history.state,'',url);
      if(!dock.hidden && Number.isInteger(stage) && stage>0) requestAnimationFrame(()=>requestAnimationFrame(()=>go(stage-1)));
    }
  });
  refresh();
})();
