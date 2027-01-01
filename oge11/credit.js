'use strict';

function openCredit(draftButton){
  document.title='Зачёт по свойствам функции – Аксиома';
  const hub=document.querySelector('#root');
  const storageKey='axioma.credit.v1';
  const cases=Object.fromEntries(creditCases.map(item=>[item.id,item]));
  const labels=['А','Б','В','Г'];
  const nav='<nav class="crumb"><a href="#credit">← К выбору варианта</a></nav>';
  let state={round:null,notes:{}};
  try {state=JSON.parse((globalThis.axiomStore || localStorage).getItem(storageKey)) || state;} catch {}
  function save(){
    try {(globalThis.axiomStore || localStorage).setItem(storageKey,JSON.stringify(state));}
    catch {document.querySelector('#storage-note').hidden=false;}
  }
  function show(html){
    hub.innerHTML=html;
    window.scrollTo(0,0);
    const heading=hub.querySelector('h1');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  const pick=sel=>hub.querySelector(sel);
  function shuffle(items){
    const copy=[...items];
    for(let i=copy.length-1;i>0;i--){
      const other=Math.floor(Math.random()*(i+1));
      [copy[i],copy[other]]=[copy[other],copy[i]];
    }
    return copy;
  }
  function button(id,text,primary=false){
    return '<button id="'+id+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
  }
  function value(c,x){
    const [a,h,d]=c.shape;
    if(c.family==='line')return a*x+h;
    if(c.family==='quad')return a*(x-h)**2+d;
    if(c.family==='cube')return x**3;
    if(c.family==='root')return x>=0?Math.sqrt(x):NaN;
    return x===0?NaN:a/x;
  }
  function graph(c,label){
    let path='',started=false;
    for(let t=-240;t<=240;t++){
      const x=t/40,y=value(c,x);
      if(!Number.isFinite(y)){started=false;continue;}
      path+=(started?'L':'M')+xy(x).toFixed(2)+' '+yy(Math.max(-15,Math.min(15,y))).toFixed(2);
      started=true;
    }
    return graphSvg({label}).replace('#334d68','#5f6581').replace('</svg>','<path d="'+path+'" stroke="#6633b8" stroke-width="2.6" fill="none"/></svg>');
  }
  function options(c,topic){
    if(topic===6)return shuffle([c.id,...c.graph]);
    const correct=c.values[topic];
    const sameFamily=creditCases.filter(item=>item.family===c.family).map(item=>item.values[topic]);
    const alternatives=shuffle([...new Set(sameFamily)].filter(answer=>answer!==correct));
    const other=shuffle(creditDistractors[topic].filter(answer=>answer!==correct && !alternatives.includes(answer)));
    return shuffle([correct,...[...alternatives,...other].slice(0,3)]);
  }
  function makeRound(selection,repeat){
    const chosen=cases[selection];
    const all=shuffle(Object.keys(creditFamilies));
    const qs=repeat || creditTopics.map((_,topic)=>{
      const family=all[topic%all.length];
      const c=chosen || shuffle(creditCases.filter(item=>item.family===family))[0];
      return {id:c.id,topic};
    });
    state.round={selection,review:!!repeat,index:0,answers:[],items:qs.map(({id,topic})=>({id,topic,choices:options(cases[id],topic)}))};
    save();
    if(location.hash==='#credit/test')render();
    else location.hash='credit/test';
  }
  function menu(){
    const families=Object.entries(creditFamilies).map(([id,fam],i)=>
      '<li><a class="set-card" href="#credit/write/'+id+'"><b>Вариант '+(i+1)+'</b><span>'+formatMath(fam.formula)+'</span></a></li>').join('');
    const groups=Object.entries(creditFamilies).map(([id,fam])=>'<optgroup label="'+fam.title+'">'+creditCases.filter(c=>c.family===id).map(c=>'<option value="'+c.id+'">'+escapeHtml(c.family==='hyp'?'Гипербола, k = '+signed(c.shape[0]):c.formula)+'</option>').join('')+'</optgroup>').join('');
    const round=state.round;
    const resume=round?'<a class="btn" href="#credit/test">'+(round.index<round.items.length?'Продолжить попытку':'Последний результат')+'</a>':'';
    show(`<div class="trainer-sheet menu-grid">
      <section class="stack"><h1>Пробный зачёт</h1>
        <p>Семь вопросов. Отвечай без подсказок, а в конце получишь разбор по каждому свойству.</p>
        ${resume}
        <form class="stack" id="credit-start">
          <label for="credit-case">Функция для тренировки</label>
          <select id="credit-case"><option value="mixed">Все функции вперемешку</option>${groups}</select>
          <output id="credit-formula" class="formula" for="credit-case" hidden></output>
          ${button('begin-credit','Начать попытку',true)}
        </form>
        <a class="to-bank" href="bank.html#/oge/11">Решать задание № 11 →</a>
      </section>
      <section class="stack"><h2>Как на зачёте</h2>
        <p>Выбери вариант. Распиши все свойства в тетради, разбери случаи и построй графики. Затем сверяй себя по ключу.</p>
        <ul class="credit-variants">${families}</ul>
      </section>
    </div>`);
    const select=pick('#credit-case');
    const formula=pick('#credit-formula');
    select.onchange=()=>{
      const chosen=cases[select.value];
      formula.hidden=chosen?.family!=='hyp';
      formula.innerHTML=formula.hidden?'':formatMath(chosen.formula);
    };
    pick('#credit-start').onsubmit=e=>{e.preventDefault();makeRound(select.value);};
  }
  function isRight(item,answer){
    return answer===(item.topic===6?item.id:cases[item.id].values[item.topic]);
  }
  function test(){
    const run=state.round;
    if(!run){menu();return;}
    const item=run.items[run.index];
    if(!item){results(run);return;}
    const c=cases[item.id];
    const choices=item.choices.map((choice,i)=>'<label class="credit-option"><input type="radio" name="credit-choice" value="'+i+'" required><b>'+labels[i]+'</b>'+
      (item.topic===6?graph(cases[choice],'Вариант графика '+labels[i]):'<span>'+formatMath(choice)+'</span>')+'</label>').join('');
    const formula=formatMath(c.formula);
    show(`<section class="trainer-sheet play-card">
      <div class="split">${nav}<span class="muted">Вопрос ${run.index+1} из ${run.items.length}</span></div>
      <form id="credit-answer" class="quiz-content ${item.topic===6?'graph-question':''}">
        <div class="stack"><h1>${creditTopics[item.topic]}</h1>
          <div class="formula-row"><span class="formula">${formula}</span></div>
          <p>${creditPrompts[item.topic]}</p>
        </div>
        <div role="group" aria-label="Варианты ответа" class="credit-choices ${item.topic===6?'credit-graphs':''}">${choices}</div>
      </form>
      <div class="actions"><button id="submit-credit" class="primary" form="credit-answer">${run.index===run.items.length-1?'Завершить и проверить':'Далее →'}</button></div>
    </section>`);
    pick('.formula-row').append(draftButton('credit-'+c.id+'-'+item.topic,formula+'<br>'+creditPrompts[item.topic]));
    pick('#credit-answer').onsubmit=e=>{
      e.preventDefault();
      const selected=pick('input[name=credit-choice]:checked');
      if(!selected)return;
      run.answers.push(item.choices[Number(selected.value)]);
      run.index++;
      save();
      test();
    };
  }
  function results(run){
    const errors=run.items.filter((item,i)=>!isRight(item,run.answers[i]));
    const lines=run.items.map((item,i)=>{
      const c=cases[item.id],answer=run.answers[i];
      const right=isRight(item,answer);
      const review=item.topic===6?
        '<div class="credit-compare">'+(!right?'<figure>'+graph(cases[answer],'Твой выбор')+'<figcaption>Твой выбор</figcaption></figure>':'')+
        '<figure>'+graph(c,'Правильный график')+'<figcaption>Правильный график</figcaption></figure></div>':
        '<p><b>Ключ</b> '+formatMath(c.values[item.topic])+(!right?'<br><b>Твой ответ</b> '+formatMath(answer):'')+'</p>';
      return '<details class="credit-review" '+(!right?'open':'')+'><summary><span class="'+(right?'right-text':'wrong-text')+'">'+(right?'Верно':'Повторить')+'</span> '+creditTopics[item.topic]+' <span class="muted">'+formatMath(c.formula)+'</span></summary>'+
        review+'<p class="muted">'+formatMath(creditFamilies[c.family].keys[item.topic])+'</p></details>';
    }).join('');
    show('<section class="trainer-sheet stack">'+nav+'<h1>'+(run.review?'Результат работы над ошибками':'Результат пробного зачёта')+'</h1>'+
      '<p class="meta">Верно '+(run.items.length-errors.length)+' из '+run.items.length+'</p><div>'+lines+'</div>'+
      '<div class="actions">'+(errors.length?button('retry-credit','Повторить ошибки',true):'')+button('new-credit','Новая попытка')+'</div></section>');
    pick('#new-credit').onclick=()=>makeRound(run.selection);
    if(errors.length)pick('#retry-credit').onclick=()=>makeRound(run.selection,errors);
  }
  function sketchCases(id){
    if(id!=='line')return creditCases.filter(c=>c.family===id);
    const specs=[[1,2],[1,0],[1,-2],[0,2],[0,0],[0,-2],[-1,2],[-1,0],[-1,-2]];
    const sign=n=>n>0?'> 0':n<0?'< 0':'= 0';
    return specs.map(([k,b])=>({family:'line',shape:[k,b],formula:'k '+sign(k)+', b '+sign(b)}));
  }
  function written(id){
    const fam=creditFamilies[id],marked=state.notes[id] || {};
    const formula=formatMath(fam.formula);
    const topics=creditTopics.map((topic,i)=>
      `<button class="property" type="button"><b>${i+1})</b><span>${topic}</span><i></i></button>`).join('');
    const props=fam.keys.map((key,i)=>{
      const figures=i===6?'<div class="credit-sketches">'+sketchCases(id).map(c=>'<figure>'+graph(c,'Схематичное изображение для '+c.formula)+'<figcaption>'+formatMath(c.formula)+'</figcaption></figure>').join('')+'</div>':'';
      return `<section class="property-work" hidden>
        <div class="split"><h2>${creditTopics[i]}</h2></div>
        <p class="formula">${formula}</p>
        <p>${creditPrompts[i] && i!==6 ? creditPrompts[i] : 'Построй график в тетради.'}</p>
        <details class="credit-review"><summary>Сверить с ключом</summary>
          <p>${formatMath(key)}</p>${figures}
          <div class="actions">
            <button type="button" data-mark="ok" data-topic="${i}" aria-pressed="${marked[i]==='ok'}">Вспомнил сам</button>
            <button type="button" data-mark="review" data-topic="${i}" aria-pressed="${marked[i]==='review'}">Нужно повторить</button>
          </div>
        </details>
      </section>`;
    }).join('');
    show(`<section class="trainer-sheet stack written">
      <div class="split">${nav}<span class="meta" id="written-count" aria-live="polite"></span></div>
      <h1>${fam.title}</h1>
      <p>Запиши по памяти семь свойств и построй график в тетради. Если ответ зависит от коэффициентов, распиши все случаи. После этого открой пункты и отметь, где ответ совпал с ключом.</p>
      <div class="menu-grid"><div class="properties">${topics}</div><div>${props}</div></div>
    </section>`);
    const rows=[...hub.querySelectorAll('.property')];
    const cards=[...hub.querySelectorAll('.property-work')];
    function select(index,saveLink){
      rows.forEach((row,i)=>{
        row.setAttribute('aria-pressed',String(index===i));
        cards[i].hidden=i!==index;
      });
      if(saveLink){
        history.replaceState(history.state,'','#credit/write/'+id+'/'+(index+1));
        if(matchMedia('(max-width:800px)').matches)cards[index].scrollIntoView({block:'start'});
      }
    }
    rows.forEach((row,i)=>{
      row.onclick=()=>select(i,true);
      cards[i].querySelector('.split').append(draftButton('write-'+id+'-'+i,creditTopics[i]+'<br>'+formula));
    });
    const pos=Number(location.hash.split('/')[3])-1;
    select(rows[pos]?pos:0,false);
    function count(){
      rows.forEach((row,i)=>{
        const flag=row.querySelector('i');
        flag.textContent=marked[i]==='ok'?'✓':marked[i]==='review'?'↻':'';
        flag.className=marked[i]==='ok'?'right-text':'wrong-text';
        flag.setAttribute('aria-label',marked[i]==='ok'?'Вспомнил':marked[i]==='review'?'На повторение':'');
      });
      const knows=Object.values(marked).filter(value=>value==='ok').length;
      pick('#written-count').textContent='Вспомнил сам: '+knows+' из 7. Нужно повторить: '+(Object.keys(marked).length-knows)+'.';
    }
    hub.querySelectorAll('[data-mark]').forEach(control=>control.onclick=()=>{
      marked[control.dataset.topic]=control.dataset.mark;
      state.notes[id]=marked;
      const details=control.closest('details');
      details.querySelectorAll('[data-mark]').forEach(button=>button.setAttribute('aria-pressed',String(button===control)));
      save();count();
    });
    count();
  }
  function render(){
    const [,mode,id]=location.hash.slice(1).split('/');
    if(mode==='test')test();
    else if(mode==='write' && Object.hasOwn(creditFamilies,id))written(id);
    else menu();
  }
  window.addEventListener('hashchange',render);
  render();
}
