// Each diagram belongs to its example. No changes to saved answers or classwork.
const showAttempts = (() => {
  const box = id => document.getElementById('art-' + id)
  const mount = (id, html, side = false) => {
    const el = box(id)
    el.className = 'ba'
    el.innerHTML = html
    if (side && matchMedia('(min-width:850px)').matches) {
      el.classList.add('ba-side')
      el.closest('article').querySelector('p').before(el)
    }
    return el
  }
  const svg = (body, view = '0 0 80 80', css = '') =>
    '<svg class="'+css+'" viewBox="'+view+'" aria-hidden="true">'+body+'</svg>'
  const dot = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const row = html => '<div class="ba-row">'+html+'</div>'
  const line = (html,css='') => '<div class="ba-line '+css+'">'+html+'</div>'
  const tag = c => '<b class="ba-tag" data-r="'+c+'">'+c+'</b>'
  const status = '<div role="status"></div>'
  function switcher(id, labels, render, initial = 0, hover = false) {
    const el = mount(id,row(labels.map(x=>'<button type="button">'+x+'</button>').join(''))+status)
    const buttons = [...el.querySelectorAll('button')]
    const select = i => {
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      el.lastElementChild.innerHTML = render(i)
    }
    buttons.forEach((b,i)=>{
      b.onclick = ()=>select(i)
      if (hover) b.onpointerenter = e=>{if(e.pointerType==='mouse') select(i)}
    })
    select(initial)
    return el
  }
  function die(n) {
    const spots = ['','4','08','048','0268','02468','023568'][n]
    return svg('<rect x="7" y="9" width="66" height="66" rx="14" fill="#aaa0e4"/><rect x="5" y="4" width="66" height="65" rx="14" fill="white" stroke="#cec8ef" stroke-width="2"/>'+
      [...spots].map(i=>dot(20+i%3*18,18+Math.floor(i/3)*18,5.8,'#493993')).join(''))
  }
  function person(name,hair,shirt,condition) {
    return '<div class="ba-person">'+svg(dot(40,37,35,'#e4dfff')+
      '<path fill="'+shirt+'" d="M8 77Q12 53 40 53T72 77Z"/>'+dot(40,31,26,hair)+dot(40,36,21,'#ffd3ac')+
      '<path fill="'+hair+'" d="M16 33Q17 5 41 8Q62 8 64 34Q48 31 37 19Q28 30 16 33"/>'+
      dot(32,36,2.4,'#35253e')+dot(48,36,2.4,'#35253e')+
      '<path d="M35 46Q40 49 45 46" fill="none" stroke="#953f50" stroke-width="2"/>')+
      '<b>'+name+'</b><br>'+condition+'</div>'
  }
  mount('dice',line(person('Таня','#873f30','#7763de','Больше 4')+'<div>'+die(5)+'</div>'+person('Коля','#332743','#17858b','Ровно 6'))+
    '<details><summary>Проверить</summary>Таня '+tag('У')+' Коля '+tag('Н')+'</details>')
  const coin = eagle => svg(dot(40,42,36,'#aa650b')+dot(40,38,36,'#ffdb77')+dot(40,38,31,'#cd8017')+dot(40,38,29,'#ffe7a0')+
    (eagle?'<path fill="#915217" d="M40 22l7 3-4 3 2 7 19-14-4 16-11 7 4 9-10-5 3 12H34l3-12-10 5 4-9-11-7-4-16 19 14 2-11z"/>':
      '<text x="40" y="53" font-size="42" font-weight="bold" text-anchor="middle" fill="#915217">1</text>'))
  switcher('coin',['Загадан орёл','Загадана решка'],i=>line([0,1].map(j=>
    '<div>'+coin(!j)+(j?'Решка':'Орёл')+'<br>'+tag(i===j?'У':'Н')+' '+(i===j?'p':'q')+'</div>').join('')))
  mount('words',row(['У','НУ','ННУ','НННУ','ННННУ'].map((w,i)=>'<span>'+[...w].map(tag).join('')+(i===4?', …':',')+'</span>').join('')))
  mount('rolls','Один из возможных опытов'+line([3,1,5,2,6].map(n=>'<div aria-label="'+n+' очк.">'+die(n)+tag(n===6?'У':'Н')+'</div>').join('')))

  function axis(size,start,accept,tail=false) {
    return '<div class="ba-axis '+(size>8?'ba-long':'')+'">'+Array.from({length:size},(_,i)=>{
      const x = start+i
      const on = accept(x)
      return '<span class="'+(on?'ba-on':'')+'" aria-label="'+x+(on?' подходит':' не подходит')+'">'+(tail && i===size-1?'…':x)+'</span>'
    }).join('')+'</div>'
  }
  const attempts = (n,type) => 'Номер первого успеха'+axis(8,1,x=>type==='by'?x<=n:type==='after'?x>n:x===n,true)+
    'X '+({by:'≤',after:'>',exact:'='}[type])+' '+n
  switcher('scale',['С пятой','Раньше пятой','Не позже пятой','Позже пятой','Не раньше пятой'],
    i=>attempts(...[[5,'exact'],[4,'by'],[5,'by'],[5,'after'],[4,'after']][i]))
  mount('phone',svg('<rect width="108" height="157" x="6" y="3" rx="19" fill="#332c58"/><rect width="96" height="144" x="12" y="9" rx="14" fill="white"/><rect width="38" height="6" x="41" y="13" rx="3" fill="#332c58"/>'+
    [0,1,2].map(i=>'<g transform="translate(20 '+(28+39*i)+')"><rect width="80" height="31" rx="10" fill="'+(i===2?'#cef6e2':'#ffe0e4')+'"/><text x="10" y="22" font-size="16" font-weight="bold" fill="'+(i===2?'#087443':'#ae2336')+'">СМС '+(i===2?'✓':'×')+'</text></g>').join(''),'0 0 120 165','ba-screen')+'Пример серии '+tag('Н')+tag('Н')+tag('У'),true)
  function target(c) {
    return svg(dot(40,40,33,'#433c78')+dot(40,40,28,'white')+dot(40,40,22,'#afa6ed')+dot(40,40,16,'white')+dot(40,40,10,'#ed6575')+
      (c==='–'?'<path d="M8 72L72 8" stroke="#302a50" stroke-width="6"/>':
      dot(c==='У'?40:10,c==='У'?39:9,8,'white')+dot(c==='У'?40:10,c==='У'?39:9,5,'currentColor')))
  }
  const shots = (word,css='',picture=target) => line([...word].map(c=>
    '<div data-r="'+c+'">'+picture(c)+tag(c)+'</div>').join(''),css)
  mount('paths',['НУ','ННУ','НННУ'].map(w=>shots(w,'ba-path')).join(''))
  mount('compare','До первого попадания'+shots('ННУ––')+'Все пять выстрелов'+shots('ННУУН'))
  const pencils = mount('pencils',svg(Array.from({length:8},(_,i)=>
    '<g transform="translate('+(13+31*i)+' 0)"><g class="ba-pencil"><path fill="'+(i<3?'#e34258':'#4177d9')+'" d="M0 133V61L11 40l11 21v72z"/><path fill="#ffdeb4" d="M0 61l11-21 11 21z"/><path fill="#332c58" d="M7 48l4-8 4 8z"/><path d="M6 62v68" stroke="white" stroke-opacity=".4" stroke-width="4"/></g></g>').join('')+
    '<rect x="3" y="98" width="259" height="49" rx="9" fill="#6554b9"/><rect x="3" y="98" width="259" height="9" rx="4" fill="#a99aea"/>','0 0 265 150','ba-box')+
    status+row('<button>Вынуть карандаш</button>'),true)
  let drawn = -1
  const rest = pencils.querySelector('[role=status]')
  rest.textContent = '3 красных и 5 синих'
  pencils.querySelector('button').onclick = function(){
    if(drawn<0) {
      drawn = Math.floor(Math.random()*8)
      pencils.querySelectorAll('.ba-pencil')[drawn].classList.add('ba-out')
      rest.textContent = drawn<3?'Вынули красный. Осталось 2 красных и 5 синих.':'Вынули синий. Осталось 3 красных и 4 синих.'
      this.textContent='Вернуть в коробку'
    } else {
      pencils.querySelector('.ba-out').classList.remove('ba-out')
      drawn = -1
      rest.textContent='Снова 3 красных и 5 синих. Вероятность прежняя.'
      this.textContent='Вынуть карандаш'
    }
  }
  const rack = mount('biathlon',shots('?????','ba-rack',()=>svg(dot(40,40,38,'#eee')+dot(40,40,32,'#121322')+dot(40,40,33,'white')))+
    row('<button>Выстрел 1</button>')+status,true)
  let shot = 0
  rack.querySelector('button').onclick = function(){
    const cells = [...rack.querySelectorAll('.ba-rack > div')]
    if(shot===5) {
      cells.forEach(el=>{el.classList.remove('ba-shut');el.dataset.r=el.querySelector('b').textContent='?'})
      shot=0
    } else {
      const c='УНУУН'[shot]
      const el=cells[shot++]
      el.classList.toggle('ba-shut',c==='У')
      el.dataset.r=el.querySelector('b').textContent=c
    }
    this.textContent=shot===5?'Сначала':'Выстрел '+(shot+1)
    rack.lastElementChild.textContent=shot?shot+' из 5':''
  }

  const hoop = c => svg('<rect x="14" y="6" width="52" height="38" rx="4" fill="white" stroke="#58499c" stroke-width="4"/><path d="M22 40l8 29h20l8-29M25 51h30M28 61h24M34 40l3 29M46 40l-3 29" fill="none" stroke="#837bb0" stroke-width="2"/><path d="M17 40h46" stroke="#cd4126" stroke-width="5"/>'+
    (c==='?'?'<text x="40" y="34" text-anchor="middle" font-size="26">?</text>':
      '<g transform="translate('+(c==='У'?'40 51':'67 22')+')">'+dot(0,0,12,'#ff912a')+'<path d="M-12 0h24M0-12v24M-9-8Q0 0-9 8M9-8Q0 0 9 8" stroke="#742d18" fill="none" stroke-width="1.6"/></g>'))
  switcher('basket',['а)','б)','в)'],i=>shots(['УУУУ','НУУН','Н??Н'][i],'',hoop)+(i===2?'Знак «?» допускает любой результат.':''))
  const seven=mount('seven','Переворачивай монеты. Получи два орла.'+
    line('<button class="ba-money"></button>'.repeat(7))+status+row('<button>Сбросить</button>'))
  const faces=Array(7).fill(false)
  const coins=[...seven.querySelectorAll('.ba-money')]
  function flip(){
    coins.forEach((b,i)=>{
    b.innerHTML=coin(faces[i])
      b.setAttribute('aria-pressed',String(faces[i]))
      b.setAttribute('aria-label','Монета '+(i+1)+(faces[i]?', орёл':', решка'))
    })
    const count=faces.filter(Boolean).length
    seven.querySelector('[role=status]').textContent='Орлов '+count+' из 7'+(count===2?' ✓':'')
  }
  coins.forEach((b,i)=>b.onclick=()=>{faces[i]=!faces[i];flip()})
  seven.lastElementChild.firstChild.onclick=()=>{faces.fill(false);flip()}
  flip()
  const stack=mount('stack',status+row('<button>Разложить в ряд</button>'))
  const ten=[...'РОРРОРОРРО']
  function spread(open){
    stack.firstElementChild.innerHTML=open?line(ten.map(c=>'<div>'+coin(c==='О')+c+'</div>').join(''))+'О – орёл, Р – решка':
      '<div class="ba-pile">'+ten.map((c,i)=>coin(c==='О').replace('<svg ','<svg style="bottom:'+(i*8-22)+'px" ')).join('')+'</div>'
    stack.querySelector('button').textContent=open?'Собрать столбик':'Разложить в ряд'
    stack.querySelector('button').onclick=()=>spread(!open)
  }
  spread(false)
  switcher('count',['Не более двух успехов','Семь или восемь успехов','Менее трёх неудач'],i=>
    'Число успехов'+axis(16,0,x=>[x<=2,x===7||x===8,15-x<3][i])+
    ['0, 1 или 2 успеха','7 или 8 успехов','0, 1 или 2 неудачи дают 15, 14 или 13 успехов'][i])

  const factors=switcher('factors',[
    '<math><msubsup><mi>C</mi><mi>n</mi><mi>k</mi></msubsup></math>',
    'p<sup>k</sup>','q<sup>n−k</sup>'
  ],i=>{
    if(!i) return 'Два попадания из четырёх. Шесть способов выбрать их места.'+
      '<div class="ba-six">'+['УУНН','УНУН','УННУ','НУУН','НУНУ','ННУУ'].map(w=>shots(w)).join('')+'</div>'
    return (i===1?'Два попадания дают p²':'Два промаха дают q²')+
      line([...'УНУН'].map(c=>'<div data-r="'+c+'" class="'+(c===('УН'[i-1])?'':'ba-fade')+'">'+target(c)+tag(c)+' '+(c==='У'?'p':'q')+'</div>').join(''))
  },0,true)
  const expression=factors.firstElementChild
  expression.classList.add('ba-formula')
  const terms=[...expression.children]
  terms[0].before('P(X = k) = ')
  terms.slice(1).forEach(b=>b.before('·'))
  terms.forEach((b,i)=>b.setAttribute('aria-label',['Число способов','Успехи','Неудачи'][i]))
  return (n,type)=>mount('attempt',attempts(n,type))
})()
