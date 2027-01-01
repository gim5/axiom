import {openPad,pencil} from './pad.js?v=6';

const all=(parent,selector)=>[...parent.querySelectorAll(selector)];
const text=node=>node.textContent.replace(/\s+/g,' ').trim();
function el(tag,cls='',label=''){
  const node=document.createElement(tag);
  node.className=cls;
  if(label)node.textContent=label;
  return node;
}

// Keep the diagram in the same coordinate system as the strokes. Don't copy
// the highlighted solution, or rely on page CSS when exporting the SVG.
function diagram(svg){
  if(!svg)return null;
  const copy=svg.cloneNode(true);
  const parts=all(copy,'*');
  all(svg,'*').forEach((part,i)=>{
    const css=getComputedStyle(part);
    for(const prop of ['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin',
      'font-size','font-weight','font-family','text-anchor','paint-order']){
      parts[i].style.setProperty(prop,css.getPropertyValue(prop));
    }
  });
  copy.querySelectorAll('.selection,defs').forEach(part=>part.remove());
  copy.querySelectorAll('.zero').forEach(point=>{
    point.style.cssText='fill:#6633b8;stroke:white;stroke-width:1.5';
  });
  copy.removeAttribute('class');
  return copy;
}

function pen(label,launch){
  const button=el('button','ax-pencil');
  button.type='button';
  button.innerHTML=pencil;
  button.title=label;
  button.setAttribute('aria-label',label);
  button.onclick=launch;
  return button;
}

function draft(key,condition,svg,preview){
  const heading=el('div');
  for(const part of condition)heading.append(typeof part==='string'?part:part.cloneNode(true),' ');
  heading.querySelectorAll('button,details,.number,svg:not(.q-system svg)').forEach(child=>child.remove());
  heading.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
  openPad(key,heading,diagram(svg),{geometry:true,preview});
}

// Move the original controls, including their handlers. Only the static
// expressions in the picker are duplicated. The input and solution stay unique.
function task(node,i){
  const form=node.matches('form');
  const label=el('b');
  let number;
  if(form){
    number=text(node.querySelector('.number'));
    label.append(...node.querySelector('.expression').cloneNode(true).childNodes);
    node.querySelector('label').classList.add('q-sr');
  }else if(node.matches('details')){
    const summary=node.querySelector('summary');
    label.append(...summary.childNodes);
    const idx=label.querySelector('.q-index');
    if(idx){number=text(idx).replace(')','');idx.remove()}
    const first=label.firstChild;
    const prefix=first?.nodeType===3 && first.data.match(/^(\d+)\)\s*/);
    if(prefix){number=prefix[1];first.deleteData(0,prefix[0].length)}
    summary.textContent=node.querySelector('svg,.sign-axis,details,br')?'Разбор':'Ответ';
  }else{
    label.append(...node.childNodes);
    node=null;
  }
  return {node,label,number:number||String(i+1)};
}

function practice(page,items,changed,prompt,context){
  const {section,key}=page;
  if(!items.length)throw Error('Нет заданий для '+key);
  const list=el('div','ax-problems');
  const work=el('div','q-work');
  const title=section.querySelector('h2');
  const promptLine=prompt||section.querySelector('.q-prompt,:scope > p');
  if(promptLine)promptLine.classList.add('q-prompt');
  section.classList.add('q-practice-page');
  const container=items[0].parentElement;
  const group=container.id?container:el('div');
  group.className='q-pair';
  group.replaceChildren(list,work);

  section.replaceChildren(title,...(promptLine?[promptLine]:[]),group);
  let current=0;
  const tasks=items.map(task);
  // The optional third input joins four textbook questions in its own list.
  if(page.slug==='extra')tasks.forEach((item,i)=>item.number=String(i+1));
  const buttons=tasks.map(({node,label,number},i)=>{
    const row=el('div');
    const pick=el('button','ax-pick');
    pick.type='button';
    pick.append(el('span','',number+')'),label);
    const card=el('div','q-active');
    const header=el('div','q-task');
    const id=key+'-'+(node?.querySelector('input')?.id||number);
    const preview=node?null:el('canvas');
    const launch=()=>draft(id,[context||promptLine||'',label],null,preview);
    const button=()=>pen('Черновик примера '+number,launch);
    const long=/[а-яё]{3}/i.test(text(label))||text(label).length>27;
    if(long)label.classList.add('q-long');
    header.append(label.cloneNode(true),button());
    card.append(header);
    if(node)card.append(node);
    else{
      // Show only work from a sheet the user has opened in this session.
      const sheet=el('button','q-paper');
      sheet.type='button';
      sheet.setAttribute('aria-label','Открыть черновик примера '+number);
      sheet.onclick=launch;
      sheet.append(preview);
      card.append(sheet);
    }
    pick.onclick=()=>{
      select(i);
      changed();
      if(matchMedia('(max-width:800px)').matches)card.scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
    };
    row.append(pick,button());
    list.append(row);
    work.append(card);
    return {card,pick};
  });
  function select(index){
    current=index;
    buttons.forEach(({card,pick},i)=>{
      card.hidden=i!==index;
      pick.setAttribute('aria-pressed',String(i===index));
    });
  }
  page.show=params=>{
    const i=Number(params?.get('example'))-1;
    select(buttons[i]?i:current);
  };
  page.write=params=>params.set('example',current+1);
}

// Reuse the original plot selector and the ten OGE questions. A link should
// restore the exact graph and operator, or the exact multiple-choice question.
function choices(page,changed,sets){
  const groups=sets.map(([param,selector])=>[param,all(page.section,selector)]);
  for(const [,buttons] of groups)buttons.forEach(b=>b.addEventListener('click',e=>{
    if(e.isTrusted)changed();
  }));
  page.show=params=>{
    for(const [param,buttons] of groups){
      const target=buttons[Number(params?.get(param))-1];
      if(target&&target.getAttribute('aria-pressed')!=='true')target.click();
    }
  };
  page.write=params=>{
    for(const [param,buttons] of groups)params.set(param,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1);
  };
}

function reader(page,changed){
  const {section,key}=page;
  section.querySelector('h2').classList.add('q-sr');
  choices(page,changed,[['example','#plots button'],['sign','#operators button']]);
  const name=section.querySelector('#function-name');
  const header=el('div','q-task');
  name.before(header);
  header.append(name,pen('Открыть черновик',()=>{
    const params=new URLSearchParams();
    page.write(params);
    draft(key+'-'+params.get('example')+'-'+params.get('sign'),[name],section.querySelector('#plot svg'));
  }));
}

function graphSteps(page){
  const {section}=page;
  const box=section.querySelector('.q-steps');
  if(page.slug==='compare'){
    const controls=box.querySelector('.switches');
    for(const step of all(box,'[data-step]')){
      const figure=step.querySelector('figure');
      const question=el('div','q-ask');
      question.append(...step.childNodes);
      step.append(figure,question);
    }
    controls.classList.add('q-step-buttons');
  }
  // The graph for #412 only becomes available when the teacher reveals it.
  const ref=box.querySelector('figure svg');
  const button=pen('Открыть черновик',()=>{
    const question=section.querySelector('.q-prompt');
    const active=box.querySelector('[data-step]:not([hidden]) .q-caption');
    const visible=!!ref.closest('details')?.open || !ref.closest('details');
    draft(page.key,question?[question]:['y = x² и y = 4.',active],visible?ref:null);
  });
  section.querySelector('h2').append(button);
}

function oge(page,changed){
  const switcher=page.section.querySelector('.switcher');
  choices(page,changed,[['example','.switcher > .switches button']]);
  all(switcher,'.oge-choice').forEach((task,i)=>{
    const rule=task.querySelector('.rule');
    const bar=el('div','q-task');
    rule.before(bar);
    bar.append(rule,pen('Черновик задания '+(i+1),()=>draft(page.key+'-'+(i+1),[rule],rule.querySelector('svg'))));
  });
}

function promptBeforeDetails(panel){
  const prompt=el('div','q-prompt');
  while(panel.firstChild&&!panel.firstChild.matches?.('details'))prompt.append(panel.firstChild);
  panel.prepend(prompt);
  return prompt;
}

// Each key denotes one teaching action. Legacy links counted headings only,
// skipping optional panels in lessons 5–8 and grouping each warm-up together.
const outlines={
  2:['branches','reader','roots','special','training','extra','errors','reverse','lines','final','home'],
  3:['warm','check','pair','ex406','ex408','training','compare','ex412','ex414','extra','final'],
  4:['warm','ex418','domains','ex419','training','ex424','home'],
  5:['warm','third','signs','algorithm','right','board','training','method','extra'],
  6:['warm','repeat','multiplicity','point','factors','board','factor','training','extra','home'],
  7:['check','warm','division','points','notebook','probe','algorithm','board','errors','training','extra'],
  8:['warm','test','board','training','extra','method','home']
};

export function coursePages(lesson,n,changed){
  const pages=[];
  let legacy=0;
  lesson.classList.add('ax-course');
  const sources=all(lesson,':scope > section,:scope > .panel');
  if(outlines[n].length!==sources.length)throw Error('Проверьте этапы урока '+n);
  const topic=lesson.querySelector('.lesson-title');
  if(topic)lesson.dataset.topicTitle=text(topic);
  lesson.querySelector('#score')?.classList.add('q-sr');
  function add(slug,title,section=el('section')){
    section.classList.add('q-page');
    section.dataset.card=slug;
    section.hidden=true;
    const page={slug,title,section,legacy,key:'quadratic-'+n+'-'+slug};
    if(!section.querySelector('h2'))section.prepend(el('h2','',title));
    if(['branches','crossings','warm-sign'].includes(slug)||(n===5&&['warm','negative'].includes(slug))){
      page.title='Разминка – '+title;
    }
    pages.push(page);
    return page;
  }
  function set(slug,title,items,context){
    const page=add(slug,title);
    practice(page,items,changed,null,context);
  }
  for(const [i,slug] of outlines[n].entries()){
    const source=sources[i];
    if(source.matches('section')||n===2)legacy++;
    const heading=source.querySelector('h2,summary').cloneNode(true);
    heading.querySelector('[role=status]')?.remove();
    const title=text(heading);
    const panel=source.querySelector('.panel');
    const id=n+'-'+slug;
    if(id==='2-branches'){
      for(const name of ['branches','crossings','warm-sign']){
        const box=source.querySelector('#'+name);
        const prompt=text(box.previousElementSibling);
        set(name,prompt,all(box,'details'),prompt);
      }
    }else if(id==='5-warm'){
      const prompts=all(panel,'p');
      const exercises=all(panel,':scope > details');
      prompts.forEach((p,j)=>set(j?'negative':'warm',text(p),exercises.slice(j?4:0,j?7:4),text(p)));
    }else if(id==='6-home'){
      const [required,optional]=all(panel,'ol');
      set(slug,title,all(required,'li'));
      set('optional',title+' – '+text(panel.querySelector('summary')).toLowerCase(),all(optional,'li'));
      const page=add('oge','ОГЭ № 13');
      page.title=title+' – '+page.title;
      const prompt=panel.querySelector('p');
      prompt.textContent=text(prompt).replace(/^ОГЭ № 13\. /,'');
      page.section.append(prompt,panel.querySelector('.switcher'));
      oge(page,changed);
    }else if(id==='7-check'){
      const page=add(slug,title);
      page.section.append(source.querySelector('details'));
      page.section.querySelector('summary').textContent='Сверить ответы';
    }else if(slug==='extra'){
      const items=id==='3-extra'?all(source,'.q-extra form,.q-extra ~ details'):
        all(source,':scope > details > details,:scope > details > ol > li,#extra > details');
      set(slug,title,items);
    }else{
      const page=add(slug,title,source);
      const h=source.querySelector('h2');
      if(slug==='reader')reader(page,changed);
      else if(slug==='training'||id==='2-final')practice(page,all(source,'form'),changed);
      else if(['ex406','ex408'].includes(slug)||id==='8-home')practice(page,all(panel,'li'),changed);
      else if(['warm','roots','special','errors','ex418','domains','ex419','ex424','right','board','method',
        'point','factors','points','notebook'].includes(slug)){
        practice(page,all(source,':scope > .panel > details,:scope > .q-domains > .panel > details'),changed,
          panel.querySelector(':scope > p'),['factors','method','domains','errors'].includes(slug)?title:null);
      }else if(slug==='compare'||slug==='ex412'){
        if(slug==='ex412')promptBeforeDetails(panel);
        graphSteps(page);
      }else if(slug==='reverse'||slug==='lines'){
        const question=panel.querySelector('h3');
        question.append(pen('Открыть черновик',()=>draft(page.key,[question])));
      }else if(id==='3-final'||slug==='ex414'){
        const question=id==='3-final'?source.querySelector('p'):promptBeforeDetails(panel);
        question.classList.add('q-prompt');
        h.append(pen('Открыть черновик',()=>draft(page.key,[question])));
      }else if(slug==='factor'){
        const item=task(panel.querySelector('details'),0);
        const condition=el('div','q-task');
        condition.append(item.label,pen('Открыть черновик',()=>draft(page.key,[item.label])));
        panel.prepend(condition);
      }else if(['pair','third','signs','repeat','multiplicity','division','probe'].includes(slug)){
        const expressions=all(source,'.rule,:scope > .panel > .pair > div');
        h.append(pen('Открыть черновик',()=>draft(page.key,[title,...expressions])));
      }
    }
  }
  lesson.replaceChildren(...pages.map(page=>page.section));
  return pages;
}
