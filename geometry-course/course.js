import { referenceFigures, referenceCaptions } from './reference-figures.js?v=resources1';
import { examples, bookExamples } from './examples.js?v=dec21';
import { figures } from './diagrams.js';
import { appendText, searchable } from './math.js?v=dec21';
import { checks } from './checks.js';
import {units, edition, appendixPages} from './edition.js?v=dec21';
import { challenges, lessons as warmups } from './lessons.js?v=dec21';
import { methods } from './methods.js?v=dec21';
import { references } from './reference.js?v=dec21';

import {mountShell,padButton} from './studio.js?v=resources1';
import {practiceFigure} from './practice-figures.js?v=1';

const lessons=warmups.map(item=>({...item,...units[item.id]}));
let book;
async function loadBook(){
  const [{workbookStage},{drills},{tasks},{workbookFigure}]=await Promise.all([
    import('./workbook.js?v=resources1'),import('./workbook-drills.js?v=dec21'),
    import('./workbook-tasks.js?v=dec21'),import('./workbook-figures.js?v=dec21')
  ]);
  return {workbookStage,drills,tasks,workbookFigure};
}

const content = document.querySelector('#course-content');
const shell = mountShell();
const progressKey = 'pixel.planimetry-course.v1';
const saved = readProgress();
const sections = [
  { id: 'methods', title: 'Методы', description: 'Как выбрать построение, уравнение или теорему.' },
  { id: 'grade-8', title: '8 класс', description: '9 занятий. Площади, трапеции, касание и подобие.' },
  { id: 'grade-9', title: '9 класс', description: '7 занятий. Окружности, высоты и биссектрисы.' },
  { id: 'reference', title: 'Справочник', description: 'Формулы, признаки, свойства и теоремы.' }
];

function readProgress() {
  try {
    const seen = JSON.parse((globalThis.axiomStore || localStorage).getItem(progressKey));
    return new Set(Array.isArray(seen) ? seen : []);
  } catch {
    return new Set();
  }
}

function finish(id) {
  saved.add(id);
  try {
    (globalThis.axiomStore || localStorage).setItem(progressKey, JSON.stringify([...saved]));
    return true;
  } catch {
    return false;
  }
}

function element(tag, label = '', className = '') {
  const node = document.createElement(tag);
  if (label) appendText(node, label);
  if (className) node.className = className;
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

function panel(title, className = 'course-panel') {
  const block = element('section', '', className);
  block.append(element('h2', title));
  return block;
}

function details(label, ...nodes) {
  const block = element('details', '', 'course-fold');
  block.append(element('summary', label), ...nodes);
  return block;
}

function ordered(items) {
  const list = element('ol');
  items.forEach(text => list.append(element('li', text)));
  return list;
}

function listFor(section) {
  if (section === 'methods') return methods;
  if (section === 'reference') return references;
  return lessons.filter(lesson => lesson.id.startsWith(section.at(-1) + '-'));
}

const lessonNumber = id => id.split('-')[1];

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

function home(grade=lastGrade) {
  const lessons=listFor(grade);
  const controls=element('nav','','course-tools');
  controls.setAttribute('aria-label','Классы и материалы');
  const tabs=element('div','','class-picks');
  for(const section of sections.filter(s=>s.id.startsWith('grade-'))){
    const tab=link(section.title,section.id);
    if(grade===section.id)tab.setAttribute('aria-current','page');
    tabs.append(tab);
  }
  controls.append(tabs);
  for(const section of sections.filter(s=>!s.id.startsWith('grade-'))){
    const resource=link('',section.id,'','course-resource');
    if(resourcePositions.has(section.id))resource.href=resourcePositions.get(section.id);
    resource.append(sectionDrawing(section.id),element('span',section.title));
    controls.append(resource);
  }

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
    button.append(element('span',number),element('strong',lesson.title));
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
    const meta=element('p','Занятие '+lesson.id.replace('-','.')+'　с. '+lesson.pages,'meta');
    const actions=element('div','','lesson-actions');
    const start=link('К занятию',grade,lesson.id);
    start.href=url(start.hash,1);
    actions.append(start);
    for(const [key,title,count] of [
      ['exercise','Упражнения',book.drills[lesson.id].length],
      ['variant','Задачи № 25',book.tasks[lesson.id].length]
    ]){
      const a=link(title+' ('+count+')',grade,lesson.id);
      const target=new URL(a.href);
      target.searchParams.set(key,1);
      a.href=target;
      actions.append(a);
    }
    preview.replaceChildren(meta,element('h2',lesson.title),element('p',lesson.lead),
      book.workbookFigure(lesson.id,0),actions);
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
  const credit=element('p','','course-credit');
  const author=element('a','Андрея Яковличева');
  author.href='https://yakovlichev.ru/p/workbooks/';
  credit.append('По задачнику ',author,' для ОГЭ № 25, редакция от '+edition+'.');
  content.classList.add('course-home');
  content.append(intro('Сложная планиметрия','','ОГЭ № 25'),controls,layout,credit);
  return topicURL;
}

function back(section, item = '', title = section.title) {
  return link('← ' + title, section.id, item, 'course-back');
}

function quiz(model,key,figure) {
  const block = panel('Проверь первый ход');
  const form = element('form', '', 'stack');
  const choices = element('fieldset', '', 'course-choices');
  choices.append(element('legend', model.question));
  model.choices.forEach((value, index) => {
    const label = element('label');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'choice';
    radio.value = String(index);
    radio.required = true;
    label.append(radio, element('span', value));
    choices.append(label);
  });
  const output = element('p', '', 'flag');
  output.hidden = true;
  output.setAttribute('role', 'status');
  const explanation = details('Разбор',element('p',model.explanation));
  explanation.hidden = true;
  form.append(choices, element('button', 'Проверить ход','primary'), output, explanation);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const correct = Number(new FormData(form).get('choice')) === model.correct;
    output.classList.toggle('bad', !correct);
    output.textContent = correct ? 'Верно' : 'Пока неверно';
    explanation.hidden = !correct;
    output.hidden = false;
  });
  form.addEventListener('change', () => {
    output.hidden = explanation.hidden = true;
    explanation.open = false;
  });
  block.querySelector('h2').append(padButton('quiz-'+key,model.question,figure));
  if(figure){
    block.classList.add('with-figure');
    block.append(figure);
  }
  block.append(form);
  return block;
}

function practice(task, id, extra=false) {
  const lessonId = extra?'':id;
  const key = id+(extra?'-extra':'');
  const figure = practiceFigure(key,task.task);
  const block = panel(lessonId ? 'Разминка' : 'Задача на несколько шагов');
  const fieldId = lessonId ? 'course-answer' : 'course-challenge-answer';
  block.classList.add('with-figure');
  block.querySelector('h2').append(padButton('task-'+key,task.task,figure));
  const form = element('form', '', 'stack');
  const label = element('label', 'Числовой ответ', 'course-answer-label');
  label.htmlFor = fieldId;
  const input = element('input');
  input.id = fieldId;
  input.name = 'answer';
  input.inputMode = 'decimal';
  input.autocomplete = 'off';
  input.placeholder = 'Введи число';
  const output = element('p', '', 'flag');
  output.setAttribute('role', 'status');
  output.hidden = true;
  const controls = element('div', '', 'course-answer');
  controls.append(input, element('button', 'Проверить ответ', 'primary'));
  form.append(label, controls, output);
  form.addEventListener('input', () => { output.hidden = true; input.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim().replace(',', '.').replace('−', '-');
    const numeric = /^[+-]?\d+(?:\.\d+)?$/u.test(value);
    const correct = numeric && Number(value) === Number(task.answer);
    output.classList.toggle('bad', !correct);
    input.setAttribute('aria-invalid',String(!correct));
    output.textContent = correct?'Верно':'Пока неверно';
    output.hidden = false;
  });
  const work = element('div','','course-work');
  work.append(element('p', task.task,'course-task'),form);
  task.hints.forEach((hint,i)=>work.append(details('Подсказка '+(i+1),element('p',hint))));
  work.append(details('Разбор',element('p',task.solution)));
  block.append(figure,work);
  return block;
}

const oldRoutes = {
  '#page-1': route(),
  '#page-21': route('methods', 'areas'),
  '#page-45': route('grade-8', '8-1'),
  '#page-94': route('grade-9', '9-1'),
  '#page-50': route('grade-8', '8-1'),
  '#page-100': route('grade-9', '9-1')
};

function stage(key,node,legacy) {
  node.dataset.card = key;
  return {key,node,legacy,title:node.querySelector('h2').textContent};
}

function areaModel() {
  const block = panel('Подвижный чертёж');
  const direct = element('a','Открыть чертёж на отдельной странице','course-text-link');
  direct.href = 'geometry25.html';
  const page = stage('model',block);
  page.activate = () => {
    if(block.querySelector('iframe'))return;
    const frame = element('iframe','','course-model');
    frame.title = 'Интерактивная модель метода площадей';
    frame.src = 'geometry25.html?embed=1';
    frame.addEventListener('load',()=>{
      const main = frame.contentDocument.querySelector('main');
      if(!main)return;
      const resize = () => {
        const height = Math.ceil(main.getBoundingClientRect().height);
        if(height>0)frame.style.height = height+'px';
      };
      new frame.contentWindow.ResizeObserver(resize).observe(main);
      resize();
      const canvas = main.querySelector('#diagram');
      block.querySelector('h2').append(padButton(()=> 'area-D'+main.querySelector('#point-d').value,
        main.querySelector('.geometry-model p').textContent,canvas));
    });
    block.append(frame,direct);
  };
  return page;
}

function addFigurePads(grid,key,prompt) {
  for(const [index,figure] of [...grid.children].entries()){
    const caption = figure.querySelector('figcaption');
    const svg = figure.querySelector('svg');
    caption.append(padButton(key+'-'+index,prompt||caption.textContent,svg));
  }
}

function methodPage(method) {
  const steps = panel('Как применять');
  steps.append(ordered(method.steps));
  const example = examples[method.id];
  const worked = panel('Разбор задачи');
  const drawings = figures(method.id);
  if(method.id==='trapezoid'){
    steps.append(element('h3','Четыре построения при AD > BC'),drawings);
    addFigurePads(drawings,'method-trapezoid');
  } else if(drawings.childElementCount>1){
    addFigurePads(drawings,'method-'+method.id,example.task);
  }
  const task = element('p',example.task,'course-task');
  const proof = details('Разбор',element('p',example.idea),ordered(example.proof),element('p',example.trap,'course-tip'));
  const work = element('div');
  const more = element('p',method.example);
  more.append(padButton('method-more-'+method.id,method.example));
  work.append(task,proof);
  const extra = bookExamples[method.id];
  if(extra){
    const prompt = element('p',extra.task);
    prompt.append(padButton('method-book-'+method.id,extra.task));
    work.append(details('Пример № '+extra.number+' из задачника, с. '+extra.page,
      prompt,details('Разбор примера',ordered(extra.steps))));
  }
  work.append(details('Ещё один пример',more));
  const hasDrawing = method.id!=='trapezoid' && drawings.childElementCount;
  if(hasDrawing) {
    if(drawings.childElementCount===1)worked.classList.add('with-figure');
    worked.append(drawings);
  }
  const figure = hasDrawing?drawings.querySelector('svg'):null;
  if(!hasDrawing||drawings.childElementCount===1){
    worked.querySelector('h2').append(padButton('method-'+method.id,example.task,figure));
  }
  worked.append(work);
  const related = panel('Связанные темы');
  const ref = references.find(item=>item.id===method.reference);
  related.append(link(ref.title,'reference',ref.id,'course-text-link'));
  for(const l of lessons.filter(item=>item.methods.includes(method.id))){
    related.append(link(l.id[0]+' класс, занятие '+lessonNumber(l.id)+' – '+l.title,
      'grade-'+l.id[0],l.id,'course-text-link'));
  }
  related.append(element('p','По материалам задачника А. Ю. Яковличева по ОГЭ № 25 ('+edition+'), с. '+
    example.pages+'. Задачи и решения адаптированы и дополнены.','course-credit'));
  const stages = [stage('steps',steps,1),stage('example',worked,2)];
  if(method.model)stages.push(areaModel());
  if(checks.has(method.id))stages.push(stage('quiz',quiz(checks.get(method.id),method.id),3));
  stages.push(stage('related',related,checks.has(method.id)?4:3));
  return stages;
}

function lessonPage(section,lesson) {
  const related = panel('Что повторить');
  const relevant=lesson.methods.map(id=>methods.find(m=>m.id===id));
  for(const method of relevant)related.append(link(method.title,'methods',method.id,'course-text-link'));
  const refs=new Set(relevant.map(m=>m.reference));
  for(const ref of references.filter(r=>refs.has(r.id))){
    related.append(link('Справочник. '+ref.title,'reference',ref.id,'course-text-link'));
  }
  related.append(element('p','А. Ю. Яковличев, задачник по № 25 ОГЭ, '+edition+', с. '+lesson.pages+'.','course-credit'));
  const items = listFor(section.id), i = items.indexOf(lesson);
  const next = element('nav','','course-neighbors');
  next.setAttribute('aria-label','Соседние занятия');
  if(i>0)next.append(link('← Предыдущее занятие',section.id,items[i-1].id,'btn'));
  if(i+1<items.length)next.append(link('Следующее занятие →',section.id,items[i+1].id,'btn'));
  related.append(next);
  const model = checks.get(lesson.id);
  const figure = ['8-2','8-4','8-5','8-8','9-2','9-3','9-6','9-7'].includes(lesson.id)
    ? practiceFigure(lesson.id,model.question) : null;
  const pages = [stage('quiz',quiz(model,lesson.id,figure),1),stage('task',practice(lesson,lesson.id),2)];
  const challenge = challenges[lesson.id];
  if(challenge)pages.push(stage('challenge',practice(challenge,lesson.id,true),3));
  const relatedPage=stage('related',related,pages.length+1);
  pages.push(
    book.workbookStage(lesson.id,'exercise',book.drills[lesson.id],null,finish),
    book.workbookStage(lesson.id,'variant',book.tasks[lesson.id],book.workbookFigure,finish),
    relatedPage
  );
  return pages;
}

function referencePage(ref) {
  return ref.entries.map((entry,i)=>{
    const diagrams = referenceFigures(entry.figures);
    addFigurePads(diagrams,'reference-'+ref.id+'-'+entry.figures.join('-'));
    const block = panel(entry.title);
    block.append(diagrams,...entry.lines.map(s=>element('p',s)));
    block.append(element('p','А. Ю. Яковличев, '+edition+', с. '+appendixPages[ref.id][i]+'.','course-credit'));
    return stage('entry-'+(i+1),block);
  });
}

const resourcePositions=new Map();
function resourceBrowser(section,item,heading,pages){
  pages.forEach((page,index)=>{
    const activate=page.activate;
    page.activate=()=>{
      resourcePositions.set(section.id,url(route(section.id,item.id),index+1));
      activate?.();
    };
  });
  const isRef=section.id==='reference';
  content.classList.add('resource-browser');
  const bar=element('nav','','course-tools');
  bar.setAttribute('aria-label','Разделы курса');
  bar.append(link('← К занятиям','','','course-back'));
  for(const s of sections.filter(s=>s.id==='methods'||s.id==='reference')){
    const tab=link('',s.id,'','course-resource');
    tab.append(sectionDrawing(s.id),element('span',s.title));
    if(section===s){
      tab.href=location.href;
      tab.setAttribute('aria-current','page');
      tab.onclick=e=>{e.preventDefault();expand(true);search.focus();};
    }else if(resourcePositions.has(s.id))tab.href=resourcePositions.get(s.id);
    bar.append(tab);
  }
  const layout=element('div','','resource-layout');
  const sidebar=element('aside','','resource-sidebar');
  const work=element('div','','resource-work');
  const search=element('input','','course-search');
  search.id='course-search';
  search.type='search';
  search.placeholder=isRef?'Найти статью':'Найти метод';
  search.setAttribute('aria-label',search.placeholder);
  const toggle=element('button',isRef?'Все статьи':'Все методы','resource-toggle');
  const menu=element('nav','','resource-index');
  menu.id='resource-index';
  menu.setAttribute('aria-label',section.title);
  toggle.setAttribute('aria-controls',menu.id);
  toggle.setAttribute('aria-expanded','false');
  const expand=open=>toggle.setAttribute('aria-expanded',String(open));
  toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
  const empty=element('p','Совпадений нет.','muted');
  empty.setAttribute('role','status');
  empty.hidden=true;
  const rows=[], groups=[];
  function add(parent,control,title,words){
    control.className='resource-choice';
    control.append(element('span',title));
    parent.append(control);
    rows.push({control,title:searchable(title),text:searchable(words.join(' '))});
  }
  function reveal(control){
    const group=control.closest('details');
    if(group)group.open=true;
    expand(false);
    if(!menu.clientHeight)return;
    const top=control.getBoundingClientRect().top-menu.getBoundingClientRect().top;
    if(top<0 || top+control.offsetHeight>menu.clientHeight)
      menu.scrollTop+=top-menu.clientHeight/2;
  }
  if(isRef){
    for(const ref of references){
      const group=element('details');
      group.open=ref===item;
      group.append(element('summary',ref.title));
      groups.push(group);
      menu.append(group);
      ref.entries.forEach((entry,i)=>{
        const local=ref===item;
        const pick=local?element('button'):link('',section.id,ref.id);
        if(local){
          pages[i].pick=pick;
          const activate=pages[i].activate;
          pages[i].activate=()=>{
            activate();
            if(pick.hidden){search.value='';filter();}
            reveal(pick);
          };
        }else pick.href=url(pick.hash,i+1);
        add(group,pick,entry.title,[ref.title,...entry.lines,...referenceCaptions(entry.figures)]);
      });
    }
  }else{
    for(const [i,method] of methods.entries()){
      const a=link('',section.id,method.id);
      a.append(element('small',String(i+1).padStart(2,'0')));
      if(method===item){
        a.setAttribute('aria-current','page');
        a.onclick=e=>{
          if(e.ctrlKey||e.metaKey||e.shiftKey)return;
          e.preventDefault();
          search.value='';
          filter();
          reveal(a);
          heading.querySelector('h1').focus();
        };
      }
      add(menu,a,method.title,[method.cue,...method.steps,method.example]);
    }
    const stages=element('div','','method-tabs');
    const names={steps:'Шаги',example:'Разбор',model:'Чертёж',quiz:'Проверка',related:'По теме'};
    for(const page of pages){
      page.pick=element('button',names[page.key]);
      stages.append(page.pick);
    }
    heading.append(stages);
  }
  function filter(){
    const term=searchable(search.value);
    let count=0;
    for(const row of rows){
      row.control.hidden=!(row.title.includes(term)||row.text.includes(term));
      if(!row.control.hidden)count++;
    }
    for(const group of groups){
      group.hidden=!group.querySelector('.resource-choice:not([hidden])');
      group.open=term?!group.hidden:!!group.querySelector('button');
    }
    empty.hidden=count!==0;
    menu.scrollTop=0;
    expand(true);
  }
  search.oninput=filter;
  search.onkeydown=e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      const term=searchable(search.value);
      const best=rows.find(r=>r.title.includes(term))||rows.find(r=>!r.control.hidden);
      best?.control.click();
    }
  };
  sidebar.onkeydown=e=>{
    if(e.key==='Escape'){
      e.preventDefault();
      search.value='';
      filter();
      expand(false);
      if(toggle.offsetWidth)toggle.focus();
    }
  };
  menu.append(empty);
  sidebar.append(search,toggle,menu);
  work.append(heading,...pages.map(p=>p.node));
  layout.append(sidebar,work);
  content.append(bar,layout);
  if(!isRef)reveal(menu.querySelector('[aria-current]'));
}

// Keep forms and open explanations alive when following a cross-reference.
const cache = new Map();
let renderId=0;
async function render(focus=false) {
  const request=++renderId;
  let current = oldRoutes[location.hash] ?? (location.hash || route());
  if(current===route('methods')||current===route('reference')){
    const sectionId=current.slice(2);
    current=route(sectionId,listFor(sectionId)[0].id);
    history.replaceState(history.state,'',url(current,1));
  }
  if(oldRoutes[location.hash])history.replaceState(null,'',current);
  const [,id,itemId] = current.match(/^#\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/u) ?? [];
  const section = sections.find(entry=>entry.id===id);
  const item = itemId && section ? listFor(id).find(entry=>entry.id===itemId) : undefined;
  const grade = id?.startsWith('grade-');
  const browsing=current===route() || (grade && section && !itemId);
  if((browsing || (grade && item)) && !book){
    content.setAttribute('aria-busy','true');
    try{book=await loadBook();}
    catch{
      if(request===renderId){
        content.replaceChildren(intro('Не удалось загрузить занятие'),link('К занятиям',id,'','btn'));
        content.removeAttribute('aria-busy');
      }
      return;
    }
    if(request!==renderId)return;
  }
  content.removeAttribute('aria-busy');
  const nav = [link('Курс',''),...sections.map(s=>link(s.title,s.id))];
  nav.find(a=>a.hash===route(section?.id))?.setAttribute('aria-current','page');
  content.replaceChildren();
  content.className = item?'reading':'catalog';
  const items = [], end = grade && section?back(section,'','К урокам'):link('К занятиям','');
  let stages = [];
  let topicURL;
  if(browsing)topicURL=home(id);
  else if(!section||(itemId&&!item))content.append(intro('Страница не найдена'),link('К разделам курса','','','btn'));
  else {
    if(grade)rememberTopic(item.id);
    const heading = intro(item.title);
    if(grade)content.append(heading);
    if(id==='reference'){
      heading.append(element('p',item.intro,'course-lead'));
      stages = referencePage(item);
    }else{
      stages = cache.get(itemId) ?? (grade?lessonPage(section,item):methodPage(item));
      // Never retain an iframe from another document when changing sections.
      if(grade)cache.set(itemId,stages);
      if(!stages[0].node.querySelector('.course-lead')){
        stages[0].node.prepend(element('p',item.idea??item.cue,'course-lead'));
      }
      if(grade)content.append(...stages.map(page=>page.node));
    }
    if(!grade)resourceBrowser(section,item,heading,stages);
    const group = element('div','',grade?'grade-numbers':'topic-list');
    for(const entry of listFor(id)){
      const choice = link(grade?lessonNumber(entry.id):entry.title,id,entry.id);
      if(grade)choice.setAttribute('aria-label','Занятие '+lessonNumber(entry.id)+' – '+entry.title);
      if(entry===item)choice.setAttribute('aria-current','page');
      group.append(choice);
    }
    items.push(grade?back(section):link('← К занятиям','','','course-back'),group);
  }
  const label = item && grade ? section.title+', урок '+lessonNumber(itemId) : item?section.title:'';
  shell({label,title:item?.title??section?.title??'Планиметрия',nav,items,stages,
    url:i=>{
      if(topicURL)return topicURL();
      const target=url(current,item?i:undefined);
      const query=stages[i-1]?.query?.();
      if(query)target.searchParams.set(...query);
      return target;
    },end,id:itemId||id||'home'});
  content.querySelector('.resource-work')?.append(content.querySelector('.ax-bottom'));
  const heading = content.querySelector('h1');
  document.title = heading.textContent+' – Аксиома';
  if(focus){
    heading.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

document.addEventListener('click',e=>{
  const a = e.target.closest('a');
  if(!a || e.defaultPrevented || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || e.button!==0 ||
    a.pathname!==location.pathname || !a.hash.startsWith('#/'))return;
  e.preventDefault();
  if(a.href===location.href)return;
  history.pushState(null,'',a.href);
  render(true);
});
window.addEventListener('popstate',()=>render(true));
window.addEventListener('hashchange',()=>render(true));
render();
