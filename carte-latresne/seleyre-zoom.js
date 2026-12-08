// The supplied plan is registered on the general map at the roundabout and
// the D10 approaches. Coordinates here use the 2048 × 1160 map image.
const plan = { x: 785.6, y: 190.6, width: 115.3, height: 115.3 * 939 / 1291 };
const center = { x: .548, y: .440 };
const mapX = plan.x + plan.width * center.x;
const mapY = plan.y + plan.height * center.y;
const interpolate = (a, b, t) => a + (b - a) * t;
const smooth = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

export function makeSeleyreView(scene) {
  const source = scene.querySelector('.map-background');
  const viewport = scene.closest('.map-viewport');
  const view = document.createElement('dialog');
  view.className = 'seleyre-zoom';
  view.id = 'seleyre-zoom';
  view.setAttribute('aria-labelledby', 'seleyre-title');
  view.innerHTML = `
    <div class="seleyre-frame">
      <img class="seleyre-art" src="./assets/seleyre-diagnostic.png" width="1291" height="939"
        alt="Carte détaillée du rond-point de La Seleyre : parking des commerces, chemin piéton, point de comptage et arrêt de bus à 120 m.">
      <div class="popup seleyre-card" data-kind="diagnostic">
        <button type="button" class="popup-close" aria-label="Fermer le diagnostic et revenir à la carte">×</button>
        <p class="popup-kicker">Diagnostic</p>
        <h2 id="seleyre-title">Rond-point de La Seleyre</h2>
        <div class="seleyre-text" tabindex="0" role="region" aria-label="Contenu du diagnostic"></div>
      </div>
    </div>
    <canvas class="seleyre-flight" aria-hidden="true" hidden></canvas>`;
  document.body.append(view);
  const art = view.querySelector('.seleyre-art');
  const card = view.querySelector('.seleyre-card');
  const body = view.querySelector('.seleyre-text');
  const close = view.querySelector('.popup-close');
  const canvas = view.querySelector('.seleyre-flight');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let origin, nextMarker, flight = 0, reveal;

  function stopFlight() {
    cancelAnimationFrame(flight);
    canvas.hidden = true;
    view.removeAttribute('data-flight');
  }
  close.addEventListener('click', () => view.close());
  view.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    view.close();
  });
  view.addEventListener('click', event => {
    if (event.target === view && canvas.hidden) view.close();
  });
  view.addEventListener('close', () => {
    stopFlight();
    reveal?.cancel();
    origin?.setAttribute('aria-expanded', 'false');
    const next = nextMarker;
    nextMarker = null;
    if (next) next.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    else origin?.focus({preventScroll:true});
  });

  return (content, marker, solutionMarker) => {
    if (view.open) return;
    origin = marker;
    marker.setAttribute('aria-controls', view.id);
    marker.setAttribute('aria-expanded', 'true');
    body.innerHTML = content.body;
    body.querySelectorAll('.popup-photo').forEach(image => image.remove());
    body.querySelector('.related-note')?.addEventListener('click', () => {
      nextMarker = solutionMarker;
      view.close();
    });

    const current = source.getBoundingClientRect();
    const area = viewport.getBoundingClientRect();
    const ctx = !reduce.matches && source.naturalWidth && art.naturalWidth && canvas.getContext('2d');
    if (ctx) view.setAttribute('data-flight', '');
    view.showModal();
    view.scrollTop = 0;
    body.scrollTop = 0;
    if (!ctx) return;

    const end = art.getBoundingClientRect();
    const screen = view.getBoundingClientRect();
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(screen.width * pixelRatio);
    canvas.height = Math.round(screen.height * pixelRatio);
    canvas.hidden = false;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const startScale = current.width / source.naturalWidth;
    const endScale = end.width / plan.width;
    const startX = current.left + mapX * startScale;
    const startY = current.top + mapY * startScale;
    const endX = end.left + end.width * center.x;
    const endY = end.top + end.height * center.y;
    const started = performance.now();

    function draw(now) {
      if (!view.open) { stopFlight(); return; }
      const time = Math.max(0, Math.min(1, (now - started) / 1150));
      const move = smooth(time);
      const scale = startScale * (endScale / startScale) ** move;
      const x = interpolate(startX, endX, move) - mapX * scale;
      const y = interpolate(startY, endY, move) - mapY * scale;
      ctx.clearRect(0, 0, screen.width, screen.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(interpolate(area.left, end.left, move), interpolate(area.top, end.top, move),
        interpolate(area.width, end.width, move), interpolate(area.height, end.height, move));
      ctx.clip();

      // Draw only the original raster, never the interactive SVG or its labels.
      ctx.drawImage(source, x, y, source.naturalWidth * scale, source.naturalHeight * scale);
      if (time > .34) {
        ctx.globalAlpha = smooth((time - .34) / .63);
        ctx.drawImage(art, x + plan.x * scale, y + plan.y * scale, plan.width * scale, plan.height * scale);
      }
      ctx.restore();
      if (time < 1) flight = requestAnimationFrame(draw);
      else {
        stopFlight();
        reveal = card.animate([{opacity:0},{opacity:1}], {duration:185,easing:'ease-out'});
        close.focus({preventScroll:true});
      }
    }
    draw(started);
  };
}
