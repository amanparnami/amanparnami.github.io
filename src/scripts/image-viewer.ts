// Click a captioned image to see it large. Each image is wrapped in a real
// button, so it works by mouse, touch and keyboard. The native <dialog>
// traps focus, closes on Escape and returns focus to the image. Without
// JavaScript the images simply stay as they are.
const viewer = document.querySelector<HTMLDialogElement>('[data-image-viewer]');
const images = [...document.querySelectorAll<HTMLImageElement>('.prose figure > img')];

if (viewer && images.length > 0) {
  const part = <T extends HTMLElement>(name: string) => viewer.querySelector<T>(`[data-viewer-${name}]`)!;
  const picture = part<HTMLImageElement>('picture');
  const stage = part('stage');
  const caption = part('caption');
  const count = part('count');
  const previous = part<HTMLButtonElement>('previous');
  const next = part<HTMLButtonElement>('next');
  const size = part<HTMLButtonElement>('size');
  const { enlarge = '', actual = '', fit = '' } = viewer.dataset;

  let group: HTMLImageElement[] = [];
  let index = 0;

  const setActual = (on: boolean) => {
    stage.classList.toggle('actual', on);
    size.textContent = on ? fit : actual;
  };

  // "Actual size" only helps when the screen has shrunk the picture a lot.
  const updateSizeButton = () => {
    if (stage.classList.contains('actual')) return;
    size.hidden = picture.clientWidth >= 0.8 * Number(picture.getAttribute('width'));
  };

  const show = (to: number) => {
    index = (to + group.length) % group.length;
    const source = group[index]!;
    setActual(false);
    picture.width = Number(source.getAttribute('width'));
    picture.height = Number(source.getAttribute('height'));
    picture.alt = source.alt;
    picture.src = source.src;
    caption.textContent = source.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    count.textContent = `${index + 1} / ${group.length}`;
    stage.scrollTo(0, 0);
    updateSizeButton();
  };

  images.forEach((image) => {
    const gallery = image.closest('.gallery');
    const mates = gallery ? images.filter((other) => other.closest('.gallery') === gallery) : [image];
    const position = mates.indexOf(image);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'enlarge';
    // The caption is read right after the button, so the name leaves it out.
    button.setAttribute(
      'aria-label',
      enlarge.replace('{n}', String(position + 1)).replace('{total}', String(mates.length)),
    );
    button.setAttribute('aria-haspopup', 'dialog');
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      group = mates;
      [previous, next, count].forEach((el) => (el.hidden = mates.length < 2));
      viewer.showModal();
      show(position);
    });
  });

  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  size.addEventListener('click', () => setActual(!stage.classList.contains('actual')));
  part('close').addEventListener('click', () => viewer.close());
  window.addEventListener('resize', () => viewer.open && updateSizeButton());

  viewer.addEventListener('keydown', (event) => {
    // At actual size the arrow keys scroll the picture instead.
    if (group.length < 2 || stage.classList.contains('actual')) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  // The space around the picture closes the viewer, as people expect.
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer || event.target === stage) viewer.close();
  });
}
