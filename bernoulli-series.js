// Материалы рабочих листов № 14 и 15
const seriesLessons=(()=>{
const {b,t}={
 "b": [
  "Рабочий лист №15 на тему «Число успехов в испытании Бернулли»",
  "Повторение",
  "Задача 1. Бросают игральный кубик. Будем считать успехом событие «выпало 4 или 5 очков». а) Чему равна вероятность неудачи в этом испытании? б) Какова вероятность трех неудач подряд при трех бросках?",
  "Задача 2. На тренировке баскетболист 4 раза бросает мяч в корзину. Вероятность попадания при каждом броске равна р, а вероятность неудачи равна q=1-p. Выразите через р и q вероятность события:",
  "а) А «баскетболист попадет в корзину все 4 раза»;",
  "б) В «удачными будут только второй и третий броски»;",
  "в) С «первый и четвертый броски окажутся неудачными».",
  "Задача 3. Маша пытается послать СМС из леса, но связь плохая, поэтому вероятность успешной передачи сообщения р при каждой попытке равна 0,05. Если попытка неудачна, телефон делает следующую. Найдите вероятность того, что для передачи СМС:",
  "а) потребуется ровно пять попыток;",
  "б) потребуется больше пяти попыток.",
  "Задача 4. При помощи треугольника паскаля найдите: {C}",
  "Задача 5. Монету бросают 7 раз. Сколькими способами можно получить два орла и пять решек?",
  "Работа по теме урока",
  "Пример 1. Проводится серия из пяти испытаний. Сколько элементарных событий этой серии приводит к ровно трём успехам?",
  "Пример 2. а) Стрелок семь раз стреляет по мишени. Сколько элементарных исходов благоприятствует пяти попаданиям?",
  "б) Игральный кубик бросают 8 раз. Сколько элементарных исходов благоприятствует событию «шестёрка выпадет ровно три раза»?",
  "в) Проводится серия из 20 испытаний Бернулли. Каких элементарных событий больше: тех, в которых 5 успехов, или тех, в которых 15 успехов?",
  "Пример 3. Чтобы быстрее считать мелочь и давать сдачу, кассир в метро заранее складывает монеты столбиками по 10 монет в каждом. При этом каждая монета в столбике с равной вероятностью лежит решкой или орлом вверх. Сколько всего есть способов положить 10 монет в столбик так, чтобы ровно 4 из них лежали орлом вверх?",
  "Пример 4. Проводится серия из 15 испытаний Бернулли. Найдите число элементарных событий, которые благоприятствуют появлению:",
  "а) не более двух успехов.",
  "б) семи или восьми успехов;",
  "в) менее трёх неудач.",
  "Дз. На борту самолёта 100 пассажиров. Им предлагается ужин — курица с рисом или рыба с картошкой. Каждый пассажир делает свой выбор. Сколько в этом опыте комбинаций, в которых ровно 67 пассажиров выбирают курицу?"
 ],
 "t": [
  "Серия испытаний Бернулли – это последовательность одинаковых независимых испытаний, каждое из которых может окончиться либо успехом, либо неудачей.",
  "Отдельные испытания Бернулли независимы, поэтому вероятность каждого элементарного события можно найти с помощью правила умножения вероятностей.",
  "Элементарным событием в серии испытаний Бернулли является не отдельный успех или неудача, а последовательность успехов и неудач. В серии из n испытаний Бернулли всего 2<sup>n</sup> элементарных событий.",
  "В серии из n испытаний Бернулли вероятность получить каждое элементарное событие, в котором в произвольном образом чередуются k успехов и n-k неудач, равна:",
  "Рассмотрим подробнее вопрос о том, сколько элементарных событий в серии из n испытаний Бернулли благоприятствует наступлению двух, трёх или какого-то другого числа успехов.",
  "УУУНН, УУНУН, УУННУ и т. п.",
  "В каждой последовательности ровно 3 буквы У и 2 буквы Н. Значит, элементарных событий с 3 успехами в 5 испытаниях столько же, сколько существует способов расставить 3 буквы У в последовательности из 5 букв. Это, как известно, число сочетаний {C}",
  "Число элементарных событий, благоприятствующих k успехам в серии из n испытаний, равно {C}"
 ],
}
const C=(n,k)=>'<math><msubsup><mi>C</mi><mn>'+n+'</mn><mn>'+k+'</mn></msubsup></math>'
const choose=(n,k)=>{
 let z=1n
 for(let i=1;i<=k;i++)z=z*BigInt(n-i+1)/BigInt(i)
 return z.toString()
}
const words=(n,k)=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').replaceAll('0','Н').replaceAll('1','У')).filter(x=>k==null||x.split('У').length-1===k)
const power=(v,n)=>n===0?'':n===1?v:v+'<sup>'+n+'</sup>'
const prob=x=>[power('p',x.split('У').length-1),power('q',x.split('Н').length-1)].filter(Boolean).join(' · ')||'1'
const paint=x=>[...x].map(c=>'<span class="outcome" data-letter="'+c+'">'+c+'</span>').join('')
const note=(title,body)=>'<article><h2>'+title+'</h2>'+body+'</article>'
const textBlock=s=>'<p>'+markTask(s)+'</p>'
const explain=(q,answer,art="")=>'<article>'+textBlock(q)+art+fold('Разбор',answer)+'</article>'
const check=(label,answer,solution,hint='')=>({label,answer:String(answer),solution,hint})
const stops=[]
function unit(n,title){
 const prefix='lesson-'+n
 const tabs=['Повторение','Теория','Примеры','Практика','Самостоятельная работа']
 const ids=['','-theory','-examples','-practice','-work'].map(x=>prefix+x)
 const box=document.createElement('div')
 box.id='unit-'+n
 box.className='series-unit'
 box.hidden=true
 box.innerHTML='<h2>'+title+'</h2><nav class="parts" aria-label="Разделы урока '+n+'">'+ids.map((id,i)=>'<a href="#'+id+'">'+tabs[i]+'</a>').join('')+'</nav>'+ids.map(id=>'<section hidden id="'+id+'"></section>').join('')
 $('course').append(box)
 stops.push(mountClasswork($(ids[4]),n===4?12:8))
 return ids.map($)
}
const [recap,counting,samples,training]=unit(4,'Число успехов в серии испытаний Бернулли')
function task(parent,statement,items,art=""){
 const card=document.createElement('article')
 card.innerHTML=textBlock(statement)+art
 parent.append(card)
 for(const {label,answer,solution,hint} of items){
  const block=document.createElement('div')
  block.className='subtask'
  const control='<input placeholder="Ответ" autocomplete="off" maxlength="160">'
  block.innerHTML='<form class="row"><label>'+label+' '+control+'</label><button>Проверить</button></form><output aria-live="polite"></output>'+(hint?fold('Подсказка',hint):'')+
   '<div hidden>'+fold('Решение',solution)+'</div>'
  card.append(block)
  const field=block.querySelector('input,textarea,select'),out=block.querySelector('output')
  const solutionBox=block.lastElementChild
  field.oninput=()=>{out.textContent=''}
  block.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const raw=field.value.trim()
   out.className='bad'
   if(!raw){out.textContent='Сначала введи ответ.';return}
   const ok=matches(raw,answer)
   solutionBox.hidden=false
   out.className=ok?'ok':'bad'
   out.textContent=ok?'Верно!':'Проверь ответ. '+hint
  }
 }
}
function matches(raw,answer){
 if(answer===choose(100,67)&&/^[CcСс]\s*\(\s*100\s*[,;]\s*(67|33)\s*\)$/.test(raw))return true
 if(/^[УН]/.test(answer)){
  const list=raw.trim().toUpperCase().split(/[\s,;]+/)
  return list.sort().join(' ')===answer.split(' ').sort().join(' ')
 }
 if(answer.includes(' '))return raw.trim().split(/[\s,;]+/).join(' ')===answer
 if(/^\d+$/.test(answer))return raw===answer
 const s=raw.replace(',','.').replace(/\s*\/\s*/g,'/')
 if(!/^(?:\d+(?:\.\d+)?|\.\d+)(?:\/\d+)?$/.test(s))return false
 const [x,y=1]=s.split('/').map(Number),[u,v=1]=answer.split('/').map(Number)
 return y>0&&Math.abs(x/y-u/v)<1e-12
}
recap.innerHTML='<h2>Отдельные испытания и серии</h2><p>Обыкновенные дроби вводи через /.</p>'
task(recap,b[2],[check('а)','2/3','Для неудачи подходят четыре из шести граней.'+formula(frac(4,6)+' = '+frac(2,3))),check('б)','8/27',formula('q³ = ('+frac(2,3)+')³ = '+frac(8,27)))])
recap.insertAdjacentHTML('beforeend',explain(b.slice(3,7).join('<br>'),'а) Все четыре результата заданы. P = p⁴.<br>б) НУУН. P = p²q².<br>в) Н??Н. P = q², поскольку средние броски могут быть любыми.','<div id="art-basket"></div>'))
task(recap,b.slice(7,10).join('<br>'),[check('а)','0.0407253125',formula('0,95⁴ · 0,05 = 0,0407253125')),check('б)','0.7737809375',formula('0,95⁵ = 0,7737809375'))])
recap.insertAdjacentHTML('beforeend',note('Вспомним сочетания','<p>5! = 5 · 4 · 3 · 2 · 1 = 120. По определению 0! = 1. Сочетания считаем, когда порядок выбранных элементов не важен.</p>'+formula(C('n','k')+' = '+'<math><mfrac><mtext>n!</mtext><mtext>k! · (n − k)!</mtext></mfrac></math>')))
const combos=[[5,0],[5,5],[7,2],[7,3],[8,3]]
task(recap,b[10].replace('{C}',combos.map(x=>C(...x)).join(', ')+'.'),[check('Пять чисел через пробел','1 1 21 35 56','Считай строки и позиции с нуля. '+combos.map(x=>C(...x)+' = '+choose(...x)).join(', '))])
task(recap,b[11],[check('Способов',21,'Выбираем два места для орлов из семи. '+C(7,2)+' = 21.')],'<div id="art-seven"></div>')
counting.innerHTML=note('От последовательности к числу исходов',textBlock(t[4])+textBlock(b[13])+textBlock(t[5])+textBlock(t[6].replace('{C}',C(5,3)+' = 10.')))+
 writeDown('Одно правило о числе исходов',t[7].replace('{C}',C('n','k')+'.'))+
 '<article class="lab"><h2>Сколько последовательностей?</h2><div class="row"><label>Испытаний n = <b id="cn"></b> <input type="range" min="1" max="8" value="4" id="cn-slider"></label><label>Успехов k = <b id="ck"></b> <input type="range" min="0" max="4" value="2" id="ck-slider"></label></div>'+
 '<p>Переключай карточки между У и Н. Собери все разные последовательности с заданным числом успехов.</p><div id="build-row" class="row"></div><div class="row"><button id="collect">Добавить</button><button id="compare">Проверить набор</button><button id="clear-set">Очистить</button></div><output id="collection" aria-live="polite"></output><div class="row" id="found"></div>'+
 '<details><summary>Показать все последовательности</summary><div id="possible" class="row"></div></details></article>'+
 note('Треугольник Паскаля','<p>Верхняя строка имеет номер 0. Выбери число. Фиолетовым отмечено '+C('n','k')+', жёлтым — два слагаемых из предыдущей строки. Крайние числа всегда равны 1.</p><div class="scroll-tree"><div id="pascal"></div></div><output id="identity"></output>')
let built='',found=new Set()
function buildRow(){
 $('build-row').replaceChildren()
 ;[...built].forEach((c,i)=>{
  const el=button('build-row',c,()=>{
   built=built.slice(0,i)+(c==='У'?'Н':'У')+built.slice(i+1)
   buildRow()
  })
  el.dataset.letter=c
  el.setAttribute('aria-label','Позиция '+(i+1)+', '+c)
 })
}
function updateCount(){
 const n=+$('cn-slider').value
 $('ck-slider').max=n
 const k=Math.min(n,+$('ck-slider').value)
 $('cn').textContent=n;$('ck').textContent=k
 built='Н'.repeat(n);found.clear();buildRow()
 $('collection').textContent='';$('found').replaceChildren()
 $('possible').parentNode.open=false
 $('possible').innerHTML=words(n,k).map(w=>'<span>'+w+'</span>').join('')
 $('pascal').replaceChildren()
 for(let i=0;i<=8;i++){
  const row=document.createElement('div')
  for(let j=0;j<=i;j++){
   const el=document.createElement('button')
   el.textContent=choose(i,j)
   el.setAttribute('aria-label','Строка '+i+', позиция '+j+', значение '+el.textContent)
   el.setAttribute('aria-pressed',String(i===n&&j===k))
   if(i===n-1&&k>0&&k<n&&(j===k||j===k-1))el.className='summand'
   if(i===0)el.disabled=true
   else el.onclick=()=>{$('cn-slider').value=i;$('ck-slider').max=i;$('ck-slider').value=j;updateCount()}
   row.append(el)
  }
  $('pascal').append(row)
 }
 $('identity').innerHTML=formula(C(n,k)+' = '+(k&&k<n?choose(n-1,k-1)+' + '+choose(n-1,k)+' = ':'')+choose(n,k))
}
$('collect').onclick=()=>{
 const output=$('collection')
 if(built.split('У').length-1!==+$('ck').textContent){output.textContent='Проверь число успехов.';return}
 if(found.has(built)){output.textContent='Такая последовательность уже есть.';return}
 found.add(built)
 const badge=document.createElement('span')
 badge.textContent=built
 $('found').append(badge)
 output.textContent='Собрано '+found.size
}
$('compare').onclick=()=>{
 const missing=Number(choose(+$('cn').textContent,+$('ck').textContent))-found.size
 $('collection').textContent=missing?'Осталось найти '+missing+'.':'Верно! Найдены все последовательности.'
}
$('clear-set').onclick=$('cn-slider').oninput=$('ck-slider').oninput=updateCount
updateCount()
samples.innerHTML=explain(b[13],'Выбираем места трёх успехов. '+C(5,3)+' = 10.')+
 explain(b.slice(14,17).join('<br>'),'а) '+C(7,5)+' = 21.<br>б) Считаем последовательности У и Н, где У — шестёрка. '+C(8,3)+' = 56.<br>в) Поменяем местами У и Н. Каждому пути с пятью успехами соответствует один путь с пятнадцатью. '+C(20,5)+' = '+C(20,15)+' = 15504.')
task(training,b[17],[check('Способов',210,'Выбираем четыре позиции из десяти. '+C(10,4)+' = 210.')],'<div id="art-stack"></div>')
task(training,b.slice(18,22).join('<br>'),[check('а)',121,'Для 0, 1 или 2 успехов складываем 1 + 15 + 105 = 121.'),check('б)',12870,C(15,7)+' + '+C(15,8)+' = 6435 + 6435 = 12870.'),check('в)',121,'Возможны 0, 1 или 2 неудачи. Выбираем их места. 1 + 15 + 105 = 121.')],'<div id="art-count"></div>')
training.insertAdjacentHTML('beforeend','<h2>Домашнее задание</h2>')
training.insertAdjacentHTML('beforeend','<p>Введи сочетание в виде C(n,k) или целое число.</p>')
task(training,b[22],[check('Комбинаций',choose(100,67),'Выбираем 67 пассажиров из 100. Остальные получают рыбу.'+formula(C(100,67)+' = '+choose(100,67)),'Выбери, кто из пассажиров получит курицу. Порядок выбора не важен.')])

// Урок 5. Конспект и рабочий лист № 16.
const [refresh,derive,workedFive,labFive]=unit(5,'Вероятности событий в испытаниях Бернулли')
const sheet=[
 "Рабочий лист №16 на тему «Вероятности событий в испытании Бернулли»",
 "Повторение",
 "Задача 1. Выпишите все элементарные события, благоприятствующие:",
 "а) 2 успехам в серии из 4 испытаний Бернулли;",
 "б) 5 успехам в серии из 6 испытаний Бернулли.",
 "Задача 2. Сколько элементарных событий в серии из 8 испытаний Бернулли благоприятствует:",
 "а) 2 успехам; б) 6 успехам; в) 5 успехам; г) 3 успехам?",
 "Задача 3. Сколько элементарных событий благоприятствует появлению трёх орлов, если монету бросают:",
 "а) 3 раза; б) 5 раз; в) 7 раз; г) n раз?",
 "Задача 4. Проводится серия из 10 испытаний Бернулли. Каких элементарных событий больше: тех, в которых 3 успеха, или тех, в которых 7 успехов?",
 "Задача 5. Проведена серия из n испытаний Бернулли. Найдите n, если общее число элементарных событий равно:",
 "а) 16; б) 64; в) 256; г) 2048; д) 2<sup>n</sup>.",
 "Работа по теме урока",
 "Пример 1. Игральный кубик бросают четыре раза. Найдите вероятность того, что шестёрка выпадет ровно два раза.",
 "Пример 2. Стрелок 7 раз стреляет по мишени с вероятностью попадания {third} при каждом отдельном выстреле. Какова вероятность события «мишень будет поражена ровно 3 раза»?",
 "Пример 3. Бросаем игральную кость. Успехом будем считать выпадение шестёрки. Найдём вероятность того, что при 8 бросках шестёрка выпадет от 4 до 6 раз.",
 "Пример 4. Проводится серия из 6 испытаний Бернулли. Вероятность успеха p равна 0,3. Найдём вероятность события A, состоящего в том, что в этой серии наступит хотя бы один успех.",
 "Пример 5. В 2009 г. в первой части ЕГЭ по математике было 10 заданий с выбором ответа. К каждому заданию предлагалось 4 варианта ответа, но только один из них верный. Если участник экзамена выбирал ответы случайным образом, то для него эти 10 заданий превращались в серию из 10 испытаний Бернулли с вероятностью успеха p = 0,25. Чтобы успешно сдать экзамен, участнику нужно было указать верные ответы хотя бы к трём заданиям. Какова была вероятность при таких условиях сдать экзамен, ничего не зная?",
 "Домашнее задание:",
 "1дз. Запишите формулу вероятности события «наступило 3 успеха в серии из 8 испытаний Бернулли».",
 "2дз. Запишите выражение для вероятности события «наступило 2 или 3 успеха в серии из 9 испытаний Бернулли».",
 "3дз. Как найти вероятность события «хотя бы один успех» в серии испытаний Бернулли?"
]
const question=(i,j=i)=>sheet.slice(i,j+1).join('<br>').replace('{third}',frac(1,3))
const bn=(n,k)=>C(n,k)+' · p<sup>'+k+'</sup> · q<sup>'+(n-k)+'</sup>'
const general=C('n','k')+'p<sup>k</sup>q<sup>n−k</sup>'
refresh.innerHTML=note('Перед уроком','<p>Для устной работы — задачи 1, 2 и 4. Задачи 3 и 5 можно оставить для повторения дома.</p>'+
 fold('Вспомнить формулы','<p>Всего исходов — 2<sup>n</sup>. Ровно k успехов встречаются в '+C('n','k')+' последовательностях. Вероятность одной такой последовательности равна p<sup>k</sup>q<sup>n−k</sup>.</p>'))+
 explain(question(2,4),'Разместим буквы У на выбранных местах, остальные места займут Н.'+
 [[4,2],[6,5]].map(([n,k],i)=>'<p>'+['а','б'][i]+') '+words(n,k).join(', ')+'.</p>').join(''))+
 explain(question(5,6),'Выбираем позиции успехов. '+[2,6,5,3].map((k,i)=>'<p>'+'абвг'[i]+') '+C(8,k)+' = '+choose(8,k)+'.</p>').join(''))+
 explain(question(7,8),'Выбираем три броска, в которых выпадет орёл.'+formula(C(3,3)+' = 1, &nbsp; '+C(5,3)+' = 10, &nbsp; '+C(7,3)+' = 35')+'г) '+C('n',3)+' при n ≥ 3. При меньшем числе бросков это невозможно.')+
 explain(question(9),'Поменяем У и Н местами. Получим взаимно однозначное соответствие двух наборов.'+formula(C(10,3)+' = '+C(10,7)+' = 120'))+
 explain(question(10,11),'Представим числа в виде степеней двойки.'+formula('16 = 2⁴, &nbsp; 64 = 2⁶, &nbsp; 256 = 2⁸, &nbsp; 2048 = 2¹¹')+'а) 4, б) 6, в) 8, г) 11. В пункте д) дано общее выражение для числа исходов. Оно верно при любом натуральном n, поэтому единственного ответа нет.')
const dieP=frac(1,6),dieQ=frac(5,6)
const dieAnswer=formula(C(4,2)+' · p² · q² = 6 · ('+dieP+')² · ('+dieQ+')² = '+frac(25,216))
derive.innerHTML='<article class="lab"><h2>Одна последовательность или несколько?</h2>'+textBlock(sheet[13])+
 '<p>Успех — выпала шестёрка. Броски независимы.</p>'+formula('n = 4, &nbsp; k = 2, &nbsp; p = '+dieP+', &nbsp; q = '+dieQ)+
 '<p>Сколько путей подходит? Назови следующий путь и проверь, какие уже собраны.</p><div id="six-paths" aria-live="polite"></div>'+
 '<div class="row"><button id="next-path" class="go">Следующий путь</button><button id="all-paths">Показать все</button><button id="reset-paths">Сначала</button></div>'+
 '<div id="six-sum" hidden><p>Пути несовместны. Для каждого нужны две шестёрки и два других результата, поэтому все шесть вероятностей одинаковы.</p>'+
 formula(Array(6).fill('p²q²').join(' + ')+' = 6 · p²q²')+
 '<p>Шесть — это число способов выбрать два места из четырёх.</p>'+dieAnswer+'</div></article>'+
 writeDown('Формулировка и формула',textBlock("<strong>Формула Бернулли.</strong> Пусть проводится серия испытаний Бернулли из n одинаковых и независимых испытаний с вероятностью успеха p и вероятностью неудачи q = 1 – p в каждом испытании. Вероятность того, что в этой серии наступит ровно k успехов, равна ")+formula(general))+
 note('Как прочитать формулу','<div id="art-factors"></div>'+'<p>X — число успехов. Сочетание показывает, сколько путей подходит. Произведение степеней даёт вероятность одного пути.</p>')
let shown=0
function revealPaths(amount){
 shown=Math.max(0,Math.min(6,amount))
 $('six-paths').innerHTML=words(4,2).slice(0,shown).map(w=>'<div class="row">'+paint(w)+'<b>p²q²</b></div>').join('')
 $('six-sum').hidden=shown!==6
 $('next-path').disabled=$('all-paths').disabled=shown===6
}
$('next-path').onclick=()=>revealPaths(shown+1)
$('all-paths').onclick=()=>revealPaths(6)
$('reset-paths').onclick=()=>revealPaths(0)
revealPaths(0)
const step=(name,body)=>fold(name,body)
workedFive.innerHTML='<p>В разборах X — число успехов, P<sub>k</sub> — вероятность ровно k успехов. Для вычислений можно использовать калькулятор.</p>'+
 note('Ровно два успеха',textBlock(sheet[13])+step('1. Вероятность одного пути','Две шестёрки на заданных местах дают p²q², где p = '+dieP+', q = '+dieQ+'.')+step('2. Число путей и ответ',dieAnswer))
task(workedFive,question(14),[check('Точная дробь','560/2187','Вероятность промаха равна '+frac(2,3)+'. Выбираем три попадания из семи.'+formula(bn(7,3)+' = 35 · ('+frac(1,3)+')³ · ('+frac(2,3)+')⁴ = '+frac(560,2187)),'Нужны три попадания и четыре промаха. Выбери места попаданий.')])
workedFive.insertAdjacentHTML('beforeend',
 note('От четырёх до шести',textBlock(sheet[15])+step('1. Выбрать события','Подходят ровно 4, 5 или 6 шестёрок. События несовместны, поэтому складываем вероятности. p = '+dieP+', q = '+dieQ+'.')+
 step('2. Применить формулу к каждому событию',[4,5,6].map(k=>formula('P<sub>'+k+'</sub> = '+bn(8,k)+' = '+frac(Number(choose(8,k))*5**(8-k),6**8))).join(''))+
 step('3. Сложить',formula('P₄ + P₅ + P₆ = '+frac(51450,1679616)+' ≈ 0,0306')))+
 note('Хотя бы один успех',textBlock(sheet[16])+step('1. Найти противоположное событие','Ни одного успеха. Все шесть испытаний закончились неудачей.'+formula('P₀ = 0,7⁶ = 0,117649'))+
 step('2. Вычесть из единицы',formula('1 − P₀ = 1 − 0,117649 = 0,882351')))+
 note('Дополнительная задача',textBlock(sheet[17])+step('1. Когда экзамен не сдан?','При нуле, одном или двух верных ответах. Вероятность ошибки в каждом задании равна 0,75.')+
 step('2. Сложить вероятности неудачного результата',formula('P₀ + P₁ + P₂ = 0,75¹⁰ + 10 · 0,25 · 0,75⁹ + 45 · 0,25² · 0,75⁸'))+
 step('3. Найти вероятность сдачи',formula('1 − (P₀ + P₁ + P₂) = '+frac(124363,262144)+' ≈ 0,4744'))))

// Общий знаменатель 100^n позволяет сложить вероятности без округления.
function distribution(n,percent,mode,k,end){
 const total=100n**BigInt(n)
 const low=mode==='any'?1:mode==='max'?0:k
 const high=mode==='range'?end:mode==='exact'||mode==='max'?k:n
 const rows=Array.from({length:n+1},(_,i)=>({
  i,selected:i>=low&&i<=high,
  mass:BigInt(choose(n,i))*BigInt(percent)**BigInt(i)*BigInt(100-percent)**BigInt(n-i)
 }))
 return {rows,total,sum:rows.reduce((s,x)=>x.selected?s+x.mass:s,0n)}
}
function decimal(mass,total){
 const digits=mass.toString().padStart(total.toString().length,'0')
 return (digits[0]+','+digits.slice(1)).replace(/0+$/,'').replace(/,$/,'')
}
const modesFive={exact:'Ровно',min:'Не менее',max:'Не более',range:'От … до …',any:'Хотя бы один'}
labFive.innerHTML='<article class="lab"><h2>Лаборатория формулы Бернулли</h2><p>Сначала сделай прогноз. Как изменится вероятность, если при четырёх бросках монеты вместо двух орлов потребуется хотя бы два?</p>'+
 '<div class="row" id="dist-modes"></div><div class="dist-inputs">'+
 [['n','Испытаний n',1,12,4],['p','Вероятность p',0,100,50],['k','Успехов k',0,4,2],['end','До включительно',0,4,3]].map(([key,title,min,max,value])=>'<label id="wrap-'+key+'"><span>'+title+'</span> <b id="read-'+key+'"></b><input type="range" min="'+min+'" max="'+max+'" id="dist-'+key+'" value="'+value+'"></label>').join('')+
 '</div><div id="dist-summary" aria-live="polite"></div><p>По горизонтали — число успехов, по вертикали — вероятность. Подписи округлены до тысячных. Фиолетовым выделены подходящие исходы.</p>'+
 '<div class="scroll-tree"><div id="histogram"></div></div><div id="dist-formula"></div>'+
 '<details><summary>Посмотреть точные значения и подстановку</summary><div id="dist-table"></div></details>'+
 '<button id="dist-reset">Вернуть пример с монетой</button></article>'+
 note('Попробуй самостоятельно','<p>1. При n = 4 и p = 0,5 сравни «ровно 2» и «не менее 2».</p>'+fold('Проверить прогноз','0,375 и 0,6875. Во втором случае подходят также 3 и 4 успеха.')+
 '<p>2. При n = 6 и p = 0,3 сравни «хотя бы один» и «не менее 1».</p>'+fold('Проверить прогноз','В обоих случаях 0,882351. Подходят одни и те же столбцы.'))+
 note('Домашнее задание',sheet.slice(19,22).map(textBlock).join(''))
let eventMode='exact'
const input=key=>$('dist-'+key)
function renderDist(){
 const n=+input('n').value,percent=+input('p').value
 input('k').max=n
 const k=Math.min(n,+input('k').value)
 input('end').max=n
 input('end').min=k
 const end=Math.max(k,Math.min(n,+input('end').value))
 const p=num(percent/100),q=num(1-percent/100)
 $('wrap-k').hidden=eventMode==='any'
 $('wrap-end').hidden=eventMode!=='range'
 $('wrap-k').querySelector('span').textContent=eventMode==='range'?'От включительно':'Успехов k'
 for(const [key,value] of Object.entries({n,p,k,end}))$('read-'+key).textContent=value
 Object.keys(modesFive).forEach((key,i)=>$('dist-modes').children[i].setAttribute('aria-pressed',String(key===eventMode)))
 const {rows,total,sum}=distribution(n,percent,eventMode,k,end)
 const event={exact:'X = '+k,min:'X ≥ '+k,max:'X ≤ '+k,range:k+' ≤ X ≤ '+end,any:'X ≥ 1'}[eventMode]
 const exact=decimal(sum,total)
 const result=exact.length>10?' ≈ '+Number(exact.replace(',','.')).toPrecision(6).replace('.',','):' = '+exact
 $('dist-summary').innerHTML=formula('P('+event+')'+result)
 const terms=rows.filter(x=>x.selected)
 const factor=(v,e)=>e===0?'1':power(v,e)
 const term=i=>choose(n,i)+' · '+factor(p,i)+' · '+factor(q,n-i)
 const expression=eventMode==='any'?'1 − '+factor(q,n):terms.length===1?term(terms[0].i):terms.map(x=>'P<sub>'+x.i+'</sub>').join(' + ')
 $('dist-formula').innerHTML=formula(expression+result)
 const peak=Math.max(...rows.map(r=>Number(r.mass)/Number(total)))
 const ceiling=Math.ceil(peak*10)/10
 $('histogram').style.minWidth=Math.max(280,rows.length*54+52)+'px'
 $('histogram').innerHTML='<div class="dist-scale"><span>'+num(ceiling)+'</span><span>'+num(ceiling/2)+'</span><span>0</span></div>'+
 rows.map(({i,mass,selected})=>{
  const value=Number(mass)/Number(total)
  const label=mass===0n?'0':value<.001?'&lt;0,001':mass<total&&value>.999?'&gt;0,999':num(Math.round(value*1000)/1000)
  return '<div class="dist-col '+(selected?'included':'')+'" title="P('+i+') = '+decimal(mass,total)+'"><div style="height:'+100*value/ceiling+'%"><span>'+label+'</span></div><b>'+i+'</b></div>'
 }).join('')
 $('dist-table').innerHTML=rows.map(({i,mass,selected})=>'<p class="'+(selected?'included':'')+'">P<sub>'+i+'</sub> = '+term(i)+' = '+decimal(mass,total)+'</p>').join('')+
 '<strong>P('+event+') = '+exact+'</strong>'
}
Object.entries(modesFive).forEach(([key,label])=>button('dist-modes',label,()=>{eventMode=key;renderDist()}))
for(const key of ['n','k','p','end'])input(key).oninput=renderDist
$('dist-reset').onclick=()=>{
 eventMode='exact'
 input('n').value=4;input('p').value=50
 input('k').max=input('end').max=4
 input('end').min=0
 input('k').value=2;input('end').value=3
 renderDist()
}
renderDist()
return {stops,words,choose,matches,distribution,decimal}
})()
