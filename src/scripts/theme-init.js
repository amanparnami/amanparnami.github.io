// Runs inline in <head> before first paint, so the right theme is there from
// the first frame. Plain JS (not TS) because it is inlined as-is, unbundled.
// Order: ?theme= in the URL (testing, not saved) > saved choice > clock.
(() => {
  const themes = ['dawn', 'noon', 'night'];
  const root = document.documentElement;
  root.classList.add('has-js');

  const fromClock = (hour) => (hour >= 5 && hour < 11 ? 'dawn' : hour >= 11 && hour < 18 ? 'noon' : 'night');

  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch {
    // Storage can be blocked (private mode, strict settings): fall back to Auto.
  }
  const param = new URLSearchParams(location.search).get('theme');
  const choice = param && themes.includes(param) ? param : saved && themes.includes(saved) ? saved : 'auto';
  const theme = choice === 'auto' ? fromClock(new Date().getHours()) : choice;

  root.dataset.theme = theme;
  root.dataset.themeChoice = param && themes.includes(param) ? 'preview' : choice;
})();
