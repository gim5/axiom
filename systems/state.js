// The school API accepts a fixed list of keys. Only this browser stores systems work.
const base = () => 'ax:systems:v1:'+(window.axiomLocalOwner ? 'owner-'+window.axiomLocalOwner : 'guest')+':';
export function resumeLessons() {
  if (!window.axiomLocalOwner) return [];
  const lessons=[];
  for(let n=1;n<=5;n++){
    try {
      const row=JSON.parse(localStorage.getItem(base()+'lesson'+n));
      if (row && !row.finished && new RegExp('^l'+n+'-c(0[1-9]|1[01])$').test(row.id) &&
          typeof row.title==='string' && Number.isFinite(row.time)) lessons.push({...row,n});
    } catch { /* Local history may be unavailable. */ }
  }
  return lessons.sort((a,b)=>b.time-a.time);
}

export function store(demo, notify) {
  const values = new Map(), originals = new Map(), conflicts = new Set();
  // The account scope belongs in local storage only, never in the exported PNG name.
  const suffix=window.axiomLocalOwner?'-user-'+window.axiomLocalOwner:'';
  let warned=false;
  function warning() {
    if(!warned) notify('Браузер не сохраняет изменения. Они доступны, пока открыта страница.');
    warned=true;
  }
  function getItem(k) {
    if(!values.has(k)){
      let value=null;
      if(!demo) try {value=localStorage.getItem(k);} catch {warning();}
      originals.set(k,value);
      values.set(k,value);
    }
    return values.get(k);
  }
  function setItem(k,v) {
    if(getItem(k)===v) return;
    values.set(k,v);
    if(demo || conflicts.has(k)) return;
    try {
      if(localStorage.getItem(k)!==originals.get(k)) {
        conflicts.add(k);
        notify('В другой вкладке есть изменения. Этот черновик оставлен в памяти, чтобы сохранить обе версии.');
        return;
      }
      localStorage.setItem(k,v);
      originals.set(k,v);
    } catch {warning();}
  }
  const read=id=>{
    try {
      const data=JSON.parse(getItem(base()+id));
      if(data?.version===1 && typeof data.value==='object' && data.value!==null) return data.value;
    } catch { /* Only this card is unreadable. */ }
    return {};
  };
  return {
    demo, read, pad:{getItem:k=>getItem(k+suffix),setItem:(k,v)=>setItem(k+suffix,v)},
    write:(id,value)=>setItem(base()+id,JSON.stringify({version:1,value})),
    visit:(card,finished=false)=>{
      const key=base()+'lesson'+card.lessonId;
      let old;
      try {old=JSON.parse(getItem(key));}catch{}
      if(!finished && old?.finished) return;
      setItem(key,JSON.stringify({id:card.id,title:card.title,time:Date.now(),finished}));
    }
  };
}
