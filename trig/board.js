/* Handwriting is kept in the same local coordinates as the mathematical
   diagram. Only the data-ink group is ever modified by this controller. */
(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg', tau = 2*Math.PI;
  const colors = [
    ['#282d49','Графитовый'], ['#255fea','Синий'], ['#c53941','Красный'],
    ['#008076','Бирюзовый'], ['#713dc4','Фиолетовый']
  ];
  const tools = [
    ['move','Перемещение точки','<path d="m5 3 15 9-7 1-3 7Z"/>'],
    ['pen','Карандаш','<path d="M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1Z M14 6l4 4"/>'],
    ['line','Прямая','<path d="M3 21 21 3"/><circle cx="7" cy="17" r="2" fill="white"/><circle cx="17" cy="7" r="2" fill="white"/>'],
    ['dot','Точка','<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="9" stroke-dasharray="2 4"/>'],
    ['arc','Выделить дугу','<path d="M4 16A14 14 0 0 1 18 2" transform="translate(0 3)"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="5" r="2"/>'],
    ['eraser','Ластик','<path d="M7 20 3 16a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9H7Zm0-11 8 8m-4 3h10"/>'],
    ['options','Цвет и толщина линии, сглаживание','<circle cx="12" cy="12" r="8" stroke="var(--pen-color)"/><circle cx="12" cy="12" r="5" stroke="none" fill="var(--pen-color)"/>'],
    ['undo','Отменить штрих','<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v3"/>'],
    ['redo','Повторить штрих','<path d="m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v3"/>'],
    ['clear','Очистить рисунок','<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>']
  ];
  const distance = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const polar = a => [200*Math.cos(a),200*Math.sin(a)];
  const angleOf = p => Math.atan2(p[1],p[0]);
  const bound = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
  const clone = data => JSON.parse(JSON.stringify(data));
  function segmentDistance(p,a,b,extended=false) {
    const x=b[0]-a[0],y=b[1]-a[1],den=x*x+y*y;
    if (!den) return distance(p,a);
    const t=((p[0]-a[0])*x+(p[1]-a[1])*y)/den;
    return distance(p,mix(a,b,extended?t:bound(t,0,1)));
  }
  function hit(s,p,r) {
    const a=s.points[0],b=s.points[1];
    if (s.tool==='dot') return distance(p,a)<r+1.6*s.width;
    if (s.tool==='line') return segmentDistance(p,a,b,true)<r+s.width/2;
    if (s.tool==='arc') {
      const t=angleOf(a), d=((angleOf(p)-t)*Math.sign(s.sweep)+tau)%tau;
      const gap=d<=Math.abs(s.sweep) ? Math.abs(Math.hypot(...p)-200) :
        Math.min(distance(p,polar(t)),distance(p,polar(t+s.sweep)));
      return gap<r+s.width;
    }
    return distance(p,a)<r+s.width/2 || s.points.some((pt,i)=>i &&
      segmentDistance(p,s.points[i-1],pt)<r+s.width/2);
  }
  function path(s) {
    const pts=s.points,a=pts[0],b=pts[1];
    if (s.tool==='arc') {
      // Split into two arcs so a complete revolution has no seam.
      const t=angleOf(a), arc='A200 200 0 0 '+(s.sweep<0?0:1)+' ';
      return 'M'+polar(t)+arc+polar(t+s.sweep/2)+arc+polar(t+s.sweep);
    }
    if (!b || s.tool==='dot') return 'M'+a+'l0 0';
    if (s.tool==='line') {
      const k=6000/Math.max(distance(a,b),.0001);
      return 'M'+mix(a,b,-k)+'L'+mix(a,b,k);
    }
    if (!s.smooth) return 'M'+pts.join('L');
    // Round corners with a quadratic Bézier. Keep both endpoints fixed.
    let d='M'+a;
    for (let i=1;i<pts.length-1;i++) {
      const cur=pts[i], t=s.smooth/200;
      d+='L'+mix(cur,pts[i-1],t)+'Q'+cur+' '+mix(cur,pts[i+1],t);
    }
    return d+'L'+pts[pts.length-1];
  }
  function makePath(s) {
    const el=document.createElementNS(ns,'path');
    el.setAttribute('d',path(s));
    el.setAttribute('stroke',s.color);
    el.setAttribute('stroke-width',s.width*(s.tool==='dot'?3.2:s.tool==='arc'?2:1));
    if (s.tool==='arc') el.setAttribute('opacity','.84');
    return el;
  }
  function Board(root,svg,{onChange=()=>{}}={}) {
    const ink=svg.querySelector('[data-ink]'), plot=svg.closest('.plot');
    const bar=document.createElement('div'), trigger=root.querySelector('[data-do="draw"]');
    bar.className='ink-bar';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Рисование');
    bar.hidden=true;
    bar.innerHTML='<div class="ink-buttons">'+tools.map(([key,title,icon])=>`
      <button type="button" title="${title}" aria-label="${title}" data-ink-tool="${key}">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>
      </button>`).join('')+`</div>
      <div class="ink-options" hidden>
        <div class="ink-colors">${colors.map(([c,title])=>`
          <button type="button" aria-label="${title}" title="${title}" data-ink-color="${c}" style="--swatch:${c}"></button>`).join('')}
        </div>
        <label>Толщина<input type="range" min="2" max="9" value="4"></label>
        <label>Сглаживание<input type="range" min="0" max="100" step="5" value="75"></label>
      </div>`;
    plot.append(bar);
    const opts=bar.querySelector('.ink-options');
    const [width,smoothing]=opts.querySelectorAll('input');
    const buttons=Object.fromEntries([...bar.querySelectorAll('[data-ink-tool]')].map(b=>[b.dataset.inkTool,b]));
    let color=colors[0][0], tool='pen', strokes=[], history=[], future=[], job=null;
    const active=()=>!bar.hidden && tool!=='move';
    const get=()=>clone(strokes);
    function layout() {
      if (bar.hidden) return;
      const below=plot.clientWidth<740 || plot.clientHeight<315;
      if (below && bar.parentElement===plot) plot.after(bar);
      if (!below && bar.parentElement!==plot) plot.append(bar);
      bar.classList.toggle('ink-below',below);
      bar.classList.toggle('ink-paired',!below && plot.clientHeight<585);
    }
    const observer=new ResizeObserver(layout);
    observer.observe(plot);
    function update() {
      for (const [k] of tools.slice(0,6)) buttons[k].setAttribute('aria-pressed',String(k===tool));
      buttons.options.setAttribute('aria-expanded',String(!opts.hidden));
      buttons.undo.disabled=!history.length;
      buttons.redo.disabled=!future.length;
      buttons.clear.disabled=!strokes.length;
      bar.style.setProperty('--pen-color',color);
      for (const b of opts.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.inkColor===color));
      trigger?.setAttribute('aria-pressed',String(!bar.hidden));
      svg.classList.toggle('ink-active',active());
      svg.classList.toggle('ink-eraser',active()&&tool==='eraser');
    }
    function render() { ink.replaceChildren(...strokes.map(makePath)); update(); }
    function cancel() {
      if (!job) return;
      const id=job.id;
      job=null;
      if (svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
      render();
    }
    function remember(next) {
      history.push(strokes);
      if (history.length>150) history.shift();
      future=[];
      strokes=next;
      render();
      onChange();
    }
    function travel(from,to) {
      cancel();
      if (!from.length) return false;
      to.push(strokes);
      strokes=from.pop();
      render();
      onChange();
      return true;
    }
    const undo=()=>travel(history,future);
    const redo=()=>travel(future,history);
    function clear() { cancel(); if (strokes.length) remember([]); }
    function load(data=[]) {
      cancel();
      if (!Array.isArray(data)) data=[];
      strokes=clone(data).filter(s=>s && ['pen','line','dot','arc'].includes(s.tool)
        && /^#[0-9a-f]{6}$/i.test(s.color) && Number.isFinite(s.width) && Number.isFinite(s.smooth)
        && (s.tool!=='arc'||Number.isFinite(s.sweep))
        && Array.isArray(s.points) && s.points.length>=(s.tool==='line'?2:1)
        && s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)));
      history=[]; future=[];
      render();
    }
    function close() {
      cancel();
      bar.hidden=true;
      opts.hidden=true;
      update();
    }
    function toggle() {
      if (!bar.hidden) {close();return false;}
      tool='pen'; bar.hidden=false; layout(); update();
      return true;
    }
    bar.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if (!button) return;
      const k=button.dataset.inkTool;
      if (button.dataset.inkColor) {
        color=button.dataset.inkColor;
        if (tool==='move'||tool==='eraser') tool='pen';
      } else if (k==='options') opts.hidden=!opts.hidden;
      else {
        cancel(); opts.hidden=true;
        const cmd={undo,redo,clear}[k];
        if (cmd) cmd(); else tool=k;
      }
      update();
    });
    root.addEventListener('keydown',e=>{
      if (bar.hidden) return;
      if (e.key==='Escape' && (!opts.hidden || job)) {
        cancel(); opts.hidden=true; update(); e.preventDefault(); e.stopPropagation();
      } else if ((e.ctrlKey || e.metaKey) && !e.target.closest('input,textarea,select,[contenteditable]') &&
                 ['z','y'].includes(e.key.toLowerCase())) {
        e.preventDefault(); e.stopPropagation();
        if (e.key.toLowerCase()==='y' || e.shiftKey) redo(); else undo();
      }
    },true);
    root.addEventListener('pointerdown',e=>{
      if (!opts.hidden && !bar.contains(e.target)) { opts.hidden=true; update(); }
    },true);

    function local(e) {
      const point=svg.createSVGPoint();
      point.x=e.clientX; point.y=e.clientY;
      const p=point.matrixTransform(svg.getScreenCTM().inverse());
      return [Math.round(p.x*100)/100,Math.round(p.y*100)/100];
    }
    function erase(p) {
      const scale=svg.getScreenCTM(), r=10/Math.hypot(scale.a,scale.b);
      const n=Math.max(1,Math.ceil(distance(p,job.last)/r));
      for (let i=1;i<=n;i++) {
        const q=mix(job.last,p,i/n);
        for (let j=job.keep.length-1;j>=0;j--) {
          if (hit(job.keep[j],q,r)) {
            ink.children[j].remove();
            job.keep.splice(j,1);
          }
        }
      }
      job.last=p;
    }
    function sample(p) {
      const s=job.stroke, pts=s.points, last=pts[pts.length-1];
      if (s.tool==='eraser') return erase(p);
      if (s.tool==='pen') {
        if (distance(p,last)>.35) pts.push(p);
      } else if (s.tool==='line') pts[1]=p;
      else if (s.tool==='dot') pts[0]=p;
      else if (s.tool==='arc' && Math.hypot(...p)>15) {
        const delta=angleOf(p)-angleOf(job.last);
        s.sweep=bound(s.sweep+Math.atan2(Math.sin(delta),Math.cos(delta)),-tau,tau);
        job.last=p;
      }
    }
    function intercept(e) {
      if (!active()) return false;
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
      return true;
    }
    svg.addEventListener('pointerdown',e=>{
      if (!intercept(e) || job || !e.isPrimary || (e.button!==0 && e.button!==5)) return;
      const p=local(e), k=e.button===5?'eraser':tool;
      if (k==='arc' && Math.hypot(...p)<15) return;
      const stroke={tool:k, color, width:+width.value, smooth:+smoothing.value, points:[p], sweep:0};
      svg.setPointerCapture(e.pointerId);
      job={id:e.pointerId,stroke,last:p};
      if (k==='eraser') { job.keep=strokes.slice(); erase(p); }
      else { job.el=makePath(stroke); ink.append(job.el); }
    },true);
    svg.addEventListener('pointermove',e=>{
      if (!intercept(e) || e.pointerId!==job?.id) return;
      const events=e.getCoalescedEvents?.();
      if (events?.length) for (const item of events) sample(local(item));
      else sample(local(e));
      if (job.el) job.el.setAttribute('d',path(job.stroke));
    },true);
    svg.addEventListener('pointerup',e=>{
      if (!intercept(e) || e.pointerId!==job?.id) return;
      sample(local(e));
      const {stroke:s,keep}=job;
      job=null;
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      if (keep && keep.length!==strokes.length) remember(keep);
      else if (keep || (s.tool==='line' && distance(...s.points)<2) ||
        (s.tool==='arc' && Math.abs(s.sweep)<.004)) render();
      else remember(strokes.concat(s));
    },true);
    for (const event of ['pointercancel','lostpointercapture']) svg.addEventListener(event,e=>{
      if (e.pointerId===job?.id) {intercept(e);cancel();}
    },true);
    update();
    return {toggle,close,active,clear,get,load,undo,redo};
  }
  globalThis.Board=Board;
})();
