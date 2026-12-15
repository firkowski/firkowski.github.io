
for (const button of document.querySelectorAll<HTMLButtonElement>('.simulation')) {
  const video = button.querySelector('video')!;
  const row = button.closest('details')!;
  const description = button.getAttribute('aria-label')!.slice('Play '.length);
  let enabled = true;
  let visible = false;
  video.muted = true;
  video.defaultMuted = true;

  function sync() {
    if (visible && enabled && row.open && !document.hidden) {
      video.play().catch(() => { /* Browser may require a tap. Keep the poster. */ });
    } else {
      video.pause();
    }
  }
  video.onplay = () => button.setAttribute('aria-label', 'Pause ' + description);
  video.onpause = () => button.setAttribute('aria-label', 'Play ' + description);
  button.onclick = () => {
    enabled = video.paused;
    sync();
  };
  document.addEventListener('visibilitychange', sync);
  row.addEventListener('toggle', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(button);
}
