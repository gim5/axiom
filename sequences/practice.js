import {m,prose,escape,check,range} from './math.js';
import {taskName,tasks} from './tasks.js';
import {rules} from './course.js';

export function squares(){
  const shapes=range(6).map(k=>{
    const d=200*Math.pow(.5,(k-1)/2);
    return '<rect width="'+d+'" height="'+d+'" x="'+(120-d/2)+'" y="'+(120-d/2)+'" transform="rotate('+(45*(k-1))+' 120 120)"/>';
  }).join('');
  return '<svg class="squares" aria-label="Рис. 108. Квадраты с вершинами в серединах сторон" viewBox="0 0 240 240" fill="none" stroke="#41385e" stroke-width="1.7">'+shapes+'</svg>';
}
function responses(item,s) {
  return item.answers.map((expected,i)=>{
    const value=s.values?.[i]??'';
    if(item.membership&&value.trim().toLowerCase()==='нет')return expected==='нет'?'ok':'wrong';
    if(item.membership&&expected==='нет'){
      const status=check(value,0);
      return status==='ok'?'wrong':status;
    }
    return check(value,expected);
  });
}
export function activity(item,s) {
  const {text,labels,answers,table,unit=''}=item;
  const inputs=labels.map((label,j)=>'<label>'+m(label)+(table?'':' =')+
    '<input autocomplete="off" aria-label="'+label.replaceAll('_',' ')+'" spellcheck="false" maxlength="32" data-entry="'+j+'" value="'+escape(s.values?.[j]??'')+'">'+unit+'</label>').join('');
  const box=table?'<div class="columns fill" style="--num:6"><div class="labels"><span>'+m('n')+'</span><span>'+m('a_n')+'</span></div>'+inputs+'</div>':
    '<div class="fields">'+inputs+'</div>';
  const context=(item.highlight?'<button type="button" data-toggle="highlight" aria-pressed="'+!!s.highlight+'">Выделить данные</button>':'')+
    (item.compare?'<button type="button" data-toggle="compare" aria-pressed="'+!!s.compare+'">Два способа</button>':'');
  const more=s.compare?'<div class="two-methods"><div><small>Система</small>'+m('b_1 + 4d = 11')+'<br>'+m('b_1 + 10d = −7')+'</div><div><small>Переходы от 5 к 11</small>'+m('b_11 − b_5 = 6d')+'</div></div>':'';
  const review=item.rule?'<button type="button" data-toggle="rule" aria-pressed="'+!!s.rule+'">Сверить правило</button>':'';
  const attempted=s.checked&&item.verify&&responses(item,s).every(outcome=>outcome==='ok'||outcome==='wrong');
  const reference=s.rule&&item.rule?'<div class="reference">'+prose(rules[item.rule])+'</div>':'';
  return '<div class="question '+(s.highlight?'lit':'')+'"><div>'+prose(text)+'</div>'+(item.figure?squares():'')+'</div>'+more+reference+
    (item.membership?'<small>Введи номер или слово «нет».</small>':'')+
    (answers.length?box:'')+
    '<div class="row">'+(answers.length?'<button type="submit" class="primary">Проверить</button>':'')+context+review+
    (attempted?'<button type="button" data-toggle="verify">Подстановка</button>':'')+'</div>'+
    '<output aria-live="polite"></output>'+(attempted&&s.verify?'<div class="verify">'+prose(item.verify)+'</div>':'');
}
export function practice(card,state,bookOpen=false) {
  if(bookOpen&&card.book){
    const text='Выполните по учебнику';
    return {id:'book',body:'<div class="reading book"><p>'+text+'</p><b class="task-id">'+card.book+'</b></div>',
      pad:text+' '+card.book};
  }
  const id=card.ids[state.idx]||card.ids[0],job=tasks[id];
  const s=(state.entries??={})[id]??={};
  const nav=card.ids.map(i=>'<button data-job="'+i+'" aria-pressed="'+(id===i)+'">'+taskName(i)+'</button>').join('');
  const body=(card.ids.length>1?'<div class="row">'+nav+'</div>':'<b class="task-id">'+taskName(id)+'</b>')+
    '<form novalidate>'+activity(job,s)+'</form>';
  const blank=job.table?'<br>'+m('n')+' &emsp; 1 &emsp; 2 &emsp; 3 &emsp; 4 &emsp; 5 &emsp; 6':'';
  return {body,pad:taskName(id)+'. '+prose(job.text)+blank,job,s,id};
}
export function feedback(job,s,form) {
  if(!s.checked)return;
  const states=responses(job,s);
  const result=form.querySelector('output');
  const fail=states.includes('empty')?'empty':states.includes('syntax')?'syntax':states.includes('wrong')?'wrong':'ok';
  const msg={empty:'Заполни все поля.',syntax:job.membership?'Введи число или слово «нет».':'Введи число, десятичную или обыкновенную дробь, например 1/3.',wrong:'Пока неверно. '+job.tip,ok:'Верно'};
  result.className=fail;
  result.textContent=msg[fail];
  form.querySelectorAll('input').forEach((el,i)=>el.setAttribute('aria-invalid',String(states[i]!=='ok')));
}
