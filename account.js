if (location.hostname === 'gim5.github.io' && location.pathname.startsWith('/axiom/')) {
  // The explicit Pages copy never reads sign-in state or starts the API client.
  const current = new URL(location.href);
  const from = document.referrer && new URL(document.referrer);
  const internal = url => url && url.origin === location.origin && url.pathname.startsWith('/axiom/');
  const guest = url => url.searchParams.get('guest') === '1';
  if (!guest(current) && !(internal(from) && guest(from))) {
    location.replace('https://bazis5.ru/math/' + location.pathname.slice('/axiom/'.length) + location.search + location.hash);
  } else {
    // Programmatic lesson transitions may reconstruct their query from scratch.
    if (!guest(current)) {
      current.searchParams.set('guest', '1');
      history.replaceState(history.state, '', current);
    }
    function keepGuest(link) {
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;
      const next = new URL(link.href, location.href);
      if (internal(next) && /(?:\.html|\/)$/i.test(next.pathname) && !guest(next)) {
        next.searchParams.set('guest', '1');
        link.href = next.href;
      }
    }
    document.addEventListener('click', event => keepGuest(event.target.closest('a[href]')), true);
    addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('a[href]').forEach(keepGuest);
      document.querySelectorAll('.platform a[href="https://bazis5.ru/it/"]').forEach(link => {
        link.href = '/sborka/?guest=1';
      });
      const header = document.querySelector('body > header');
      if (!header || window.self !== window.top) return;
      const note = document.createElement('aside');
      note.className = 'guest-notice';
      note.style.cssText = 'background:#f2ecff;color:#492887;text-align:center;padding:8px 14px;font:500 14px/1.45 system-ui';
      note.innerHTML = 'Гостевая версия. Прогресс не передаётся в <a style="color:inherit;text-decoration:underline" href="https://bazis5.ru/math/">личный кабинет</a>.';
      header.after(note);
    });
  }
} else (() => {
  const key='bazis.math.v1', shared='bazis.it.session.v1', cache='bazis.it.tab.v1';
  const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('bazis.student.session'):null;
  let session, pending, entry, status, dialog, ticket, it, alertText = '';
  let closing = false;
  const recoveryKey = owner => 'bazis.math.pending.' + owner;
  // Do not mix guest progress, different learners, or an expired tab binding.
  function preserveWork() {
    if (!it?.owner || it.ticket !== ticket) return;
    if (session?.dirty && session.token === ticket) {
      sessionStorage.setItem(recoveryKey(it.owner), JSON.stringify({
        revision:session.revision, state:session.state
      }));
    }
    const {batch, checks, changed} = it;
    if (batch || checks.length || Object.keys(changed).length) {
      const state = Object.fromEntries(Object.keys(changed).map(k => [k,it.state[k]]));
      sessionStorage.setItem('bazis.pending.' + it.owner, JSON.stringify({batch,checks,changed,state}));
    }
  }
  function forget() {
    sessionStorage.removeItem(key);
    if (sessionStorage.getItem(shared) === ticket) {
      sessionStorage.removeItem(shared);
      sessionStorage.removeItem(cache);
    }
  }
  function clear() {
    if (closing) return;
    closing = true;
    try { preserveWork(); }
    catch { message('Браузер не смог сохранить черновик.'); }
    forget();
    location.reload();
  }
  try {
    ticket = sessionStorage.getItem(shared);
    it = JSON.parse(sessionStorage.getItem(cache));
    session = JSON.parse(sessionStorage.getItem(key));
    if (!ticket || !it?.owner || it.ticket !== ticket || !(it.until > Date.now())) {
      preserveWork();
      forget();
      ticket = session = it = null;
    } else {
      if (session?.token !== ticket) session = null;
      const saved = JSON.parse(sessionStorage.getItem(recoveryKey(it.owner)));
      if (!session && saved) {
        session = {...saved,token:ticket,until:it.until,dirty:true};
        persist();
      }
      setTimeout(clear,it.until-Date.now());
    }
  } catch { session = ticket = it = null; }
  // Only the opaque learner identifier, never the tab credential, scopes local lessons.
  if (ticket && it?.owner) window.axiomLocalOwner = encodeURIComponent(it.owner);
  if (channel) channel.onmessage = () => { if (ticket) clear(); };
  async function request(path,tab,data){
    const headers={};
    if(tab)headers['X-Bazis-Tab']=tab;
    if(data!==undefined)headers['Content-Type']='application/json';
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
    try{
      const res=await fetch('/api/'+path,{method:data===undefined?'GET':'POST',headers,
        body:JSON.stringify(data),credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal});
      if(res.status===401)return null;
      if(res.status===429&&path==='auth/login')return {limited:true};
      if(!res.ok)throw Object.assign(Error(),{http:res.status});
      if(path==='auth/login'){
        const token=res.headers.get('X-Bazis-Tab');
        if(!token)throw Error();
        return {token};
      }
      return await res.json();
    } finally {clearTimeout(timer)}
  }
  async function rpc(op,token,revision,state){
    if(op==='logout'){
      await request('auth/logout',token,{});
      channel?.postMessage('changed');
      return;
    }
    return request('student/math',token,op==='save'?{revision,state}:undefined);
  }
  function message(text){
    alertText=text;
    if(status)status.textContent=text;
    if(entry){entry.textContent='Кабинет !';entry.title=text}
  }
  async function resume(){
    const remote=await rpc('read',ticket);
    if (closing) return;
    if (!remote) { clear(); return; }
    if (session?.dirty || (session && session.revision >= remote.revision)) return;
    sessionStorage.setItem(key,JSON.stringify({...remote,token:ticket,until:it.until}));
    location.reload();
  }
  if(ticket && it?.ticket===ticket && it.until>Date.now() && !session?.dirty)
    resume().catch(e=>message(e.http===403?'Сохранение в Аксиоме пока не подключено для этого класса.':'Не удалось обновить прогресс. Проверь подключение.'));
  addEventListener('beforeunload',event=>{
    if (!closing && session?.dirty) { event.preventDefault(); event.returnValue=''; }
  });
  function persist() {
    try {
      sessionStorage.setItem(key, JSON.stringify(session));
      sessionStorage.removeItem(recoveryKey(it.owner));
    } catch { notice('Нет места для черновика. Оставь вкладку открытой до сохранения.'); }
  }
  function notice(message) {
    if (entry) entry.textContent = message ? 'Кабинет !' : 'Кабинет';
    if (status) status.textContent = message || (session.dirty ? 'Сохраняем…' : 'Прогресс сохранён');
  }
  async function sync() {
    while (!closing && session.dirty) {
      const snapshot = JSON.stringify(session.state);
      const data = await rpc('save',session.token,session.revision,session.state);
      if (closing) return;
      if (!data) { clear(); return; }
      if (data.conflict) {
        const remote = await rpc('read',session.token);
        if (closing) return;
        if (!remote) { clear(); return; }
        if (JSON.stringify(Object.entries(remote.state).sort()) !== JSON.stringify(Object.entries(JSON.parse(snapshot)).sort())) {
          notice('На другом устройстве есть изменения. Чтобы загрузить их, выйди без сохранения и войди снова.');
          return;
        }
        data.revision = remote.revision;
      }
      session.revision = data.revision;
      session.dirty = JSON.stringify(session.state) !== snapshot;
      persist();
    }
    notice('');
  }
  function flush() {
    if (!pending && !session.dirty) {
      notice('');
      return Promise.resolve();
    }
    if (!pending) pending = sync().catch(() => notice('Не удалось сохранить. Проверь интернет и повтори попытку.'))
      .finally(() => { pending = null; });
    return pending;
  }
  if (session) {
    function change() { session.dirty = true; persist(); notice(''); flush(); }
    window.axiomStore = {
      getItem: k => session.state[k] ?? null,
      setItem(k,v) { if (session.state[k] !== v) { session.state[k]=v; change(); } },
      removeItem(k) { if (Object.hasOwn(session.state,k)) { delete session.state[k]; change(); } }
    };
  }
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  addEventListener('online', () => { if (session) flush(); });
  addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('header .bar');
    if (!bar) return;
    entry = document.createElement('button');
    entry.className = 'ax-entry';
    entry.textContent = ticket ? 'Кабинет' : 'Войти';
    bar.append(entry);
    dialog = document.createElement('dialog');
    dialog.className = 'ax-profile';
    dialog.setAttribute('aria-labelledby','ax-heading');
    dialog.innerHTML = '<button class="ax-close" aria-label="Закрыть">×</button><small>ЛИЧНЫЙ КАБИНЕТ</small>' +
      (session ? `<h2 id="ax-heading">Личный кабинет</h2>
      <div class="ax-content"></div>
      <p role="status"></p><button class="ax-retry">Сохранить</button><button class="ax-out">Выйти</button>` :
      `<h2 id="ax-heading">Вход в Аксиому</h2>
      <form><label>Логин ученика<input type="text" autocapitalize="characters" autocorrect="off" maxlength="64" required autocomplete="off" spellcheck="false" placeholder="Логин из Сборки"></label>
      <p>Гостевые результаты останутся в браузере. На школьном компьютере выйди из кабинета после занятия.</p>
      <button class="ax-main">Войти</button><p role="status"></p></form>`);
    document.body.append(dialog);
    const find = s => dialog.querySelector(s);
    status = find('[role=status]');
    if(alertText)message(alertText);
    if(!session && ticket && it?.ticket===ticket && it.until>Date.now()){
      find('form').hidden=true;
      const note=document.createElement('p'),out=document.createElement('button');
      note.textContent=alertText||'Загружаем прогресс…';
      status=note;
      out.textContent='Выйти из Базиса';
      out.onclick=async()=>{try{await rpc('logout',ticket);clear()}catch{message('Повтори выход.')}};
      dialog.append(note,out);
    }
    find('.ax-close').onclick = () => dialog.close();
    dialog.onclose = () => { if (!session && !find('form').hidden) { find('form').reset(); status.textContent=''; } };
    entry.onclick = async () => {
      dialog.showModal();
      if (!session) { if (!find('form').hidden) find('input').focus(); return; }
      dialog.classList.add('ax-dashboard');
      const content = find('.ax-content');
      content.textContent = 'Загрузка…';
      try {
        const {dashboard} = await import('./dashboard.js');
        dashboard(content, session.state);
      } catch {
        content.textContent = 'Не удалось открыть результаты. Обнови страницу.';
      }
      dialog.scrollTop = 0;
    };
    dialog.addEventListener('click', event => {
      if (event.target.closest('a')) dialog.close();
    });
    if (session) {
      if (session.dirty || !alertText) flush();
      find('.ax-retry').onclick = flush;
      find('.ax-out').onclick = async () => {
        await flush();
        if (session.dirty && !confirm('Выйти без сохранения последних изменений?')) return;
        try { await rpc('logout',session.token); }
        catch {notice('Не удалось выйти. Повтори попытку.');return}
        session.dirty = false;
        sessionStorage.removeItem(recoveryKey(it.owner));
        clear();
      };
      return;
    }
    find('form').onsubmit = async event => {
      event.preventDefault();
      const login = find('input').value.trim().toUpperCase();
      if (!login) { status.textContent='Введи логин'; return; }
      find('.ax-main').disabled=true;
      status.textContent='Проверяем логин…';
      try {
        sessionStorage.setItem('bazis.storage.check','1');
        sessionStorage.removeItem('bazis.storage.check');
        const result = await request('auth/login',null,{login});
        if (!dialog.open) {
          if (result?.token) await rpc('logout',result.token);
          return;
        }
        if (!result?.token) {
          status.textContent=result?.limited ? 'Повтори через минуту.' : 'Проверь логин или обратись к учителю.';
          return;
        }
        const token=result.token;
        channel?.postMessage('changed');
        const initial=await request('student/work',token);
        if (!dialog.open) { await rpc('logout',token); return; }
        if(!initial?.owner)throw Error();
        const next={ticket:token,owner:initial.owner,until:Date.now()+7190000,state:initial.state,changed:{},checks:[],batch:null};
        const recovery='bazis.pending.'+initial.owner;
        const saved=JSON.parse(sessionStorage.getItem(recovery));
        if(saved){
          next.batch=saved.batch;next.checks=saved.checks;next.changed=saved.changed;
          for(const row of saved.batch?.slots||[])next.state[row.slot]=[row.value,row.previous];
          Object.assign(next.state,saved.state);
        }
        sessionStorage.setItem(cache,JSON.stringify(next));
        sessionStorage.setItem(shared,token);
        sessionStorage.removeItem(recovery);
        location.reload();
      } catch (error) {
        status.textContent = error.name === 'SecurityError' || error.name === 'QuotaExceededError'
          ? 'Браузер запретил сохранение сеанса. Разреши хранение данных сайта.'
          : error.http ? 'Ошибка сервера (' + error.http + '). Сообщи учителю.'
          : 'Не удалось связаться с кабинетом. Попробуй другую сеть или браузер. Уроки открыты без входа.';
      }
      finally { find('.ax-main').disabled=false; }
    };
  });
})();
