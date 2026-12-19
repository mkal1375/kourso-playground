export async function gallery(asset) {
  const {styles, games, selected, remember} = await import(asset('catalog.js'));
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = asset('gallery.css');
  const ready = new Promise((resolve, reject) => {
    css.onload = resolve;
    css.onerror = reject;
  });
  document.head.append(css);
  document.querySelector('h1 img').src = asset('previews/kourso.png');
  const picker = document.querySelector('select');
  const legacy = document.querySelector('nav');
  for (const [id, name] of styles) {
    picker.add(new Option(name, id));
    const a = document.createElement('a');
    a.href = 'legacy/?style=' + id;
    a.textContent = name;
    legacy.append(a);
  }

  const section = document.querySelector('section');
  function render(id = selected()) {
    picker.value = id;
    section.replaceChildren();
    for (const [i, game] of games.entries()) {
      const playable = game.styles.includes(id);
      const item = document.createElement(playable ? 'a' : 'article');
      if (playable) item.href = game.path + '/?style=' + id;
      item.innerHTML = `
        <div class="cover"><img alt="" width="104" height="132"><b>${'ABCD'[i]}</b></div>
        <h2>${game.title}</h2>
        <p>${game.description}</p>
        <span>${playable ? 'Play ' + game.title : game.styles.length ? 'Style unavailable' : 'Coming soon'}</span>`;
      item.querySelector('img').src = asset('previews/' + game.path + '.png');
      section.append(item);
    }
  }
  picker.onchange = () => {
    const id = Number(picker.value);
    remember(id);
    render(id);
  };
  window.addEventListener('pageshow', event => { if (event.persisted) render(); });
  render();
  await ready;
}
