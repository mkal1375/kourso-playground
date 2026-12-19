export const styles = new Map([
  [1, 'Mythic Pixel'], [2, 'Living Miniature'], [3, 'Ink & Legend'], [4, 'Classic Pixel']
]);

// A style is playable only when explicitly registered for this experiment.
export const games = [
  { path: 'arena', title: 'Arena', styles: [1, 2, 3, 4],
    description: 'Hold the forge for 60 seconds in a fixed courtyard.' },
  { path: '2-5d', title: 'Village', styles: [4],
    description: 'Slip behind the pomegranate trees and defend the forge for 60 seconds.' },
  { path: '2d', title: 'Open square', styles: [4],
    description: 'Survive 90 seconds on open ground. Gather gems to upgrade your hammer and dash.' },
  { path: 'hybrid', title: 'Hybrid', styles: [4],
    description: 'Survive the same 90-second waves among the trees and archways of the village.' }
];

// Keep the selection per tab and site, including when Back restores the gallery.
const key = 'kourso-style:' + new URL('.', document.baseURI).pathname;
export function remember(id) {
  try { sessionStorage.setItem(key, id); } catch { /* Storage may be disabled. */ }
}
export function selected() {
  try {
    const id = Number(sessionStorage.getItem(key));
    if (styles.has(id)) return id;
  } catch { /* Use the default. */ }
  return 4;
}
