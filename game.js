export async function start(asset, status, error, compressed) {
  const {games, styles, remember} = await import(asset('catalog.js'));
  const path = new URL('.', location.href).pathname.split('/').at(-2);
  let game = games.find(g => g.path === path);
  const url = new URL(location.href);
  const params = url.searchParams;
  const raw = params.get('style') ?? '4';
  const id = Number(raw);
  if (!game?.styles.length) return error((game?.title ?? 'This game') + ' is still in development.');
  if (params.getAll('style').length > 1 || !/^[1-4]$/.test(raw) || !game.styles.includes(id)) {
    return error('This style is unavailable for ' + game.title + '. Choose another in the gallery.');
  }
  if (params.has('lab') || params.getAll('experiment').some(value => value !== path)) {
    return error('The requested game does not match this link. Choose a game in the gallery.');
  }

  window.arena_style_available = i => game.styles.includes(i);
  window.arena_set_style = i => {
    params.set('style', i);
    history.replaceState(null, '', url);
    document.title = game.title + ' · ' + styles.get(i) + ' | Kourso';
    remember(i);
  };
  // Switch survivor maps without downloading the game again. Keep Back
  // pointing to the gallery and refresh pointing to the current map.
  window.arena_set_map = path => {
    game = games.find(g => g.path === path);
    url.pathname = new URL(path + '/', document.baseURI).pathname;
    params.delete('experiment');
    window.arena_set_style(Number(params.get('style')));
  };
  window.arena_set_style(id);
  window.arena_gallery = () => location.assign(document.baseURI);
  window.playground_options = () => 'experiment=' + game.path + '&style=' + params.get('style');
  const message = status.querySelector('p');
  if (!isSecureContext) return error('WebGPU requires HTTPS or localhost.');
  if (!await navigator.gpu?.requestAdapter()) return error('This browser or device needs WebGPU to play.');

  const sheet = document.createElement('style');
  sheet.textContent = `
    main {
      position:fixed; display:grid; place-items:center; grid-template:100% / 100%;
      inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
      overflow:hidden; touch-action:none; user-select:none;
    }
    #stage {width:min(100%, 56.25dvh); height:100%; overflow:hidden}
    canvas {display:block;touch-action:none;outline:none}
    #status {position:fixed; inset:0; background:#100e1e; z-index:1}
  `;
  document.head.append(sheet);
  const main = document.createElement('main');
  main.innerHTML = '<div id="stage"><canvas id="game" tabindex="0" aria-label="Kourso. Drag or use WASD to move, tap or press Space to dash. Tap the timer or press P for settings and gallery."></canvas></div>';
  document.body.append(main);
  const canvas = main.querySelector('canvas');
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  window.arena_canvas_width = () => canvas.getBoundingClientRect().width;
  window.addEventListener('unhandledrejection', event => error(event.reason));
  window.addEventListener('error', event => error(event.message));
  message.textContent = 'Loading ' + game.title + '…';
  await import(asset('audio.js'));
  const {default:init} = await import(asset('pkg/kourso.js'));
  if (compressed) {
    const response = await fetch(asset('pkg/kourso.bin'));
    if (!response.ok) throw new Error('Could not download Kourso. Please reload the page.');
    const total = Number(response.headers.get('content-length'));
    let loaded = 0;
    const progress = new TransformStream({
      transform(chunk, controller) {
        loaded += chunk.byteLength;
        message.textContent = 'Loading Kourso… ' + (total
          ? Math.min(100, Math.round(100 * loaded / total)) + '%'
          : (loaded / 1048576).toFixed(1) + ' MB');
        controller.enqueue(chunk);
      }
    });
    const wasm = response.body.pipeThrough(progress).pipeThrough(new DecompressionStream('gzip'));
    await init({module_or_path:new Response(wasm, {headers:{'Content-Type':'application/wasm'}})});
  } else {
    await init();
  }
  status.hidden = true;
  canvas.focus();
}
