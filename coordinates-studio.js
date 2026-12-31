import {openPad, pencil} from './quadratic/pad.js?v=5'

const $ = (node,selector) => node.querySelector(selector)
const all = (node,selector) => [...node.querySelectorAll(selector)]
const el = (tag,cls='',text='') => {
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=text
  return node
}
const direct = (node,selector) => all(node,':scope > '+selector)
const clean = value => value.replace(/\s+/g,' ').trim()
const catalog='lessons.html#geometry'

// Store stable task names separately from the ordinal numbers used in links.
const figures={
  '1-ex293':[[-2,10],{A:[-1,3],B:[5,9],C:[6,2]},['AB','BC','CA']],
  '1-check':[[-6,5],{A:[-2,1],B:[1,-3]},['AB']],
  '1-ex294':[[-6,5,2],{A:[6,-9],B:[-6,7],C:[8,5],M:[0,-1]},['AB','BC','CA']],
  '1-ex301':[[-4,8],{A:[2,7],B:[-1,4],C:[1,2]},['AB','BC','CA']],
  '2-check':[[-7,7],{A:[-4,6],B:[2,-2]},['AB']],
  '2-ex308':[[-5,5,2],{A:[5,-3],B:[-3,7]},['AB']],
  '3-check':[[-6,7],{A:[-2,1],B:[2,5]},[]],
  '3-ex312':[[-6,5,2],{A:[-3,-2],B:[-1,2],C:[1,-2],D:[-1,-6]},['AB','BC','CD','DA']],
  '4-warm':[[-4,5,2],{A:[1,-6],B:[10,6]},['AB']],
  '5-warm':[[-5,6,2],{C:[6,-4],D:[-2,10]},['CD']],
  '5-ex338':[[-1,2],{A:[1,-5],B:[9,-3]},['AB']],
  '5-ex343':[[-5,6,2],{A:[-4,1],B:[8,5]},[]],
  '6-ex347':[[-5,5],{A:[-1,-2],B:[-1,2],C:[5,2]},['AB','BC','CA']],
  '7-check':[[-6,5],{A:[-2,3],B:[-2,-1]},[]],
  '8-ex367':[[-6,5],{A:[-3,-4],B:[-2,2],C:[1,3],D:[3,-2]},['AB','BC','CD','DA']],
  '9-check':[[-6,6],{A:[-1,4],B:[2,1]},['AB']],
  '11-check':[[-5,5],{A:[-1,2],B:[5,2]},[]]
}

// Keep the original SVG as an immutable underlay. Inline the type and colour
// used on the page so the downloaded SVG image has the same axes and labels.
function snapshot(svg){
  if(!svg)return null
  const copy=svg.cloneNode(true)
  copy.removeAttribute('class')
  copy.removeAttribute('id')
  const base=document.createElementNS(copy.namespaceURI,'rect')
  base.setAttribute('width','100%')
  base.setAttribute('height','100%')
  base.setAttribute('rx','12')
  base.setAttribute('fill','#f5f6fe')
  copy.prepend(base)
  for(const handle of all(copy,'.handle')){
    handle.removeAttribute('tabindex')
    handle.removeAttribute('class')
    handle.removeAttribute('role')
  }
  const labels=all(svg,'text, .arc')
  all(copy,'text, .arc').forEach((item,i)=>{
    const style=getComputedStyle(labels[i])
    for(const k of ['font-family','font-size','font-weight','font-style','fill','stroke','stroke-width','paint-order']){
      item.style.setProperty(k,style.getPropertyValue(k))
    }
  })
  return copy
}

function textOf(node){
  const copy=node.cloneNode(true)
  for(const part of all(copy,'details,svg,button,output,[hidden],.work-link,.row,.attempt,.result,.facts,.line-feedback,.choice-set,.pair,.ax-bottom,.classwork'))part.remove()
  for(const br of all(copy,'br'))br.replaceWith(' ')
  for(const sub of all(copy,'sub'))sub.replaceWith(sub.textContent.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]))
  for(const root of all(copy,'.root'))root.replaceWith('√('+root.textContent+')')
  for(const f of all(copy,'.frac'))f.replaceWith('('+f.firstElementChild.textContent+')⁄('+f.lastElementChild.textContent+')')
  for(const part of all(copy,'div,p,h3,h4,li,strong,td,tr,th'))part.append(' ')
  return clean(copy.textContent)
}

function launchButton(key,condition,scope,label='Открыть черновик'){
  const button=el('button','ax-pencil')
  button.type='button'
  button.innerHTML=pencil
  button.title=label
  button.setAttribute('aria-label',label)
  button.onclick=()=>{
    const svg=all(scope,'svg.board,#triangles svg,svg[data-triangle]').find(s=>s.getClientRects().length)
    const item=$(scope,'[data-item]')?.dataset.item
    const title=condition()
    openPad('coordinates-'+key+(item?'-'+item:''),title,snapshot(svg),{geometry:true})
    // Draw fractions with a horizontal bar in the pinned condition as on the sheet.
    if(title.includes('⁄')){
      const head=$(document,'.ax-pad[open] .ax-condition strong')
      let start=0
      head.replaceChildren()
      for(const match of title.matchAll(/\(([^()]+)\)⁄\(([^()]+)\)/g)){
        const frac=el('span','frac')
        frac.append(el('span','',match[1]),el('span','',match[2]))
        head.append(title.slice(start,match.index),frac)
        start=match.index+match[0].length
      }
      head.append(title.slice(start))
    }
  }
  return button
}

function condition(card){
  const prompt=$(card,'.geo-prompt')
  const title=$(card,'h3:not(.variant)').textContent
  const content=textOf(prompt||card)
  if($(card,'#given'))return clean(textOf(direct(card,'p').at(-1))+' '+textOf($(card,'#given')))
  if($(card,'#quiz'))return clean(textOf($(card,'p'))+' '+textOf($(card,'#quiz .math')))
  if($(card,'#point-name'))return 'Окружность (x + 6)² + (y − 1)² = 10. Где находится точка '+$(card,'#point-name').textContent+'?'
  if($(card,'.mid-table'))return clean(title+' '+textOf($(card,'p')))
  if(card.dataset.card==='warm'&&!prompt&&$(card,'summary')){
    return direct(card,':is(p,details)').map(node=>textOf($(node,'summary')||node)).join('  ')
  }
  if($(card,'#read-slope')||card.dataset.card==='errors'){
    return clean(content+' '+all(card,'summary').map(textOf).join('   '))
  }
  const model=$(card,'#coords,#line-quiz .math,#circle-editor .math,#recognise .math,#recall .math,#line-cases .facts>div,#line-general .math')
  if(model)return clean(content+' '+textOf(model))
  if(card.dataset.card==='warm' && $(card,'#warm'))return textOf($(card,'ol'))
  if(card.dataset.card==='proof')return title+'  A (x₁; y₁), B (x₂; y₂)'
  if(card.id==='complete-square')return clean(title+' '+$(card,'.math').textContent)
  if($(card,'#mid,#reverse'))return clean(title+' '+$(card,'.facts > div').textContent)
  if($(card,'#locus'))return title+'  x² + y² = 25'
  if($(card,'#select-lines'))return 'Какие из прямых параллельны? '+all(card,'#select-lines button').map(b=>textOf(b)).join(', ')
  return content||title
}

function plainPrompts(section){
  // Some original statements are bare text interleaved with radicals or fractions.
  let p
  for(const node of [...section.childNodes]){
    if(node.nodeType===Node.TEXT_NODE&&!node.textContent.trim())continue
    if(node.nodeType===Node.TEXT_NODE||node.matches?.('br,span,b,em,sub,sup,i')){
      if(!p){p=el('p');node.before(p)}
      p.append(node)
    }else p=null
  }
}

// A diagram and its question form one stage. Leave the .pair, live SVG and
// control nodes intact: the lesson's original pointer and step handlers own them.
function diagram(section){
  const pair=$(section,':scope > .pair:not(#fig397)')
  if(!pair)return
  const prompt=el('div','geo-prompt')
  const extra=el('div','geo-extra')
  const side=pair.lastElementChild
  while(section.firstChild!==pair)prompt.append(section.firstChild)
  while(pair.nextSibling)extra.append(pair.nextSibling)
  side.prepend(prompt)
  if(extra.children.length)side.append(extra)
  section.classList.add('geo-diagram')
  side.classList.add('geo-side')
  return side
}

function numberOf(heading){
  return heading.textContent.match(/№\s*(\d+)/)?.[1]
}

function prepare(section,number,draw){
  const name=section.dataset.card
  const key=number+'-'+name
  const title=$(section,'h3:not(.variant)')
  const label=title.textContent.trim()
  const data={section,name,label,selected:0}
  plainPrompts(section)
  if(figures[key]){
    const pair=el('div','pair')
    pair.innerHTML=draw(figures[key],label)+'<div></div>'
    section.insertBefore(pair,$(section,':scope > details'))
  }
  if(name==='triangles'){
    all(section,'#triangles > div').forEach((task,i)=>{
      const svg=$(task,'svg')
      svg.setAttribute('data-triangle','')
      const row=el('div','row')
      task.append(row)
      row.append($(task,'button'),launchButton(key+'-'+(i+1),()=>label+'. '+svg.getAttribute('aria-label'),task,'Черновик треугольника '+(i+1)))
      row.after($(task,'output'))
      row.firstChild.onclick=()=>{
        const answer=$(task,'output')
        answer.hidden=!answer.hidden
        row.firstChild.setAttribute('aria-expanded',!answer.hidden)
      }
    })
  }else if(name==='ex397'){
    direct($(section,'#fig397'),'div').forEach((task,i)=>{
      task.prepend(launchButton(key+'-'+(i+1),()=>textOf($(section,'p'))+' '+textOf(task),task,'Черновик чертежа '+(i+1)))
    })
  }else if(section.classList.contains('home')){
    assignment(section,key)
  }else if(['ex291','ex296','ex297','ex327','ex328','ex345','ex398'].includes(name)){
    practice(data,key)
  }else{
    data.side=diagram(section)
    if(name==='assessment'){
      section.classList.add('geo-note')
    }else if(!['review','self','retry'].includes(name)){
      const head=el('div','geo-title')
      title.before(head)
      head.append(title,launchButton(key,()=>condition(section),section))
    }
  }
  const heading=$(section,'.geo-title')||title
  if(/^№/.test(label))heading.classList.add('geo-number')
  // Some original models have their own numbered choices. Preserve their
  // handlers, and let a shared link select the same choice without revealing it.
  const choices=all(section,'#cases button:not([data-reset]), #point-tabs button, .line-choice button')
  if(choices.length){
    const current=()=>choices.findIndex(button=>button.getAttribute('aria-pressed')==='true')
    data.selected=current()
    data.select=i=>{
      if(choices[i]&&i!==current())choices[i].click()
      data.selected=current()
    }
    section.addEventListener('click',()=>{
      if(data.selected===current())return
      data.selected=current()
      data.save?.()
    })
  }
  if(name==='theorem'||name.endsWith('-note'))section.classList.add('geo-note')
  section.classList.add('geo-stage')
  section.setAttribute('aria-label',label)
  section.tabIndex=-1
  section.hidden=true
  return data
}

function assignment(section,key){
  const group=el('div','geo-homework')
  const training=section.id==='training'
  const headers=direct(section,training?'p':'h4')
  const tools=$(section,':scope > .row')
  if(!headers.length)return
  headers[0].before(group)
  headers.forEach((head,i)=>{
    const item=el('div','geo-assignment')
    const anchor=head.nextSibling
    group.append(item)
    item.append(head)
    let part=anchor
    while(part && part!==headers[i+1] && part!==tools){
      const next=part.nextSibling
      item.append(part)
      part=next
    }
    const label=training?'задания '+(i+1):head.textContent
    item.prepend(launchButton(key+'-'+(numberOf(head)||i+1),()=>textOf(item),item,'Черновик '+label))
  })
}

// Build a list and a persistent workspace per subproblem. All checks, diagrams
// and collapsible solutions stay attached to their own task while switching.
function practice(data,key){
  const {section,name}=data
  const panels=[]
  const list=el('div','ax-problems')
  const work=el('div','geo-workspace')
  const group=el('div','geo-practice')
  group.append(list,work)
  const prompt=direct(section,'p').filter(p=>!p.classList.contains('attempt')).map(textOf).join(' ')
  function add(label,panel){
    const i=panels.length
    const row=el('div')
    const pick=el('button','ax-pick')
    const math=el('b')
    math.innerHTML=label.innerHTML.trim().replace(/^\d+\)\s*/,'').replace(/[;.]$/,'')
    pick.append(el('span','',i+1+')'),math)
    pick.onclick=()=>data.select(i,true)
    const open=()=>launchButton(key+'-'+(i+1),()=>clean(prompt+' '+textOf(math)),panel,'Черновик примера '+(i+1))
    row.append(pick,open())
    list.append(row)
    const heading=el('div','geo-example math')
    heading.append(math.cloneNode(true),open())
    label.remove()
    panel.prepend(heading)
    panel.classList.add('geo-example-panel')
    work.append(panel)
    panels.push({panel,pick})
  }
  if(name==='ex291'){
    const book=$(section,'#book')
    book.before(group)
    for(const task of direct(book,'.task'))add($(task,'.math'),task)
    book.remove()
  }else if(name==='ex398'){
    for(const h of direct(section,'h4')){
      const panel=el('div')
      panel.append(h.nextElementSibling)
      add(h,panel)
    }
    section.append(group)
  }else{
    const source=$(section,':scope > ol')
    source.before(group)
    const answers=name==='ex345'?null:$(section,':scope > details')
    const entries=answers?all(answers,'li'):[]
    direct(source,'li').forEach((li,i)=>{
      const panel=el('div')
      if(answers){
        const detail=el('details')
        detail.append(el('summary','','Ответ'))
        const answer=el('div','math')
        answer.append(...entries[i].childNodes)
        detail.append(answer)
        panel.append(detail)
      }else panel.append($(li,'details'))
      add(li,panel)
    })
    answers?.remove()
    source.remove()
  }
  section.classList.add('has-examples')
  data.select=(i,clicked=false)=>{
    data.selected=panels[i]?i:0
    panels.forEach(({panel,pick},j)=>{
      panel.hidden=j!==data.selected
      pick.setAttribute('aria-pressed',j===data.selected)
    })
    if(clicked){
      data.save()
      if(matchMedia('(max-width:800px)').matches)work.scrollIntoView({block:'start'})
      else window.scrollTo(0,0)
    }
  }
  data.select(0)
}

function notebook(section){
  const detail=direct(section,'details').find(d=>d.querySelector('summary').textContent.startsWith('В тетрадь'))
  if(!detail)return
  const note=el('section')
  note.dataset.card=section.dataset.card+'-note'
  const summary=$(detail,'summary')
  note.append(el('h3','',summary.textContent))
  summary.remove()
  note.append(...detail.childNodes)
  while(detail.nextSibling)note.append(detail.nextSibling)
  section.after(note)
  detail.remove()
  return note
}

function extras(reserve){
  const out=[]
  for(const section of direct(reserve,'section')){
    if(section.dataset.card!=='harder'){out.push(section);continue}
    const headers=direct(section,'h4')
    for(const h of headers){
      const task=el('section')
      const id=numberOf(h)
      task.dataset.card=id==='393'?'ex393b':id?'ex'+id:$(section,'#parallel-proof')?'parallel-proof':'challenge'
      task.append(el('h3','',h.textContent))
      while(h.nextSibling&&!headers.includes(h.nextSibling))task.append(h.nextSibling)
      out.push(task)
    }
  }
  return out
}

function buildLesson(article,draw){
  const number=Number(article.id.split('-')[1])
  const title=$(article,'h2').textContent
  const work=$(article,'.work-link')
  const steps=[],legacy=[]
  const variant=$(article,'.variant')
  if(variant){
    const first=$(article,'[data-card="zero1"]')
    first.prepend(variant)
    for(const hint of direct(article,'.attempt')){
      const target=hint.nextElementSibling
      $(target,':scope > h3:not(.variant)').after(hint)
    }
  }
  for(const section of [...article.children]){
    if(section===work){
      const previous=steps.at(-1)
      if(previous)(previous.side||previous.section).append(work)
      else section.nextElementSibling.prepend(work)
      continue
    }
    if(!section.matches('section,details.reserve'))continue
    if(!section.hasAttribute('data-split'))legacy.push(steps.length)
    if(section.matches('.reserve')){
      const label=$(section,'summary').textContent
      const menu=el('section','geo-stage geo-optional')
      const options=el('div','geo-options')
      menu.append(el('h3','',label),options)
      menu.tabIndex=-1
      menu.hidden=true
      const children=extras(section).map(child=>{
        article.append(child)
        return prepare(child,number,draw)
      })
      const step={section:menu,label,name:'reserve',children}
      section.replaceWith(menu)
      steps.push(step)
      continue
    }
    const note=notebook(section)
    steps.push(prepare(section,number,draw))
    if(note){
      const data=prepare(note,number,draw)
      data.label+=' – '+steps.at(-1).label
      steps.push(data)
    }
  }
  return {number,title,steps,legacy,work,article}
}

export function startStudio(draw){
  const main=document.querySelector('main')
  const chapters=$(main,'.chapters')
  const nodes=$(main,'#lesson-controls').content.cloneNode(true)
  const bar=$(nodes,'.ax-top'),bottom=$(nodes,'.ax-bottom'),drawer=$(nodes,'dialog')
  const menuButton=$(bar,'button')
  const [back,next]=bottom.children
  const counter=$(bar,'small'),lessonName=$(bar,'span')
  const copy=$(drawer,'.copy-link'),nav=$(drawer,'nav'),list=$(drawer,'section')
  const about=$(main,'#about-coordinates')
  const fullscreen=$(main,'.lesson-screen:not(.screen-size)')
  if(!fullscreen)return
  bar.append(fullscreen)
  chapters.before(bar)
  document.body.append(drawer)
  $(drawer,'.lesson-links').append(about)
  // Links from the self-assessment must not carry the current card into another lesson.
  for(const link of all(main,'#review-links a')){
    const target=new URL(location.href)
    for(const name of ['card','stage','example','extra'])target.searchParams.delete(name)
    target.hash=link.hash
    link.href=target.href
  }
  document.body.classList.add('ax-one','geo-studio')
  const cache=new Map()
  let course,index,active
  const storage=()=> 'ax:coordinates:'+course.number
  function urlForStep(){
    const url=new URL(location.pathname,location.origin)
    if(new URLSearchParams(location.search).get('guest')==='1')url.searchParams.set('guest','1')
    url.hash=course.article.id
    url.searchParams.set('card',index+1)
    if(active.select)url.searchParams.set('example',active.selected+1)
    if(active!==course.steps[index])url.searchParams.set('extra',active.name)
    return url
  }
  function save(){
    const url=urlForStep()
    const current=new URL(location.href)
    for(const key of ['stage','card','example','extra']){
      if(url.searchParams.has(key))current.searchParams.set(key,url.searchParams.get(key))
      else current.searchParams.delete(key)
    }
    current.hash=url.hash
    history.replaceState(history.state,'',current)
    try{sessionStorage.setItem(storage(),JSON.stringify([index,active.name,active.selected]))}catch{}
  }
  function show(i,extra,example,write=true){
    if(!Number.isInteger(i)||!course.steps[i])return
    const step=course.steps[i]
    if(active)active.section.hidden=true
    index=i
    active=step.children?.find(c=>c.name===extra)||step
    active.section.hidden=false
    active.save=save
    active.select?.(example??active.selected)
    const place=active.side||active.section
    place.append(bottom)
    const optional=active!==step
    back.disabled=!i&&!optional
    back.textContent=optional?'‹　К списку':'‹　Назад'
    next.textContent=i===course.steps.length-1?'К урокам　→':'Далее　→'
    counter.textContent=(i+1)+' из '+course.steps.length
    all(list,'button').forEach((btn,j)=>{
      if(i===j)btn.setAttribute('aria-current','step')
      else btn.removeAttribute('aria-current')
    })
    if(write){
      save()
      active.section.focus({preventScroll:true})
    }
    window.scrollTo(0,0)
  }
  function previous(){show(active!==course.steps[index]?index:index-1)}
  back.onclick=previous
  next.onclick=()=>index===course.steps.length-1?location.assign(catalog):show(index+1)
  menuButton.onclick=()=>{
    copy.textContent='Скопировать ссылку'
    drawer.showModal()
    $(list,'[aria-current]')?.focus()
  }
  $(drawer,'button').onclick=()=>drawer.close()
  drawer.onclick=e=>{if(e.detail&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
  copy.onclick=async()=>{
    const url=urlForStep()
    try{await navigator.clipboard.writeText(url.href);copy.textContent='Ссылка скопирована'}
    catch{prompt('Ссылка на задание',url.href)}
  }
  function contents(){
    nav.replaceChildren()
    const heading='Урок '+course.number
    lessonName.textContent=heading
    $(drawer,'strong').textContent=heading+'. '+course.title
    for(const [j,src] of [...chapters.children].entries()){
      const locked=!src.matches('a')
      const control=el(locked?'button':'a','',String(j+1))
      control.setAttribute('aria-label','Урок '+(j+1)+(locked?', закрыт':''))
      if(locked){
        control.disabled=true
        control.append($(src,'svg').cloneNode(true))
      }else{
        control.href=location.pathname+src.hash
        control.onclick=()=>drawer.close()
      }
      if(course.number===j+1)control.setAttribute('aria-current','page')
      nav.append(control)
    }
    list.replaceChildren()
    for(const [i,step] of course.steps.entries()){
      const button=el('button')
      button.append(el('span','',i+1+')'),step.label)
      button.onclick=()=>{drawer.close();show(i)}
      list.append(button)
      if(step.children){
        const options=$(step.section,'.geo-options')
        options.replaceChildren()
        step.children.forEach((child,j)=>{
          const pick=el('button')
          pick.append(el('span','',j+1+')'),child.label)
          pick.onclick=()=>show(i,child.name)
          options.append(pick)
        })
      }
    }
    if(course.work){
      const link=course.work.cloneNode(true)
      link.onclick=()=>drawer.close()
      list.append(link)
    }
  }
  function route(){
    drawer.close()
    if(active)active.section.hidden=true
    bar.hidden=!$(main,'#work-view').hidden
    if(bar.hidden)return
    const article=$(main,':scope > article:not([hidden])')
    if(!cache.has(article))cache.set(article,buildLesson(article,draw))
    course=cache.get(article)
    contents()
    const params=new URLSearchParams(location.search)
    let i=Number(params.get('card'))-1,extra=params.get('extra')
    let example=params.has('example')?Number(params.get('example'))-1:undefined
    if(params.has('stage'))i=course.legacy[Number(params.get('stage'))-1]
    if(!params.has('stage')&&!params.has('card')){
      try{
        const saved=JSON.parse(sessionStorage.getItem(storage()))
        if(saved)[i,extra,example]=saved
      }catch{}
    }
    show(Number.isInteger(i)&&course.steps[i]?i:0,extra,example,false)
  }
  window.addEventListener('hashchange',route)
  document.addEventListener('keydown',e=>{
    if(bar.hidden||e.defaultPrevented||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.shiftKey)return
    if(e.target.closest('input,textarea,select,[contenteditable=true],.handle,[role=slider]'))return
    const keys=e.altKey?['PageUp','PageDown']:['ArrowLeft','ArrowRight']
    if(!keys.includes(e.key))return
    e.preventDefault()
    if(e.key===keys[0])previous()
    else show(index+1)
  })
  route()
}
