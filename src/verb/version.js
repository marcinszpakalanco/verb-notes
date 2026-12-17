// Which Figma version the prototype shows (Marcin, Dec 17, 2026): ?version=dec16 opens the page
// "MVP (new requirements - Dec 16, 2026)"; without it the prototype is the MVP page, as before.
// The screen inside PrototypeFrame gets only ?screen= and &bare=, so it reads the version from the page around it.
const read = (w) => {
  try { return new URLSearchParams(w.location.search).get('version'); } catch { return null; }
};
export const VERSION = read(window) || (window.parent !== window ? read(window.parent) : null) || 'mvp';
export const DEC16 = VERSION === 'dec16';
