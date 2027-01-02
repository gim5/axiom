import {diameter,marking} from './math.js';

export function table({disks,rows,idx,min},hint=false,solved=false){
  return `<div class="table-wrap">
    <table>
      <caption>Допустимые размеры шин</caption>
      <thead><tr><th rowspan="2" scope="col">Ширина<br>в мм</th><th colspan="${disks.length}">Диаметр диска в дюймах</th></tr>
      <tr>${disks.map((v,i)=>`<th scope="col" class="${hint&&idx===i?'focus':''}">${v}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([b,...values])=>`<tr class="${solved&&Number(b)===min?'found':''}"><th scope="row">${b}</th>${values.map((p,i)=>
        `<td class="${hint&&idx===i?'focus':''}">${p==='-'?'–':p.split(',').map(r=>b+'/'+r).join('<br>')}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    </div>`;
}

function profile(s,x,scale,color){
  const outer=diameter(s)*scale/2,inner=s[2]*12.7*scale;
  return `<g transform="translate(${x} 165)">
    <circle r="${outer}" fill="#24263c" stroke="none"/>
    <circle r="${outer-5}" stroke="#51546c"/>
    <circle r="${inner}" stroke="#fff" stroke-width="3" fill="#d9daef"/>
    ${Array.from({length:5},(_,i)=>`<path d="M-6 0 L-12 -${inner*.9} H12 L6 0" fill="#fff" stroke="none" transform="rotate(${i*72})"/>`).join('')}
    <circle r="16" stroke="white" stroke-width="3" fill="${color}"/>
    <path d="M0 -${outer}V${outer}M-10 -${outer}h20M-10 ${outer}h20" stroke="#fff" stroke-width="6"/>
    <path d="M0 -${outer}V${outer}M-10 -${outer}h20M-10 ${outer}h20" stroke="${color}" stroke-width="3"/>
    <text y="156" fill="#191932" font-size="24">${marking(s)}</text></g>`;
}
export function compare(t){
  const scale=218/Math.max(diameter(t.size),diameter(t.other));
  return `<svg class="compare" viewBox="0 0 570 350" aria-label="Замена колёс" role="img">
    <text x="135" y="30">До замены</text><text x="435" y="30">После замены</text>
    ${profile(t.size,135,scale,'#5577cf')}${profile(t.other,435,scale,'#6838cc')}
    <path d="M267 165h36m-12-12 12 12-12 12" stroke="#6b44cb" stroke-width="4"/></svg>`;
}

// One full rotation translates the centre by exactly 2πr. The highlighted
// contact point follows a cycloid, the completed track stays on the ground.
export function tracks(t){
  const scale=416/(Math.PI*Math.max(diameter(t.size),diameter(t.other)));
  const row=(s,y,color,title)=>{
    const r=diameter(s)*scale/2;
    return `<g transform="translate(78 ${y})">
      <text x="-67" y="-143" style="text-anchor:start">${title}   ${marking(s)}</text>
      <path d="M-68 0H485" stroke="#bdc1df" stroke-width="2"/>
      <path class="trace" stroke="${color}" stroke-width="6" d="M0 0H${Math.PI*r*2}"/>
      <g class="rolling" data-radius="${r}" transform="translate(0 ${-r})">
        <circle r="${r}" fill="#25263a"/>
        <circle r="${r*.65}" stroke="white" stroke-width="3" fill="#d8dced"/>
        <path d="M0 0V${r}" stroke="${color}" stroke-width="7"/>
        <circle r="8" fill="${color}" stroke="white" stroke-width="2"/>
        <circle cy="${r}" r="7" stroke="white" stroke-width="2" fill="${color}"/>
      </g></g>`;
  };
  return `<svg class="compare" aria-label="Путь за оборот до и после замены" role="img" viewBox="0 0 570 385">
    ${row(t.size,165,'#4474d3','До замены')}${row(t.other,365,'#7439c7','После замены')}</svg>`;
}
export function roll(visual){
  const wheels=visual.querySelectorAll('.rolling'),lines=visual.querySelectorAll('.trace');
  const start=performance.now();
  function frame(now){
    if(!wheels[0]?.isConnected)return;
    const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/2250));
    const a=360*f*f*(3-2*f);
    wheels.forEach((g,i)=>{
      const r=Number(g.dataset.radius),x=r*Math.PI*a/180;
      g.setAttribute('transform',`translate(${x} ${-r}) rotate(${a})`);
      lines[i].setAttribute('d','M0 0H'+x);
    });
    if(f<1)requestAnimationFrame(frame);
  }
  frame(start);
}
