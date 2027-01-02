import test from 'node:test';
import assert from 'node:assert/strict';
import {groups,lessons,cards,lookup,rules} from '../sequences/course.js';
import {taskName,tasks} from '../sequences/tasks.js';
import {activity,practice} from '../sequences/practice.js';
import {modelControls,modelView} from '../sequences/models.js';
import {check,distance,grains,hallRow,hallSum,prose,race,range,thickness} from '../sequences/math.js';

test('Маршруты 20 уроков, порядок пар и границы разделов',()=>{
  assert.equal(lessons.length,20);
  assert.deepEqual(groups.flatMap(([a,b])=>range(b-a+1).map(x=>a+x-1)),range(20));
  assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
  for(const lesson of lessons){
    assert.ok(lesson.cards.length);
    assert.equal(lookup('#l'+lesson.id),lesson.cards[0]);
    assert.equal(lesson.cards.at(-1).kind==='home',lesson.id%2===0&&lesson.id<20);
    for(const c of lesson.cards){
      assert.equal(lookup('#'+c.id),c);
      assert.equal(lesson.cards[c.index],c);
      for(const value of [c.text,c.formula,c.example,...(c.sections||[]).flat()].filter(Boolean)){
        assert.doesNotMatch(prose(value),/undefined|\$|\[|\]|[_^]\{/);
      }
    }
  }
  assert.equal(lookup('#l999-c99'),cards[0]);
  assert.equal(lookup('#l3-c0000'),cards[0]);
});

test('Для работы в классе опубликованы только название и длительность',()=>{
  const exams=cards.filter(c=>c.kind==='exam');
  assert.deepEqual(exams.map(c=>[c.lesson,c.minutes]),[[3,10],[6,15],[10,20],[13,10],[16,15],[19,10],[20,40]]);
  assert.ok(exams.every(c=>Object.keys(c).every(k=>['id','index','no','lesson','kind','title','minutes'].includes(k))));
  assert.equal(lessons.at(-1).cards.length,1);
  assert.equal(cards.at(-1).title,'Контрольная работа № 4');
  assert.equal(lessons[9].cards.at(-2),exams[2]);
});

test('Открытая практика. Все подпункты имеют источник и совпадают с полями',()=>{
  const seen=new Set();
  for(const card of cards.filter(c=>c.kind==='practice')){
    card.ids.forEach((id,idx)=>{
      const job=tasks[id];
      assert.ok(job?.text&&job.page,id);
      assert.equal(job.labels.length,job.answers.length,id);
      if(job.rule)assert.ok(rules[job.rule]);
      const {body,pad}=practice(card,{idx});
      assert.equal((body.match(/data-entry=/g)||[]).length,job.answers.length);
      assert.doesNotMatch(body+pad,/undefined|NaN|\$|\[|\]/);
      for(const a of job.answers)assert.equal(check(String(a).replace('.',','),a),'ok',id);
      seen.add(id);
    });
  }
  assert.deepEqual(seen,new Set(Object.keys(tasks)));
  assert.match(activity(tasks[917],{}),/viewBox="0 0 240 240"/);
  assert.doesNotMatch(activity(tasks[848],{}),/Проверить/);
});

test('Условие и дополнительная работа по учебнику показаны раздельно',()=>{
  const withBook=cards.filter(c=>c.kind==='practice'&&c.book);
  assert.equal(withBook.length,11);
  const first=lookup('#l1-c04');
  assert.deepEqual(first.ids,['693']);
  assert.equal(first.book,'№ 692 (1, 3)');
  assert.match(practice(first,{}).body,/трёхзначных чисел, кратных числу 5/);
  const pages=/(?<!\p{L})с(?:тр)?\.\s*\d{2,3}\b/iu;
  for(const card of cards.filter(c=>c.kind==='practice')){
    const state={};
    for(const [idx,id] of card.ids.entries()){
      state.idx=idx;
      const task=practice(card,state);
      const label=taskName(id);
      assert.ok(task.body.includes('>'+label+'<')&&task.pad.startsWith(label+'. '),id);
      assert.doesNotMatch(task.body+task.pad,pages);
      if(!card.book)continue;
      assert.ok(!task.body.includes(card.book)&&!task.pad.includes(card.book),id);
      assert.match(card.book,/^№ \d{3}(?: \([\d, –]+\))?$/);
      task.s.values=['123'];
      const extra=practice(card,state,true);
      assert.ok(extra.body.includes(card.book)&&extra.pad.includes(card.book),id);
      assert.doesNotMatch(extra.body+extra.pad,pages);
      assert.doesNotMatch(extra.body,/<form|data-job=|data-entry=/);
      assert.ok(!extra.body.includes(label)&&!extra.pad.includes(label),id);
      const restored=practice(card,state);
      assert.equal(restored.id,id);
      assert.deepEqual(restored.s.values,['123']);
    }
  }
  assert.ok(modelView('recursive',{mode:1}).pad.startsWith(taskName('698.2')));
});

test('Ввод с запятой, дробная черта, корректное раскрытие подстановки',()=>{
  assert.equal(check('  −1 / 12 ', -1/12),'ok');
  assert.equal(check('0,60',.6),'ok');
  assert.equal(check('   ',0),'empty');
  assert.equal(check('0/0',0),'syntax');
  assert.equal(check('1,2.1',1.2),'syntax');
  assert.equal(check('1 / 3',.3),'wrong');
  assert.equal(check(' НЕТ ','нет'),'ok');
  const job=tasks['725.1'];
  for(const value of ['','2/0','<svg>']){
    const html=activity(job,{values:[value],checked:true,verify:true});
    assert.doesNotMatch(html,/Подстановка|class="verify"|<svg>/);
  }
  assert.match(activity(job,{values:['16'],checked:true,verify:true}),/Подстановка/);
});

test('Переключение таблицы сохраняет существующий номер и пустые клетки',()=>{
  assert.equal(modelView('index',{mode:3,n:5}).n,5);
  assert.equal(modelView('index',{mode:0,n:9}).n,5);
  assert.doesNotMatch(modelView('index',{}).body,/class="tail"/);
  assert.match(modelView('index',{mode:1}).body,/class="tail"/);
  const rec=modelView('recursive',{mode:1});
  assert.equal(rec.n,2);
  assert.match(rec.body,/<span>3<\/span><span><\/span>/);
  assert.match(modelView('recursive',{mode:1,n:3}).body,/<span>3<\/span><span>0<\/span>/);
  assert.match(modelView('direct',{n:5,show:true}).pad,/32/);
});

test('Все модели открываются вручную, на границах и после сброса',()=>{
  for(const c of cards.filter(c=>c.kind==='model')){
    const init=modelView(c.model,{});
    assert.ok(init.body&&init.pad,c.id);
    if(init.min===undefined){
      assert.match(init.body,/data-reset/);
      continue;
    }
    const manual=modelControls(init,{},false,true);
    assert.match(manual,/data-reset/);
    assert.doesNotMatch(manual,/data-play/);
    const playing=modelControls(init,{},true,false);
    if(init.animate)assert.match(playing,/Пауза/);
    else assert.doesNotMatch(playing,/data-play/);
    for(const n of [init.min-1,init.min,init.n,init.max,init.max+1]){
      const view=modelView(c.model,{n,formula:true,show:true});
      assert.ok(view.n>=view.min&&view.n<=view.max,c.id);
      const screen=view.body+modelControls(view,{},false,false);
      assert.doesNotMatch(screen,/type=["']?range|data-step|data-line|[Шш]аг|\u2014|\u2022/,c.id);
      if(view.n===view.max)assert.doesNotMatch(screen,/data-action/,c.id);
      assert.doesNotMatch(view.body+view.pad,/undefined|NaN|Infinity|\$|\[|\]/,c.id);
    }
    assert.deepEqual(modelView(c.model,{}),init);
  }
});

test('Самостоятельные разделы разбора и оформление текста уроков',()=>{
  const texts=cards.filter(c=>c.kind==='lines');
  assert.equal(texts.length,14);
  for(const card of texts){
    assert.ok(card.sections.length>0,card.id);
    assert.ok(card.sections.every(([name,...content])=>name&&content.length&&content.every(Boolean)),card.id);
    assert.equal(new Set(card.sections.map(s=>s[0])).size,card.sections.length);
  }
  const content=JSON.stringify([groups,lessons,rules,tasks]);
  assert.doesNotMatch(content,/\u2014|\u2022|[Шш]аг/);
  const proseOnly=JSON.stringify([groups,lessons,rules,tasks],(k,v)=>k==='labels'?undefined:v);
  assert.doesNotMatch(proseOnly.replace(/\$[^$]*\$/g,''),/\u00b7/);
});

test('Выбор на схеме, вычисления и доступ к модели без анимации',()=>{
  for(const [name,count] of [['hall',9],['mirror',8],['allRows',16],['chess',64]]){
    assert.equal(modelView(name,{}).body.match(/data-jump=/g).length,count,name);
  }
  assert.match(modelView('points',{}).body,/class="point-col" data-jump="3"/);
  assert.match(modelView('recursive',{mode:1}).body,/data-compute="3"/);
  assert.doesNotMatch(modelView('recursive',{n:5}).body,/data-compute/);
  for(const name of ['paper','points','hall','mirror','allRows','limit','partial','race']){
    const view=modelView(name,{});
    assert.match(view.body+modelControls(view,{},false,true),/select data-param="n"/,name);
  }
  const controls=(name,n)=>modelControls(modelView(name,{n}),{},false,true);
  assert.match(controls('paper',0),/Согнуть лист/);
  assert.match(controls('bricks',1),/Повернуть/);
  assert.match(controls('bricks',2),/Совместить/);
  assert.match(controls('bricks',3),/data-undo/);
  assert.doesNotMatch(controls('bricks',0),/data-undo/);
});

test('Число переходов, удвоение кладки и точные целые на 64 клетках',()=>{
  for(const d of [0,1,2,3]){
    for(const n of range(16)){
      const members=range(n).map(k=>hallRow(6,d,k));
      assert.ok(members.every(x=>Number.isInteger(x)&&x>0));
      assert.equal(members.reduce((x,y)=>x+y),hallSum(6,d,n));
      assert.equal(2*hallSum(6,d,n),n*(6+members.at(-1)));
    }
  }
  assert.equal(hallSum(6,3,16),456);
  assert.equal(thickness(0),.1);
  assert.equal(Math.round(thickness(42)/1e6),439805);
  assert.deepEqual(grains(64),{term:9223372036854775808n,total:18446744073709551615n});
});

test('Восьмиметровый путь, остановка на отрезке и точное прибытие',()=>{
  assert.deepEqual(distance(0,.5),{last:null,covered:0,left:8});
  assert.deepEqual(distance(4,.5),{last:.5,covered:7.5,left:.5});
  assert.deepEqual(distance(1,.25),{last:6,covered:6,left:2});
  for(const q of [.25,.5])for(const n of range(6)){
    const d=distance(n,q);
    assert.equal(d.covered+d.left,8);
    assert.equal(d.covered-distance(n-1,q).covered,d.last);
  }
  assert.deepEqual(race(1.5),{slow:5,fast:6});
  assert.deepEqual(race(2),{slow:6,fast:8});
  assert.equal(modelView('race',{n:2,time:.643}).time,.643);
  assert.equal(modelView('race',{n:8}).time,2);
});
