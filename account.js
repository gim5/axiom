(() => {
  const key = 'axiom.session.v1';
  const base = 'https://nvcthqzzmmsibgxtydyk.supabase.co/rest/v1/rpc/axiom';
  const apikey = 'sb_publishable_J-S1OvN7j77lGQmT-cC76w_7koB7SQA';
  let session, pending, entry, status, dialog;
  try { session = JSON.parse(sessionStorage.getItem(key)); } catch {}
  function clear() {
    sessionStorage.removeItem(key);
    location.replace("index.html");
  }
  async function rpc(op, credential, version_no = null, payload = null) {
    const response = await fetch(base, {
      method:'POST', headers:{apikey,'Content-Type':'application/json'},
      credentials:'omit', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(12000),
      body:JSON.stringify({op, credential, version_no, payload})
    });
    if (!response.ok) throw Error();
    const raw = await response.text();
    return raw ? JSON.parse(raw) : null;
  }
  function persist() { sessionStorage.setItem(key, JSON.stringify(session)); }
  function notice(message) {
    if (entry) entry.textContent = message ? 'Кабинет !' : 'Кабинет';
    if (status) status.textContent = message || (session.dirty ? 'Сохраняем…' : 'Прогресс сохранён');
  }
  async function sync() {
    while (session.dirty) {
      const snapshot = JSON.stringify(session.state);
      const data = await rpc('save',session.token,session.revision,session.state);
      if (!data) { clear(); return; }
      if (data.conflict) {
        const remote = await rpc('read',session.token);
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
    if (!pending) pending = sync().catch(() => notice('Не удалось сохранить. Проверь интернет и повтори попытку.'))
      .finally(() => { pending = null; });
    return pending;
  }
  if (session && session.until <= Date.now()) {
    sessionStorage.removeItem(key);
    session = null;
  }
  if (session) {
    setTimeout(clear,session.until-Date.now());
    function change() { session.dirty = true; persist(); notice(''); flush(); }
    window.axiomStore = {
      getItem: k => session.state[k] ?? null,
      setItem(k,v) { session.state[k]=v; change(); },
      removeItem(k) { delete session.state[k]; change(); }
    };
  }
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  addEventListener('online', () => { if (session) flush(); });
  addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('header .bar');
    if (!bar) return;
    entry = document.createElement('button');
    entry.className = 'ax-entry';
    entry.textContent = session ? 'Кабинет' : 'Войти';
    bar.append(entry);
    dialog = document.createElement('dialog');
    dialog.className = 'ax-profile';
    dialog.setAttribute('aria-labelledby','ax-heading');
    dialog.innerHTML = '<button class="ax-close" aria-label="Закрыть">×</button><small>АКСИОМА / 9Б</small>' +
      (session ? `<h2 id="ax-heading">Личный кабинет</h2>
      <p>Банк заданий ОГЭ</p><div class="ax-counts"></div>
      <a class="ax-main" href="bank.html#/oge">Открыть банк</a>
      <a href="bank.html#/review">Работа над ошибками</a>
      <a href="bank.html#/stars">Избранное</a>
      <p role="status"></p><button class="ax-retry">Сохранить</button><button class="ax-out">Выйти</button>` :
      `<h2 id="ax-heading">Вход в Аксиому</h2>
      <form><label>Логин ученика<input type="password" maxlength="64" required autocomplete="off" spellcheck="false" placeholder="Логин из Сборки"></label>
      <p>Гостевые результаты останутся в браузере. На школьном компьютере выйди из кабинета после занятия.</p>
      <button class="ax-main">Войти</button><p role="status"></p></form>`);
    document.body.append(dialog);
    const find = s => dialog.querySelector(s);
    status = find('[role=status]');
    find('.ax-close').onclick = () => dialog.close();
    dialog.onclose = () => { if (!session) { find('form').reset(); status.textContent=''; } };
    entry.onclick = () => {
      if (session) {
        const bank = JSON.parse(session.state['axiom.study.v1'] || '{}');
        const items = Object.values(bank.items || {});
        find('.ax-counts').textContent = 'Решено ' + items.filter(i=>i.correct).length +
          '   /   С ошибками ' + items.filter(i=>i.correct===false).length;
        if (/^(?:1-5\/[a-z]+|[6-9]|1\d|2[0-5])\/[1-9]\d{0,4}$/.test(bank.last)) {
          find('.ax-main').href='bank.html#/oge/'+bank.last;
          find('.ax-main').textContent='Продолжить решение';
        }
      }
      dialog.showModal();
      find('input')?.focus();
    };
    if (session) {
      flush();
      find('.ax-retry').onclick = flush;
      find('.ax-out').onclick = async () => {
        await flush();
        if (session.dirty && !confirm('Выйти без сохранения последних изменений?')) return;
        try { await rpc('logout',session.token); } finally { clear(); }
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
        const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sborka:v1:'+login));
        const result = await rpc('login',Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join(''));
        if (!dialog.open) return;
        if (!result?.token) {
          status.textContent=result?.limited ? 'Повтори через минуту.' : 'Проверь логин 9Б или обратись к учителю.';
          return;
        }
        sessionStorage.setItem(key,JSON.stringify({...result,until:Date.now()+7190000}));
        location.reload();
      } catch { status.textContent='Вход временно недоступен. Материалы открыты без входа.'; }
      finally { find('.ax-main').disabled=false; }
    };
  });
})();
