import { makeSeleyreView } from './seleyre-zoom.js?v=2';
import { renderVerbatims } from './verbatims.js?v=1';
import { initDemo } from './demo.js?v=20261209-vouvoiement';
import { roadCounts } from './comptages.js?v=20261209-sans-sources';
import { cyclePaths, isolatedCycleDots } from './pistes-cyclables.js?v=20261207d';
import { sectorNotes } from './secteurs.js?v=20261208-seleyre-acces';

(() => {
  'use strict';

  const WIDTH = 2048;
  const HEIGHT = 1160;
  const geo = {
    lonMin: -0.527374,
    lonMax: -0.468758,
    latMin: 44.773815,
    latMax: 44.806371,
    left: 430,
    right: 1507,
    top: 205,
    bottom: 1080
  };

  const roads = {
    d113: [
      [582,236],[600,292],[627,357],[653,405],[680,468],[706,532],
      [735,602],[764,672],[785,725],[798,765],[806,806],[809,819],
      [831,843],[861,870],[897,902],[930,932],[960,957],[983,973],[1007,983]
    ],
    d10: [
      [842,145],[854,218],[865,286],[875,350],[890,420],[902,490],[912,556],
      [922,620],[936,681],[950,727],[962,758],[977,782],[990,809],[1000,837],
      [1010,865],[1015,892],[1017,920],[1014,947],[1007,983],[1024,1001],
      [1041,1023],[1055,1047],[1068,1071]
    ],
    d240: [
      [1018,883],[1030,895],[1045,903],[1070,914],[1093,922],[1119,931],
      [1145,939],[1170,948],[1195,958],[1220,970],[1240,982],[1258,993]
    ]
  };

  // Arrêts de lignes régulières issus des données officielles Nouvelle-Aquitaine
  // Mobilités. L'aire de covoiturage est représentée plus bas par ses deux
  // points de diagnostic et de solution, sans doublon d'arrêt blanc.
  const busStops = [
    {name:'Le Marais', lat:44.812149, lon:-0.506700, lines:['474','481'], labelDx:18, labelY:12},
    {name:"Croix d’Ardit", lat:44.805107, lon:-0.498141, lines:['474'], labelDx:18, labelY:-13},
    {name:'La Seleyre', x:871, y:322, lines:['481'], labelDx:18, labelY:-13},
    {name:'Chemin de Coulon', x:890, y:420, lines:['481'], labelDx:18, labelY:-13},
    {name:'Les Carrières', x:918, y:591, lines:['481'], labelDx:18, labelY:-13},
    {name:'Rond-point du 5 Décembre', x:980, y:772, lines:['481'], verbatim:'5dec', labelDx:-16, labelY:-15, labelAnchor:'end', pinLabel:true},
    {name:"Chemin du Port de l’Homme", x:858, y:798, lines:['481'], labelDx:-15, labelY:-18, labelAnchor:'end', pinLabel:true},
    {name:'Aérocampus', x:1028, y:888, lines:['481'], labelDx:20, labelY:5}
  ];

  const specialLocations = [
    {key:'aire', name:'Aire de covoiturage', x:1007, y:983},
    {key:'arcins', name:'Rond-point du chemin d’Arcins', x:653, y:405},
    {key:'seleyre', name:'Rond-point de la Seleyre', x:852, y:224},
    {key:'marie', name:'Rond-point Marie Blachère', x:806, y:806, diagnosticOnly:true}
  ];

  const sectorPhotos = {
    aire: {
      diagnostic:[['aire-diagnostic.webp', 1704, 860, 'Entrée actuelle de l’aire de covoiturage.']],
      solution:[
        ['pole-multimodal-vue-aerienne.webp', 1351, 1164, 'Vue aérienne de la proposition de pôle multimodal.'],
        ['liaison-cyclable-projet.webp', 717, 480, 'Illustration de la liaison cyclable envisagée.']
      ]
    },
    arcins: {
      diagnostic:[['arcins-diagnostic.webp', 1259, 476, 'Vue du secteur du chemin d’Arcins.']]
    }
  };

  const solutionIllustrations = {
    arcins: {
      file:'arcins-solution.png', width:2048, height:948,
      regionLabel:'Illustration du pôle multimodal d’Arcins',
      alt:'Schéma du pôle proposé à Arcins : aire de covoiturage, piste cyclable le long de la D113 et stationnement vélo avec arceaux et abri.'
    },
    seleyre: {
      file:'seleyre-proposition.png', width:1835, height:844,
      regionLabel:'Illustration de la proposition à La Seleyre',
      alt:'Montage des aménagements proposés : chemin piéton, piste cyclable, stationnement de covoiturage, arceaux à vélos et arche à l’entrée du parking.',
      caption:'Proposition d’aménagement à La Seleyre'
    }
  };

  const roadStatsPoints = [
    {key:'d113', name:'D113', x:785, y:725},
    {key:'d10', name:'D10', x:922, y:620},
    {key:'d240', name:'D240', x:1210, y:965}
  ];

  const singlePoints = [
    {
      name:'Mairie',
      x:998,
      y:833,
      className:'quote-core',
      labelX:18,
      labelY:5,
      labelAnchor:'start',
      kicker:'Verbatims',
      body:renderVerbatims(['bourg','liberation'])
    },
    {
      name:'Collège Camille Claudel',
      x:1097,
      y:765,
      className:'quote-core',
      labelX:18,
      labelY:-13,
      labelAnchor:'start',
      kicker:'Verbatims',
      body:renderVerbatims(['college'])
    },
    {
      name:'Rond-point de Bouliac',
      x:508,
      y:63,
      className:'quote-core',
      labelX:17,
      labelY:5,
      labelAnchor:'start',
      kicker:'Verbatims',
      body:renderVerbatims(['bouliac'])
    }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const svgNS = 'http://www.w3.org/2000/svg';
  const viewport = $('#map-viewport');
  const scene = $('#map-scene');
  const popup = $('#popup');
  const popupTitle = $('#popup-title');
  const popupKicker = $('#popup-kicker');
  const popupBody = $('#popup-body');
  const popupClose = $('#popup-close');
  const connector = $('#popup-connector');
  const leader = $('.popup-leader', connector);
  const panel = $('#panel');
  const panelToggle = $('#panel-toggle');
  let state = { scale: 1, x: 0, y: 0 };
  let dragging = false;
  let pointerStart = null;
  let viewStart = null;
  let transformFrame = 0;
  let activeMarker = null;
  let dragPointer = null;

  function project(lat, lon) {
    const x = geo.left + ((lon - geo.lonMin) / (geo.lonMax - geo.lonMin)) * (geo.right - geo.left);
    const y = geo.top + ((geo.latMax - lat) / (geo.latMax - geo.latMin)) * (geo.bottom - geo.top);
    return [x, y];
  }

  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (parent) parent.appendChild(node);
    return node;
  }

  function linePath(points) {
    return points.map(([x, y], index) => {
      return `${index ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  }

  function renderWater() {
    const layer = $('#water-layer');
    const shape = [
      'M 195 -40',
      'C 220 42 255 112 295 180',
      'C 332 244 365 307 387 370',
      'C 405 433 415 500 420 566',
      'C 426 636 438 704 455 766',
      'C 474 832 502 896 528 960',
      'C 553 1021 574 1087 596 1160',
      'L 700 1160',
      'C 680 1082 659 1015 635 958',
      'C 614 905 594 856 582 817',
      'C 578 770 574 714 572 650',
      'C 570 591 571 534 568 481',
      'C 563 426 546 380 523 340',
      'C 503 287 472 224 438 165',
      'C 409 108 384 41 360 -40',
      'Z'
    ].join(' ');
    const mask = el('mask', {
      id:'garonne-mask',
      x:0,
      y:0,
      width:WIDTH,
      height:HEIGHT,
      maskUnits:'userSpaceOnUse'
    }, layer);
    el('rect', {x:0, y:0, width:WIDTH, height:HEIGHT, fill:'#fff'}, mask);
    // L'île est laissée transparente afin de conserver sa forme réelle et les
    // voies intérieures du fond cartographique visibles.
    const island = [
      'M 405 205',
      'L 396 225 L 401 247 L 408 270 L 414 291 L 420 312',
      'L 427 334 L 434 356 L 441 378 L 449 400 L 456 422',
      'L 460 444 L 462 468 L 465 492 L 470 515 L 476 538',
      'L 483 560 L 491 582 L 500 602 L 514 624',
      'L 531 627 L 544 612 L 549 591 L 546 568 L 548 545',
      'L 547 522 L 545 499 L 542 476 L 539 453 L 534 430',
      'L 529 407 L 523 384 L 515 361 L 506 338 L 498 315',
      'L 488 292 L 477 269 L 466 247 L 451 224 L 430 205',
      'Z'
    ].join(' ');
    el('path', {d:island, fill:'#000'}, mask);
    el('path', {d:shape, class:'garonne-shape', mask:'url(#garonne-mask)'}, layer);
    // Le masque de l'île peut interrompre visuellement le fin liseré de rive.
    // On repasse uniquement ce même liseré, sans remplir ni élargir le fleuve.
    const rightBank = [
      'M 360 -40',
      'C 384 41 409 108 438 165',
      'C 472 224 503 287 523 340',
      'C 546 380 563 426 568 481',
      'C 571 534 570 591 572 650',
      'C 574 714 578 770 582 817',
      'C 594 856 614 905 635 958',
      'C 659 1015 680 1082 700 1160'
    ].join(' ');
    el('path', {d:rightBank, class:'garonne-bank-line'}, layer);
    const label = el('text', {x:548, y:880, class:'garonne-label', transform:'rotate(78 548 880)', 'text-anchor':'middle'}, layer);
    label.textContent = 'La Garonne';
  }

  function renderRoads() {
    const layer = $('#roads-layer');
    Object.entries(roads).forEach(([key, points]) => {
      const d = linePath(points);
      el('path', {d, class:'road-case'}, layer);
      el('path', {d, class:`road-line road-${key}`}, layer);
    });

    const labels = [
      {text:'D113', x:704, y:534, w:64},
      {text:'D10', x:930, y:651, w:52},
      {text:'D240', x:1140, y:935, w:64}
    ];
    labels.forEach(item => {
      const {x,y} = item;
      const g = el('g', {class:'road-label', transform:`translate(${x - item.w / 2} ${y - 16})`}, layer);
      el('rect', {width:item.w, height:30}, g);
      const t = el('text', {x:item.w/2, y:21, 'text-anchor':'middle'}, g);
      t.textContent = item.text;
    });

    // A separate top layer keeps the clickable i markers above both road strokes.
    const infoLayer = $('#road-stats-layer');
    roadStatsPoints.forEach(item => {
      const {x,y} = item;
      const g = markerGroup(infoLayer, x, y, `Statistiques ${item.name}`, event => openPopup({
        kicker:'Comptages routiers',
        title:item.name,
        body:roadCounts[item.key]
      }, g, event), 'road-stat-marker');
      el('circle', {cx:0, cy:0, r:22, class:'hit'}, g);
      el('circle', {cx:0, cy:0, r:18, class:'focus-ring'}, g);
      el('circle', {cx:0, cy:0, r:15, class:'road-stat-halo'}, g);
      el('circle', {cx:0, cy:0, r:11, class:`road-stat-core road-stat-${item.key}`}, g);
      const icon = el('text', {x:0, y:5, class:'road-stat-icon', 'text-anchor':'middle', 'aria-hidden':'true'}, g);
      icon.textContent = 'i';
    });

  }

  function renderBus() {
    const layer = $('#bus-layer');
    const dots = $('#bus-dots-layer');
    busStops.forEach(stop => {
      const [x,y] = Number.isFinite(stop.x) ? [stop.x, stop.y] : project(stop.lat, stop.lon);
      const lines = stop.lines.join(' · ');
      const g = stop.verbatim
        ? markerGroup($('#points-layer'),x,y,`Arrêt de car et verbatim : ${stop.name}`,event=>openPopup({
            kicker:'Arrêt de car et verbatim', title:stop.name, type:'verbatim',
            body:`<p class="verbatim-bus">Ligne de car ${lines}</p>`+renderVerbatims([stop.verbatim])
          },g,event),'stop-marker stop-quote')
        : el('g', {
            class:'stop-marker',
            transform:`translate(${x} ${y})`,
            'aria-label':`Arrêt de car ${stop.name} (${stop.lines.join(', ')})`
          },layer);
      if (stop.pinLabel) g.setAttribute('data-pinned-label', '');
      const title = el('title', {}, g);
      title.textContent = `${stop.name} — ${lines}`;
      if (stop.verbatim) {
        el('circle', {cx:0, cy:0, r:17, class:'hit'}, g);
        el('circle', {cx:0, cy:0, r:15, class:'focus-ring'}, g);
        el('circle', {cx:0, cy:0, r:11, class:'hybrid-quote-ring'}, g);
      }
      // Only the regular bus dots go over the cycle route. Keep the labels
      // in their original layer and the interactive bus/quote marker intact.
      if (stop.verbatim) el('circle', {cx:0, cy:0, r:7.5, class:'stop-core'}, g);
      else el('circle', {cx:x, cy:y, r:7.5, class:'stop-core'}, dots);
      const labelX = stop.labelDx ?? 13;
      const labelY = stop.labelY ?? -9;
      const labelAnchor = stop.labelAnchor || 'start';
      const nameLabel = el('text', {x:labelX, y:labelY, class:'stop-name-label', 'text-anchor':labelAnchor}, g);
      nameLabel.textContent = stop.name;
      const lineLabel = el('text', {x:labelX, y:labelY + 17, class:'stop-lines-label', 'text-anchor':labelAnchor}, g);
      lineLabel.textContent = lines;
    });
  }

  function renderCycle() {
    const layer = $('#cycle-layer');
    const paths = cyclePaths.map(d => el('path', {d, class:'cycle-bed'}, layer));
    const dots = [];
    paths.forEach(path => {
      const length = path.getTotalLength();
      const segments = Math.max(1, Math.round(length / 13.4));
      for (let index = 0; index <= segments; index += 1) {
        const {x, y} = path.getPointAtLength(index * length / segments);
        dots.push([x, y]);
      }
    });
    dots.push(...isolatedCycleDots);
    dots.forEach(([cx, cy]) => el('circle', {cx, cy, r:3.6, class:'cycle-dot'}, layer));
    return dots;
  }

  function renderSectorNote(location, type, counterpart) {
    const note = sectorNotes[location.key];
    const diagnostic = type === 'diagnostic';
    const label = diagnostic ? 'Diagnostic' : 'Solution';
    const section = diagnostic ? 'diagnostic' : 'solution';
    const href = note.documents[section];
    const illustrationInfo = !diagnostic ? solutionIllustrations[location.key] : undefined;
    const wideIllustration = Boolean(illustrationInfo);
    const illustration = illustrationInfo ? `<figure class="popup-photo solution-illustration">
      <button type="button" class="solution-image-zoom" aria-expanded="false" aria-controls="solution-image-viewport">Agrandir l’illustration</button>
      <div class="solution-image-viewport" id="solution-image-viewport" tabindex="0" role="region" aria-label="${illustrationInfo.regionLabel}">
        <img src="./assets/${illustrationInfo.file}" width="${illustrationInfo.width}" height="${illustrationInfo.height}" alt="${illustrationInfo.alt}" decoding="async">
      </div>
      ${illustrationInfo.caption ? `<figcaption>${illustrationInfo.caption}</figcaption>` : ''}
    </figure>` : '';
    const photos = sectorPhotos[location.key]?.[type] ?? [];
    const images = photos.map(([file, width, height, caption]) =>
      `<figure class="popup-photo">
        <img src="./assets/${file}" width="${width}" height="${height}" alt="${caption}" loading="lazy" decoding="async">
        <figcaption>${caption}</figcaption>
      </figure>`).join('');
    const body = `${diagnostic ? `<h3>Observations sur la carte</h3><p>${note.observation}</p><h3>Diagnostic</h3>` : ''}
      ${illustration}<p>${note[type]}</p>
      <div class="popup-actions">
        <a href="${href}" target="_blank" rel="noopener noreferrer">Lire la fiche sur Google Docs</a>
        ${counterpart ? `<button class="related-note" type="button">${diagnostic ? 'Voir la solution' : 'Revoir le diagnostic'}</button>` : ''}
      </div>
      ${images}`;
    return {kicker:label, title:location.name, body, type, counterpart, wideIllustration};
  }

  const openSeleyre = makeSeleyreView(scene);

  function renderSpecialPoints() {
    const layer = $('#points-layer');
    specialLocations.forEach(location => {
      const {x, y} = location;
      const pair = {};
      [['diagnostic', 'Diagnostic', 'issue-core', 13], ['solution', 'Solution', 'solution-core', -13]].forEach(
        ([type, label, core, offset]) => {
          if (location.diagnosticOnly && type === 'solution') return;
          const g = markerGroup(layer, x + offset, y, `${label} · ${location.name}`, event => {
            const other = pair[type === 'diagnostic' ? 'solution' : 'diagnostic'];
            const content = renderSectorNote(location, type, other);
            if (location.key === 'seleyre' && type === 'diagnostic') {
              closePopup();
              openSeleyre(content, g, other);
              return;
            }
            openPopup(content, g, event);
          });
          pair[type] = g;
          el('circle', {cx:0, cy:0, r:12.5, class:'hit'}, g);
          el('circle', {cx:0, cy:0, r:11, class:'focus-ring'}, g);
          el('circle', {cx:0, cy:0, r:8, class:`special-core ${core}`}, g);
        }
      );
      const title = el('text', {x:x-30, y:y+5, class:'marker-label', 'text-anchor':'end'}, layer);
      title.textContent = location.name;
    });

    singlePoints.forEach(point => {
      const g = markerGroup(layer, point.x, point.y, point.name, event => openPopup({
        kicker:point.kicker,
        title:point.name,
        body:point.body, type:'verbatim'
      }, g, event));
      el('circle', {cx:0, cy:0, r:18, class:'hit'}, g);
      el('circle', {cx:0, cy:0, r:13, class:'focus-ring'}, g);
      el('circle', {cx:0, cy:0, r:9, class:`special-core ${point.className}`}, g);
      const label = el('text', {
        x:point.labelX ?? 17,
        y:point.labelY ?? 5,
        class:'marker-label',
        'text-anchor':point.labelAnchor || 'start'
      }, g);
      label.textContent = point.name;
    });
  }

  function markerGroup(parent, x, y, label, handler, extraClass = '') {
    const group = el('g', {
      class:`interactive-marker ${extraClass}`.trim(), transform:`translate(${x} ${y})`,
      role:'button', tabindex:'0', 'aria-label':label, 'aria-controls':'popup', 'aria-expanded':'false'
    }, parent);
    el('circle', {cx:0, cy:0, r:1, class:'popup-anchor', 'aria-hidden':'true'}, group);
    group.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') event.preventDefault();
    });
    group.addEventListener('click', event => { event.stopPropagation(); handler(event); });
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handler(event);
      }
    });
    return group;
  }

  function openPopup(content, anchor, event) {
    activeMarker?.setAttribute('aria-expanded', 'false');
    activeMarker = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    popup.dataset.kind = content.type || '';
    popup.classList.toggle('popup--wide-illustration', Boolean(content.wideIllustration));
    popupKicker.textContent = content.kicker;
    popupTitle.textContent = content.title;
    pauseVerbatims();
    popupBody.innerHTML = content.body;
    popup.hidden = false;
    popupBody.scrollTop = 0;
    const zoomImage = $('.solution-image-zoom', popupBody);
    zoomImage?.addEventListener('click', () => {
      const enlarged = zoomImage.getAttribute('aria-expanded') !== 'true';
      zoomImage.setAttribute('aria-expanded', String(enlarged));
      zoomImage.textContent = enlarged ? 'Réduire l’illustration' : 'Agrandir l’illustration';
      const imageViewport = $('#solution-image-viewport', popupBody);
      if (!enlarged) imageViewport.scrollTo(0, 0);
      positionPopup();
    });
    $('.related-note', popupBody)?.addEventListener('click', event => {
      event.stopPropagation();
      content.counterpart.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    });
    positionPopup();
    if (event.type === 'keydown' || event.detail === 0) popupClose.focus({preventScroll:true});
  }

  function positionPopup() {
    if (!activeMarker) return;
    const rect = viewport.getBoundingClientRect();
    const point = $('.popup-anchor', activeMarker).getBoundingClientRect();
    const anchorX = point.left + point.width / 2 - rect.left;
    const anchorY = point.top + point.height / 2 - rect.top;
    const width = popup.offsetWidth;
    const height = popup.offsetHeight;
    const margin = 14;
    const gap = 32;
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
    const maxX = rect.width - width - margin;
    const maxY = rect.height - height - margin;
    let x = clamp(anchorX - width / 2, margin, maxX);
    let y = clamp(anchorY - height / 2, margin, maxY);

    if (anchorX + gap <= maxX) x = anchorX + gap;
    else if (anchorX - gap - width >= margin) x = anchorX - gap - width;
    else if (anchorY + gap <= maxY) y = anchorY + gap;
    else if (anchorY - gap - height >= margin) y = anchorY - gap - height;

    x = clamp(x,margin,maxX);
    y = clamp(y,margin,maxY);
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    const edgeX = clamp(anchorX, x, x + width);
    const edgeY = clamp(anchorY, y, y + height);
    const leaderVisible = Math.hypot(anchorX - edgeX, anchorY - edgeY) > 6;
    connector.toggleAttribute('hidden', !leaderVisible);
    if (leaderVisible) {
      leader.setAttribute('x1', edgeX);
      leader.setAttribute('y1', edgeY);
      leader.setAttribute('x2', anchorX);
      leader.setAttribute('y2', anchorY);
    }
  }

  function pauseVerbatims(except = null) {
    for (const player of popupBody.querySelectorAll('audio')) if (player !== except && !player.paused) player.pause();
  }
  popupBody.addEventListener('play',event=>{
    if (event.target instanceof HTMLAudioElement) pauseVerbatims(event.target);
  },true);

  function closePopup(restoreFocus = false) {
    if (popup.hidden) return;
    pauseVerbatims();
    popup.hidden = true;
    connector.setAttribute('hidden', '');
    activeMarker?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) activeMarker?.focus({preventScroll:true});
    activeMarker = null;
  }

  function applyTransform() {
    if (transformFrame) return;
    transformFrame = requestAnimationFrame(() => {
      scene.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
      transformFrame = 0;
    });
  }

  function fitView() {
    const rect = viewport.getBoundingClientRect();
    // Le fond remplit l'écran : le cadrage reste serré sur la commune plutôt
    // que de laisser de grandes bandes vides au-dessus et au-dessous.
    const fitScale = Math.max(rect.width / WIDTH, rect.height / HEIGHT);
    state.scale = fitScale * 1.02;
    const centerX = rect.width < 630 ? 853 : WIDTH / 2;
    state.x = rect.width / 2 - centerX * state.scale;
    state.y = (rect.height - HEIGHT * state.scale) / 2;
    applyTransform();
    closePopup();
  }

  function boundScale(scale) {
    const fitScale = Math.min(viewport.clientWidth / WIDTH, viewport.clientHeight / HEIGHT);
    return Math.max(Math.min(.36, fitScale), Math.min(scale, 3.4));
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = viewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const nextScale = boundScale(state.scale * factor);
    const worldX = (px - state.x) / state.scale;
    const worldY = (py - state.y) / state.scale;
    state.x = px - worldX * nextScale;
    state.y = py - worldY * nextScale;
    state.scale = nextScale;
    applyTransform();
    closePopup();
  }


  // Déplace seulement les étiquettes : les coordonnées des points restent fixes.
  function arrangeMapLabels(cycleDots = []) {
    const svg = document.querySelector('#map-overlay');
    const scale = Math.abs(svg.getScreenCTM()?.a ?? 0);
    if (!scale) return;
    // Ces quatre noms sont volontairement ancrés à gauche, même si celui
    // d'Arcins passe sur la piste, conformément au choix cartographique.
    const fixedNames = new Set(['Aire de covoiturage','Rond-point du chemin d’Arcins','Rond-point de la Seleyre','Rond-point Marie Blachère']);
    const pinned = [...svg.querySelectorAll('#points-layer .marker-label')].filter(el => fixedNames.has(el.textContent));
    const labels = [...pinned];
    svg.querySelectorAll('.stop-marker').forEach(g => {
      const texts = [...g.querySelectorAll('text')];
      if (!texts.length) return;
      const wrapper = el('g', {class:'label-placement'}, g);
      texts.forEach(t => wrapper.appendChild(t));
      if (g.hasAttribute('data-pinned-label')) pinned.push(wrapper);
      labels.push(wrapper);
    });
    labels.push(...[...svg.querySelectorAll('#points-layer .marker-label, .road-label')].filter(el => !pinned.includes(el)));
    const rect = node => { const r=node.getBoundingClientRect(); return {l:r.left,t:r.top,r:r.right,b:r.bottom}; };
    const view=rect(viewport);
    const blocked = [...pinned, ...svg.querySelectorAll('.stop-core, .special-core, .road-stat-core')].map(node => {
      const box = rect(node);
      const pad = 3 * scale;
      return {l:box.l-pad, t:box.t-pad, r:box.r+pad, b:box.b+pad};
    });
    const matrix = svg.getScreenCTM();
    cycleDots.forEach(([x,y]) => {
      const p=new DOMPoint(x,y).matrixTransform(matrix), pad=6*scale;
      blocked.push({l:p.x-pad,t:p.y-pad,r:p.x+pad,b:p.y+pad});
    });
    const collides=(a,b)=>a.l<b.r+2*scale && a.r>b.l-2*scale && a.t<b.b+2*scale && a.b>b.t-2*scale;
    for (const item of labels) {
      const b=rect(item); if(!b.r || b.r===b.l) continue;
      if (pinned.includes(item)) continue;
      let chosen=null;
      for(let radius=0;radius<=20 && !chosen;radius+=5) {
        const count=radius===0?1:24;
        for(let k=0;k<count;k++){
          const angle=k*2*Math.PI/count;
          const dx=radius*Math.cos(angle)*scale,dy=radius*Math.sin(angle)*scale;
          const box={l:b.l+dx,r:b.r+dx,t:b.t+dy,b:b.b+dy};
          const visible=box.l>=view.l+4 && box.r<=view.r-4 && box.t>=view.t+4 && box.b<=view.b-4;
          if(visible && !blocked.some(other=>collides(box,other))) {chosen={dx,dy,box};break;}
        }
      }
      if(chosen){
        const dx=chosen.dx/scale, dy=chosen.dy/scale;
        if(item.classList.contains('label-placement')) {
          item.querySelectorAll('text').forEach(t => { t.setAttribute('x',Number(t.getAttribute('x')||0)+dx); t.setAttribute('y',Number(t.getAttribute('y')||0)+dy); });
        } else if(item.matches('text')) {
          item.setAttribute('x',Number(item.getAttribute('x')||0)+dx);
          item.setAttribute('y',Number(item.getAttribute('y')||0)+dy);
        } else {
          const before=item.getAttribute('transform')||'';
          item.setAttribute('transform',before+' translate('+dx+' '+dy+')');
        }
        blocked.push(chosen.box);
      }
      else blocked.push(b);
    }
  }

  renderWater();
  renderRoads();
  const cycleDots = renderCycle();
  renderBus();
  renderSpecialPoints();

  const introDialog = $('#intro-video-dialog');
  const introButton = $('#intro-video-button');
  const introVideo = $('#intro-video');
  introButton.addEventListener('click', () => introDialog.showModal());
  $('#intro-video-close').addEventListener('click', () => introDialog.close());
  introDialog.addEventListener('click', event => {
    if (event.target === introDialog) introDialog.close();
  });
  introDialog.addEventListener('close', () => {
    introVideo.pause();
    introButton.focus({preventScroll:true});
  });

  document.querySelectorAll('[data-layer]').forEach(input => {
    input.addEventListener('change', () => {
      $(`#${input.dataset.layer}-layer`).classList.toggle('is-hidden', !input.checked);
      if (input.dataset.layer === 'roads') $('#road-stats-layer').classList.toggle('is-hidden', !input.checked);
      if (input.dataset.layer === 'bus') {
        $('#bus-dots-layer').classList.toggle('is-hidden', !input.checked);
        $('#map-overlay').classList.toggle('map-bus-off', !input.checked);
      }
      closePopup();
    });
  });

  viewport.addEventListener('wheel', event => {
    if (event.target.closest('.popup')) return;
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 300 : 1);
    zoomAt(Math.exp(-Math.max(-180, Math.min(pixels, 180)) * .0016), event.clientX, event.clientY);
  }, {passive:false});

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.pointerType === 'touch' ||
        event.target.closest('.interactive-marker, .popup')) return;
    dragPointer = event.pointerId;
    dragging = true;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(event.pointerId);
    pointerStart = {x:event.clientX, y:event.clientY};
    viewStart = {x:state.x, y:state.y};
  });
  viewport.addEventListener('pointermove', event => {
    if (!dragging || event.pointerId !== dragPointer) return;
    state.x = viewStart.x + event.clientX - pointerStart.x;
    state.y = viewStart.y + event.clientY - pointerStart.y;
    applyTransform();
    closePopup();
  });
  function stopDrag(event) {
    if (event.pointerId !== dragPointer) return;
    dragging = false;
    dragPointer = null;
    viewport.classList.remove('is-dragging');
  }
  viewport.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);
  viewport.addEventListener('lostpointercapture', stopDrag);

  // Le pincement transforme la carte autour du centre des deux doigts.
  let touchGesture = null;
  let touchMoved = false;
  function resetTouchGesture(touches) {
    if (!touches.length) { touchGesture = null; return; }
    const rect = viewport.getBoundingClientRect();
    const first = touches[0];
    const second = touches.length > 1 ? touches[1] : null;
    const centerX = ((first.clientX + (second ? second.clientX : first.clientX)) / 2) - rect.left;
    const centerY = ((first.clientY + (second ? second.clientY : first.clientY)) / 2) - rect.top;
    touchGesture = {
      count: second ? 2 : 1,
      centerX, centerY,
      distance: second ? Math.hypot(second.clientX-first.clientX, second.clientY-first.clientY) : 0,
      scale: state.scale, x: state.x, y: state.y
    };
  }
  viewport.addEventListener('touchstart', event => {
    if (event.target.closest('.popup')) return;
    if (event.touches.length === 1) touchMoved = false;
    resetTouchGesture(event.touches);
  }, {passive:true});
  viewport.addEventListener('touchmove', event => {
    if (!touchGesture || event.target.closest('.popup') || !event.touches.length) return;
    if ((event.touches.length > 1 ? 2 : 1) !== touchGesture.count) {
      resetTouchGesture(event.touches);
      return;
    }
    const rect = viewport.getBoundingClientRect();
    const first = event.touches[0], second = event.touches.length > 1 ? event.touches[1] : null;
    const centerX = (first.clientX + (second ? second.clientX : first.clientX))/2 - rect.left;
    const centerY = (first.clientY + (second ? second.clientY : first.clientY))/2 - rect.top;
    const distance = second ? Math.hypot(second.clientX-first.clientX, second.clientY-first.clientY) : 0;
    const factor = second && touchGesture.distance ? distance/touchGesture.distance : 1;
    const nextScale = boundScale(touchGesture.scale * factor);
    const worldX = (touchGesture.centerX-touchGesture.x)/touchGesture.scale;
    const worldY = (touchGesture.centerY-touchGesture.y)/touchGesture.scale;
    if (Math.abs(centerX-touchGesture.centerX)>3 || Math.abs(centerY-touchGesture.centerY)>3 || Math.abs(factor-1)>.02) touchMoved = true;
    if (!touchMoved) return;
    event.preventDefault();
    state.scale = nextScale;
    state.x = centerX-worldX*nextScale;
    state.y = centerY-worldY*nextScale;
    applyTransform();
    closePopup();
  }, {passive:false});
  viewport.addEventListener('touchend', event => {
    if (touchGesture) resetTouchGesture(event.touches);
  }, {passive:true});
  viewport.addEventListener('touchcancel', () => { touchGesture = null; }, {passive:true});
  viewport.addEventListener('click', event => {
    if (touchMoved) { event.stopImmediatePropagation(); event.preventDefault(); touchMoved = false; }
  }, true);

  viewport.addEventListener('keydown', event => {
    if (event.target.closest('.popup')) return;
    const step = event.shiftKey ? 90 : 35;
    if (event.key === 'ArrowLeft') state.x += step;
    else if (event.key === 'ArrowRight') state.x -= step;
    else if (event.key === 'ArrowUp') state.y += step;
    else if (event.key === 'ArrowDown') state.y -= step;
    else if (event.key === '+' || event.key === '=') zoomAt(1.15, viewport.getBoundingClientRect().left + viewport.clientWidth/2, viewport.getBoundingClientRect().top + viewport.clientHeight/2);
    else if (event.key === '-') zoomAt(.87, viewport.getBoundingClientRect().left + viewport.clientWidth/2, viewport.getBoundingClientRect().top + viewport.clientHeight/2);
    else return;
    event.preventDefault();
    applyTransform();
    closePopup();
  });

  $('#zoom-in').addEventListener('click', () => zoomAt(1.18, viewport.getBoundingClientRect().left + viewport.clientWidth/2, viewport.getBoundingClientRect().top + viewport.clientHeight/2));
  $('#zoom-out').addEventListener('click', () => zoomAt(.84, viewport.getBoundingClientRect().left + viewport.clientWidth/2, viewport.getBoundingClientRect().top + viewport.clientHeight/2));
  $('#reset-view').addEventListener('click', fitView);
  popupClose.addEventListener('click', () => closePopup(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !introDialog.open && !popup.hidden) {
      event.preventDefault();
      closePopup(true);
    }
  });
  viewport.addEventListener('click', event => {
    if (!event.target.closest('.interactive-marker, .popup')) closePopup();
  });

  panelToggle.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    panelToggle.setAttribute('aria-expanded', String(open));
  });

  let viewportWidth = 0;
  let viewportHeight = 0;
  new ResizeObserver(() => {
    const {clientWidth:width, clientHeight:height} = viewport;
    if (width === viewportWidth && height === viewportHeight) return;
    if (viewportWidth && viewportHeight) {
      state.x += (width - viewportWidth) / 2;
      state.y += (height - viewportHeight) / 2;
      applyTransform();
      requestAnimationFrame(positionPopup);
    } else {
      fitView();
    }
    viewportWidth = width;
    viewportHeight = height;
  }).observe(viewport);
  initDemo({
    viewport, scene, svg: document.querySelector('#map-overlay'), panelToggle, closePopup,
    getView: () => ({...state}),
    setView: next => { Object.assign(state, next); applyTransform(); }
  });
  requestAnimationFrame(() => {
    fitView();
    requestAnimationFrame(() => arrangeMapLabels(cycleDots));
  });
})();
