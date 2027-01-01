import {openPad,pencil} from './quadratic/pad.js?v=6';

const byId=id=>document.getElementById(id);
const course=byId('course');
const winter=byId('winter-27').shadowRoot;
const units=['bernoulli-one','bernoulli-two','unit-3','unit-4','unit-5'].map(byId);
const decks=units.map(()=>[]);
const legacy=new Map(Array.from(course.querySelectorAll('section'),s=>[s.id,[...s.querySelectorAll('h2,h3')]]));
const children=id=>[...byId(id).children];
const node=(tag,cls,...contents)=>{
  const el=document.createElement(tag);
  el.className=cls;
  el.append(...contents);
  return el;
};
const group=(...items)=>node('div','ber-group',...items);
const split=(left,right)=>node('div','ber-split',left,right);
const heading=title=>node('h2','',title);
const fold=(title,...items)=>node('details','',node('summary','',title),...items);
const action=(title,fn)=>{
  const b=node('button','',title);
  b.type='button';
  b.onclick=fn;
  return b;
};

// Move existing activities intact so that their handlers, inputs and model state survive navigation.
function card(id,key,title,...items){
  const element=node('div','ber-card',...items);
  const number=Number(id.match(/^lesson-(\d)/)?.[1]||1);
  byId(id).append(element);
  element.dataset.card=key;
  const entry={id,key,title,element,number};
  decks[number-1].push(entry);
  return entry;
}
function pen(page,part,caption,...sources){
  const b=action('',()=>{
    const title=document.createElement('span');
    for(const src of sources){
      const clone=src.cloneNode(true);
      clone.querySelectorAll('details,button,input,output,svg,[hidden],.ba,form,.hint-body,.ax-pencil').forEach(el=>el.remove());
      clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
      if(clone.textContent.trim())title.append(...clone.childNodes,' ');
    }
    const key=typeof part==='function'?part():part;
    openPad('bernoulli-'+page.number+'-'+page.key+'-'+key,title.textContent.trim()?title:caption);
  });
  b.title='Черновик. '+caption;
  b.setAttribute('aria-label',b.title);
  b.className='ax-pencil';
  b.innerHTML=pencil;
  return b;
}
function pairUp(nodes){
  const items=[];
  for(let i=0;i<nodes.length;i+=2)items.push(node('article','',nodes[i],nodes[i+1]));
  return items;
}
function problems(page,items,names,common=null){
  const list=node('div','ax-problems');
  const work=node('div','ber-work',...items);
  const picks=items.map((item,i)=>{
    const choose=action('',()=>{
      select(i);
      storePage();
      if(matchMedia('(max-width:800px)').matches)work.scrollIntoView({block:'start'});
    });
    choose.className='ax-pick';
    choose.append(node('span','',(i+1)+')'),node('b','',names[i]));
    const statement=item;
    const source=common?[common,statement]:[statement];
    list.append(node('div','',choose,pen(page,i+1,names[i],...source)));
    return choose;
  });
  let active=0;
  function select(index){
    active=items[index]?index:0;
    items.forEach((item,i)=>{
      item.hidden=i!==active;
      picks[i].setAttribute('aria-pressed',String(i===active));
    });
  }
  page.element.append(node('div','ber-problems',list,work));
  page.restore=params=>{if(params)select(Number(params.get('example'))-1)};
  page.write=params=>params.set('example',active+1);
  page.items=items;
  select(0);
}
function exerciseCard(id,key,title,item,...instructions){
  const art=item.querySelector(':scope > .ba');
  const page=card(id,key,title,...instructions,art?split(art,item):item);
  const forms=[...item.querySelectorAll('form')];
  const text=item.querySelector('p')||item;
  if(forms.length){
    forms.forEach((form,i)=>form.append(pen(page,i+1,title,text,...form.querySelectorAll('label'))));
  }else item.prepend(pen(page,1,title,text));
  return page;
}

function firstLesson(){
  const [question,condition,dice,,definition,examples,lab,until,tree]=children('theory');
  const intro=card('theory','success','Что будем считать успехом?',split(dice,group(question,condition)));
  condition.after(pen(intro,1,intro.title,question,condition));
  const recall=card('theory','warm','Вспомним изученное',heading('Вспомним изученное'));
  problems(recall,pairUp(children('warm')),['Два броска кубика','Изготовление подшипников','Стрелок']);
  const [label,copy,...discussion]=definition.children;
  card('theory','definition','Испытание Бернулли',label,copy,fold('Обсудим',...discussion));
  const [,coinText,coin,milkText,milkEnd]=examples.children;
  card('theory','coin','Игра в орлянку',split(coin,coinText));
  card('theory','milk','Контроль объёма молока',milkText,milkEnd);
  card('theory','forecast','Прогноз и эксперимент',lab);
  const parts=[...until.children];
  card('theory','trials','До первого успеха',...parts.slice(0,8));
  card('theory','paths','Вероятность пути',...parts.slice(8,12));
  const kolya=card('theory','six','Первая шестёрка',split(parts[14],group(parts[13],fold('Разбор',parts[15],parts[16]))));
  parts[13].after(pen(kolya,1,kolya.title,parts[13]));
  card('theory','rule','Когда наступит первый успех?',parts[17]);
  const treeNodes=children('tree-lab');
  byId('tree-lab').append(split(group(treeNodes[5],treeNodes[6]),group(...treeNodes.slice(0,5),...treeNodes.slice(7))));
  card('theory','tree','Дерево испытаний',tree);
  const worked=card('examples','examples','Разберём вместе',byId('examples').firstElementChild);
  problems(worked,children('worked'),['Кубик Тани','Стрелок']);
  const [,guide,,,quizTitle,quizGuide,score,,homework]=children('practice');
  const [common,...tasks]=children('tasks');
  const coins=card('practice','practice-coin','Монета до первого орла',common,guide);
  problems(coins,tasks.slice(0,4),['Два броска','Три решки, затем орёл','Три или четыре броска','Четыре решки'],common);
  exerciseCard('practice','practice-die','Единица или двойка',tasks[4]);
  const quiz=card('practice','quiz','Проверь себя',quizTitle,quizGuide,score);
  problems(quiz,children('quiz'),['Чётное число очков','Вероятность неудачи','Попадание в цель','Отправка сообщения','Первый орёл']);
  const hw=card('practice','home','Домашнее задание',homework);
  homework.prepend(pen(hw,1,hw.title,homework.querySelector('p'),byId('hw')));
}

function secondLesson(){
  const [title,instructions,recall,pairs,shot,tree,rules,repeat]=children('lesson-2');
  const review=card('lesson-2','warm','Что помним после перерыва?',title,instructions);
  const items=[...recall.children].map(d=>{
    const summary=d.querySelector('summary');
    const question=node('p','',...summary.childNodes);
    summary.textContent='Ответ';
    return node('article','',question,d);
  });
  problems(review,items,['Испытание Бернулли','Сумма вероятностей','Формула первого успеха','Число событий','Независимые испытания']);
  card('lesson-2','pairs','Найди вторую вероятность',pairs);
  const shots=card('lesson-2','shots','Сколько выстрелов понадобится?',shot,tree);
  shot.prepend(pen(shots,1,shots.title,...shot.querySelectorAll('p')));
  card('lesson-2','rules','Формулы первого успеха',rules);
  const [label,condition,...questions]=repeat.children;
  const practice=card('lesson-2','repeat','Вырази через p и q',label,condition);
  problems(practice,pairUp(questions),['Второе испытание','Позже четвёртого','Не позже шестого','От трёх до пяти'],condition);
  const [casesLab,scale,paths]=children('lesson-2-examples');
  const words=card('lesson-2-examples','words','Пойми условие',casesLab);
  casesLab.prepend(pen(words,()=>currentCase+1,words.title,...casesLab.querySelectorAll(':scope>p')));
  words.write=params=>params.set('example',currentCase+1);
  words.restore=params=>{
    const i=Number(params?.get('example'))-1;
    if(cases[i]&&i!==currentCase){currentCase=i;showCase()}
  };
  for(const id of ['next-case','prev-case'])byId(id).addEventListener('click',storePage);
  card('lesson-2-examples','scale','Как заменить слова в условии?',heading(scale.firstElementChild.textContent),...Array.from(scale.children).slice(1));
  exerciseCard('lesson-2-examples','range','От двух до четырёх попыток',paths);
  const [,guide,cheat]=children('lesson-2-practice');
  const rows=children('tasks-two');
  const sets=[
    ['coin','Монета','Ровно 4 броска','2 или 3 броска','Больше 2 бросков','Не больше 3 бросков'],
    ['die','Игральная кость','Ровно 2 броска','Ровно 3 броска','Ровно 6 бросков','Не более 4 бросков'],
    ['target','Стрелок','Ровно 5 попыток','От 2 до 4 попыток'],
    ['sms','Отправка СМС','Со второй попытки','Не позже шестой'],
    ['phone','Мобильный телефон','Четвёртый год','За три года'],
    ['tablet','Домашнее задание. Планшет','Третий год','Больше 3, но не больше 5 лет']
  ];
  for(const [key,name,...labels] of sets){
    const common=rows.shift();
    const page=card('lesson-2-practice',key,name,common);
    if(key==='coin')page.element.append(guide);
    problems(page,rows.splice(0,labels.length),labels,common.querySelector('p'));
    const select=page.restore;
    page.restore=params=>{select(params);page.element.append(cheat)};
  }
}

function series(){
  const [,guide,...recap]=children('lesson-4');
  const names=[['die','Бросок кубика'],['basket','Баскетболист'],['sms','СМС из леса'],['combinations','Вспомним сочетания'],['pascal-review','Сочетания по треугольнику Паскаля'],['coin','Семь бросков монеты']];
  recap.forEach((item,i)=>exerciseCard('lesson-4',...names[i],item,...(i?[]:[guide])));
  const [intro,note,lab,pascal]=children('lesson-4-theory');
  card('lesson-4-theory','outcomes','От последовательности к числу исходов',intro);
  card('lesson-4-theory','count','Число элементарных событий',note);
  card('lesson-4-theory','collect','Сколько последовательностей?',lab);
  card('lesson-4-theory','pascal','Треугольник Паскаля',pascal);
  const worked=children('lesson-4-examples');
  problems(card('lesson-4-examples','examples','Разберём вместе'),worked,['Пять испытаний','Стрелок, кубик и серия испытаний']);
  const [stack,count,title,hwGuide,hw]=children('lesson-4-practice');
  exerciseCard('lesson-4-practice','stack','Столбик монет',stack);
  exerciseCard('lesson-4-practice','fifteen','Серия из 15 испытаний',count);
  exerciseCard('lesson-4-practice','home','Домашнее задание',hw,title,hwGuide);
  const [before,...tasks]=children('lesson-5');
  problems(card('lesson-5','warm','Повторение',before),tasks,['Элементарные события','Число событий','Число успехов','Десять испытаний','Серия из n испытаний']);
  const [paths,formula,factors]=children('lesson-5-theory');
  card('lesson-5-theory','paths','Одна последовательность или несколько?',paths);
  card('lesson-5-theory','formula','Формула Бернулли',formula);
  card('lesson-5-theory','factors','Как прочитать формулу',factors);
  const [lead,...examples]=children('lesson-5-examples');
  problems(card('lesson-5-examples','examples','Задачи по формуле Бернулли',lead),examples,['Ровно два успеха','Стрелок','От четырёх до шести','Хотя бы один успех','Дополнительная задача']);
  const [dist,practice,home]=children('lesson-5-practice');
  const [h,question,modes,sliders,result,axes,chart,expression,table,reset]=dist.children;
  card('lesson-5-practice','distribution','Лаборатория формулы Бернулли',h,question,
    split(group(chart,axes,result),group(modes,sliders,reset)),expression,table);
  const [practiceLabel,...tasksFive]=practice.children;
  problems(card('lesson-5-practice','practice','Попробуй самостоятельно',practiceLabel),
    pairUp(tasksFive),['Четыре испытания','Шесть испытаний']);
  const [hwTitle,...homeTasks]=home.children;
  problems(card('lesson-5-practice','home','Домашнее задание',hwTitle),
    homeTasks.map(p=>node('article','',p)),['Три успеха из восьми','Два или три успеха','Вероятность события']);
  for(const number of [4,5]){
    const id='lesson-'+number+'-work';
    decks[number-1].push({id,number,key:'work',title:'Самостоятельная работа',element:byId(id)});
  }
}

// A card can contain both an editor and its live preview. Preserve the winter game's
// own hidden flags (notably the two possible outcomes of the last challenge).
function winterLesson(){
  const stages=[
    [['factory','Операция «Новый год»',1],['warm','Разминка. Первый успех',1],['boxes','Новый режим работы',1]],
    [['tree','Ёлка испытаний',2],['series','Серия испытаний Бернулли',3]],
    [['conveyor','Проверка упаковки',3],['path','Вероятность последовательности',2]],
    [['lights','Проверка гирлянды',2],['event','Вероятность события',2]],
    [['patterns','Соберите все узоры',2],['five','Пять лампочек',2],['main-tree','Главная ёлка',1]],
    [['garland','Гирлянда',1],['bag','Мешок с шарами',1],['snow','Снежный тир',1],['signals','Сигнальные огни',1],['extra','Проверьте себя',2]],
    [['lottery','Лотерея перед отправлением',3],['one','Хотя бы один успех',3],['finale','Последнее испытание',2]],
    [['summary','Конспект и домашнее задание',8]]
  ];
  const ids=byId('unit-3').dataset.routes.split(' ');
  const icons=winter.querySelectorAll('nav a svg');
  winter.querySelectorAll('section').forEach((section,i)=>{
    const original=[...section.children].filter(x=>!x.matches('footer'));
    let start=0;
    for(const [key,title,count] of stages[i]){
      const items=original.slice(start,start+count);
      start+=count;
      const page={number:3,key,title,element:section,id:ids[i],icon:icons[i]};
      decks[2].push(page);
      page.restore=()=>original.forEach(el=>el.toggleAttribute('data-off',!items.includes(el)));
      items.forEach((item,j)=>{
        if(!item.matches('article')||item.matches('.mission,.notes,.talk,.final-call,#assignment,#holiday'))return;
        const question=item.cloneNode(true);
        question.querySelectorAll('form,details,button,.zoom-card,.notes').forEach(el=>el.remove());
        question.querySelectorAll('h2,p,li').forEach(el=>el.append(' '));
        const forms=item.querySelectorAll('form');
        if(forms.length){
          forms.forEach((form,k)=>{
            const out=form.querySelector('output');
            out.before(pen(page,j+'-'+k,title,question,form.querySelector('label')));
            const hint=node('span','',out.dataset.hint);
            const more=fold('Подсказка',hint);
            form.append(more);
            // Keep the original format checks and per-answer hint, available on demand.
            function feedback(){
              if(!out.textContent)return;
              const ok=form.querySelector('input').getAttribute('aria-invalid')==='false';
              hint.textContent=ok?out.dataset.hint:out.textContent.replace('Пока неверно. ','');
              out.textContent=ok?'Верно':'Пока неверно';
              more.open=false;
            }
            form.addEventListener('submit',feedback);
            form.addEventListener('input',()=>{hint.textContent=out.dataset.hint;more.open=false});
            feedback();
          });
        }else if(question.textContent.trim()&&(item.matches('.do,.discussion')||
                 ['summary','main-tree','five','snow','bag','one'].includes(key))){
          item.append(pen(page,j,title,question));
        }
      });
    }
  });
  const css=node('style','',`
    :host{font-family:Inter,Arial,sans-serif}
    nav,footer,[data-off]{display:none!important}
    section:not([hidden]){display:flex;flex-direction:column;justify-content:center;min-height:calc(100svh - 226px);gap:16px}
    section>article,section>.night{margin:0;width:100%;max-width:100%;min-width:0;box-sizing:border-box}
    section:focus-visible{outline:none}
    section>article.mission{background:#101a44ed;color:white}
    section>article{border-radius:22px;box-shadow:none}
    section>article.do{background:white;color:#17152b;border:1px solid #e2e0ed}
    section>article.do:not(.mission):not(.notes) :is(h2,h3,summary,.math){color:#482385}
    section>article.do form button:not(.ax-pencil){background:#6432b8;color:white;border:0}
    section>article.do form input{border:1px solid #bdb8d3}
    section>article.do input[aria-invalid=true]~output{color:#9c3619!important}
    section>article.do input[aria-invalid=false]~output{color:#006961!important}
    section>article.do .zoom-card{background:#f6f2ff;color:#6432b8;border-color:#e2e0ed}
    section>article.do :is(.u,.good){color:#006961}
    section>article.do :is(.miss,.bad){color:#a62339}
    section form{grid-template-columns:minmax(0,1fr) 8em auto auto;align-items:center}
    section form details{margin:0;padding:0;grid-column:1/-1;border:none;font-size:16px}
    section form details summary{font-weight:550;min-height:44px;padding:8px 0}
    @media(max-width:780px){
      section form{grid-template-columns:minmax(0,1fr) auto auto;gap:8px}
      section form label{grid-column:1/-1}
      section form :is(button,input){padding:6px;min-width:0;width:100%;font-size:15px}
      section form button.ax-pencil{grid-column:3}
    }
    section>article p{max-width:none;overflow-wrap:anywhere}
    section>article :is(input,button){min-height:44px}
    :is(section,dialog) button.ax-pencil{background:white;color:#6432b8;border:1px solid #e2e0ed;display:inline-grid;place-items:center;min-width:44px;min-height:44px;padding:8px;border-radius:12px}
    button.ax-pencil svg{width:22px;height:22px}
    :is(section,dialog) form{flex-wrap:wrap}
    @media(max-width:600px){
      section:not([hidden]){min-height:0}
      section>article{padding:16px}
      section form>*{max-width:100%;min-width:0}
    }
  `);
  winter.append(css);
  byId('unit-3').addEventListener('bernoulli-reset',()=>go(3,0));
}

const bar=node('div','ax-top');
bar.innerHTML='<a href="lessons.html#statistics" aria-label="Вероятность и статистика"><img src="assets/topics/dice.webp" alt="">Испытания Бернулли</a><span></span><small></small><button aria-label="Содержание" aria-haspopup="dialog"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/></svg><span>Содержание</span></button><button aria-label="На весь экран"></button>';
const [,lesson,counter,menu,screen]=bar.children;
const drawer=node('dialog','ax-menu');
drawer.setAttribute('aria-label','Содержание');
drawer.innerHTML='<div><b>Содержание</b><button aria-label="Закрыть">×</button></div><nav aria-label="Уроки темы"></nav><strong></strong><section></section><a href="lessons.html#statistics">← Вероятность и статистика</a>';
const [,tabs,drawerTitle,steps]=drawer.children;
const copy=action('Скопировать ссылку',async()=>{
  const link=pageURL(current,index);
  try{await navigator.clipboard.writeText(link.href);copy.textContent='Ссылка скопирована'}
  catch{prompt('Ссылка на задание',link.href)}
});
const reset=action('Начать новогодний урок заново',()=>{drawer.close();byId('winter-reset').click()});
drawer.append(copy,reset);
drawer.querySelector('button').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.detail&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()};
menu.onclick=()=>{
  copy.textContent='Скопировать ссылку';
  drawer.showModal();
  steps.querySelector('[aria-current]').focus();
};
const fullControl=()=>document.querySelector('.lesson-screen:not(.screen-size)');
screen.onclick=()=>fullControl().click();
function updateScreen(){
  const control=fullControl();
  if(!control)return;
  screen.replaceChildren(control.querySelector('svg').cloneNode(true));
  screen.setAttribute('aria-label',control.title);
  screen.title=control.title;
}
document.addEventListener('fullscreenchange',updateScreen);
document.addEventListener('boardchange',updateScreen);
window.addEventListener('load',updateScreen);

let current,index;
const previous=action('‹　Назад',()=>go(current.number,index-1));
const next=action('',()=>{
  if(index+1===decks[current.number-1].length)location.assign('lessons.html#statistics');
  else go(current.number,index+1);
});
const bottom=node('div','ax-bottom',previous,next);
const links=[...course.querySelectorAll('.toolbar a')];
function pageURL(page,i,saveSelection=true){
  const url=new URL(location.pathname,location.origin);
  if(new URLSearchParams(location.search).get('guest')==='1')url.searchParams.set('guest','1');
  url.hash=page.id;
  url.searchParams.set('card',i+1);
  if(saveSelection)page.write?.(url.searchParams);
  return url;
}
function storePage(){
  history.replaceState(history.state,'',pageURL(current,index));
}
function setContents(number){
  [...tabs.children].forEach((a,i)=>i===number-1?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const name=number===3?'Операция «Новый год»':units[number-1].querySelector('h2').textContent;
  lesson.textContent='Урок '+number;
  drawerTitle.textContent=lesson.textContent+'. '+name;
  reset.hidden=number!==3;
  steps.replaceChildren(...decks[number-1].map((page,j)=>{
    const b=action(page.title,()=>{drawer.close();go(number,j)});
    if(page.icon)b.prepend(page.icon.cloneNode(true));
    return b;
  }));
}
function go(number,i,params=null){
  const deck=decks[number-1];
  if(!deck[i])return;
  if(current?.number!==number)setContents(number);
  current=deck[i];
  index=i;
  current.restore?.(params);
  if(!params)storePage();
  route(); // Preserve the shared tree, local classwork lifecycle and original section links.
  if(number===3)byId('unit-3').dispatchEvent(new Event('bernoulli-stage'));
  for(const entry of deck){
    if(entry.element.matches('.ber-card'))entry.element.hidden=entry!==current;
  }
  [...steps.children].forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  counter.textContent=(i+1)+' из '+deck.length;
  previous.disabled=!i;
  next.textContent=i===deck.length-1?'К урокам　→':'Далее　→';
  try{sessionStorage.setItem('ax:bernoulli-'+number,String(i))}catch{}
  window.scrollTo({top:0,behavior:'instant'});
  current.element.tabIndex=-1;
  if(!params)current.element.focus({preventScroll:true});
}
function restore(){
  if(drawer.open)drawer.close();
  const hash=location.hash.slice(1);
  const number=decks.findIndex(d=>d.some(page=>page.id===hash))+1||1;
  const deck=decks[number-1];
  const params=new URLSearchParams(location.search);
  let page=deck.findIndex(p=>p.id===hash);
  if(page<0)page=0;
  const requested=Number(params.get('card'))-1;
  const old=legacy.get(hash)?.[Number(params.get('stage'))-1];
  if(old){
    const target=deck.findIndex(entry=>entry.element.contains(old));
    if(target>=0){
      page=target;
      const which=deck[page].items?.findIndex(item=>item.contains(old));
      if(which>=0)params.set('example',which+1);
    }
  }else if(deck[requested]&&(deck[requested].id===hash||hash===links[number-1].hash.slice(1)||!hash)){
    page=requested;
  }else if(!hash&&!params.has('card')){
    try{page=Number(sessionStorage.getItem('ax:bernoulli-1'))||0}catch{}
    if(!deck[page])page=0;
  }
  if(deck[page].id!==hash)history.replaceState(history.state,'',pageURL(deck[page],page,false));
  go(number,page,params);
}
function start(){
  firstLesson();
  secondLesson();
  winterLesson();
  series();
  course.querySelectorAll('section:not(.classwork)').forEach(section=>{
    [...section.children].forEach(el=>{if(!el.matches('.ber-card'))el.remove()});
  });
  course.querySelectorAll('summary').forEach(s=>{if(s.textContent==='Решение')s.textContent='Разбор'});
  course.querySelectorAll('.copy-note>small').forEach(s=>{s.textContent='В тетрадь'});
  course.querySelectorAll('.task-label').forEach(s=>{
    if(/^\d+\./.test(s.textContent))s.textContent=s.textContent.replace('.',')');
  });
  drawer.querySelector('nav').append(...links.map((a,i)=>{
    const tab=node('a','',String(i+1));
    tab.title=a.textContent;
    tab.setAttribute('aria-label',tab.title);
    tab.href=pageURL(decks[i][0],0,false);
    tab.onclick=e=>{
      if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
      e.preventDefault();
      drawer.close();
      if(current.number===i+1)return;
      history.pushState(null,'',tab.href);
      go(i+1,0);
    };
    return tab;
  }));
  document.body.classList.add('ax-one');
  course.prepend(bar);
  const sheet=node('div','ber-sheet',...units,bottom);
  course.append(sheet);
  document.body.append(drawer);
  updateScreen();
  restore();
  window.addEventListener('hashchange',restore);
  window.addEventListener('popstate',restore);
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||winter.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    if(e.composedPath()[0].closest('input,textarea,select,[contenteditable=true],[role=slider]'))return;
    const keys=e.altKey?['PageUp','PageDown']:['ArrowLeft','ArrowRight'];
    if(keys.includes(e.key)){e.preventDefault();go(current.number,index+(e.key===keys[0]?-1:1))}
  });
}
start();
