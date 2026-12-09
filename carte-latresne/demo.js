import { createDemoMotion } from './demo-motion.js?v=3';
import { counts, commuteModes, format, share } from './comptages.js?v=20261208-poles';

const [carMode, latresneCar, girondeCar] = commuteModes[0];
const evening = counts.marieSoir;
const [toHub, toMarie] = evening.flows.map(([,n])=>n);

const stops = [
  { title: 'La vidéo de présentation', duration: 12, video: true,
    lead: 'Pour la voir, cliquez sur « Revoir la vidéo », en haut à droite.',
    text: 'Elle s’ouvrira en plein écran et la démo se mettra en pause. Sinon, la carte passe toute seule à l’étape suivante.' },
  { title: 'Les mobilités de Latresne', duration: 13, roads: ['d113','d10','d240'],
    lead: 'Comment entre-t-on dans la commune, et comment en sort-on ?',
    text: 'Repérez la D113 en bleu, la D10 en vert, la D240 en mauve et la piste cyclable en pointillés. Les couleurs distinguent les axes : elles ne représentent pas leur trafic.' },
  { title: 'Pourquoi regarder la voiture ?', duration: 14, cars: ['d113','d10','d240'],
    lead: `${format(latresneCar)} % à Latresne, contre ${format(girondeCar)} % en Gironde`,
    text: 'Selon l’Insee, c’est la part des actifs en emploi qui se rendent au travail en voiture, camion ou fourgonnette en 2023. Les comptages qui suivent mesurent des passages sur un axe.',
    chart: {title:`${carMode} · Insee 2023`, rows:[['Latresne',latresneCar],['Gironde',girondeCar]]} },
  { title: 'D113 : deux créneaux, deux observations', duration: 22,
    lead: 'À Marie Blachère : deux observations ponctuelles.',
    text: `Le matin (${counts.marieMatin.period}) : ${counts.marieMatin.flows[1][1]} passages vers Bordeaux : le plus fréquent des trois mouvements observés. Le soir : ${evening.period}. On ne suit pas les mêmes véhicules.`,
    chart: {title:'Parts des passages · Marie Blachère ↔ aire de covoiturage', rows:[[`Vers l’aire (${toHub})`,share(evening,toHub)],[`Vers Marie Blachère (${toMarie})`,share(evening,toMarie)]]},
    targets: ['Statistiques D113'], roads: ['d113'], focus: [796, 725] },
  { title: 'Au sud, améliorer l’existant', duration: 16,
    lead: 'L’aire de covoiturage existe déjà.',
    text: 'Notre proposition : mieux signaler l’aire, prévoir des arceaux et un abri vélo, et étudier une liaison sécurisée vers la piste. L’objectif est de faciliter le passage entre voiture, car et vélo, sans repartir de zéro.',
    suffixes: ['Aire de covoiturage'], focus: [1007, 925] },
  { title: 'Au nord, deux options pour un seul pôle', duration: 19,
    lead: 'Arcins : un terrain privé à aménager. La Seleyre : un parking existant à partager.',
    text: 'On commencerait par vérifier La Seleyre : disponibilité des places, accord du propriétaire et des commerces, sécurité de l’accès. Si ces conditions sont réunies, on pourrait éviter d’aménager un terrain non artificialisé.',
    suffixes: ['Rond-point du chemin d’Arcins', 'Rond-point de la Seleyre'], focus: [756, 320] },
  { title: 'La suite : vérifier les accès avant de décider', duration: 12, roads: ['d113','d10'],
    lead: 'Un même fil conducteur : rendre les correspondances plus simples.',
    text: 'Au sud, partir de l’aire existante. Au nord, comparer les deux emplacements et vérifier les accès avec les gestionnaires, en tenant compte du projet de voie réservée bus et covoiturage sur la D113/RD10.' }
];

export function initDemo({viewport, scene, svg, getView, setView, closePopup, panelToggle}) {
  const start = document.querySelector('#demo-start');
  const box = document.querySelector('#demo-card');
  if (!start || !box || !svg) return;
  const $ = id => document.getElementById(id);
  const title = $('demo-title'), lead = $('demo-lead'), copy = $('demo-copy');
  const phase = $('demo-phase'), progress = $('demo-progress'), chart = $('demo-chart');
  const pause = $('demo-pause'), prev = $('demo-prev'), next = $('demo-next'), quit = $('demo-quit');
  const videoButton = $('intro-video-button');
  const videoDialog = $('intro-video-dialog');
  const video = $('intro-video');
  const videoCard = videoDialog?.querySelector('.video-card');
  let videoFullscreen = false;
  const ease = matchMedia('(prefers-reduced-motion: reduce)');
  const total = stops.reduce((s, stop) => s + stop.duration, 0);
  const highlights = document.createElementNS(svg.namespaceURI, 'g');
  highlights.setAttribute('class', 'demo-highlights');
  highlights.setAttribute('aria-hidden', 'true');
  svg.append(highlights);
  let index = 0, elapsed = 0, time = 0, frame = 0;
  let active = false, running = false, finished = false, before = null;
  let lay = null;
  const motion = createDemoMotion(svg, ease);
  const mapPopup = $('popup');
  let protectedMarkers = [];
  let savedLayers = [];

  function mark(stop) {
    highlights.replaceChildren();
    protectedMarkers = [];
    const markers = svg.querySelectorAll('.interactive-marker[aria-label]');
    for (const marker of markers) {
      const label = marker.getAttribute('aria-label');
      if (!stop.targets?.includes(label) && !stop.suffixes?.some(s => (label.startsWith(s + ' — ') || label.endsWith(' · ' + s)))) continue;
      const pos = marker.transform.baseVal.consolidate()?.matrix;
      if (!pos) continue;
      const ring = document.createElementNS(svg.namespaceURI, 'circle');
      for (const [k,v] of Object.entries({cx:pos.e, cy:pos.f, r:19})) ring.setAttribute(k, v);
      highlights.append(ring);
      protectedMarkers.push([pos.e, pos.f]);
    }
  }

  function positionCard(stop, view = getView()) {
    if (!active || box.hidden) return;
    const rect = viewport.getBoundingClientRect();
    const w=rect.width, h=rect.height, bw=box.offsetWidth, bh=box.offsetHeight;
    if (!w || !h || !bw || !bh) return;
    const edge = w < 600 ? 12 : 20;
    const top = Math.min(69, Math.max(edge, h-bh-edge));
    const bottom = Math.max(top,h-bh-edge);
    const middle = Math.max(top,Math.min(bottom,(h-bh)/2));
    const right = Math.max(edge,w-bw-edge), left = edge;
    const positions = [...protectedMarkers];
    const infoLayer = svg.querySelector('#road-stats-layer:not(.is-hidden)');
    for (const marker of infoLayer?.children || []) {
      const pos = marker.transform.baseVal.consolidate()?.matrix;
      if (pos && !positions.some(([x,y])=>x===pos.e && y===pos.f)) positions.push([pos.e,pos.f]);
    }
    const dots = positions.map(([x,y])=>[x*view.scale+view.x,y*view.scale+view.y,35]);
    const axes = [...new Set([...(stop.roads||[]), ...(stop.cars||[])])];
    for (const key of axes) {
      const path=motion.road(key), length=path?.getTotalLength();
      if (!length) continue;
      for (let i=1;i<12;i++) {
        const p=path.getPointAtLength(length*i/12);
        dots.push([p.x*view.scale+view.x,p.y*view.scale+view.y,12]);
      }
    }
    if (stop.video) dots.push([w-110,35,34]);
    const occupied = [];
    if (mapPopup && !mapPopup.hidden) {
      const b=mapPopup.getBoundingClientRect();
      if (b.width && b.height) occupied.push([b.left-rect.left,b.top-rect.top,b.width,b.height,30]);
    }
    for (const control of document.querySelectorAll('.map-controls button')) {
      const b=control.getBoundingClientRect();
      if (b.width && b.height) occupied.push([b.left-rect.left,b.top-rect.top,b.width,b.height,9]);
    }
    const ratio = (x,y,px,py,pw,ph) =>
      Math.max(0,Math.min(x+bw,px+pw)-Math.max(x,px))*Math.max(0,Math.min(y+bh,py+ph)-Math.max(y,py))/(pw*ph);
    const activeMapAnchor = mapPopup && !mapPopup.hidden ? svg.querySelector('.interactive-marker[aria-expanded="true"] .popup-anchor') : null;
    if (activeMapAnchor) {
      const b=activeMapAnchor.getBoundingClientRect();
      dots.push([b.left-rect.left,b.top-rect.top,42]);
    }
    const narrow = w < bw*2+90;
    const order = stop.video ? [[left,top],[right,top],[right,middle],[left,bottom]]
      : narrow ? [[left,bottom],[right,bottom],[left,top],[right,top],[left,middle],[right,middle]]
      : [[right,middle],[left,middle],[right,top],[left,top],[right,bottom],[left,bottom]];
    const [x,y] = order.map(([x,y],i) => ({
      x,y, score: i*.15
        + dots.filter(([px,py])=>px>=0&&px<=w&&py>=0&&py<=h).reduce((sum,[px,py,r])=>sum+ratio(x,y,px-r,py-r,2*r,2*r)*(r>30?8:1.6),0)
        + occupied.reduce((sum,[px,py,pw,ph,k])=>sum+ratio(x,y,px,py,pw,ph)*k,0)
    })).sort((a,b)=>a.score-b.score).map(p=>[p.x,p.y])[0];
    box.style.setProperty('--demo-x',Math.round(x)+'px');
    box.style.setProperty('--demo-y',Math.round(y)+'px');
  }

  function focus(stop, animate = true) {
    const rect = viewport.getBoundingClientRect();
    const scale = Math.max(rect.width/2048,rect.height/1160)*1.02;
    // The card never defines the camera. Pan toward the subject at the normal zoom.
    const [wx,wy] = stop.focus || [rect.width < 630 ? 895 : 930,580];
    const clamp=(v,min)=>Math.min(0,Math.max(min,v));
    const view={scale,
      x:clamp(rect.width/2-wx*scale,rect.width-2048*scale),
      y:clamp(rect.height/2-wy*scale,rect.height-1160*scale)};
    scene.classList.toggle('demo-glide',animate && !ease.matches);
    setView(view);
    positionCard(stop,view);
  }

  function paintProgress() {
    const seconds = stops.slice(0,index).reduce((s,stop) => s + stop.duration,0) + elapsed/1000;
    progress.value = seconds;
  }

  function cancelFrame() { clearTimeout(frame); frame = 0; }

  function labelControls() {
    pause.textContent = finished ? 'Rejouer' : running ? 'Pause' : 'Reprendre';
    prev.disabled = index === 0;
    next.textContent = index === stops.length-1 ? 'Terminer' : 'Suivant';
    next.disabled = false;
  }

  function show(n) {
    index = n; elapsed = 0; time = performance.now(); finished = false;
    const stop = stops[n];
    videoButton?.classList.toggle('demo-video-spotlight', Boolean(stop.video));
    title.textContent = stop.title;
    lead.textContent = stop.lead;
    copy.textContent = stop.text;
    chart.replaceChildren();
    chart.hidden = !stop.chart;
    if (stop.chart) {
      const label = document.createElement('p');
      label.textContent = stop.chart.title;
      chart.append(label);
      for (const [name, percent] of stop.chart.rows) {
        const row = document.createElement('div'), label = document.createElement('span');
        label.textContent = name;
        const bar = document.createElement('div'), fill = document.createElement('span');
        bar.className = 'demo-chart-bar';
        bar.setAttribute('aria-hidden', 'true');
        fill.style.width = percent + '%';
        bar.append(fill);
        const value = document.createElement('strong');
        value.textContent = format(percent) + ' %';
        row.append(label, bar, value);
        chart.append(row);
      }
      const axis = document.createElement('div'), bounds = document.createElement('span');
      axis.className = 'demo-chart-axis';
      axis.setAttribute('aria-hidden', 'true');
      bounds.className = 'demo-chart-axis-labels';
      for (const value of ['0', '100 %']) {
        const label = document.createElement('span');
        label.textContent = value;
        bounds.append(label);
      }
      axis.append(bounds);
      chart.append(axis);
    }
    phase.textContent = 'Démo · ' + (n+1) + ' / ' + stops.length;
    closePopup();
    box.scrollTop = 0;
    mark(stop);
    motion.show(stop);
    if (running) motion.play();
    focus(stop);
    labelControls();
    paintProgress();
  }

  function finish() {
    running = false; finished = true; cancelFrame(); motion.pause(); time = 0;
    elapsed = stops[index].duration * 1000;
    phase.textContent = 'Démo terminée · ' + stops.length + ' étapes';
    paintProgress(); labelControls();
  }

  function tick() {
    const now = performance.now();
    if (!active || !running) return;
    elapsed += Math.min(1000, now - time);
    time = now;
    if (elapsed >= stops[index].duration * 1000) {
      if (index === stops.length - 1) { finish(); return; }
      show(index + 1);
    }
    paintProgress();
    frame = setTimeout(tick, 200);
  }

  function play() {
    cancelFrame(); time = performance.now(); running = true; motion.play(); labelControls();
    frame = setTimeout(tick, 200);
  }

  function stopTime() {
    if (!active || !running) return;
    running = false; time = 0; cancelFrame(); motion.pause(); labelControls();
  }

  function begin() {
    before = getView();
    savedLayers = [...document.querySelectorAll('input[data-layer="roads"], input[data-layer="cycle"]')]
      .filter(el => !el.checked);
    for (const layer of savedLayers) {
      layer.checked = true;
      layer.dispatchEvent(new Event('change'));
    }
    active = true;
    box.hidden = false;
    start.setAttribute('aria-expanded','true');
    progress.max = total;
    // Keep the map visible on narrow displays even if the legend was open.
    const side = document.getElementById('panel');
    if (matchMedia('(max-width: 820px)').matches && side?.classList.contains('is-open')) {
      side.classList.remove('is-open');
      panelToggle?.setAttribute('aria-expanded','false');
    }
    show(0);
    play();
    pause.focus({preventScroll:true});
  }

  function close() {
    if (!active) return;
    active = running = finished = false;
    cancelFrame();
    box.hidden = true;
    videoButton?.classList.remove('demo-video-spotlight');
    start.setAttribute('aria-expanded','false');
    highlights.replaceChildren();
    motion.clear();
    scene.classList.remove('demo-glide');
    closePopup();
    for (const layer of savedLayers) {
      layer.checked = false;
      layer.dispatchEvent(new Event('change'));
    }
    savedLayers = [];
    if (before) setView(before);
    start.focus({preventScroll:true});
  }

  start.addEventListener('click', () => active ? close() : begin());
  pause.addEventListener('click', () => {
    if (finished) { show(0); play(); }
    else if (running) stopTime();
    else { closePopup(); focus(stops[index]); play(); }
  });
  prev.addEventListener('click', () => { if (index > 0) show(index-1); });
  next.addEventListener('click', () => { if (index === stops.length-1) close(); else show(index+1); });
  quit.addEventListener('click', close);
  viewport.addEventListener('pointerdown', () => { if (active) { stopTime(); scene.classList.remove('demo-glide'); } }, true);
  viewport.addEventListener('pointerup', () => {
    if (active && !running) requestAnimationFrame(() => { if (active) positionCard(stops[index]); });
  });
  viewport.addEventListener('touchstart', () => { if (active) { stopTime(); scene.classList.remove('demo-glide'); } }, {passive:true,capture:true});
  viewport.addEventListener('wheel', () => { if (active) { stopTime(); scene.classList.remove('demo-glide'); } }, {passive:true,capture:true});
  document.querySelector('.map-controls')?.addEventListener('click', () => {
    if (active) { stopTime(); scene.classList.remove('demo-glide'); }
  }, true);
  // The existing button opens the dialog first; only a user click starts playback.
  videoButton?.addEventListener('click', () => {
    if (!active || !videoDialog?.open || !video || !videoCard) return;
    stopTime();
    videoDialog.classList.add('demo-video-open');
    if (videoCard.requestFullscreen) {
      videoCard.requestFullscreen().catch(() => {
        // The viewport-sized dialog remains available if native fullscreen is blocked.
      });
    } else if (video.webkitEnterFullscreen) {
      try { video.webkitEnterFullscreen(); } catch {}
    }
    video.play()?.catch(() => {
      // Keep native controls accessible if playback requires another tap.
    });
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === videoCard) videoFullscreen = true;
    else if (videoFullscreen) {
      videoFullscreen = false;
      if (videoDialog?.open && videoDialog.classList.contains('demo-video-open')) videoDialog.close();
    }
  });
  video?.addEventListener('webkitendfullscreen', () => {
    if (videoDialog?.open && videoDialog.classList.contains('demo-video-open')) videoDialog.close();
  });
  videoDialog?.addEventListener('close', () => {
    if (!videoDialog.classList.contains('demo-video-open')) return;
    videoDialog.classList.remove('demo-video-open');
    videoFullscreen = false;
    if (document.fullscreenElement === videoCard) document.exitFullscreen().catch(() => {});
    if (active) pause.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTime(); });
  document.addEventListener('keydown', e => {
    if (active && !e.defaultPrevented && e.key === 'Escape' && !(document.getElementById('intro-video-dialog')?.open)) close();
  });
  if (mapPopup) new MutationObserver(() => {
    if (active && !running) requestAnimationFrame(() => { if (active) positionCard(stops[index]); });
  }).observe(mapPopup,{attributes:true,attributeFilter:['hidden','style']});
  window.addEventListener('resize', () => {
    if (!active || videoDialog?.open) return;
    clearTimeout(lay);
    lay = setTimeout(() => { if (active) { before = getView(); focus(stops[index], false); } }, 80);
  });
}
