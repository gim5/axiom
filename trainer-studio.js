import {openPad,pencil} from './quadratic/pad.js?v=6';

const icon=d=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+d+'"/></svg>';
const back=icon('M20 12H4m7-7-7 7 7 7');

export function toolbar(title,asset){
  const bar=document.createElement('div');
  bar.className='trainer-bar';
  bar.innerHTML='<a href="index.html#practice" aria-label="К тренажёрам" title="К тренажёрам">'+back+
    '<img src="assets/topics/'+asset+'.webp" width="44" height="44" alt=""><b></b></a>'+
    '<div class="trainer-tools"></div><button type="button" class="focus-mode"></button>';
  document.querySelector('main').before(bar);
  bar.querySelector('b').textContent=title;
  document.body.classList.add('ax-one');
  const screen=bar.querySelector('button');
  const root=document.documentElement;
  const sync=()=>{
    const active=!!document.fullscreenElement||root.classList.contains('board-view');
    screen.innerHTML=icon(active?'M4 9h5V4 M15 4v5h5 M4 15h5v5 M15 20v-5h5':'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5');
    screen.title=active?'Выйти из полноэкранного режима':'На весь экран';
    screen.setAttribute('aria-label',screen.title);
  };
  screen.onclick=async()=>{
    if(root.classList.contains('board-view'))root.classList.remove('board-view');
    else if(document.fullscreenElement)await document.exitFullscreen();
    else try{await root.requestFullscreen()}catch{root.classList.add('board-view')}
    sync();
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.querySelector('dialog[open],.overlay:not(.hidden)')){
      root.classList.remove('board-view');sync();
    }
  },true);
  document.addEventListener('fullscreenchange',sync);
  sync();
  return bar.querySelector('.trainer-tools');
}

// Only copy the task statement. Answers and controls stay outside the canvas.
export function draftButton(key,condition,figure){
  const pen=document.createElement('button');
  pen.type='button';
  pen.className='trainer-pen';
  pen.innerHTML=pencil;
  pen.title='Открыть черновик';
  pen.setAttribute('aria-label',pen.title);
  pen.onclick=async()=>{
    const heading=document.createElement('div');
    heading.innerHTML=condition;
    const source=figure?await figure():null;
    if(!pen.isConnected||document.querySelector('dialog.ax-pad[open]'))return;
    openPad('practice-'+key,heading,source,{geometry:true});
  };
  return pen;
}
