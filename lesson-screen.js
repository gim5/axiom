// Shared control for the lesson pages. Keep the button available when the header is hidden.
{
  const row = document.querySelector('.lesson-heading');
  if (row && document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-screen';
    button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>';
    function syncScreen() {
      const active = Boolean(document.fullscreenElement);
      button.title = active ? 'Выйти из полноэкранного режима' : 'На весь экран';
      button.setAttribute('aria-label', button.title);
      button.querySelector('path').setAttribute('d', active
        ? 'M4 9h5V4 M15 4v5h5 M4 15h5v5 M15 20v-5h5'
        : 'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5');
    }
    button.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        button.title = 'Полный экран недоступен. Повторить';
      }
    };
    document.addEventListener('fullscreenchange', syncScreen);
    syncScreen();
    row.append(button);
  }
}
