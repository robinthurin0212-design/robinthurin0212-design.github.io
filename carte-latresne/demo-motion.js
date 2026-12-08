export function createDemoMotion(svg, ease) {
  const ns = svg.namespaceURI;
  const make = (name, attrs = {}, parent) => {
    const node = document.createElementNS(ns, name);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  };
  const tracks = make('g', {class:'demo-road-emphasis','aria-hidden':'true'});
  svg.insertBefore(tracks, svg.querySelector('#bus-layer'));
  // The cars are painted into one transparent bitmap, never as moving
  // layers inside the SVG. Clear ALL pixels first: no previous frame,
  // rectangular backdrop, CSS transform or SVG filter on a moving car.
  const traffic = document.createElement('canvas');
  traffic.className = 'demo-traffic';
  traffic.setAttribute('aria-hidden', 'true');
  traffic.hidden = true;
  svg.after(traffic);
  const ctx = traffic.getContext('2d', {alpha:true, willReadFrequently:true});
  const body = new Path2D('M -16 -7 h 31 l 3 3 v 8 l -3 3 h -31 l -3 -3 v -8 z');
  const glass = new Path2D('M 4 -5 h 6 l 2 3 v 4 l -2 3 H 4 z M -11 -5 h 4 v 10 h -4 z');
  const lights = new Path2D('M 13 -4 h 3 m -3 8 h 3');
  const colors = {d113:'#f4ae59', d10:'#ffe4a3', d240:'#f5a589'};
  const {width, height} = svg.viewBox.baseVal;
  const density = Math.min(1.5, window.devicePixelRatio || 1);
  let cars = [], frame = 0, last = null, seconds = 0;
  const road = key => svg.querySelector('.road-line.road-' + key);
  function paint() {
    if (!ctx || !cars.length) return;
    if (traffic.hidden) {
      traffic.width = Math.ceil(width * density);
      traffic.height = Math.ceil(height * density);
      traffic.hidden = false;
    }
    ctx.resetTransform();
    ctx.clearRect(0, 0, traffic.width, traffic.height);
    ctx.scale(traffic.width / width, traffic.height / height);
    for (const {key, path, length, offset, reverse, speed} of cars) {
      const travel = ((offset + seconds * speed / length) % 1) * length;
      const at = reverse ? length - travel : travel;
      const p = path.getPointAtLength(at);
      const a = path.getPointAtLength(Math.max(0,at-4)), b = path.getPointAtLength(Math.min(length,at+4));
      const angle = Math.atan2(b.y-a.y,b.x-a.x) + (reverse ? Math.PI : 0);
      ctx.save();
      ctx.translate(p.x - 4*Math.sin(angle), p.y + 4*Math.cos(angle));
      ctx.rotate(angle);
      ctx.fillStyle = colors[key];
      ctx.fill(body);
      ctx.strokeStyle = '#342921';
      ctx.lineWidth = 1.8;
      ctx.stroke(body);
      ctx.fillStyle = '#263c49';
      ctx.fill(glass);
      ctx.strokeStyle = '#785020';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.stroke(lights);
      ctx.restore();
    }
  }
  function tick(now) {
    if (last !== null) seconds += Math.min(60, now-last)/1000;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function pause() { cancelAnimationFrame(frame); frame = 0; last = null; }
  function play() { if (ctx && cars.length && !frame && !ease.matches) frame = requestAnimationFrame(tick); }
  function clear() {
    pause();
    cars = [];
    tracks.replaceChildren();
    if (!traffic.hidden) {
      traffic.hidden = true;
      traffic.width = traffic.height = 1;
    }
  }
  function show(stop) {
    clear(); seconds = 0;
    for (const key of stop.roads || []) {
      const path = road(key);
      if (!path) continue;
      const d = path.getAttribute('d');
      make('path',{d,class:'demo-track-halo'},tracks);
      make('path',{d,class:'demo-track-line demo-track-'+key},tracks);
    }
    for (const [i,key] of (stop.cars || []).entries()) {
      const path = road(key), length = path?.getTotalLength();
      if (!length) continue;
      for (let j=0; j<3; j++) {
        cars.push({key,path,length,offset:(.22+j*.29+i*.11)%1,reverse:j===1,speed:83+j*9});
      }
    }
    paint();
  }
  return {show, play, pause, clear, road};
}
