// Seasonal edition. Keep the regular lesson, its routes and saved work intact.
;(() => {
 const unit = document.querySelector('#unit-3')
 if (!unit || new URLSearchParams(location.search).has('classic')) return
 const host = document.createElement('div')
 const root = host.attachShadow({mode:'open'})
 const ids = ['','-theory','-examples','-lights','-practice','-work'].map(x=>'lesson-3'+x)
 const titles = ['Фабрика','Ёлка','Конвейер','Гирлянда','Практика','Лотерея']
 // Register the additional fragment with the site's existing router.
 unit.querySelector('.parts').insertAdjacentHTML('beforeend','<a href="#lesson-3-lights">Гирлянда</a>')
 unit.insertAdjacentHTML('beforeend','<section hidden id="lesson-3-lights"></section>')
 const nav = i => '<a href="#'+ids[i]+'">'+titles[i]+'</a>'
 const panel = (i,html) => '<section hidden>'+html+(i<5?'<footer>'+nav(i+1)+'</footer>':'')+'</section>'
 const $ = id=>root.getElementById(id)
 const num = x=>String(+x.toFixed(9)).replace('.',',')
 const fold = (label,html)=>'<details><summary>'+label+'</summary>'+html+'</details>'
 const box = '<svg aria-hidden="true" viewBox="0 0 100 90"><path fill="#9562f2" d="M12 32H88V84H12Z"/><path fill="#593ca9" d="M68 32H88V84H68Z"/><path fill="#caa4ff" d="M6 22H94V39H6Z"/><path fill="#ffcf67" d="M42 22H58V84H42Z"/><path d="M50 22Q14 19 29 6Q40 0 50 22Q60 0 71 6Q86 19 50 22" fill="none" stroke="#ffcf67" stroke-width="6"/></svg>'
 const hero = (title,copy,extra='')=>'<div class="hero"><div><small>АКСИОМА　 /　 ЗИМА 2027</small><h1>'+title+'</h1><p>'+copy+'</p>'+extra+'</div></div>'
 const form = (title,answer,hint)=>'<form data-answer="'+answer+'"><label>'+title+' <input autocomplete="off" placeholder="Ответ" maxlength="32"></label><button>Проверить</button><output aria-live="polite" data-hint="'+hint+'"></output></form>'
 root.innerHTML = `<style>
 :host{display:block;color:#242345;font:500 clamp(17px,1.4vw,22px)/1.5 Manrope,Arial,sans-serif}
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 nav,footer,.row,form{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
 nav{margin:12px 0;gap:5px}
 button,a,summary{font:inherit;font-weight:700;cursor:pointer}
 button,a{display:inline-block;padding:10px 16px;border:0;border-radius:14px;background:#6041ce;color:white;text-decoration:none;font-size:.92em;min-height:44px}
 nav a,.soft{background:#eeebff;color:#493690}
 button:disabled{opacity:.55;cursor:default}
 nav a[aria-current],a:hover,button:hover{background:#41289b;color:white}
 footer{justify-content:flex-end;margin-top:16px}
 footer a:after{content:" →"}
 article,.hero,.night{border-radius:24px;padding:clamp(16px,2.4vw,36px);margin:14px 0;background:white;box-shadow:0 6px 26px #30356c11;border:1px solid #e0e2f5}
 .hero,.night{color:#fff;background:#151848;position:relative;overflow:hidden}
 .hero{background:linear-gradient(90deg,#101139f5,#191849b0 46%,transparent 80%),url("assets/winter27.webp") center/cover;min-height:clamp(320px,29vw,490px);display:flex;align-items:center}
 .hero>div{max-width:52%;z-index:1}
 .hero:before{content:"";position:absolute;inset:-120px 0 0;pointer-events:none;background:radial-gradient(circle,#fff 1px,transparent 2px) 0 0/83px 97px,radial-gradient(circle,#fffc 1px,transparent 1.6px) 0 0/61px 65px;animation:snow 8s linear infinite}
 @keyframes snow{to{transform:translateY(97px)}}
 h1,h2,p{margin:0 0 .65em}
 h1{font-size:clamp(30px,3.8vw,60px);line-height:1.08;letter-spacing:-.04em;margin:.35em 0}
 small{color:#ffdc93;font-size:14px;font-weight:800;letter-spacing:.1em}
 .hero button,.night button{background:#ffcf77;color:#241843}
 .night{background:radial-gradient(ellipse at bottom,#364289,#14163d);text-align:center}
 .row{justify-content:center}
 summary{color:#5138ab;padding:10px 0}
 details,form{margin-top:14px;border-top:1px solid #e4e6f4;padding-top:10px}
 input{font:inherit;max-width:100%;width:8em;border:1px solid #9a99ba;border-radius:10px;padding:9px;accent-color:#6242ce}
 input[type=range]{width:12em;padding:0;vertical-align:middle}
 output{display:block;font-weight:700}
 output:empty{display:none}
 .math{font-size:1.18em;text-align:center;padding:12px 0;font-weight:700}
 .tree{display:block;width:min(100%,550px);margin:auto}
 .tree g{cursor:pointer}
 .belt{display:flex;justify-content:space-evenly;border-bottom:9px double #989de3;margin:20px auto;max-width:700px}
 .belt div{width:17%;padding-bottom:8px;font-weight:bold}
 .belt svg{display:block;width:100%}
 .belt div:nth-child(even) svg{filter:hue-rotate(70deg)}
 .bad{color:#ffadb9}.good{color:#80ffd3}
 .wire{display:flex;justify-content:space-around;max-width:640px;margin:36px auto 28px;border-top:4px solid #aeb8db;border-radius:40%}
 .wire button{position:relative;margin-top:20px;border-radius:50%;width:clamp(42px,11vw,76px);height:auto;aspect-ratio:1;padding:0;font-size:1.3em;background:radial-gradient(circle at 35% 25%,#fff,#ffda62 40%,#ec981d);box-shadow:0 0 27px #ffcd56aa}
 .wire button:before{content:"";position:absolute;width:38%;height:20px;bottom:98%;left:31%;background:repeating-linear-gradient(#d09a49 0 3px,#ffe0ab 3px 6px);border-radius:5px}
 .wire button[data-c="Н"]{background:#522845;border:2px solid #ff8da2;box-shadow:none;color:white}
 .wire button[data-c="?"]{background:#363766;border:2px dashed #b6c4ff;color:white;box-shadow:none}
 .balls{display:flex;gap:14px;justify-content:center;margin:24px 0}
 .balls b{display:grid;place-items:center;width:52px;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 20%,white,#c8dcff 60%,#7587c8);color:#262447}
 .balls .win{background:radial-gradient(circle at 30% 20%,#fff,#ffc445 60%,#cc7315)}
 #flight{position:absolute;width:130px;right:5%;top:12%;animation:fly 5s ease-out}
 @keyframes fly{from{transform:translate(-90vw,150px)}}
 @media(max-width:680px){.hero{background-image:linear-gradient(0deg,#101139 4%,#101139de 56%,transparent 95%),url("assets/winter27.webp");background-position:76% top;align-items:end;padding-top:145px}.hero>div{max-width:100%}nav a{font-size:15px;padding:9px}#flight{top:3%}}
 @media(prefers-reduced-motion:reduce){*,:before{animation:none!important}}
 </style><nav aria-label="Новогодняя серия">${ids.map((_,i)=>nav(i)).join('')}</nav>
 ${panel(0,hero('Операция<br>«Новый год»','До отправки подарков осталось 40 минут. Изучим серию испытаний Бернулли. Проверим упаковку, зажжём гирлянду и разыграем первый подарок.')+
 '<article><h2>Разминка</h2>Автомат ставит печать на коробку с вероятностью 0,6. Попытки независимы. Автомат работает до первой удачи.'+
 form('1) Какова вероятность неудачи?',.4,'Вычти вероятность успеха из единицы.')+
 form('2) Какова вероятность поставить печать с третьей попытки?',.096,'Сначала две неудачи, затем успех.')+
 form('3) Какова вероятность, что потребуется больше двух попыток?',.16,'Достаточно знать результаты первых двух попыток.')+
 '<p><br>А если автомат проверяет ровно пять коробок и впервые ставит печать на третью, что известно о последних двух?</p></article>')}
 ${panel(1,`<article><h2>Ёлка испытаний</h2>Теперь автомат проверяет всю партию. Каждый раз возможны два исхода. У – печать есть, Н – печати нет. Сколько путей от звезды до нижнего яруса?</article>
 <div class="night"><label>Коробок <input id="depth" type="range" min="1" max="3" value="2"> <b id="n"></b></label><div id="tree"></div><div class="row" id="paths"></div><p id="count"></p></div>
 <article>Добавь ярус. Во сколько раз увеличилось число путей?
 ${fold('В тетрадь','<b>Серия испытаний Бернулли</b> состоит из независимых испытаний с двумя исходами и постоянной вероятностью успеха p. Вероятность неудачи q = 1 − p.<p>Одно элементарное событие – конкретная последовательность из n результатов.</p><div class="math">Число последовательностей N = 2<sup>n</sup></div>')}</article>`)}
 ${panel(2,`<article><h2>Проверка упаковки</h2>Пять независимых проверок. Выбери вероятность успеха и запусти конвейер. Измени порядок коробок. Как изменится вероятность такой последовательности?</article>
 <div class="night"><label>p <input id="chance" type="range" min="1" max="9" value="8"> <b id="pq"></b></label><div class="belt" id="boxes"></div>
 <div id="math" class="math" aria-live="polite"></div><div class="row"><button id="run">Новая партия</button><button id="swap">Изменить порядок</button></div></div>
 <article>${fold('В тетрадь','Вероятность одной заданной последовательности<div class="math">P = p<sup>k</sup> · q<sup>n − k</sup></div>n – число испытаний, k – число успехов, n − k – число неудач. При перестановке множителей произведение не меняется.')}</article>`)}
 ${panel(3,`<article><h2>Зажги гирлянду</h2>Пять независимых лампочек. Каждая загорается с вероятностью 0,8. Нажимай на лампочки или выбери условие.</article>
 <div class="night"><div class="row"><button id="only">Только 1-я и 3-я</button><button id="any">1-я и 3-я</button><button id="two">Ровно две</button></div>
 <div class="wire" id="wire"></div>У – горит　 Н – не горит　 ? – любой исход
 <div id="lightResult" class="math" aria-live="polite"></div><button id="list">Показать последовательности</button><div id="words"></div></div>
 <article>${fold('Почему «?» исчезает из формулы?','Для трёх лампочек У?У означает УУУ или УНУ. Эти исходы несовместны.<div class="math">p³ + p²q = p²(p + q) = p²</div>Свободная позиция даёт множитель 1.')}</article>`)}
 ${panel(4,`<article><h2>В тетради</h2>1) У гирлянды 64 возможные последовательности. Сколько в ней лампочек?
 ${form('Число лампочек',6,'Какую степень двойки нужно взять?')}</article>
 <article>2) Каждая из трёх лампочек независимо загорается с вероятностью 0,8. Запиши подходящие последовательности и найди вероятность каждого события.
 ${form('а) Горят только первые две.',.128,'Третья обязательно погасла.')}
 ${form('б) Горят первые две, третья любая.',.64,'У третьей два допустимых исхода.')}
 ${form('в) Горят ровно две.',.384,'На скольких местах может быть погасшая лампочка?')}
 ${fold('Дополнительно','На складе три золотые и две синие ленты. Достают две подряд без возвращения. Можно ли применить формулу для серии испытаний Бернулли? Объясни ответ.')}</article>`)}
 ${panel(5,`<article><h2>Подарок для класса</h2>В мешке один золотой шар и три серебряных. Достаём шар наугад три раза, каждый раз возвращаем и перемешиваем. Выберите правило выигрыша до розыгрыша. Какое выгоднее?
 <div id="rules"></div>${fold('Сверить вероятности','Из 64 равновозможных троек шаров подходят соответственно 9, 16, 27 и 37. Последнее правило самое выгодное. Проигрыш возможен только при трёх серебряных шарах подряд.')}</article>
 <div class="night"><div id="draws" class="balls"></div><p id="result" aria-live="polite"></p><div class="row"><button id="draw">Достать шар</button><button id="reset">Сначала</button></div></div>
 <footer><button id="send">Отправить подарки →</button></footer><div id="end" hidden></div>`)}
 <p><a class="soft" href="?classic#lesson-3">Обычная версия урока</a></p>`
 const all = n=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').replaceAll('0','У').replaceAll('1','Н'))
 const k = w=>w.split('У').length-1
 const power = (x,n)=>n===0?'':n===1?x:x+'<sup>'+n+'</sup>'
 const prob = w=>[power('p',k(w)),power('q',w.split('Н').length-1)].filter(Boolean).join(' · ')||'1'
 const mass = (w,p)=>p**k(w)*(1-p)**(w.length-k(w))
 let chosen='УНУ'
 function tree(){
  const n=+$('depth').value
  $('n').textContent=n
  let edges='',nodes=''
  for(let i=1;i<=n;i++) all(i).forEach((w,j)=>{
   const x=(j+.5)*480/2**i,y=32+72*i,px=(Math.floor(j/2)+.5)*960/2**i
   const active=chosen.startsWith(w),c=w.at(-1)
   if(i===n) nodes+='<g transform="translate('+(x-19)+' '+(y+28)+') scale(.38)">'+box.slice(box.indexOf('>')+1,-6)+'</g>'
   edges+='<path d="M'+px+' '+(y-72)+'L'+x+' '+y+'" stroke="'+(active?'#ffda78':'#679aaf')+'" stroke-width="'+(active?6:3)+'"/>'
   nodes+='<g data-w="'+w+'" transform="translate('+x+' '+y+')"><circle r="23" fill="'+(c==='У'?'#08705d':'#ad254d')+'" stroke="'+(active?'#ffdf89':'#fff')+'" stroke-width="3"/><text y="9" fill="white" text-anchor="middle" font-size="26">'+c+'</text></g>'
  })
  $('tree').innerHTML='<svg class="tree" viewBox="0 0 480 '+(102+n*72)+'" aria-label="Дерево испытаний">'+edges+nodes+'<path fill="#ffda78" d="M240 4l8 18 21 2-16 14 5 20-18-11-18 11 5-20-16-14 21-2z"/></svg>'
  $('paths').innerHTML=all(n).map(w=>'<button data-w="'+w+'" aria-pressed="'+chosen.startsWith(w)+'">'+w+'</button>').join('')
  $('count').textContent='Путей '+2**n+'. Выбран путь '+chosen.slice(0,n)
 }
 $('depth').oninput=tree
 for(const id of ['paths','tree']) $(id).onclick=e=>{
  const w=e.target.closest('[data-w]')?.dataset.w
  if(w){chosen=w+chosen.slice(w.length);tree();if(id==='paths') $('paths').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }
 tree()
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let batch='УНУУН'
 function conveyor(animate=false){
  const p=$('chance').value/10
  $('pq').textContent='= '+num(p)+'　q = '+num(1-p)
  $('boxes').innerHTML=[...batch].map(c=>'<div class="'+(c==='У'?'good':'bad')+'">'+box+c+'<br>'+(c==='У'?'p':'q')+'</div>').join('')
  if(animate&&!motion.matches) Array.from($('boxes').children).forEach((el,i)=>el.animate([{transform:'translateX(-140%)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:i*100,fill:'backwards'}))
  $('math').innerHTML=prob(batch)+' = '+[...batch].map(c=>num(c==='У'?p:1-p)).join(' · ')+' = '+num(mass(batch,p))
  $('swap').disabled=[0,5].includes(k(batch))
 }
 $('run').onclick=()=>{batch=Array.from({length:5},()=>Math.random()<$('chance').value/10?'У':'Н').join('');conveyor(true)}
 $('swap').onclick=()=>{batch=batch.slice(1)+batch[0];conveyor(true)}
 $('chance').oninput=()=>conveyor()
 conveyor()
 function lights(pattern,exact=false){
  const words=all(5).filter(w=>exact?k(w)===2:[...pattern].every((c,i)=>c==='?'||c===w[i]))
  $('wire').innerHTML=[...pattern].map((c,i)=>'<button data-c="'+c+'" aria-label="Лампочка '+(i+1)+', '+c+'">'+c+'</button>').join('')
  Array.from($('wire').children).forEach((el,i)=>el.onclick=()=>{
   lights(pattern.slice(0,i)+({'У':'Н','Н':'?','?':'У'})[pattern[i]]+pattern.slice(i+1))
   $('wire').children[i].focus({preventScroll:true})
  })
  $('lightResult').innerHTML=(exact?'Один из вариантов показан выше.<br>':'')+'Подходит '+words.length+' из 32<br>P = '+(exact?'10 · ':'')+prob(pattern)+' = '+num(words.reduce((sum,w)=>sum+mass(w,.8),0))
  $('words').textContent=words.join(', ')
  $('words').hidden=true
  $('list').textContent='Показать последовательности'
 }
 $('list').onclick=()=>{const out=$('words');out.hidden=!out.hidden;$('list').textContent=out.hidden?'Показать последовательности':'Скрыть последовательности'}
 $('only').onclick=()=>lights('УНУНН')
 $('any').onclick=()=>lights('У?У??')
 $('two').onclick=()=>lights('УНУНН',true)
 $('only').click()
 root.querySelectorAll('form').forEach(f=>{
  const out=f.querySelector('output')
  f.oninput=()=>out.textContent=''
  f.onsubmit=e=>{
   e.preventDefault()
   const raw=f.querySelector('input').value.trim().replace(',','.')
   const [a,b=1]=raw.split('/').map(Number)
   const ok=/^(?:\d+|\d*\.\d+)(?:\/\d+)?$/.test(raw)&&b>0&&Math.abs(a/b-Number(f.dataset.answer))<1e-10
   out.style.color=ok?'#047050':'#ac2141'
   out.textContent=!raw?'Введи ответ.':ok?'Верно!':out.dataset.hint
  }
 })
 const rules=['Золотой только в первый раз','Золотой в первый раз, остальные любые','Ровно один золотой','Хотя бы один золотой']
 $('rules').innerHTML=rules.map((s,i)=>'<label style="display:block"><input style="width:auto" type="radio" name="rule" value="'+i+'"> '+s+'</label>').join('')
 let draws=''
 function lottery(){
  const choice=root.querySelector(':checked')
  root.querySelectorAll('[name=rule]').forEach(x=>x.disabled=!!draws)
  $('draws').innerHTML=[...draws.padEnd(3,'?')].map(c=>'<b class="'+(c==='У'?'win':'')+'">'+c+'</b>').join('')
  $('draw').disabled=!choice||draws.length===3
  const won=choice&&[draws==='УНН',draws.startsWith('У'),k(draws)===1,k(draws)>0][choice.value]
  $('result').textContent=draws.length===3?(won?'Выигрыш!':'В этот раз без приза.'):'У – золотой, Н – серебряный'
 }
 $('rules').onchange=lottery
 $('draw').onclick=()=>{draws+=Math.random()<.25?'У':'Н';lottery()}
 $('reset').onclick=()=>{draws='';lottery()}
 lottery()
 $('send').onclick=()=>{
  $('end').hidden=false
  $('end').innerHTML=hero('С Новым 2027 годом!','Пусть вероятность успеха в новом году будет равна единице.')
  $('end').firstChild.insertAdjacentHTML('beforeend','<svg id="flight" viewBox="0 0 150 100"><path d="M5 42Q28 52 95 49L132 30Q126 69 98 72H34Z" fill="#db3259" stroke="#ffe2a6" stroke-width="4"/><path stroke="#ffce6d" fill="none" stroke-width="5" d="M10 86H118Q149 86 143 62M44 70V86M99 70V86"/><g transform="translate(24 0) scale(.55)">'+box.replace(/<svg[^>]*>|<\\?\/svg>/g,'')+'</g></svg>')
  $('end').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
 }
 function sync(){
  const i=ids.indexOf(location.hash.slice(1))
  root.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)
  root.querySelectorAll('nav a').forEach((a,j)=>j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 }
 unit.append(host)
 host.id='winter-27'
 const style=document.createElement('style')
 style.textContent='#course #unit-3 > :not(#winter-27){display:none!important} :root:fullscreen body:has(#unit-3:not([hidden])) #course .toolbar{display:none!important} body:has(#unit-3:not([hidden])){background:linear-gradient(145deg,#eef6ff,#f7f3ff)}'
 document.head.append(style)
 addEventListener('hashchange',sync)
 if(location.hash==='#lesson-3-lights') route()
 sync()
})()
