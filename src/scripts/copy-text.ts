// Copy buttons: copy the text of the element named in data-copy, then say
// "Copied" on the button and to screen readers for a moment.
document.querySelectorAll<HTMLElement>('[data-copy-group]').forEach((group) => {
  const status = group.querySelector<HTMLElement>('[data-copy-status]');
  group.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach((button) => {
    const label = button.textContent ?? '';
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copy!);
      if (!source) return;
      // innerText keeps paragraph breaks, so a long bio pastes as paragraphs.
      await navigator.clipboard.writeText(source.innerText.trim());
      button.textContent = button.dataset.done ?? label;
      if (status) status.textContent = button.dataset.done ?? '';
      setTimeout(() => {
        button.textContent = label;
        if (status) status.textContent = '';
      }, 2000);
    });
  });
});
