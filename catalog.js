export const styles = new Map([
  [1, 'Mythic Pixel'], [2, 'Living Miniature'], [3, 'Ink & Legend'], [4, 'Classic Pixel']
]);

// A style is playable only when explicitly registered for this experiment.
export const games = [
  { path: 'arena', title: 'Arena', styles: [1, 2, 3, 4],
    description: 'Hold the forge for 60 seconds in a fixed courtyard.' },
  { path: '2-5d', title: 'Village', styles: [],
    description: 'Fight for a minute as the camera follows you under the trees.' },
  { path: '2d', title: 'Open square', styles: [],
    description: 'Dodge waves on open ground and choose upgrades as you level up.' },
  { path: 'hybrid', title: 'Hybrid', styles: [],
    description: 'Take on the waves and build your skills in the winding village.' }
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
