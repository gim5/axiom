import {openPad, pencil} from '../quadratic/pad.js?v=6';
import {appendText} from './math.js?v=dec21';

const $ = selector => document.querySelector(selector);
const embedded = Boolean($('#diagram')) && new URLSearchParams(location.search).get('embed') === '1';

// An exported SVG cannot inherit the sheet's fonts, strokes or CSS variables.
function snapshot(source) {
  if (!source) return null;
  if (source.localName === 'canvas') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    const image = document.createElementNS(ns,'image');
    svg.setAttribute('viewBox','0 0 '+source.width+' '+source.height);
    image.setAttribute('width',source.width);
    image.setAttribute('height',source.height);
    image.setAttribute('href',source.toDataURL());
    svg.append(image);
    return svg;
  }
  const svg = source.cloneNode(true);
  const copies = svg.querySelectorAll('*');
  source.querySelectorAll('*').forEach((part,i)=>{
    const style = getComputedStyle(part);
    for(const key of ['stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin',
      'fill','font-size','font-style','font-family','text-anchor','paint-order']){
      copies[i].style.setProperty(key,style.getPropertyValue(key));
    }
  });
  return svg;
}

export function padButton(key,title,source) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ax-pencil';
  button.innerHTML = pencil;
  button.title = 'Открыть черновик';
  button.setAttribute('aria-label',button.title);
  button.onclick = () => {
    const condition = document.createElement('span');
    appendText(condition,title);
    const identifier = typeof key === 'function' ? key() : key;
    openPad('planimetry-'+identifier,condition,snapshot(source),{geometry:true});
  };
  return button;
}

export function mountShell() {
  const top = document.createElement('div');
  top.className = 'ax-top';
  top.innerHTML = '<a href="lessons.html#geometry" aria-label="Уроки геометрии"><img src="assets/topics/triangle.webp" alt="">Сложная планиметрия</a>'+
    '<span></span><small aria-live="polite"></small><button aria-label="Содержание" aria-haspopup="dialog">'+
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/></svg><span>Содержание</span></button><button></button>';
  $('#course-content').before(top);
  const dialog = document.createElement('dialog');
  dialog.className = 'ax-menu';
  dialog.setAttribute('aria-label','Содержание');
  dialog.innerHTML = '<div><b>Содержание</b><button aria-label="Закрыть">×</button></div>'+
    '<nav aria-label="Разделы"></nav><div class="menu-scroll"><strong></strong><section></section><div class="menu-items"></div></div>'+
    '<a href="bank.html#/oge/25">Решать задание № 25 →</a><button type="button" aria-live="polite">Скопировать ссылку</button>';
  document.body.append(dialog);
  const [menu,screen] = top.querySelectorAll('button');
  const copy = dialog.lastChild;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => {
    if(e.target.closest('a') || (e.detail && e.clientX < dialog.getBoundingClientRect().left))dialog.close();
  };
  menu.onclick = () => {
    copy.textContent = 'Скопировать ссылку';
    dialog.showModal();
    dialog.querySelector('section [aria-current]')?.focus();
  };
  const full = $('.lesson-screen:not(.screen-size)');
  screen.onclick = () => full.click();
  function sync(){
    screen.replaceChildren(full.querySelector('svg').cloneNode(true));
    screen.title = full.title;
    screen.setAttribute('aria-label',full.title);
  }
  sync();
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('boardchange',sync);
  copy.onclick = async () => {
    const href = getURL(current+1).href;
    try {
      await navigator.clipboard.writeText(href);
      copy.textContent = 'Ссылка скопирована';
    } catch { prompt('Ссылка на задание',href); }
  };
  const bottom = document.createElement('div');
  bottom.className = 'ax-bottom';
  bottom.innerHTML = '<button>‹　Назад</button><button></button>';
  const [back,next] = bottom.children;
  let pages = [], current = 0, dest, getURL, storage;
  function show(i,save=true) {
    if(!pages[i]) return;
    current = i;
    const page = pages[i];
    pages.forEach((entry,j)=>{
      entry.node.hidden = j!==i;
      if(j===i)entry.button.setAttribute('aria-current','step');
      else entry.button.removeAttribute('aria-current');
      entry.pick?.setAttribute('aria-pressed',String(j===i));
    });
    top.querySelector('small').textContent = i+1+' из '+pages.length;
    back.disabled = !i;
    next.textContent = i+1===pages.length?'К урокам　→':'Далее　→';
    page.activate?.();
    try {sessionStorage.setItem(storage,page.key);}catch{}
    if(save) {
      history.replaceState(history.state,'',getURL(i+1));
      page.node.tabIndex = -1;
      page.node.focus({preventScroll:true});
      if(page.pick && !page.pick.closest(".method-tabs") && matchMedia('(max-width:800px)').matches)page.node.scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
    }
  }
  back.onclick = () => show(current-1);
  next.onclick = () => current+1===pages.length ? dest.click() : show(current+1);
  document.addEventListener('keydown',e=>{
    if(!pages.length || e.defaultPrevented || $('dialog[open]') || e.ctrlKey || e.metaKey || e.shiftKey ||
      e.target.closest('input,textarea,select,[contenteditable=true],[role=slider]'))return;
    const keys=e.altKey?['PageUp','PageDown']:['ArrowLeft','ArrowRight'];
    if(keys.includes(e.key)){
      e.preventDefault();
      show(current+(e.key===keys[0]?-1:1));
    }
  });
  return ({label,title,nav,items=[],stages=[],url,end,id})=>{
    if(dialog.open)dialog.close();
    pages = stages;
    current = 0;
    getURL = url;
    dest = end;
    storage = 'ax:planimetry:'+id;
    const badge = top.querySelector(':scope > span');
    badge.textContent = label;
    badge.hidden = !label;
    top.querySelector('small').textContent = '';
    dialog.querySelector('nav').replaceChildren(...nav);
    dialog.querySelector('strong').textContent = title;
    dialog.querySelector('.menu-items').replaceChildren(...items);
    const list = dialog.querySelector('section');
    list.replaceChildren();
    bottom.remove();
    pages.forEach((page,i)=>{
      const button = document.createElement('button');
      button.textContent = (i+1)+')　'+page.title;
      button.onclick = () => {dialog.close();show(i);};
      page.button = button;
      list.append(button);
      if(page.pick)page.pick.onclick = () => show(i);
    });
    if(!pages.length)return;
    $('#course-content').append(bottom);
    const params = new URLSearchParams(location.search);
    let initial = Number(params.get('card'))-1;
    const workbook=pages.findIndex(p=>p.query && params.has(p.key));
    if(workbook>=0)initial=workbook;
    else if(params.has('stage'))initial = pages.findIndex(p=>p.legacy===Number(params.get('stage')));
    else if(!params.has('card')){
      try { initial = pages.findIndex(p=>p.key===sessionStorage.getItem(storage)); }catch{}
    }
    show(pages[initial]?initial:0,false);
  };
}

export {embedded};
