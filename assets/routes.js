/* Homepage hero: a dotted world map with dangerous-goods shipments leaving LAX, one route at a time.
   Uses the same map data as the client portal (/portal/map-data.js). Illustration only. */
(function () {
  var root = document.getElementById('heroMap');
  if (!root || !window.HP_MAP) return;
  var NS = 'http://www.w3.org/2000/svg';
  var M = window.HP_MAP, AP = {};
  M.airports.forEach(function (a) { AP[a[0]] = { code: a[0], city: a[1], lat: a[3], lon: a[4] }; });
  var px = function (lon) { return (lon + 180) * 2; }, py = function (lat) { return (84 - lat) * 2; };

  /* Each stop: destination, what is in the box, and the paperwork that goes with it. */
  var TRIPS = [
    ['SIN', 'Lithium ion batteries', 'UN3481', 'Air'],
    ['FRA', 'Flammable liquids', 'UN1993', 'Air'],
    ['NRT', 'Dry ice shipment', 'UN1845', 'Air'],
    ['MEX', 'Aerosols', 'UN1950', 'Ground'],
    ['DXB', 'Lithium metal batteries', 'UN3090', 'Air'],
    ['SYD', 'Biological substance, Cat. B', 'UN3373', 'Air'],
    ['LHR', 'Corrosive liquid', 'UN1760', 'Air'],
    ['HKG', 'Paint and coatings', 'UN1263', 'Air'],
    ['GRU', 'Compressed gas', 'UN1956', 'Air']
  ].filter(function (t) { return AP[t[0]]; });
  var from = AP.LAX;

  /* View centred on Los Angeles so the Pacific and the Atlantic routes both fit. */
  var cx = px(from.lon), W = 640, H = 280, vx = cx - W / 2 + 20, vy = py(86);
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', vx + ' ' + vy + ' ' + W + ' ' + H);
  svg.setAttribute('class', 'hm-svg'); svg.setAttribute('aria-hidden', 'true');
  var d = [];
  M.mask.forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (row.charAt(c) === '1') d.push('M' + ((c + .5) * 3).toFixed(1) + ' ' + (r * 3) + 'h0'); });
  var land = document.createElementNS(NS, 'path'); land.setAttribute('d', d.join('')); land.setAttribute('id', 'hmLand'); land.setAttribute('class', 'hm-land');
  var defs = document.createElementNS(NS, 'defs'); defs.appendChild(land); svg.appendChild(defs);
  [-720, 0, 720].forEach(function (x) { var u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#hmLand'); u.setAttribute('x', x); svg.appendChild(u); });
  var routesG = document.createElementNS(NS, 'g'); svg.appendChild(routesG);
  var x0 = px(from.lon), y0 = py(from.lat);
  var home = document.createElementNS(NS, 'g'); home.setAttribute('class', 'hm-home');
  home.innerHTML = '<circle class="hm-ping" cx="' + x0 + '" cy="' + y0 + '" r="4"/><circle class="hm-pin" cx="' + x0 + '" cy="' + y0 + '" r="3.6"/>';
  svg.appendChild(home);
  root.querySelector('.hm-map').appendChild(svg);
  var lab = document.createElement('span'); lab.className = 'hm-lax'; lab.textContent = 'LAX';
  lab.style.left = ((x0 - vx) / W * 100) + '%'; lab.style.top = ((y0 - vy) / H * 100) + '%';
  root.querySelector('.hm-map').appendChild(lab);

  function arc(b) {
    var x1 = x0, y1 = y0, x2 = px(b.lon), y2 = py(b.lat), dx = x2 - x1;
    if (dx > 360) x2 -= 720; else if (dx < -360) x2 += 720;
    var len = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), lift = Math.min(len * .3, 70);
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - lift;
    return { d: 'M' + x1 + ' ' + y1 + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1), x2: x2, y2: y2 };
  }
  var el = function (tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var line = root.querySelector('.hm-now'), stepEls = root.querySelectorAll('.hm-steps li');

  function drawRoute(t, animate) {
    var b = AP[t[0]], a = arc(b);
    var g = el('g', { 'class': 'hm-route' });
    var p = el('path', { d: a.d, 'class': 'hm-arc' }); g.appendChild(p);
    var end = el('circle', { cx: a.x2, cy: a.y2, r: 2.6, 'class': 'hm-end' }); g.appendChild(end);
    routesG.appendChild(g);
    if (!animate) { g.classList.add('done'); return g; }
    var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    var dot = el('circle', { r: 3, 'class': 'hm-dot' }); g.appendChild(dot);
    var t0 = null, dur = 1700;
    (function step(ts) {
      if (t0 == null) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      p.style.strokeDashoffset = L * (1 - e); var q = p.getPointAtLength(L * e); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
      if (k < 1) requestAnimationFrame(step); else { dot.remove(); g.classList.add('done'); }
    })(performance.now());
    return g;
  }
  /* Departures-board tiles: UN number and route flip letter by letter, like an airport board.
     Adapted from React Bits SplitFlapText (github.com/DavidHDev/react-bits). */
  var txt = line.querySelector('.hm-txt'), boards = line.querySelectorAll('.sf');
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', FD = 55;
  function tile() {
    var t = document.createElement('span'); t.className = 'sf-t';
    t.innerHTML = '<span class="sf-h top"><i> </i></span><span class="sf-h bot"><i> </i></span>';
    t._c = ' '; return t;
  }
  function flip(t, c) {
    var old = t._c; if (old === c) return; t._c = c;
    var top = t.querySelector('.top:not(.flip-top) i'), bot = t.querySelector('.bot:not(.flip-bot) i');
    clearTimeout(t._k); Array.prototype.forEach.call(t.querySelectorAll('.flip-top,.flip-bot'), function (x) { x.remove(); });
    if (reduce) { top.textContent = bot.textContent = c; return; }
    var ft = document.createElement('span'); ft.className = 'sf-h top flip-top'; ft.innerHTML = '<i></i>'; ft.firstChild.textContent = old;
    var fb = document.createElement('span'); fb.className = 'sf-h bot flip-bot'; fb.innerHTML = '<i></i>'; fb.firstChild.textContent = c;
    top.textContent = c; t.appendChild(ft); t.appendChild(fb);
    t._k = setTimeout(function () { bot.textContent = c; ft.remove(); fb.remove(); }, FD * 2);
  }
  function board(elm, text, hiFrom) {
    var n = +elm.dataset.len; text = text.toUpperCase().slice(0, n); while (text.length < n) text += ' ';
    if (!elm.children.length) for (var k = 0; k < n; k++) elm.appendChild(tile());
    Array.prototype.forEach.call(elm.children, function (t, i) {
      t.classList.toggle('hi', hiFrom != null && i >= hiFrom);
      clearTimeout(t._s);
      if (reduce) { flip(t, text[i]); return; }
      var spins = text[i] === ' ' ? 0 : 2 + Math.floor(Math.random() * 4);
      t._s = setTimeout(function tick() {
        if (spins-- > 0) { flip(t, CH[Math.floor(Math.random() * CH.length)]); t._s = setTimeout(tick, FD * 2 + 10); }
        else flip(t, text[i]);
      }, i * 45);
    });
  }
  function caption(t) {
    var b = AP[t[0]];
    board(boards[0], t[2], 2); board(boards[1], 'LAX→' + b.code);
    txt.innerHTML = '<b></b><span></span>';
    txt.firstChild.textContent = t[1]; txt.lastChild.textContent = t[3] + ' · Los Angeles to ' + b.city;
    txt.classList.remove('in'); void txt.offsetWidth; txt.classList.add('in');
  }
  function stepsTo(n) { stepEls.forEach(function (li, i) { li.classList.toggle('on', i < n); }); }

  if (reduce) { TRIPS.forEach(function (t) { drawRoute(t, false); }); caption(TRIPS[0]); stepsTo(4); return; }

  /* One pass through the trips, then it rests on the last one: the headline should not compete with a map that never stops.
     Hovering or focusing the map pauses it. */
  var i = 0, live = [], timer = null, running = false, stepT = [], finished = false, held = false;
  function next() {
    if (i >= TRIPS.length) { finished = true; running = false; stepsTo(4); return; }
    var t = TRIPS[i++];
    /* Bars clear, then light up one after another, each a short beat after the last. */
    caption(t); stepsTo(0); stepT.forEach(clearTimeout);
    stepT = [1, 2, 3, 4].map(function (n) { return setTimeout(function () { stepsTo(n); }, 250 + 520 * n); });
    var g = drawRoute(t, true); live.push(g);
    if (live.length > 4) { var old = live.shift(); old.classList.add('gone'); setTimeout(function () { old.remove(); }, 800); }
    live.forEach(function (x, k) { x.style.opacity = String(.35 + .65 * (k + 1) / live.length); });
    timer = setTimeout(next, 3800);
  }
  function start() { if (running || finished || held) return; running = true; next(); }
  function stop() { running = false; clearTimeout(timer); stepT.forEach(clearTimeout); }
  /* Only animate while the map is on screen and the tab is visible. */
  var onScreen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; if (onScreen && !document.hidden) start(); else stop(); }).observe(root);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (onScreen) start(); });
  var card = root.closest('.hero-card') || root;
  function hold() { held = true; if (running) { stop(); stepsTo(4); } }
  function release() { held = false; if (onScreen && !document.hidden) start(); }
  card.addEventListener('mouseenter', hold); card.addEventListener('mouseleave', release);
  card.addEventListener('focusin', hold); card.addEventListener('focusout', release);
  start();
})();
