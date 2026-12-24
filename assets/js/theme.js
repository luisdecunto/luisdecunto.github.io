// Light and dark mode. The choice is kept in this browser; without one, the system setting counts.
const root = document.documentElement, button = document.getElementById('theme');
const system = matchMedia('(prefers-color-scheme: dark)');
const show = () => {
  const dark = root.dataset.theme === 'dark';
  button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  document.dispatchEvent(new Event('theme'));
};
new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
button.hidden = false;
button.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});
system.addEventListener('change', () => {
  let saved; try { saved = localStorage.getItem('theme'); } catch {}
  if (!saved) root.dataset.theme = system.matches ? 'dark' : 'light';
});
show();
if (matchMedia('(prefers-reduced-motion: reduce)').matches) for (const v of document.querySelectorAll('video[autoplay]')) { v.removeAttribute('autoplay'); v.controls = true; v.pause(); }
