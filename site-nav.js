// Keep the current lesson or task hash when skipping navigation.
{
  const skip = document.createElement('a');
  skip.className = 'skip-main';
  skip.textContent = 'К содержанию';
  skip.href = '#';
  skip.onclick = event => {
    event.preventDefault();
    const target = document.querySelector('main h1') || document.querySelector('main');
    if (!target) return;
    target.tabIndex = -1;
    target.focus();
    target.scrollIntoView();
  };
  document.body.prepend(skip);
}
