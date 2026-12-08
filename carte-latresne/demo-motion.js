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
  const traffic = make('g', {class:'demo-traffic','aria-hidden':'true'}, svg);
  let cars = [], frame = 0, last = null, seconds = 0;
  const road = key => svg.querySelector('.road-line.road-' + key);
  function paint() {
    for (const {node, path, length, offset, reverse, speed} of cars) {
      const travel = ((offset + seconds * speed / length) % 1) * length;
      const at = reverse ? length - travel : travel;
      const p = path.getPointAtLength(at);
      const a = path.getPointAtLength(Math.max(0,at-4)), b = path.getPointAtLength(Math.min(length,at+4));
      const angle = Math.atan2(b.y-a.y,b.x-a.x) * 180/Math.PI + (reverse ? 180 : 0);
      const radians = angle * Math.PI/180;
      node.setAttribute('transform','translate('+(p.x-4*Math.sin(radians))+' '+(p.y+4*Math.cos(radians))+') rotate('+angle+')');
    }
  }
  function tick(now) {
    if (last !== null) seconds += Math.min(60, now-last)/1000;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function pause() { cancelAnimationFrame(frame); frame = 0; last = null; }
  function play() { if (cars.length && !frame && !ease.matches) frame = requestAnimationFrame(tick); }
  function clear() { pause(); cars = []; tracks.replaceChildren(); traffic.replaceChildren(); }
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
        const node = make('g',{class:'demo-car demo-car-'+key},traffic);
        make('path',{d:'M -16 -7 h 31 l 3 3 v 8 l -3 3 h -31 l -3 -3 v -8 z',class:'demo-car-body'},node);
        make('path',{d:'M 4 -5 h 6 l 2 3 v 4 l -2 3 H 4 z M -11 -5 h 4 v 10 h -4 z',class:'demo-car-glass'},node);
        // The nose ends at x=18; the rounded 1.5px lights stay inside its dark edge.
        make('path',{d:'M 13 -4 h 3 m -3 8 h 3',class:'demo-car-light'},node);
        cars.push({node,path,length,offset:(.22+j*.29+i*.11)%1,reverse:j===1,speed:83+j*9});
      }
    }
    paint();
  }
  return {show, play, pause, clear, road};
}
