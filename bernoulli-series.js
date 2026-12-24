// Материалы рабочих листов № 14 и 15
const seriesLessons=(()=>{
const {a,b,t,extra}={
 "a": [
  "Рабочий лист №14 на тему «Серия независимых испытаний Бернулли»",
  "Пример №1. Напишите все элементарные события в последовательности из трех испытаний.",
  "Пример №2. Найти вероятность А элементарного события УУН.",
  "Пример №3. Составьте таблицу элементарных событий и их вероятностей для серии из трех независимых испытаний:",
  "Элементарное событие",
  "Вероятность",
  "Пример №4. В коробке лежат карандаши: 3 красных и 5 синих. Вынимают наудачу один карандаш. Если карандаш окажется красным, то назовем элементарное событие опыта успехом. Если карандаш синий, то будем считать, что опыт окончился неудачей. Вынутый карандаш возвращают в коробку. Опыт повторили 4 раза. Какова вероятность вынуть в первый, третий и четвертый раз красные карандаши, а во второй — синий?",
  "Пример №5. Биатлонист делает по очереди 5 выстрелов по пяти мишеням. Известно, что он попадает в мишень в среднем 8 раз из 10. Какова вероятность того, будут поражены первая, третья и четвертая мишени, вторая и пятая нет?",
  "1. Эксперимент состоит из четырёх последовательных испытаний Бернулли. Пользуясь обозначениями У для успеха и Н для неудачи, выпишите все элементарные события, в которых ровно: а) 1 успех; б) 2 успеха; в) 3 успеха.",
  "2. Пользуясь результатами задачи 1, перечертите в тетрадь и заполните таблицу, в которой указано, сколько может быть элементарных событий без успехов, с одним успехом, с двумя успехами и т. д. в серии из четырёх испытаний Бернулли.",
  "",
  "3. Эксперимент состоит из пяти последовательных испытаний Бернулли. Пользуясь обозначениями У и Н для успеха и неудачи, выпишите все элементарные события, в которых ровно: а) 0 успехов; б) 1 успех; в) 2 успеха.",
  "4. Игральную кость бросают 4 раза. Найдите вероятность события, состоящего в том, что шестёрка выпадет: а) только при первом и третьем бросках; б) только при втором броске; в) ровно 3 раза — при первом, втором и четвёртом бросках.",
  "5. Миша кидает мяч в баскетбольное кольцо. Вероятность попадания равна p = 1/3. Найдите вероятность того, что, сделав 5 бросков, Миша попадёт в кольцо только при втором и четвёртом бросках.",
  "ДЗ. В части А экзамена по математике в 2007 г. было 10 заданий. К каждому из них предлагается 4 варианта ответа, из которых ровно один — верный. Успехом назовем выбор верного варианта ответа, неудачей — выбор одного из неверных. Если ученик не знает предмет и отвечает наугад, то с вероятностью {p} он выберет правильный ответ, а с вероятностью {q} ошибется. Какова вероятность, отвечая наудачу на вопросы экзамена, правильно ответить: а) на первое задание; б) на первые два задания; в) только на первое задание; г) только на первые два задания?"
 ],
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
 "extra": [
  "7. Стрелок в тире стреляет по мишени до тех пор, пока не собьёт её. Вероятность попадания при каждом отдельном выстреле равна р = 0,4. Сколько патронов должен иметь стрелок перед началом стрельбы, чтобы поразить мишень с вероятностью не менее 0,9?",
  "Стрелок в тире стреляет по мишени до тех пор, пока не поразит её. Известно, что он попадает в цель с вероятностью 0,2 при каждом отдельном выстреле. Какое наименьшее количество патронов нужно дать стрелку, чтобы он поразил цель с вероятностью не менее 0,6?"
 ]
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
// Two equivalent paper variants; no answers are embedded in the control sheet.
const thirdPaper=[
 'Вариант 1\n\n1. Выпишите все элементарные события серии из трёх испытаний. Сколько элементарных событий в серии из шести испытаний?\n\n2. Монету бросают четыре раза. Найдите вероятность того, что орёл выпадет только при первом и третьем бросках.\n\n3. Вероятность успеха в каждом из четырёх независимых испытаний равна 0,3. Найдите вероятность того, что первое и третье испытания успешны, а остальные закончились любым результатом. Сравните с событием «успешны только первое и третье».',
 'Вариант 2\n\n1. Выпишите все элементарные события серии из трёх испытаний. Сколько элементарных событий в серии из семи испытаний?\n\n2. Монету бросают четыре раза. Найдите вероятность того, что решка выпадет только при втором и четвёртом бросках.\n\n3. Вероятность успеха в каждом из четырёх независимых испытаний равна 0,4. Найдите вероятность того, что второе и четвёртое испытания успешны, а остальные закончились любым результатом. Сравните с событием «успешны только второе и четвёртое».'
].join('\n\n')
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
 stops.push(mountClasswork($(ids[4]),n===4?12:8,n===3?thirdPaper:null))
 return ids.map($)
}
const [review,series,examples,practice]=unit(3,'Серия независимых испытаний Бернулли')
const [recap,counting,samples,training]=unit(4,'Число успехов в серии испытаний Бернулли')
function task(parent,statement,items,art="",options={}){
 const card=document.createElement('article')
 card.innerHTML=textBlock(statement)+art
 parent.append(card)
 for(const {label,answer,solution,hint,choices,key} of items){
  const block=document.createElement('div')
  block.className='subtask'
  const isList=/^[УН]/.test(answer)&&answer.includes(' ')
  const control=options.third&&choices?'<select aria-label="'+label+'"><option value="">Выбери ответ</option>'+choices.map(([value,caption])=>'<option value="'+value+'">'+caption+'</option>').join('')+'</select>':
   options.third&&isList?'<textarea rows="3" placeholder="Например: УУН УНУ…" autocomplete="off" maxlength="160" spellcheck="false"></textarea>':
   '<input placeholder="Ответ" autocomplete="off" maxlength="160">'
  block.innerHTML='<form class="row"><label>'+label+' '+control+'</label><button>Проверить</button></form><output aria-live="polite"></output>'+(hint?fold('Подсказка',hint):'')+
   (options.third?'<button type="button" class="third-reveal" hidden>Разобрать решение</button>':'')+'<div hidden>'+fold('Решение',solution)+'</div>'
  if(options.third)block.classList.add('third-task')
  if(options.third&&isList)block.classList.add('third-list')
  card.append(block)
  const field=block.querySelector('input,textarea,select'),out=block.querySelector('output')
  const solutionBox=block.lastElementChild,details=solutionBox.querySelector('details')
  let mistakes=0,assisted=false
  const reveal=block.querySelector('.third-reveal')
  if(reveal)reveal.onclick=()=>{
   assisted=true
   solutionBox.hidden=false
   details.open=true
   reveal.hidden=true
  }
  field.oninput=()=>{out.textContent=''}
  if(options.third&&key&&thirdProgress[key]?.status){
   const saved=thirdProgress[key]
   field.value=saved.raw
   assisted=saved.status==='assisted'
   out.className='ok';out.textContent=assisted?'Верно, после разбора.':'Верно!'
   solutionBox.hidden=false
  }
  block.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const raw=field.value.trim()
   out.className='bad'
   if(!raw){out.textContent='Сначала введи ответ.';return}
   const ok=choices?raw===answer:matches(raw,answer)
   if(options.third){
    options.onAttempt?.()
    if(ok){
     solutionBox.hidden=false
     reveal.hidden=true
     if(key)saveThird(key,raw,assisted?'assisted':'independent')
    }else{
     mistakes++
     if(mistakes>=2&&solutionBox.hidden)reveal.hidden=false
     if(key&&thirdProgress[key])clearThird(key)
    }
   }else solutionBox.hidden=false
   out.className=ok?'ok':'bad'
   out.textContent=ok?(assisted?'Верно, после разбора.':'Верно!'):'Проверь ответ. '+hint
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
// Lesson 3 tracks only the required practice, on this device.
const thirdStorage='axiom-bernoulli-lesson3-practice-v1'
const thirdKeys=['words','total','fixed','only','any']
let thirdProgress={}
try{thirdProgress=JSON.parse(localStorage.getItem(thirdStorage)||'{}')||{}}catch{}
function updateThird(){
 const records=thirdKeys.map(key=>thirdProgress[key]).filter(x=>x?.status)
 const independent=records.filter(x=>x.status==='independent').length
 const out=$('third-progress')
 if(out)out.textContent='Выполнено '+records.length+' из '+thirdKeys.length+' · без разбора '+independent
 const bar=$('third-meter')
 if(bar)bar.value=records.length
}
function persistThird(){try{localStorage.setItem(thirdStorage,JSON.stringify(thirdProgress))}catch{}updateThird()}
function saveThird(key,raw,status){thirdProgress[key]={raw,status};persistThird()}
function clearThird(key){delete thirdProgress[key];persistThird()}
const three=(parent,statement,items,art='',onAttempt)=>task(parent,statement,items,art,{third:true,onAttempt})
const pick=(label,answer,choices,solution,hint='')=>({...check(label,answer,solution,hint),choices})
const track=(key,item)=>({...item,key})
const list=(n,k)=>words(n,k).join(' ')
function onward(parent,hash,label){parent.insertAdjacentHTML('beforeend','<a class="third-next" href="#'+hash+'">'+label+' →</a>')}
review.innerHTML='<h2>Вспомни без конспекта</h2><p>Запиши ответы в тетрадь или введи их, чтобы проверить себя.</p>'
three(review,'1. Вероятность успеха в испытании равна 0,35. Чему равна вероятность неудачи?',[check('q','0.65',formula('q = 1 − p = 0,65'),'Вероятности противоположных событий в сумме дают 1.')])
three(review,'2. Телефон отправляет сообщение до первого успеха. Вероятность отправки при каждой независимой попытке равна 0,4. Найди вероятность отправки ровно с третьей попытки.',[check('Вероятность','0.144',paint('ННУ')+formula('0,6² · 0,4 = 0,144'),'Первые две попытки — неудачи, третья — успех.')])
three(review,'3. Монету бросают до первого орла. Какова вероятность, что понадобится больше двух бросков?',[check('Вероятность','1/4',formula('q² = 0,5² = 0,25'),'Как должны закончиться первые два броска?')])
review.insertAdjacentHTML('beforeend','<details><summary>Вспомнить формулы прошлого урока</summary>'+memo+'</details>')
onward(review,'lesson-3-theory','К новой теме')

series.innerHTML='<h2>Что изменилось?</h2>'
three(series,'Стрелок впервые попал с третьего выстрела. Опыт А: стрелять до первого попадания. Опыт Б: сделать пять независимых выстрелов. Сколько выстрелов ещё предстоит в каждом опыте?',[
 pick('Опыт А / опыт Б','a',[['a','0 / 2'],['b','0 / 0'],['c','2 / 2']],'<p>В первом опыте успех останавливает испытания. Во втором заранее задано число испытаний, поэтому после третьего выстрела остаются ещё два выстрела.</p><div id="art-compare"></div>','В каком опыте количество выстрелов задано заранее?')
])
series.insertAdjacentHTML('beforeend',note('Серия испытаний',writeDown('Определение и две формулы',
 '<p><strong>Серия испытаний Бернулли</strong> — последовательность независимых испытаний, в каждом из которых возможны два противоположных исхода: успех и неудача. Вероятность успеха p постоянна, вероятность неудачи q = 1 − p.</p>'+
 '<p>В серии из n испытаний всего '+ '2<sup>n</sup>'+' элементарных событий.</p>'+
 '<p>Вероятность одной конкретной последовательности, в которой k успехов и n − k неудач, равна:</p>'+formula('p<sup>k</sup> · q<sup>n−k</sup>')+
 '<p>Последовательность полностью задаёт порядок успехов и неудач.</p>')+
 fold('Почему это работает?','<p>На каждом шаге возможны два исхода, поэтому число путей удваивается. Независимость позволяет перемножать вероятности вдоль одного пути.</p>')))
three(series,'Прогноз для дерева. Сколько полных путей будет у дерева из трёх испытаний?',[check('Число путей',8,'На каждом шаге два исхода: '+formula('2³ = 8'),'В каждом испытании два исхода.')],'',()=>{$('third-tree').hidden=false})
series.insertAdjacentHTML('beforeend','<article class="lab" id="third-tree" hidden><h2>Дерево независимых испытаний</h2><p>Проверь прогноз. Выбери узел или измени букву в ряду. При p = 0,5 сравни вероятность УУН и УНУ, затем измени p.</p>'+
 '<div class="row"><label>Испытаний <b id="levels"></b> <input id="levels-range" type="range" min="1" max="5" value="3"></label><label>p = <b id="p-val"></b> <input id="series-p" type="range" min="1" max="19" value="10"></label><b id="q-val"></b></div>'+
 '<div class="scroll-tree"><div id="binary"></div></div><div class="row" id="path-choices"></div><output id="path-product"></output></article>')
series.insertAdjacentHTML('beforeend',note('Одна последовательность или несколько?',
 '<div class="third-compare"><div><h3>Только первые два — успех</h3><div class="row">'+paint('УУН')+'</div>'+formula('P = p² · q')+'<p>Один путь.</p></div>'+
 '<div><h3>Ровно два успеха</h3>'+['УУН','УНУ','НУУ'].map(w=>'<div class="row">'+paint(w)+'</div>').join('')+formula('P = 3 · p² · q')+'<p>Три несовместных пути. Складываем их вероятности.</p></div></div>'+
 '<p>Не путай одно элементарное событие с событием, которому благоприятствует несколько исходов. Общий способ считать число подходящих путей изучим на следующем уроке.</p>'))
three(series,'Прогноз для конструктора. В серии из пяти испытаний первое и третье успешны, остальные могут быть любыми. Сколько последовательностей подходит?',[check('Число путей',8,'Три незаданных исхода могут быть любыми: '+formula('2³ = 8'),'Сколько позиций не зафиксировано?')],'',()=>{$('third-slots').hidden=false})
series.insertAdjacentHTML('beforeend','<article class="lab" id="third-slots" hidden><h2>Конструктор последовательностей</h2><p>Знак «?» допускает оба исхода. Сначала выбери «Первый и третий», затем «Только первый и третий». Что изменилось в вероятности?</p><div id="preset" class="row"></div><div id="slots" class="row"></div><output id="slot-result"></output></article>')
onward(series,'lesson-3-examples','К примерам')
let selected='УУН'
function drawBinary(){
 const n=+$('levels-range').value,p=+$('series-p').value/20
 selected=selected.padEnd(n,'Н').slice(0,n)
 $('levels').textContent=n;$('p-val').textContent=num(p);$('q-val').textContent='q = '+num(1-p)
 const w=Math.max(360,2**n*48),h=72*n+46
 let lines='',nodes='<circle cx="'+w/2+'" cy="22" r="8" fill="#5841cf"/>'
 for(let i=1;i<=n;i++)words(i).forEach((word,j)=>{
  const x=w*(j+.5)/2**i,y=i*72+22,from=w*(Math.floor(j/2)+.5)/2**(i-1)
  const active=selected.startsWith(word),c=word.slice(-1),tone=c==='У'?'#087443':'#b32638'
  lines+='<line data-word="'+word+'" x1="'+from+'" y1="'+(y-72)+'" x2="'+x+'" y2="'+y+'" stroke="'+tone+'" stroke-width="'+(active?5:2)+'" opacity="'+(active?1:.32)+'"/>'
  nodes+='<g data-word="'+word+'" transform="translate('+x+' '+y+')"><circle r="18" fill="'+(active?tone:'white')+'" stroke="'+tone+'" stroke-width="2"/><text y="6" text-anchor="middle" fill="'+(active?'white':tone)+'">'+c+'</text></g>'
 })
 $('binary').innerHTML='<svg aria-hidden="true" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+lines+nodes+'</svg>'
 $('path-choices').replaceChildren()
 ;[...selected].forEach((c,i)=>button('path-choices',(i+1)+'. '+c,()=>{selected=selected.slice(0,i)+(c==='У'?'Н':'У')+selected.slice(i+1);drawBinary()}))
 const factors=[...selected].map(c=>c==='У'?p:1-p)
 $('path-product').innerHTML=paint(selected)+formula(prob(selected)+' = '+factors.map(num).join(' · ')+' = '+String(+factors.reduce((a,b)=>a*b,1).toFixed(10)).replace('.',','))
}
$('binary').onclick=e=>{
 const g=e.target.closest('[data-word]')
 if(g){selected=g.dataset.word+selected.slice(g.dataset.word.length);drawBinary()}
}
$('levels-range').oninput=$('series-p').oninput=drawBinary
drawBinary()
let pattern='У?У??'
function slots(){
 $('slots').replaceChildren()
 ;[...pattern].forEach((c,i)=>{
  const el=button('slots',c,()=>{
   pattern=pattern.slice(0,i)+({'У':'Н','Н':'?','?':'У'})[c]+pattern.slice(i+1)
   slots()
  })
  el.dataset.letter=c
  el.setAttribute('aria-label','Попытка '+(i+1)+', '+c)
 })
 const count=pattern.split('?').length-1
 $('slot-result').innerHTML=formula('P = '+prob(pattern))+'Подходящих последовательностей — '+2**count+'.'
}
;[['Только первый и третий','УНУНН'],['Первый и третий','У?У??'],['Сброс','?????']].forEach(([name,s])=>button('preset',name,()=>{pattern=s;slots()}))
slots()
examples.innerHTML='<h2>От образца к самостоятельному решению</h2>'+note('1. Разбираем вместе с учителем',
 '<p>В коробке 3 красных и 5 синих карандашей. Каждый раз карандаш возвращают. Какова вероятность вытянуть красные только в первый, третий и четвёртый раз из четырёх?</p><div id="art-pencils"></div>'+
 '<p>Перед демонстрацией назови вероятность вытянуть красный карандаш. Изменится ли она после возврата?</p><p>Успех — красный карандаш. После возврата состав не меняется.</p>'+formula('p = '+frac(3,8)+', q = '+frac(5,8))+
 '<div class="row">'+paint('УНУУ')+'</div>'+formula('p³ · q = ('+frac(3,8)+')³ · '+frac(5,8)+' = '+frac(135,4096)))
three(examples,'2. Решаем вместе. Биатлонист делает пять независимых выстрелов, вероятность попадания в каждом равна 0,8. Какова вероятность попасть только в первую, третью и четвёртую мишени?',[
 pick('Последовательность','a',[['a','УНУУН'],['b','УУУНН'],['c','НУНУУ']],'<div class="row">'+paint('УНУУН')+'</div>','Прочитай условие слева направо.'),
 check('Вероятность','0.02048',formula('0,8³ · 0,2² = 0,02048'),'Три попадания, два промаха. Умножь вероятности.')
],'<div id="art-biathlon" hidden></div>',()=>{$('art-biathlon').hidden=false})
three(examples,'3. Попробуй сам. Игральную кость бросают четыре раза. Какова вероятность, что шестёрка выпадет только при первом и третьем бросках?',[
 check('Вероятность','25/1296',paint('УНУН')+formula('p² · q² = ('+frac(1,6)+')² · ('+frac(5,6)+')² = '+frac(25,1296)),'Для шестёрки p равно одной шестой; в других бросках — неудача.')
])
examples.insertAdjacentHTML('beforeend','<details><summary>Дополнительно: таблица восьми исходов</summary><p>Вероятности всех последовательностей из трёх испытаний.</p><table><thead><tr><th>Элементарное событие</th><th>Вероятность</th></tr></thead><tbody>'+words(3).map(w=>'<tr><td>'+paint(w)+'</td><td>'+prob(w)+'</td></tr>').join('')+'</tbody></table></details>')
onward(examples,'lesson-3-practice','К практике')

practice.innerHTML='<h2>Обязательный минимум</h2><div class="third-progress"><output id="third-progress" aria-live="polite"></output><progress id="third-meter" max="5" value="0" aria-label="Выполнение обязательного минимума"></progress></div><p>Записывай решения в тетради. Последовательности вводи буквами У и Н через пробел, запятую или с новой строки. Для дробей используй знак /.</p>'
three(practice,'1. Выпиши все элементарные события серии из трёх испытаний.',[
 track('words',check('Последовательности',list(3),'Получаем '+words(3).join(', ')+'. Всего восемь.','Перебирай результаты по порядку, без повторений.'))
])
three(practice,'2. Сколько существует элементарных событий в серии из пяти испытаний?',[
 track('total',check('Число исходов',32,formula('2⁵ = 32'),'Каждое испытание удваивает число путей.'))
])
three(practice,'3. Вероятность попадания Миши в баскетбольное кольцо равна '+frac(1,3)+'. Миша делает пять независимых бросков. Какова вероятность попасть только при втором и четвёртом бросках?',[
 track('fixed',check('Вероятность','8/243',paint('НУНУН')+formula('p² · q³ = '+frac(8,243)),'Промахи обязательны на трёх оставшихся бросках.'))
])
three(practice,'4. Вероятность успеха в каждом из пяти независимых испытаний равна 0,5. Сравни два события: а) успешны только первое и третье испытания; б) первое и третье успешны, исходы остальных испытаний любые.',[
 track('only',check('а)','1/32',paint('УНУНН')+formula('0,5⁵ = '+frac(1,32)),'Слово «только» фиксирует все пять исходов.')),
 track('any',check('б)','1/4',paint('У?У??')+formula('0,5² = '+frac(1,4)),'Нужно учесть лишь два заданных результата.'))
])
updateThird()
practice.insertAdjacentHTML('beforeend','<div class="row third-reset"><button type="button" id="third-reset">Начать практику заново</button></div><details id="third-additional"><summary>Дополнительные задания</summary><div id="third-extra-tasks"></div></details>')
$('third-reset').onclick=()=>{
 if(!confirm('Сбросить результаты обязательного минимума?'))return
 thirdProgress={};persistThird()
 location.reload()
}
const extraTasks=$('third-extra-tasks')
function listTask(n,start){
 return [0,1,2].map(i=>{
  const k=start+i,all=words(n,k)
  return check('абв'[i]+')',all.join(' '),'Перебираем позиции успехов. '+all.join(', ')+'. Всего '+all.length+'.','В каждой записи должно быть '+n+' букв, из них У — '+k+'.')
 })
}
three(extraTasks,a[8],listTask(4,1))
three(extraTasks,a[9]+'<table><tr><th>Успехов</th>'+[0,1,2,3,4].map(i=>'<td>'+i+'</td>').join('')+'</tr><tr><th>Исходов</th>'+'<td>?</td>'.repeat(5)+'</tr></table>',[
 check('Пять чисел через пробел','1 4 6 4 1','Добавляем НННН и УУУУ. Получаем 1, 4, 6, 4, 1. Сумма равна 16.')])
three(extraTasks,a[11],listTask(5,0))
three(extraTasks,a[12],['УНУН','НУНН','УУНУ'].map((w,i)=>{
 const k=[2,1,3][i],top=5**(4-k)
 return check('абв'[i]+')',top+'/1296',paint(w)+formula(prob(w)+' = '+frac(top,1296)),'Для шестёрки p равно одной шестой. Учти слово «только» и заданные позиции.')
}))
three(extraTasks,extra[0],[check('Патронов',5,'При четырёх выстрелах вероятность равна 0,8704, при пяти — 0,92224. Минимум 5 патронов.','Подбирай n, пока 1 − 0,6ⁿ не станет не меньше 0,9.')])
three(extraTasks,extra[1],[check('Патронов',5,'При четырёх выстрелах 1 − 0,8⁴ = 0,5904. При пяти 1 − 0,8⁵ = 0,67232. Впервые порог достигнут при пяти выстрелах.','Подбирай n, пока 1 − 0,8ⁿ не станет не меньше 0,6.')])
practice.insertAdjacentHTML('beforeend','<h2>Домашнее задание</h2>')
three(practice,a[14].replace('{p}',frac(1,4)).replace('{q}',frac(3,4)),['1/4','1/16','19683/1048576','6561/1048576'].map((v,i)=>check('абвг'[i]+')',v,
 (i<2?'Остальные ответы любые.':'Все остальные ответы ошибочны.')+formula(['p','p²','p · q⁹','p² · q⁸'][i]+' = '+frac(...v.split('/'))),'Сравни условия со словом «только» и без него.')))
onward(practice,'lesson-3-work','К самостоятельной работе')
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
