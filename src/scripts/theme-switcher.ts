// The Auto / Dawn / Noon / Night control. The first paint is handled by
// theme-init; this keeps the page, the radios and the saved choice in step.
const themes = ['dawn', 'noon', 'night'] as const;
type Choice = 'auto' | (typeof themes)[number];

const root = document.documentElement;
const fromClock = (hour: number) => (hour >= 5 && hour < 11 ? 'dawn' : hour >= 11 && hour < 18 ? 'noon' : 'night');

function savedChoice(): Choice {
  try {
    const value = localStorage.getItem('theme');
    return value && (themes as readonly string[]).includes(value) ? (value as Choice) : 'auto';
  } catch {
    return 'auto';
  }
}

function apply(choice: Choice) {
  const theme = choice === 'auto' ? fromClock(new Date().getHours()) : choice;
  root.dataset.theme = theme;
  root.dataset.themeChoice = choice;
  // Match the browser's own toolbar to the page paper colour.
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
}

function save(choice: Choice) {
  try {
    if (choice === 'auto') localStorage.removeItem('theme');
    else localStorage.setItem('theme', choice);
  } catch {
    // Not saved, but the page still switches for this visit.
  }
}

function syncRadios(choice: Choice) {
  document.querySelectorAll<HTMLInputElement>('input[name="theme-choice"]').forEach((input) => {
    input.checked = input.value === choice;
  });
}

// A ?theme= preview shows that theme without touching the saved choice.
const preview = root.dataset.themeChoice === 'preview';
syncRadios(preview ? (root.dataset.theme as Choice) : savedChoice());
if (preview) apply(root.dataset.theme as Choice);
else apply(savedChoice());
// apply() marks a preview as a real choice; keep it a preview until a click.
if (preview) root.dataset.themeChoice = 'preview';

document.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement;
  if (input.name !== 'theme-choice') return;
  const choice = input.value as Choice;
  save(choice);
  apply(choice);
});

// A tab left open across 11:00 or 18:00 catches up when you come back to it.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && root.dataset.themeChoice === 'auto') apply('auto');
});
