import {appendText} from './math.js?v=dec21';
import {padButton} from './studio.js?v=resources1';
import {units} from './edition.js?v=dec21';
import {checkAnswer} from './workbook-answer.js?v=dec21';

const storageKey='axiom.planimetry.workbook.20261221';
const completed=new Set();
try {
  const values=JSON.parse((globalThis.axiomStore||localStorage).getItem(storageKey));
  if(Array.isArray(values))for(const key of values)completed.add(key);
} catch {}
function remember(key) {
  completed.add(key);
  try {(globalThis.axiomStore||localStorage).setItem(storageKey,JSON.stringify([...completed]));}catch{}
}

function node(tag,text='',className=''){
  const el=document.createElement(tag);
  if(text)appendText(el,text);
  if(className)el.className=className;
  return el;
}
function action(text,fn,className=''){
  const el=node('button',text,className);
  el.type='button';
  el.onclick=fn;
  return el;
}

function keypad(field,multiple){
  const row=node('div','','wb-tools');
  const keys=[['√','Квадратный корень'],['/','Дробная черта'],['(','Открывающая скобка'],[')','Закрывающая скобка'],[',','Десятичная запятая']];
  if(multiple)keys.push([';','Разделить ответы']);
  for(const [key,name] of keys) {
    const b=action(key==='/'?'[□/□]':key,()=>{
      field.setRangeText(key,field.selectionStart,field.selectionEnd,'end');
      field.dispatchEvent(new Event('input',{bubbles:true}));
      field.focus({preventScroll:true});
    });
    b.title=name;
    b.setAttribute('aria-label',name);
    row.append(b);
  }
  return row;
}

// Numeric checks and written proofs have different completion criteria.
function response(record,key,unordered,onCorrect){
  const result=node('div','','wb-response');
  const proof=node('details','','course-fold wb-proof');
  proof.append(node('summary','Разбор'));
  const solution=Array.isArray(record.solution)?record.solution:record.solution.split('\n');
  for(const line of solution)if(line.trim())proof.append(node('p',line));
  if(record.answer)proof.append(node('p','Ответ. '+record.answer,'wb-key'));
  if(!record.values?.length){
    const show=action('Сверить решение',()=>{
      show.hidden=true;
      proof.hidden=false;
      proof.open=true;
      proof.querySelector('summary').focus();
    });
    proof.hidden=true;
    const mark=action('Решение проверено',()=>{
      onCorrect();
      mark.disabled=true;
    });
    mark.disabled=completed.has(key);
    proof.append(mark);
    result.append(show,proof);
    return result;
  }

  const count=record.values.length;
  const form=node('form');
  const label=node('label',count===1?'Ответ':unordered?'Ответы в любом порядке через точку с запятой':'Ответы по порядку через точку с запятой','course-answer-label');
  const field=node('input');
  field.type='text';
  field.autocomplete='off';
  field.name='answer';
  field.spellcheck=false;
  field.id='wb-'+key;
  field.maxLength=300;
  field.inputMode='decimal';
  field.placeholder=count===1?'Ответ':count+' значения';
  if(count>4)field.placeholder=count+' значений';
  label.htmlFor=field.id;
  const controls=node('div','','course-answer');
  const check=node('button','Проверить','primary');
  check.type='submit';
  controls.append(field,check);
  const output=node('p','','flag');
  output.setAttribute('role','status');
  output.hidden=proof.hidden=true;
  const entry='ax:planimetry:input:'+key;
  // A signed-in user's text must not be restored for a different account.
  if(!globalThis.axiomStore){
    try {field.value=sessionStorage.getItem(entry)||'';}catch{}
  }
  field.addEventListener('input',()=>{
    output.hidden=proof.hidden=true;
    proof.open=false;
    field.removeAttribute('aria-invalid');
    if(!globalThis.axiomStore)try{sessionStorage.setItem(entry,field.value);}catch{}
  });
  form.onsubmit=e=>{
    e.preventDefault();
    const status=checkAnswer(field.value,record.values,unordered);
    const ok=status==='correct';
    output.textContent={
      empty:'Введи ответ.',
      count:'Нужно указать '+count+(count===1?' значение.':count<5?' значения.':' значений.'),
      syntax:'Проверь запись дроби, корня и скобок.',
      wrong:'Пока неверно. Проверь вычисления или открой разбор.',
      correct:'Верно'
    }[status];
    output.hidden=false;
    output.classList.toggle('bad',!ok);
    field.setAttribute('aria-invalid',String(!ok));
    proof.hidden=!ok&&status!=='wrong';
    if(ok)onCorrect();
    else field.focus({preventScroll:true});
  };
  form.append(label,controls,keypad(field,count>1),output);
  result.append(form,proof);
  return result;
}

export function workbookStage(id,kind,records,figure,finish) {
  const final=kind==='variant';
  const unit=units[id], number=id.replace('-','.');
  const title=final?'Задачи № 25':'Подводящие упражнения';
  const block=node('section','','course-panel wb-stage');
  block.dataset.card=kind;
  const header=node('div','','wb-header');
  const heading=node('h2',title);
  const list=node('div','','wb-select');
  list.setAttribute('role','group');
  list.setAttribute('aria-label',final?'Вариант задачи':'Номер упражнения');
  header.append(heading,list);
  const work=node('div','','wb-layout'+(final?' wb-final':''));
  block.append(header,work);
  const parts=new Map();
  const key=i=>id+'-'+kind+'-'+(i+1);
  let current=0;
  const picks=records.map((record,i)=>{
    const b=action(final?record.label:String(i+1),()=>select(i,true));
    b.setAttribute('aria-label',final?'Вариант '+record.label:'Упражнение '+(i+1));
    b.classList.toggle('wb-done',completed.has(key(i)));
    list.append(b);
    return b;
  });

  function build(i){
    const record=records[i];
    const code=number+'-'+record.label;
    const left=final?figure(id,i):node('aside','','wb-note');
    if(!final)left.append(node('h3','В тетрадь'),node('p',unit.note));
    const right=node('div','','wb-question');
    const bar=node('div','','wb-meta');
    const caption=node('h3','№ '+code);
    const task=record.task.replace(/([.?!]|[Нн]айдите) (?=[а-л]\) )/gu,'$1\n');
    bar.append(caption,node('span','с. '+record.page),padButton('book-'+key(i),'№ '+code+'. '+task,left.querySelector('svg')));
    right.append(bar,node('p',task,'course-task'),response(record,key(i),final,()=>{
      if(!completed.has(key(i)))remember(key(i));
      picks[i].classList.add('wb-done');
      if(final)finish(id);
    }));
    return [left,right];
  }
  function select(index,save){
    current=index;
    if(!parts.has(index))parts.set(index,build(index));
    work.replaceChildren(...parts.get(index));
    picks.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
    if(save){
      const target=new URL(location.href);
      target.searchParams.delete('stage');
      target.searchParams.delete(final?'exercise':'variant');
      target.searchParams.set('card',Array.from(block.parentElement.querySelectorAll(':scope > [data-card]')).indexOf(block)+1);
      target.searchParams.set(kind,index+1);
      history.replaceState(history.state,'',target);
      if(matchMedia('(max-width:800px)').matches)work.scrollIntoView({block:'start'});
    }
    try{sessionStorage.setItem('ax:planimetry:'+id+':'+kind,index);}catch{}
  }
  return {
    key:kind,node:block,title,
    query:()=>[kind,current+1],
    activate:()=>{
      const params=new URLSearchParams(location.search);
      let index=current;
      if(params.has(kind))index=Number(params.get(kind))-1;
      else if(!parts.size){
        try{index=Number(sessionStorage.getItem('ax:planimetry:'+id+':'+kind));}catch{}
      }
      select(records[index]?index:0,false);
    }
  };
}
