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

  // Coordonnées et dessertes issues des données officielles Nouvelle-Aquitaine
  // Mobilités. L'aire de covoiturage est représentée plus bas par ses deux
  // points de diagnostic et de solution, sans doublon d'arrêt blanc.
  const busStops = [
    {name:"Croix d’Ardit", lat:44.805107, lon:-0.498141, lines:['474'], labelDx:18, labelY:-13},
    {name:'La Seleyre', x:871, y:322, lines:['481'], labelDx:18, labelY:-13},
    {name:'Chemin de Coulon', x:890, y:420, lines:['481'], labelDx:18, labelY:-13},
    {name:'Les Carrières', x:918, y:591, lines:['481'], labelDx:18, labelY:-13},
    {name:'Rond-point du 5 Décembre', x:980, y:772, lines:['481'], labelDx:18, labelY:-13, labelAnchor:'start'},
    {name:"Chemin du Port de l’Homme", x:858, y:798, lines:['481'], labelDx:18, labelY:-13, labelAnchor:'start'},
    // Ces trois arrêts sont calés visuellement sur les repères du fond fourni.
    {name:'Aérocampus', x:1028, y:888, lines:['481'], labelDx:20, labelY:5},
    {name:'Arcins', x:640, y:380, lines:[], labelDx:18, labelY:-13},
    {name:'Collège Camille Claudel', x:1097, y:765, lines:[], school:true, labelDx:18, labelY:-13}
  ];

  // Arrêts TBM visibles dans le cadrage de Bouliac. Ils sont distingués des
  // cars régionaux et ne sont volontairement pas interactifs.
  const tbmStops = [
    {name:'Le Marais', lat:44.81297, lon:-0.50703, lines:['S5'], labelDx:18, labelY:20}
  ];

  const specialLocations = [
    {name:'Aire de covoiturage', x:1007, y:983, labelDx:-26, labelY:5, labelAnchor:'end'},
    {name:"Rond-point du chemin d’Arcins", x:653, y:405, labelDx:-26, labelY:5, labelAnchor:'end'},
    {name:'Rond-point de la Seleyre', x:852, y:224, labelDx:-26, labelY:5, labelAnchor:'end'}
  ];

  const roadStatsPoints = [
    {key:'d113', name:'D113', x:785, y:725},
    {key:'d10', name:'D10', x:922, y:620},
    {key:'d240', name:'D240', x:1210, y:965}
  ];

  const singlePoints = [
    {
      name:'Rond-point Marie Blachère',
      x:806,
      y:806,
      className:'issue-core',
      labelX:-24,
      labelY:5,
      labelAnchor:'end',
      kicker:'Problématique / diagnostic',
      body:'<p><strong>Timelapse</strong></p><p>Emplacement réservé. La vidéo sera intégrée dès sa réception.</p>'
    },
    {
      name:'Mairie',
      x:998,
      y:833,
      className:'quote-core',
      labelX:18,
      labelY:5,
      labelAnchor:'start',
      kicker:'Porteur de parole',
      body:'<p><strong>Statistiques du porteur de parole</strong></p><p>Données à intégrer : participation, thèmes exprimés et principaux verbatims.</p>'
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
  const panel = $('#panel');
  const panelToggle = $('#panel-toggle');
  let state = { scale: 1, x: 0, y: 0 };
  let dragging = false;
  let pointerStart = null;
  let viewStart = null;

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

    const sourceComptage = '<p><a href="https://docs.google.com/document/d/1mKi_tQ0IGwCIGhgpXHdRAqSZUUNJEs37YHNZQm_r36A/edit?tab=t.kuy39nxvto6j" target="_blank" rel="noopener noreferrer">Source : Retour terrain Latresne, onglet Comptage</a></p>';
    function countChart(title, rows, unit) {
      const max = Math.max(...rows.map(row => row[1]));
      return `<section class="accident-chart"><h3>${title}</h3><div class="chart-bars">${rows.map(([label,n]) => `<div class="count-row"><span>${label}</span><span class="chart-track"><span class="chart-bar" style="width:${n/max*100}%"></span></span><strong>${String(n).replace('.',',')}${unit}</strong></div>`).join('')}</div></section>`;
    }
    const roadData = {
      d113: '<p>Répartition des véhicules comptés entre Marie Blachère et l’aire de covoiturage : 1 013 véhicules dans les deux sens sur 30 minutes de comptage, entre 17 h 16 et 17 h 55.</p>' +
        countChart('Part des flux observés par direction', [['Vers l’aire de covoiturage',61.7], ['Vers Marie Blachère',38.3]], ' %') +
        '<p>Au rond-point de la ZI des Augustins, sur un autre créneau de 30 minutes, le sens Bordeaux → Latresne représente 58,6 % des 1 104 passages comptés.</p>' + sourceComptage,
      d10: '<p>Répartition des flux à l’aire de covoiturage de 17 h 30 à 18 h 30 : 727 véhicules dans les deux sens.</p>' +
        countChart('Part des flux observés par direction', [['Vers Camblanes-et-Meynac',63.8], ['Depuis Camblanes-et-Meynac',36.2]], ' %') +
        '<p>Sur le créneau distinct de 18 h à 18 h 30, les 468 passages se répartissent à 53,8 % vers Latresne et 46,2 % en sortie de Latresne.</p>' + sourceComptage,
      d240: '<p>Route de Cénac : moyenne observée par minute sur deux créneaux distincts de cinq minutes.</p>' +
        countChart('Cadence moyenne observée', [['Entrées · 8 h 40–8 h 45',12], ['Sorties · 8 h 46–8 h 51',4.8]], ' /min') +
        '<p>Ces deux sens ont été observés à des horaires différents : ils ne constituent pas une répartition simultanée du trafic. Entre 8 h 21 et 8 h 51, la moyenne des deux sens réunis était de 10,9 véhicules par minute.</p>' + sourceComptage
    };
    roadStatsPoints.forEach(item => {
      const {x,y} = item;
      const g = markerGroup(layer, x, y, `Statistiques ${item.name}`, () => openPopup({
        kicker:'Données de mobilité',
        title:item.name,
        body:roadData[item.key]
      }, g), 'road-stat-marker');
      el('circle', {cx:0, cy:0, r:22, class:'hit'}, g);
      el('circle', {cx:0, cy:0, r:18, class:'focus-ring'}, g);
      el('circle', {cx:0, cy:0, r:15, class:'road-stat-halo'}, g);
      el('circle', {cx:0, cy:0, r:11, class:`road-stat-core road-stat-${item.key}`}, g);
      const icon = el('text', {x:0, y:5, class:'road-stat-icon', 'text-anchor':'middle', 'aria-hidden':'true'}, g);
      icon.textContent = 'i';
    });

  }

  function renderDirectionArrows(layer) {
    // Deux sens sur chaque branche des axes colorés, jamais sur les voies du fond.
    const arms = [
      {place:'Chemin d’Arcins', x:627,y:357,angle:62,road:'D113',
       forward:'D113, Bordeaux vers Latresne : 647 véhicules en 30 minutes au rond-point de la ZI des Augustins / chemin d’Arcins.',
       reverse:'D113, Latresne vers Bordeaux : 457 véhicules en 30 minutes au rond-point de la ZI des Augustins / chemin d’Arcins.'},
      {place:'Chemin d’Arcins', x:680,y:468,angle:66,road:'D113',
       forward:'D113, Bordeaux vers Latresne : 647 véhicules en 30 minutes au rond-point de la ZI des Augustins / chemin d’Arcins.',
       reverse:'D113, Latresne vers Bordeaux : 457 véhicules en 30 minutes au rond-point de la ZI des Augustins / chemin d’Arcins.'},
      {place:'Marie Blachère', x:861,y:870,angle:45,road:'D113',
       forward:'Marie Blachère vers l’aire de covoiturage : 625 véhicules en 30 minutes de comptage, entre 17 h 16 et 17 h 55.',
       reverse:'Aire de covoiturage vers Marie Blachère : 388 véhicules en 30 minutes de comptage, entre 17 h 16 et 17 h 55.'},
      {place:'La Seleyre',x:845,y:166,angle:81,road:'D10'},
      {place:'La Seleyre',x:875,y:350,angle:81,road:'D10'},
      {place:'Aire de covoiturage',x:1017,y:920,angle:96,road:'D10',
       forward:'Au niveau de l’aire de covoiturage, le comptage sur la D10 indique 216 sorties de Latresne entre 18 h et 18 h 30 et 464 passages vers Camblanes-et-Meynac entre 17 h 30 et 18 h 30.',
       reverse:'Au niveau de l’aire de covoiturage, le comptage sur la D10 indique 252 passages vers Latresne entre 18 h et 18 h 30 et 263 sorties de Camblanes entre 17 h 30 et 18 h 30.'},
      {place:'Aire de covoiturage',x:1068,y:1071,angle:62,road:'D10',
       forward:'Vers Camblanes-et-Meynac : 464 de 17 h 30 à 18 h 30. Sorties de Latresne : 216 de 18 h à 18 h 30.',
       reverse:'Depuis Camblanes : 263 de 17 h 30 à 18 h 30. Vers Latresne : 252 de 18 h à 18 h 30.'},
      {place:'Route de Cénac — Aérocampus',x:1070,y:914,angle:19,road:'D240',
       forward:'En direction de Cénac : 24 voitures sorties de Latresne entre 8 h 46 et 8 h 51. Sur les deux sens réunis : 326 voitures de 8 h 21 à 8 h 51.',
       reverse:'En direction de Latresne : 60 voitures entrées dans Latresne entre 8 h 40 et 8 h 45. Sur les deux sens réunis : 326 voitures de 8 h 21 à 8 h 51.'}
    ];
    arms.forEach(arm => [-1,1].forEach((direction,i) => {
      const theta=arm.angle*Math.PI/180, offset=i ? 5.5 : -5.5;
      const x=arm.x-Math.sin(theta)*offset, y=arm.y+Math.cos(theta)*offset;
      const value=direction===1 ? arm.forward : arm.reverse;
      const label=`Comptage ${arm.road} — ${arm.place}, vers le ${direction===1 ? 'sud-est' : 'nord-ouest'}`;
      const g=markerGroup(layer,x,y,label,()=>openPopup({kicker:'Comptage directionnel',title:label,body:value ? `<p>${value}</p><p>Source : Retour terrain Latresne, onglet Comptage.</p>` : '<p>Comptage pour ce sens à renseigner.</p>'},g),'direction-marker');
      // Dessiner les coordonnées tournées directement : le style des marqueurs
      // désactive les transformations CSS des descendants.
      const a=theta+(direction===-1?Math.PI:0), c=Math.cos(a), sn=Math.sin(a);
      const coords=[[-9,-4],[1,-4],[1,-8],[10,0],[1,8],[1,4],[-9,4]]
        .map(([px,py])=>[(px*c-py*sn)*.7,(px*sn+py*c)*.7]);
      el('path',{d:coords.map(([px,py],j)=>`${j?'L':'M'} ${px} ${py}`).join(' ')+' Z',class:'direction-arrow'},g);
    }));
  }

  function renderBus() {
    const layer = $('#bus-layer');
    busStops.forEach(stop => {
      const [x,y] = Number.isFinite(stop.x) ? [stop.x, stop.y] : project(stop.lat, stop.lon);
      const g = stop.school ? markerGroup(layer, x, y, stop.name, () => openPopup({kicker:'Verbatims', title:stop.name, body:'<p>Les verbatims du collège seront ajoutés ici.</p><p><em>Sujet à développer avec le groupe scolarité.</em></p>'}, g)) : el('g', {class:'stop-marker', transform:`translate(${x} ${y})`, 'aria-label':`Arrêt de car ${stop.name}, lignes ${stop.lines.join(', ')}`}, layer);
      const title = el('title', {}, g);
      title.textContent = stop.lines.length ? `${stop.name} — ${stop.lines.join(' · ')}` : stop.name;
      if (stop.school) { el('circle', {cx:0,cy:0,r:18,class:'hit'}, g); el('circle', {cx:0,cy:0,r:13,class:'focus-ring'}, g); el('circle', {cx:0,cy:0,r:9,class:'special-core quote-core'}, g); }
      else el('circle', {cx:0,cy:0,r:7.5,class:'stop-core'}, g);
      const labelX = stop.labelDx ?? 13;
      const labelY = stop.labelY ?? -9;
      const labelAnchor = stop.labelAnchor || 'start';
      const nameLabel = el('text', {x:labelX, y:labelY, class:'stop-name-label', 'text-anchor':labelAnchor}, g);
      nameLabel.textContent = stop.name;
      if (stop.lines.length) {
        const lineLabel = el('text', {x:labelX, y:labelY + 17, class:'stop-lines-label', 'text-anchor':labelAnchor}, g);
        lineLabel.textContent = stop.lines.join(' · ');
      }
    });

    tbmStops.forEach(stop => {
      const [x,y] = Number.isFinite(stop.x) ? [stop.x, stop.y] : project(stop.lat, stop.lon);
      const g = el('g', {class:'stop-marker tbm-stop-marker', transform:`translate(${x} ${y})`, 'aria-label':`Arrêt TBM ${stop.name}, ligne ${stop.lines.join(', ')}`}, layer);
      const title = el('title', {}, g);
      title.textContent = `${stop.name} — TBM ${stop.lines.join(' · ')}`;
      el('circle', {cx:0, cy:0, r:8, class:'stop-core tbm'}, g);
      const labelX = stop.labelDx ?? 14;
      const labelY = stop.labelY ?? -9;
      const labelAnchor = stop.labelAnchor || 'start';
      const nameLabel = el('text', {x:labelX, y:labelY, class:'stop-name-label tbm-label', 'text-anchor':labelAnchor}, g);
      nameLabel.textContent = stop.name;
      const lineLabel = el('text', {x:labelX, y:labelY + 17, class:'stop-lines-label tbm-lines-label', 'text-anchor':labelAnchor}, g);
      lineLabel.textContent = `TBM · ${stop.lines.join(' · ')}`;
    });
  }

  function renderSpecialPoints() {
    const layer = $('#future-layer');
    specialLocations.forEach(location => {
      const [x,y] = Number.isFinite(location.lat)
        ? project(location.lat, location.lon)
        : [location.x, location.y];
      const points = [
        {x:x-10, type:'solution', className:'solution-core', kicker:'Solution', body:`<p>Point solution pour ${location.name.toLowerCase()}. Les informations détaillées seront ajoutées ensuite.</p>`},
        {x:x+10, type:'diagnostic', className:'issue-core', kicker:'Problématique / diagnostic', body:`<p>Point de diagnostic pour ${location.name.toLowerCase()}. Les informations détaillées seront ajoutées ensuite.</p>`}
      ];
      if (location.name === 'Aire de covoiturage') {
        points[0].body = `<p><a href="https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.0" target="_blank" rel="noopener noreferrer">Découvrir le projet détaillé du pôle de covoiturage</a></p>
          <p>Une entrée en bois, des arceaux et une signalétique rendent l’aire existante plus accueillante et visible.</p>
          <figure class="popup-photo"><img src="./assets/aire-covoiturage-choisie.webp" width="1704" height="860" alt="Illustration de l’entrée du pôle multimodal" loading="eager"><figcaption>Une entrée identifiable pour le pôle multimodal.</figcaption></figure>
          <p>Une liaison cyclable détachée de la départementale est envisagée vers la piste existante au nord, sous réserve d’étude. <em>Sujet à développer avec le groupe cyclabilité.</em></p>
          <figure class="popup-photo"><img src="./assets/liaison-cyclable-projet.webp" width="717" height="480" alt="Illustration d’une voie cyclable" loading="eager"><figcaption>Illustration de la liaison cyclable envisagée.</figcaption></figure>
          <p>Cette vue illustre l’organisation possible du pôle, du stationnement et des cheminements.</p>
          <figure class="popup-photo"><img src="./assets/pole-multimodal-vue-aerienne.webp" width="1351" height="1164" alt="Vue aérienne du projet de pôle multimodal" loading="eager"><figcaption>Vue aérienne du projet de pôle multimodal.</figcaption></figure>`;
        points[1].body = `<p>Vue actuelle de l’aire de covoiturage.</p><figure class="popup-photo"><img src="./assets/aire-diagnostic.webp" alt="Entrée actuelle de l’aire de covoiturage de Latresne" loading="eager"></figure>`;
      } else if (location.name === 'Rond-point du chemin d’Arcins') {
        points[0].body = `<p><a href="https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.15aeipy943ph" target="_blank" rel="noopener noreferrer">Découvrir les options du pôle nord et l’étude foncière</a></p>
          <p>Un pôle nord pourrait être envisagé près du chemin d’Arcins, sur un terrain privé, sous réserve de l’accord du propriétaire et d’études de faisabilité. La Seleyre est une autre option pour ce même pôle.</p>
          <figure class="popup-photo"><img src="./assets/aire-covoiturage-choisie.webp" alt="Illustration de référence du pôle sud et de ses aménagements en bois" loading="eager"><figcaption>Référence visuelle : projet du pôle sud, à adapter au site retenu au nord.</figcaption></figure>
          <p><em>Sujet à développer avec les groupes stationnement et cyclabilité.</em></p>`;
        points[1].body = `<p>Vue du secteur du chemin d’Arcins.</p><figure class="popup-photo"><img src="./assets/arcins-diagnostic.webp" alt="Vue du secteur du chemin d’Arcins" loading="eager"></figure>`;
      } else if (location.name === 'Rond-point de la Seleyre') {
        points[0].body = `<p><a href="https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.15aeipy943ph" target="_blank" rel="noopener noreferrer">Découvrir les options du pôle nord et l’étude foncière</a></p>
          <p>Le parking des commerces à La Seleyre constitue une autre option pour le pôle nord, à étudier avec les propriétaires et commerçants.</p>
          <figure class="popup-photo"><img src="./assets/aire-covoiturage-choisie.webp" alt="Illustration de référence du pôle sud et de ses aménagements en bois" loading="eager"><figcaption>Référence visuelle : projet du pôle sud, à adapter au site retenu au nord.</figcaption></figure>
          <p><em>Sujet à développer avec les groupes stationnement et cyclabilité.</em></p>`;
      }
      points.forEach(point => {
        const label = `${location.name} — ${point.type}`;
        const g = markerGroup(layer, point.x, y, label, () => openPopup({kicker:point.kicker, title:location.name, body:point.body}, g));
        el('circle', {cx:0, cy:0, r:16, class:'hit'}, g);
        el('circle', {cx:0, cy:0, r:12, class:'focus-ring'}, g);
        el('circle', {cx:0, cy:0, r:8, class:`special-core ${point.className}`}, g);
      });
      const title = el('text', {
        x:x + (location.labelDx ?? 24),
        y:y + (location.labelY ?? 5),
        class:'marker-label',
        'text-anchor':location.labelAnchor || 'start'
      }, layer);
      title.textContent = location.name;
    });

    singlePoints.forEach(point => {
      const g = markerGroup(layer, point.x, point.y, point.name, () => openPopup({
        kicker:point.kicker,
        title:point.name,
        body:point.body
      }, g));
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
    const group = el('g', {class:`interactive-marker ${extraClass}`.trim(), transform:`translate(${x} ${y})`, role:'button', tabindex:'0', 'aria-label':label}, parent);
    // Point géométrique indépendant des textes accolés au marqueur : la pointe
    // de la bulle vise ainsi toujours le centre du cercle cliqué.
    el('circle', {cx:0, cy:0, r:.1, class:'popup-anchor', 'aria-hidden':'true'}, group);
    group.addEventListener('click', event => { event.stopPropagation(); handler(); });
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handler(); }
    });
    return group;
  }

  function openPopup(content, anchor) {
    popupKicker.textContent = content.kicker;
    popupTitle.textContent = content.title;
    popupBody.innerHTML = content.body;
    popupBody.scrollTop = 0;
    popup.hidden = false;
    const viewportRect = viewport.getBoundingClientRect();
    const anchorTarget = anchor.querySelector('.popup-anchor') || anchor;
    const anchorRect = anchorTarget.getBoundingClientRect();
    const anchorX = anchorRect.left - viewportRect.left + anchorRect.width / 2;
    const anchorY = anchorRect.top - viewportRect.top + anchorRect.height / 2;
    const margin = 16;
    const maxX = viewportRect.width - popup.offsetWidth - margin;
    const x = Math.max(margin, maxX / 2 + margin / 2);
    const maxY = viewportRect.height - popup.offsetHeight - margin;
    let y = Math.max(margin, maxY / 2 + margin / 2);
    // Éviter, quand l'espace le permet, de masquer le point visé.
    if (anchorX >= x && anchorX <= x + popup.offsetWidth &&
        anchorY >= y && anchorY <= y + popup.offsetHeight) {
      if (anchorY - popup.offsetHeight - 18 >= margin) y = anchorY - popup.offsetHeight - 18;
      else if (anchorY + 18 <= maxY) y = anchorY + 18;
    }
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    let connector = $('#popup-connector');
    if (!connector) {
      connector = document.createElementNS(svgNS, 'svg');
      connector.id = 'popup-connector';
      connector.setAttribute('aria-hidden', 'true');
      viewport.appendChild(connector);
    }
    connector.replaceChildren();
    const startX=Math.max(x+14, Math.min(anchorX,x+popup.offsetWidth-14));
    const startY=anchorY<y ? y : anchorY>y+popup.offsetHeight ? y+popup.offsetHeight : Math.max(y+14,Math.min(anchorY,y+popup.offsetHeight-14));
    const edgeX=anchorY>=y && anchorY<=y+popup.offsetHeight ? (anchorX<x ? x : x+popup.offsetWidth) : startX;
    el('line',{x1:edgeX,y1:startY,x2:anchorX,y2:anchorY,class:'popup-leader'},connector);
    const angle=Math.atan2(anchorY-startY,anchorX-edgeX), size=8;
    const leftX=anchorX-size*Math.cos(angle-.5), leftY=anchorY-size*Math.sin(angle-.5);
    const rightX=anchorX-size*Math.cos(angle+.5), rightY=anchorY-size*Math.sin(angle+.5);
    el('path',{d:`M ${anchorX} ${anchorY} L ${leftX} ${leftY} L ${rightX} ${rightY} Z`,fill:'#f8f7f0'},connector);
    connector.removeAttribute('hidden');
  }

  function closePopup() {
    popup.hidden = true;
    const connector = $('#popup-connector');
    if (connector) {
      connector.replaceChildren();
      connector.setAttribute('hidden', '');
    }
    popup.classList.remove('popup--below');
  }

  function applyTransform() {
    scene.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
  }

  function fitView() {
    const rect = viewport.getBoundingClientRect();
    // Le fond remplit l'écran : le cadrage reste serré sur la commune plutôt
    // que de laisser de grandes bandes vides au-dessus et au-dessous.
    const fitScale = Math.max(rect.width / WIDTH, rect.height / HEIGHT);
    state.scale = fitScale * 1.02;
    state.x = (rect.width - WIDTH * state.scale) / 2;
    state.y = (rect.height - HEIGHT * state.scale) / 2;
    applyTransform();
    closePopup();
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = viewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const nextScale = Math.max(.36, Math.min(state.scale * factor, 3.4));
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
    const scale = Math.abs(svg.getScreenCTM().a);
    if (!scale) return;
    // Ces quatre noms sont volontairement ancrés à gauche, même si celui
    // d'Arcins passe sur la piste, conformément au choix cartographique.
    const fixedNames = new Set(['Aire de covoiturage','Rond-point du chemin d’Arcins','Rond-point de la Seleyre','Rond-point Marie Blachère']);
    const pinned = [...svg.querySelectorAll('#future-layer .marker-label')].filter(el => fixedNames.has(el.textContent));
    const labels = [...pinned];
    svg.querySelectorAll('.stop-marker').forEach(g => {
      const texts = [...g.querySelectorAll('text')];
      if (!texts.length) return;
      const wrapper = el('g', {class:'label-placement'}, g);
      texts.forEach(t => wrapper.appendChild(t));
      labels.push(wrapper);
    });
    labels.push(...[...svg.querySelectorAll('#future-layer .marker-label, .road-label')].filter(el => !pinned.includes(el)));
    const rect = node => { const r=node.getBoundingClientRect(); return {l:r.left,t:r.top,r:r.right,b:r.bottom}; };
    const view=rect(viewport);
    const blocked=[...svg.querySelectorAll('.stop-core,.special-core,.road-stat-core,.direction-arrow')].map(n=>{let b=rect(n);return {l:b.l-3*scale,t:b.t-3*scale,r:b.r+3*scale,b:b.b+3*scale}});
    const matrix = svg.getScreenCTM();
    cycleDots.forEach(([x,y]) => {
      const p=new DOMPoint(x,y).matrixTransform(matrix), pad=6*scale;
      blocked.push({l:p.x-pad,t:p.y-pad,r:p.x+pad,b:p.y+pad});
    });
    const collides=(a,b)=>a.l<b.r+2*scale && a.r>b.l-2*scale && a.t<b.b+2*scale && a.b>b.t-2*scale;
    for (const item of labels) {
      const b=rect(item); if(!b.r || b.r===b.l) continue;
      if (pinned.includes(item)) { blocked.push(b); continue; }
      let chosen=null;
      for(let radius=0;radius<=90 && !chosen;radius+=10) {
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
  const addedCycleDots = [[905,490],[907,502],[909,514],[911,526],[912,538],[914,550],[916,562],[918,574]];
  addedCycleDots.forEach(([x,y]) => el('circle', {cx:x,cy:y,r:3.5,fill:'#78f239',stroke:'#2a6023','stroke-width':1.6,'pointer-events':'none'}, $('#cycle-layer')));
  renderBus();
  renderSpecialPoints();

  const introDialog = $('#intro-video-dialog');
  const introButton = $('#intro-video-button');
  const introVideo = $('#intro-video');
  let introCloseTimer;
  function closeIntro() {
    introVideo.pause();
    introDialog.classList.remove('is-visible');
    clearTimeout(introCloseTimer);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360;
    introCloseTimer = setTimeout(() => {
      introDialog.hidden = true;
      introButton.focus({preventScroll:true});
    }, delay);
  }
  introButton.addEventListener('click', () => {
    clearTimeout(introCloseTimer);
    introDialog.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => introDialog.classList.add('is-visible')));
    $('#intro-video-close').focus({preventScroll:true});
  });
  $('#intro-video-close').addEventListener('click', closeIntro);
  introDialog.addEventListener('click', event => { if (event.target === introDialog) closeIntro(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !introDialog.hidden && !document.fullscreenElement) closeIntro();
  });

  document.querySelectorAll('[data-layer]').forEach(input => {
    input.addEventListener('change', () => {
      $(`#${input.dataset.layer}-layer`).classList.toggle('is-hidden', !input.checked);
      closePopup();
    });
  });

  viewport.addEventListener('wheel', event => {
    if (event.target.closest('.popup')) return;
    event.preventDefault();
    zoomAt(event.deltaY < 0 ? 1.14 : .88, event.clientX, event.clientY);
  }, {passive:false});

  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.target.closest('.interactive-marker') || event.target.closest('.popup')) return;
    dragging = true;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(event.pointerId);
    pointerStart = {x:event.clientX, y:event.clientY};
    viewStart = {x:state.x, y:state.y};
  });
  viewport.addEventListener('pointermove', event => {
    if (!dragging) return;
    state.x = viewStart.x + event.clientX - pointerStart.x;
    state.y = viewStart.y + event.clientY - pointerStart.y;
    applyTransform();
    closePopup();
  });
  viewport.addEventListener('pointerup', () => { dragging = false; viewport.classList.remove('is-dragging'); });
  viewport.addEventListener('pointercancel', () => { dragging = false; viewport.classList.remove('is-dragging'); });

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
    const nextScale = Math.max(.36, Math.min(touchGesture.scale*factor, 3.4));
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
  $('#popup-close').addEventListener('click', closePopup);
  viewport.addEventListener('click', event => { if (!event.target.closest('.interactive-marker') && !event.target.closest('.popup')) closePopup(); });

  panelToggle.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    panelToggle.setAttribute('aria-expanded', String(open));
    setTimeout(fitView, 310);
  });

  window.addEventListener('resize', fitView);
  if (window.innerWidth <= 820) panel.classList.remove('is-open');
  requestAnimationFrame(() => {
    fitView();
    Promise.all([
      document.fonts.ready,
      fetch('./assets/pistes-cyclables.svg').then(r=>r.ok?r.text():'').catch(()=>'')
    ]).then(([,markup]) => {
      const dots=[...markup.matchAll(/M\s*([\d.]+),([\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
      arrangeMapLabels(dots.concat(addedCycleDots));
    });
  });
})();

