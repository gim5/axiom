// Shared control for the lesson pages. Keep the button available when the header is hidden.
{
  const row = document.querySelector('.lesson-heading');
  if (row) {
    const root = document.documentElement;
    const presenting = () => document.fullscreenElement === root || root.classList.contains('board-view');
    function windowMode(active) {
      root.classList.toggle('board-view', active);
      syncScreen();
      document.dispatchEvent(new Event('boardchange'));
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-screen';
    button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>';
    const tools = document.createElement('div');
    tools.className = 'screen-tools';
    tools.setAttribute('role', 'group');
    tools.setAttribute('aria-label', 'Масштаб урока и полный экран');
    const main = row.closest('main');
    let percent = 100;
    let automatic = true;
    function control(text, label, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'lesson-screen screen-size';
      el.textContent = text;
      el.title = label;
      el.setAttribute('aria-label', label);
      el.onclick = action;
      tools.append(el);
      return el;
    }
    const less = control('А−', 'Уменьшить', () => adjust(-10));
    const fit = control('Авто', 'Подобрать масштаб по ширине экрана', () => {
      automatic = true;
      resize();
    });
    const more = control('А+', 'Увеличить', () => adjust(10));
    function setScale(value) {
      percent = Math.max(70, Math.min(200, value));
      main.style.setProperty('--lesson-scale', String(percent / 100));
      less.disabled = percent <= 70;
      more.disabled = percent >= 200;
      fit.setAttribute('aria-pressed', String(automatic));
      fit.textContent = automatic ? 'Авто' : percent + '%';
      fit.title = 'Автоподбор по ширине экрана (' + percent + '%)';
    }
    function adjust(step) {
      automatic = false;
      setScale(percent + step);
    }
    function resize() {
      if (!presenting() || !automatic) return;
      const width = main.clientWidth;
      // Preserve readable line lengths on a projector and allow long lessons to scroll.
      setScale(Math.max(100, Math.min(175, Math.round(width / 1050 * 20) * 5)));
      while (percent > 80 && main.scrollWidth > width + 2) setScale(percent - 5);
    }
    function syncScreen() {
      if (!presenting()) {
        automatic = true;
        main.style.removeProperty('--lesson-scale');
      }
      resize();
      const active = presenting();
      button.title = active ? 'Выйти из полноэкранного режима' : 'На весь экран';
      if (root.classList.contains('board-view')) button.title='Выйти из режима показа';
      button.setAttribute('aria-label', button.title);
      button.querySelector('path').setAttribute('d', active
        ? 'M4 9h5V4 M15 4v5h5 M4 15h5v5 M15 20v-5h5'
        : 'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5');
    }
    button.onclick = async () => {
      if (root.classList.contains('board-view')) return windowMode(false);
      if (!document.fullscreenEnabled || !root.requestFullscreen) return windowMode(true);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        if (!document.fullscreenElement) windowMode(true);
      }
    };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('board-view') &&
          !document.querySelector('dialog[open]') && !document.fullscreenElement) windowMode(false);
    });
    document.addEventListener('fullscreenchange', syncScreen);
    syncScreen();
    tools.append(button);
    row.append(tools);
    window.addEventListener('resize', resize);
    window.addEventListener('hashchange', () => requestAnimationFrame(resize));
    document.fonts?.addEventListener('loadingdone', resize);
  }
}
