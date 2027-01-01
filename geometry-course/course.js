import {contents} from './book/contents.js?v=full1';
import {mountShell} from './studio.js?v=resources1';
import {openPad,pencil} from '../quadratic/pad.js?v=6';
import {searchable} from './math.js?v=dec21';

const content=document.querySelector('#course-content');
const shell=mountShell();
const titles={intro:'Введение', methods:'Методы', 'grade-8':'8 класс', 'grade-9':'9 класс', reference:'Справочник'};
const chapters=contents.filter(c=>c.slug);
const sections=Object.entries(titles).map(([id,title])=>({id,title}));
const chapterById=id=>contents[id-1];
const inGroup=group=>chapters.filter(c=>c.group===group);
const dataCache=new Map();
const resourcePositions=new Map();
const saved=readProgress();
function readProgress(){
  try{return new Set(JSON.parse((globalThis.axiomStore||localStorage).getItem('pixel.planimetry-course.v1')||'[]'));}
  catch{return new Set();}
}
function load(name){
  if(!dataCache.has(name)){
    const request=fetch(new URL('./book/'+name+'.json?v=full1',import.meta.url)).then(response=>{
      if(!response.ok)throw Error(response.statusText);
      return response.json();
    }).catch(error=>{dataCache.delete(name);throw error;});
    dataCache.set(name,request);
  }
  return dataCache.get(name);
}

function element(tag,label='',className=''){
  const node=document.createElement(tag);
  if(label)node.textContent=label;
  if(className)node.className=className;
  return node;
}
function route(section = '', item = '') {
  return '#/' + section + (item ? '/' + item : '');
}

function url(hash,card) {
  const target = new URL(location.pathname,location.origin);
  if(new URLSearchParams(location.search).get('guest')==='1')target.searchParams.set('guest','1');
  if(card)target.searchParams.set('card',card);
  target.hash = hash;
  return target;
}

function link(label, section, item = '', className = '') {
  const anchor = element('a', label, className);
  anchor.href = url(route(section, item));
  return anchor;
}

function intro(title, text = '', label = '') {
  const block = element('div', '', 'course-intro');
  if (label) block.append(element('p', label, 'eyebrow'));
  const heading = element('h1', title);
  heading.tabIndex = -1;
  block.append(heading);
  if (text) block.append(element('p', text, 'muted course-lead'));
  return block;
}

function sectionDrawing(id) {
  const fill='url(#wash-'+id+')';
  const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="white"/>';
  const diagrams={
    methods:`<path d="M25 129H177M160 129A120 120 0 0 0 130 49" stroke-dasharray="4 6"/>
      <path d="M100 18V7M89 43L46 120 40 127 43 114 87 30M111 43L154 120 160 127 157 114 113 30" fill="${fill}"/>
      <path d="M64 65Q100 88 136 65M100 67V84"/>
      <circle cx="100" cy="31" r="15" fill="${fill}"/>${dot(100,31)}${dot(40,129)}${dot(160,129)}`,
    reference:`<path d="M100 47Q60 23 19 36V124Q62 111 100 134Q138 111 181 124V36Q140 23 100 47Z" fill="${fill}"/>
      <path d="M100 39Q68 16 28 24V112Q68 104 100 127Q132 104 172 112V24Q132 16 100 39V127" fill="white"/>
      <path d="M43 87V46L83 87ZM43 79H51V87" fill="${fill}"/>
      <path d="M117 58Q135 49 156 49M117 75Q135 66 156 66M117 92Q129 86 143 84"/>`
  };
  const art=element('span','','hub-art');
  art.setAttribute('aria-hidden','true');
  art.innerHTML=`<svg viewBox="0 0 200 155" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <defs><linearGradient id="wash-${id}" x2=".8" y2="1">
      <stop stop-color="currentColor" stop-opacity=".04"/><stop offset="1" stop-color="currentColor" stop-opacity=".39"/>
    </linearGradient></defs>${diagrams[id]}</svg>`;
  return art;
}

const lastTopic = new Map();
let lastGrade='grade-8';
function rememberTopic(id){
  lastGrade='grade-'+id[0];
  lastTopic.set(lastGrade,id);
}

function destination(chapter,part){
  if(!chapter.slug)chapter=chapters.find(c=>c.parent===chapter.id);
  const target=url(route(chapter.group,chapter.slug),chapter.card);
  if(part){
    const match=part.match(/^(exercise|variant)-(\d+)$/);
    if(match)target.searchParams.set(match[1],match[2]);
    else target.searchParams.set('part',part);
  }
  return target;
}
function chapterLink(chapter,label=chapter.title,part){
  const a=element('a',label);
  a.href=destination(chapter,part);
  return a;
}
function pageRange(c){return 'с. '+c.start+(c.end>c.start?'–'+c.end:'');}
function contentsLinks(current){
  const list=element('div','','book-index');
  for(const entry of contents){
    const a=chapterLink(entry,'');
    if(!entry.parent)a.className='chapter';
    a.append(element('span',entry.title),element('small',entry.start));
    if(entry===current)a.setAttribute('aria-current','page');
    list.append(a);
  }
  return list;
}
function topTools(group){
  const controls=element('nav','','course-tools');
  controls.setAttribute('aria-label','Разделы задачника');
  if(group.startsWith('grade-')||group==='home'){
    const tabs=element('div','','class-picks');
    for(const id of ['grade-8','grade-9']){
      const a=link(titles[id],id);
      if(group===id)a.setAttribute('aria-current','page');
      tabs.append(a);
    }
    controls.append(tabs);
  }else controls.append(link('← К занятиям','','','course-back'));
  for(const id of ['methods','reference']){
    const a=link('',id,'','course-resource');
    if(resourcePositions.has(id))a.href=resourcePositions.get(id);
    if(id===group)a.setAttribute('aria-current','page');
    a.append(sectionDrawing(id),element('span',titles[id]));
    controls.append(a);
  }
  return controls;
}
function topLinks(group){
  const row=element('nav','','book-links');
  const first=link('Введение','intro');
  if(group==='intro')first.setAttribute('aria-current','page');
  row.append(first,link('Полное оглавление','contents'));
  return row;
}
function titlePage(){
  const title=intro('Задачник по №25, ОГЭ (сложные геометрические задачи)');
  const author=element('p','Яковличев Андрей Юрьевич','course-lead');
  const date=element('p','21 декабря 2026 г.','course-credit');
  title.append(author,date);
  return title;
}
function showContents(){
  const layout=element('div','','full-toc');
  layout.append(link('← К занятиям','','','course-back'),titlePage(),element('h2','Содержание'),contentsLinks());
  content.append(layout);
}

function magnify(svg,drawing){
  const dialog=element('dialog','','book-zoom');
  dialog.setAttribute('aria-label',drawing?'Чертёж':'Формула');
  const controls=element('div');
  const smaller=element('button','−'),larger=element('button','+'),close=element('button','Закрыть');
  smaller.setAttribute('aria-label','Уменьшить');
  larger.setAttribute('aria-label','Увеличить');
  controls.append(smaller,larger,close);
  const viewport=element('div','','zoom-viewport');
  viewport.tabIndex=0;
  const copy=svg.cloneNode(true);
  copy.classList.add('zoom-content');
  viewport.append(copy);
  dialog.append(controls,viewport);
  document.body.append(dialog);
  dialog.onclose=()=>dialog.remove();
  close.onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  dialog.showModal();
  const base=svg.viewBox.baseVal.width;
  let scale=Math.max(base*3,Math.min(base*5,viewport.clientWidth-8));
  const redraw=()=>{
    copy.style.width=scale+'px';
    smaller.disabled=scale<=base*1.5;
    larger.disabled=scale>=base*12;
  };
  smaller.onclick=()=>{scale=Math.max(base*1.5,scale/1.35);redraw();};
  larger.onclick=()=>{scale=Math.min(base*12,scale*1.35);redraw();};
  redraw();
  close.focus();
}

// Every glyph is defined once. The tuples retain the original TeX positions,
// including indices, nested radicals and fraction bars. The surrounding prose reflows.
function typeset(container,glyphs){
  const ns='http://www.w3.org/2000/svg';
  const symbols=document.getElementById('book-glyphs');
  for(const frame of container.querySelectorAll('[data-g]')){
    const [x,y,width,height,descent]=frame.dataset.box.split(' ').map(Number);
    const drawing=frame.localName==='figure';
    const svg=frame.querySelector('svg');
    svg.setAttribute('viewBox',[x,y,width,height].join(' '));
    frame.style.width=width/(drawing?9:10.35)+'em';
    if(!drawing)frame.style.verticalAlign=-descent/10.35+'em';
    const values=frame.dataset.g.split(',').map(Number);
    const group=document.createElementNS(ns,'g');
    group.setAttribute('fill','currentColor');
    for(let i=0;i<values.length;i+=4){
      const id='book-char-'+values[i];
      if(!document.getElementById(id)){
        const path=document.createElementNS(ns,'path');
        path.id=id;
        path.setAttribute('d',glyphs[values[i]]);
        symbols.append(path);
      }
      const use=document.createElementNS(ns,'use');
      use.setAttribute('href','#'+id);
      use.setAttribute('transform','translate('+values[i+1]+' '+values[i+2]+') scale('+values[i+3]+' -'+values[i+3]+')');
      group.append(use);
    }
    svg.append(group);
    frame.removeAttribute('data-g');
    if(drawing||width>=110||frame.closest('.equation,.identity')){
      frame.tabIndex=0;
      frame.setAttribute('role','button');
      frame.title=drawing?'Увеличить чертёж':'Увеличить формулу';
      frame.setAttribute('aria-label',frame.title+'. '+svg.getAttribute('aria-label'));
      frame.onclick=()=>magnify(svg,drawing);
      frame.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();frame.click();}
      };
    }
  }
}
function fragment(lines,glyphs){
  const article=element('div','','book-text');
  // Only the local, versioned book fragments contain markup.
  article.innerHTML=lines.join('\n');
  typeset(article,glyphs);
  for(const td of article.querySelectorAll('.cases td')){
    td.dataset.heading=td.closest('table').tHead.rows[0].cells[td.cellIndex].textContent;
  }
  for(const a of article.querySelectorAll('a[data-to]')){
    const target=chapterById(Number(a.dataset.to));
    a.href=destination(target);
  }
  return article;
}
function home(grade,data,glyphs){
  const lessons=inGroup(grade).map(c=>({...c,id:c.slug}));
  const controls=topTools(grade);
  const layout=element('div','','course-browser');
  const list=element('div','','lesson-picks');
  list.id='lesson-choices';
  const select=element('button','','lesson-toggle');
  select.setAttribute('aria-controls',list.id);
  select.setAttribute('aria-expanded','false');
  select.onclick=()=>select.setAttribute('aria-expanded',String(select.getAttribute('aria-expanded')!=='true'));
  list.onkeydown=e=>{
    if(e.key==='Escape' && select.offsetWidth){
      select.setAttribute('aria-expanded','false');
      select.focus();
    }
  };
  const preview=element('article','','lesson-preview');
  preview.setAttribute('aria-live','polite');
  const buttons=lessons.map((lesson,i)=>{
    const number=lesson.id.replace('-','.');
    const done=saved.has(lesson.id);
    const button=element('button');
    button.append(element('span',number),element('strong',lesson.topic));
    if(done){
      const tick=element('span','✓','lesson-tick');
      tick.setAttribute('aria-label','Пройдено');
      button.append(tick);
    }
    button.onclick=()=>choose(i,true);
    list.append(button);
    return button;
  });
  function choose(i,save=false){
    const lesson=lessons[i];
    rememberTopic(lesson.id);
    select.replaceChildren(element('span','Занятие '+lesson.id.replace('-','.')),element('span','Выбрать тему'));
    select.setAttribute('aria-expanded','false');
    if(save && select.offsetWidth)select.focus();
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const current=inGroup(grade)[i];
    const lines=data[current.id];
    const questionStart=lines.findIndex(line=>line.includes('id="variant-1"'));
    const questionEnd=lines.findIndex((line,index)=>index>questionStart&&(/<h3|<em>Методы|<p>Методы|<p><strong>Методы|page-mark/.test(line)));
    const task=fragment(lines.slice(questionStart,questionEnd),glyphs);
    const actions=element('div','','lesson-actions');
    actions.append(chapterLink(current,'К занятию'));
    for(const [kind,title] of [['exercise','Упражнения'],['variant','Задачи']]){
      const count=lines.filter(line=>line.includes('id="'+kind+'-')).length;
      actions.append(chapterLink(current,title+' ('+count+')',kind+'-1'));
    }
    preview.replaceChildren(element('p',lesson.title+'　'+pageRange(lesson),'meta'),element('h2',lesson.topic),task,actions);
    if(save)history.replaceState(history.state,'',topicURL());
  }
  function topicURL(){
    const target=url(route(grade));
    target.searchParams.set('topic',lastTopic.get(grade));
    return target;
  }
  const requested=new URLSearchParams(location.search).get('topic');
  const index=lessons.findIndex(l=>l.id===(requested||lastTopic.get(grade)));
  choose(Math.max(index,0));
  layout.append(select,list,preview);
  const heading=intro('Сложная планиметрия');
  heading.append(topLinks(grade));
  const credit=element('p','','course-credit');
  const author=element('a','А. Ю. Яковличев');
  author.href='https://yakovlichev.ru/p/workbooks/';
  credit.append(author,', «Задачник по №25, ОГЭ (сложные геометрические задачи)», 21.12.2026.');
  content.classList.add('course-home');
  content.append(heading,controls,layout,credit);
  return topicURL;
}

function sidebar(chapter,data){
  const group=chapter.group;
  const isGrade=group.startsWith('grade-');
  const aside=element('aside','','resource-sidebar');
  const search=element('input','','course-search');
  search.type='search';
  search.placeholder=group==='methods'?'Найти метод':isGrade?'Найти занятие':'Найти статью';
  search.setAttribute('aria-label',search.placeholder);
  const menu=element('nav','','resource-index');
  menu.id='resource-index';
  menu.setAttribute('aria-label',titles[group]);
  const toggle=element('button',group==='methods'?'Все методы':isGrade?'Все занятия':'Все статьи','resource-toggle');
  toggle.setAttribute('aria-controls',menu.id);
  const expand=open=>toggle.setAttribute('aria-expanded',String(open));
  expand(false);
  toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
  const rows=[], groups=new Map();
  for(const entry of inGroup(group)){
    let parent=menu;
    if(entry.card){
      if(!groups.has(entry.parent)){
        const details=element('details');
        details.append(element('summary',chapterById(entry.parent).title));
        details.open=entry.parent===chapter.parent;
        groups.set(entry.parent,details);
        menu.append(details);
      }
      parent=groups.get(entry.parent);
    }
    const a=chapterLink(entry,'');
    a.className='resource-choice';
    if(entry===chapter)a.setAttribute('aria-current','page');
    const label=entry.topic||entry.title;
    if(!entry.card)a.append(element('small',isGrade?entry.slug.replace('-','.'):entry.start));
    a.append(element('span',label));
    parent.append(a);
    const words=data[entry.id].join(' ').replace(/<svg aria-label="([^"]*)"[^>]*>/g,' $1 ').replace(/<[^>]+>/g,'');
    rows.push({a,title:searchable(label+' '+entry.title),text:searchable(words)});
  }
  const empty=element('p','Совпадений нет.','muted');
  empty.setAttribute('role','status');
  empty.hidden=true;
  menu.append(empty);
  search.oninput=()=>{
    const term=searchable(search.value);
    for(const r of rows)r.a.hidden=!r.title.includes(term)&&!r.text.includes(term);
    for(const [id,d] of groups){
      d.hidden=!d.querySelector('a:not([hidden])');
      d.open=term?!d.hidden:id===chapter.parent;
    }
    empty.hidden=rows.every(r=>r.a.hidden);
    menu.scrollTop=0;
    expand(true);
  };
  search.onkeydown=e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      (rows.find(r=>r.title.includes(searchable(search.value)))||rows.find(r=>!r.a.hidden))?.a.click();
    }
  };
  aside.onkeydown=e=>{
    if(e.key==='Escape'){search.value='';search.oninput();expand(false);search.focus();}
  };
  aside.append(search,toggle,menu);
  return aside;
}
function readingTools(article,chapter){
  const nav=element('nav','','reading-links');
  nav.setAttribute('aria-label','В этом разделе');
  const sections=article.querySelectorAll('h2,details#answers');
  let i=0;
  for(const heading of sections){
    if(heading.classList.contains('field')||heading.classList.contains('statement'))continue;
    if(!heading.id)heading.id='section-'+(++i);
    const name=heading.localName==='details'?'Ответы':heading.textContent;
    if(chapter.group.startsWith('grade-')||chapter.slug==='trapezoid'&&name.startsWith('Построение')||
       chapter.slug==='variables'&&['Идея метода','Устоявшиеся традиции','Неявное преимущество метода','Важное замечание'].includes(name)){
      nav.append(chapterLink(chapter,name,heading.id));
    }
  }
  for(const heading of article.querySelectorAll('.problem')){
    const button=element('button','','ax-pencil');
    button.type='button';
    button.title='Открыть черновик';
    button.setAttribute('aria-label','Черновик для '+heading.textContent);
    button.innerHTML=pencil;
    const label=heading.textContent;
    button.onclick=()=>{
      const condition=element('div');
      condition.append(label+' ');
      for(let node=heading.nextElementSibling;node?.matches('p, .equation');node=node.nextElementSibling){
        if(/^(Методы|Формулы|Теоремы):/.test(node.textContent))break;
        condition.append(node.cloneNode(true));
      }
      openPad('planimetry-book-'+chapter.slug+'-'+heading.id,condition,null,{geometry:true});
    };
    heading.append(button);
  }
  for(const id of ['exercises','tasks']){
    const anchor=article.querySelector('#'+id);
    if(!anchor)continue;
    const picks=element('nav','','task-links');
    picks.setAttribute('aria-label',anchor.textContent);
    const type=id==='tasks'?'variant':'exercise';
    for(const heading of article.querySelectorAll('[id^="'+type+'-"]')){
      const label=heading.textContent.split('-').pop().replace('УПР','');
      const a=chapterLink(chapter,label,heading.id);
      a.setAttribute('aria-label',heading.textContent);
      picks.append(a);
    }
    anchor.after(picks);
  }
  return nav;
}
function showChapter(chapter,data,glyphs){
  const group=chapter.group;
  if(group.startsWith('grade-'))rememberTopic(chapter.slug);
  resourcePositions.set(group,destination(chapter));
  content.classList.add('resource-browser');
  const tools=topTools(group.startsWith('grade-')?'reading':group);
  const links=topLinks(group);
  if(group.startsWith('grade-')){
    const back=tools.querySelector('.course-back');
    const target=url(route(group));
    target.searchParams.set('topic',chapter.slug);
    back.href=target;
  }
  const layout=element('div','','resource-layout');
  const aside=sidebar(chapter,data);
  const work=element('article','','resource-work');
  const heading=intro(chapter.title);
  const meta=element('div','','chapter-meta');
  meta.append(element('span','А. Ю. Яковличев'),element('span',pageRange(chapter)));
  heading.prepend(meta);
  const text=fragment(data[chapter.id],glyphs);
  const quick=readingTools(text,chapter);
  if(quick.childElementCount)heading.append(quick);
  const neighbors=element('nav','','reader-next');
  const pos=chapters.indexOf(chapter);
  const prev=chapters[pos-1],next=chapters[pos+1];
  if(prev)neighbors.append(chapterLink(prev,'← '+prev.title));
  if(next)neighbors.append(chapterLink(next,next.title+' →'));
  else neighbors.append(link('К оглавлению','contents'));
  work.append(heading,text,neighbors);
  aside.append(links);
  layout.append(aside,work);
  content.append(tools,layout);
  const menu=aside.querySelector('.resource-index');
  const current=menu.querySelector('[aria-current]');
  if(menu.clientHeight)menu.scrollTop+=current.getBoundingClientRect().top-menu.getBoundingClientRect().top-menu.clientHeight/3;
  return text;
}

function getPart(params,article,group){
  for(const kind of ['exercise','variant']){
    if(params.has(kind))return kind+'-'+Number(params.get(kind));
  }
  if(params.has('part'))return params.get('part');
  if(group.startsWith('grade-')&&params.has('card')){
    const offset=group==='grade-9'?4:3;
    return ['exercises','tasks'][Number(params.get('card'))-offset];
  }
  if(params.has('page')){
    const n=Number(params.get('page'));
    const mark=article.querySelector('[data-page="'+n+'"]');
    if(mark&&!mark.matches(':first-child')){mark.id='page-'+n;return mark.id;}
  }
}
function jump(article,part){
  if(!part)return;
  const target=document.getElementById(part);
  if(!target||!article.contains(target))return;
  const details=target.closest('details');
  if(details)details.open=true;
  if(target.matches('.problem')){
    for(const a of article.querySelectorAll('.task-links a')){
      if(a.getAttribute('aria-label')===target.textContent)a.setAttribute('aria-current','location');
    }
  }
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
}
const legacy={'#page-1':'#/','#page-21':'#/methods/areas','#page-45':'#/grade-8/8-1',
  '#page-94':'#/grade-9/9-1','#page-50':'#/grade-8/8-1','#page-100':'#/grade-9/9-1'};
let version=0;
async function render(focus=false){
  const token=++version;
  document.querySelector('.book-zoom[open]')?.close();
  if(legacy[location.hash])history.replaceState(null,'',legacy[location.hash]);
  const params=new URLSearchParams(location.search);
  const [,group='',slug='']=(location.hash||'#/').split('/');
  const catalog=!group||(!slug&&group.startsWith('grade-')&&group in titles);
  const grade=catalog?(group||lastGrade):null;
  const index=group==='contents';
  const candidates=inGroup(group).filter(c=>!slug||c.slug===slug);
  const chapter=(!catalog&&!index)&&(candidates.find(c=>c.card===Number(params.get('card')))||candidates[0]);
  let data,glyphs;
  if(grade||chapter){
    content.setAttribute('aria-busy','true');
    try{[data,glyphs]=await Promise.all([load(grade||group),load('glyphs')]);}
    catch(error){
      if(token!==version)return;
      content.removeAttribute('aria-busy');
      const retry=element('button','Повторить');
      retry.onclick=()=>render(true);
      content.replaceChildren(intro('Не удалось загрузить раздел'),retry,link('К оглавлению','contents'));
      return;
    }
  }
  if(token!==version)return;
  content.removeAttribute('aria-busy');
  content.replaceChildren();
  content.className=chapter?'reading':'catalog';
  let currentURL=()=>new URL(location.href),article;
  if(index)showContents();
  else if(grade)currentURL=home(grade,data,glyphs);
  else if(chapter)article=showChapter(chapter,data,glyphs);
  else content.append(intro('Раздел не найден'),link('К оглавлению','contents'));
  const nav=[link('Полное оглавление','contents'),link('К занятиям',''),...sections.map(s=>link(s.title,s.id))];
  nav.find(a=>a.hash===route(group))?.setAttribute('aria-current','page');
  const h1=content.querySelector('h1');
  shell({label:titles[group]||'',title:'А. Ю. Яковличев',nav,items:[contentsLinks(chapter)],url:currentURL,id:chapter?.slug||group});
  document.title=h1.textContent+' – Аксиома';
  if(focus){h1.focus({preventScroll:true});window.scrollTo(0,0);}
  if(article)jump(article,getPart(params,article,group));
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a');
  if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button||
    a.origin!==location.origin||a.pathname!==location.pathname||!a.hash.startsWith('#/'))return;
  event.preventDefault();
  if(a.href!==location.href)history.pushState(null,'',a.href);
  render(true);
});
window.addEventListener('popstate',()=>render(true));
window.addEventListener('hashchange',()=>render(true));
render();
