export function makeSeleyreView(scene) {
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
    <div class="seleyre-burst" aria-hidden="true"></div>`;
  document.body.append(view);
  const art = view.querySelector('.seleyre-art');
  const card = view.querySelector('.seleyre-card');
  const body = view.querySelector('.seleyre-text');
  const close = view.querySelector('.popup-close');
  const burst = view.querySelector('.seleyre-burst');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let origin, nextMarker, motion = [], opening = false;
  for (let i = 0; i < 16; i++) {
    const spark = document.createElement('span');
    const angle = 2 * Math.PI * i / 16;
    const distance = i % 2 ? 80 : 115;
    spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    spark.style.setProperty('--rot', `${angle}rad`);
    burst.append(spark);
  }
  close.addEventListener('click', () => view.close());
  view.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    view.close();
  });
  view.addEventListener('click', event => {
    if (event.target === view) view.close();
  });
  view.addEventListener('close', () => {
    for (const step of motion) step.cancel();
    motion = [];
    burst.classList.remove('is-active');
    origin?.setAttribute('aria-expanded', 'false');
    const next = nextMarker;
    nextMarker = null;
    if (next) next.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    else origin?.focus({preventScroll:true});
  });
  return async (content, marker, solutionMarker) => {
    if (opening || view.open) return;
    opening = true;
    origin = marker;
    marker.setAttribute('aria-controls', view.id);
    marker.setAttribute('aria-expanded', 'true');
    body.innerHTML = content.body;
    body.querySelectorAll('.popup-photo').forEach(image => image.remove());
    body.querySelector('.related-note')?.addEventListener('click', () => {
      nextMarker = solutionMarker;
      view.close();
    });
    let zoom;
    if (!reduce.matches) {
      // Zoom the existing map first, without changing its stored center/scale.
      const pin = marker.querySelector('.popup-anchor').getBoundingClientRect();
      const bounds = scene.getBoundingClientRect();
      const scale = bounds.width / scene.offsetWidth;
      const x = pin.left + pin.width / 2;
      const y = pin.top + pin.height / 2;
      const localX = (x - bounds.left) / scale;
      const localY = (y - bounds.top) / scale;
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const narrow = matchMedia('(max-width: 760px), (max-height: 560px)').matches;
      const artWidth = Math.min(width - 28, narrow ? 760 : (height - 28) * 1291 / 939, 1291);
      const artHeight = artWidth * 939 / 1291;
      const endX = (width - artWidth) / 2 + artWidth * .55;
      const endY = (narrow ? 14 : (height - artHeight) / 2) + artHeight * .43;
      const current = getComputedStyle(scene).transform;
      zoom = scene.animate([
        {transform: current},
        {transform: `translate(${endX - x}px,${endY - y}px) ${current}
                     translate(${localX}px,${localY}px) scale(2.65)
                     translate(${-localX}px,${-localY}px)`}
      ], {duration:395,easing:'cubic-bezier(.36,.1,.24,1)',fill:'forwards'});
      try { await zoom.finished; } catch { opening = false; return; }
    }
    view.showModal();
    opening = false;
    view.scrollTop = 0;
    body.scrollTop = 0;
    if (!zoom) return;
    const rect = art.getBoundingClientRect();
    burst.style.left = `${rect.left + rect.width * .55}px`;
    burst.style.top = `${rect.top + rect.height * .43}px`;
    burst.classList.add('is-active');
    const reveal = view.animate([{opacity:0},{opacity:1}], {duration:175,easing:'ease-out'});
    reveal.finished.then(() => zoom.cancel(), () => zoom.cancel());
    motion = [
      zoom, reveal,
      art.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],
        {duration:290,easing:'ease-out'}),
      card.animate([{opacity:0},{opacity:1}], {delay:255,duration:185,fill:'backwards'})
    ];
  };
}
