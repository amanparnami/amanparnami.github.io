// "Play here": the toy's page loads into the entry page only when asked, so
// nothing from it runs or downloads before a visitor wants it.
document.querySelectorAll<HTMLElement>('[data-play-embed]').forEach((box) => {
  const button = box.querySelector<HTMLButtonElement>('button[data-src]');
  const slot = box.querySelector<HTMLElement>('.embed-slot');
  if (!button || !slot) return;
  button.addEventListener('click', () => {
    if (slot.firstChild) {
      slot.replaceChildren();
      button.setAttribute('aria-expanded', 'false');
      return;
    }
    const frame = document.createElement('iframe');
    frame.src = button.dataset.src!;
    frame.title = button.dataset.title ?? '';
    frame.loading = 'lazy';
    slot.append(frame);
    button.setAttribute('aria-expanded', 'true');
    frame.focus();
  });
});
