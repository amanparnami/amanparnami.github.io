// Replay for pixel scenes: restarts every animation inside the scene from
// the first frame. Restarting the existing animations avoids re-rendering.
// Under reduced motion the scene starts with no animations at all; marking
// it as requested lets them exist, and they play once from the start.
document.querySelectorAll<HTMLElement>('[data-pixel-scene]').forEach((scene) => {
  scene.querySelector('[data-replay]')?.addEventListener('click', () => {
    if (!scene.hasAttribute('data-requested')) {
      scene.setAttribute('data-requested', '');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    }
    scene.getAnimations({ subtree: true }).forEach((animation) => {
      animation.cancel();
      animation.play();
    });
  });
});
