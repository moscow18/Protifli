(() => {
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 900px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---- contour field ---- */
  const canvas = document.querySelector('.field');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function draw(t = 0) {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    const rows = Math.max(14, Math.round(H / 26));
    for (let i = 0; i < rows; i++) {
      const y0 = (i / rows) * H;
      ctx.beginPath();
      ctx.lineWidth = i % 5 === 0 ? 1 : 0.5;
      ctx.strokeStyle = i % 7 === 0 ? 'rgba(148,29,51,.20)' : 'rgba(22,19,16,.13)';
      for (let x = -10; x <= W + 10; x += 12) {
        const s = x / W, k = y0 / H;
        const y = y0 + Math.sin(5.2 * s + 1.1) * Math.sin(3.4 * k + 0.3) * 26
                     + Math.sin(11.7 * s + 2.4 * k + t * 0.0002) * 7;
        x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  /* ---- scroll phase ---- */
  let raf = 0;
  const STILL = !!window.__STILL__;
  function update() {
    raf = 0;
    if (STILL) return;
    const pinned = !reduce && wide.matches;
    if (!pinned) { stage.style.setProperty('--phase', 0); return; }
    const span = hero.offsetHeight - innerHeight;
    const p = clamp((-hero.getBoundingClientRect().top) / span);
    const name = 1 - smooth(0.05, 0.15, p);
    const statement = smooth(0.12, 0.26, p) * (1 - smooth(0.56, 0.68, p));
    const cue = smooth(0.72, 0.86, p);
    stage.style.setProperty('--phase', p.toFixed(4));
    stage.style.setProperty('--name', name.toFixed(4));
    stage.style.setProperty('--statement', statement.toFixed(4));
    stage.style.setProperty('--cue', cue.toFixed(4));
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  /* ---- pointer parallax on the portrait ---- */
  const portrait = document.querySelector('.portrait');
  const statement = document.querySelector('.statement');
  addEventListener('pointermove', (e) => {
    if (!wide.matches || reduce) return;
    const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
    portrait.style.transform = `translate(${(dx * 32).toFixed(2)}px, ${(dy * 24).toFixed(2)}px) rotate(${(dx * 1.2).toFixed(2)}deg) scale(calc(1 + var(--phase) * .06))`;
    stage.style.setProperty('--sx', (dx * -10).toFixed(2) + 'px');
    stage.style.setProperty('--sy', (dy * -8).toFixed(2) + 'px');
  }, { passive: true });

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });

  /* ---- entrance ---- */
  size();
  const Q = new URLSearchParams(location.search || (location.hash||'').replace(/^#/,'?'));
  const still = Q.has('still') || /still/.test(location.hash||'');
  if (!reduce && !still && !STILL) {
    stage.style.setProperty('--name', 0);
    const t0 = performance.now();
    const tick = (t) => {
      const k = clamp((t - t0) / 900);
      stage.style.setProperty('--name', (k * k * (3 - 2 * k)).toFixed(4));
      draw(t);
      if (k < 1) requestAnimationFrame(tick); else { stage.style.setProperty('--name', 1); update(); }
    };
    requestAnimationFrame(tick);
    setTimeout(() => { if (parseFloat(stage.style.getPropertyValue('--name') || '1') < 1) { stage.style.setProperty('--name', 1); update(); } }, 1500);
  } else { if (!STILL) stage.style.setProperty('--name', 1); update(); draw(); }

  /* ---- deep link for stills: ?phase=0.45 ---- */
  const q = Q;
  if (q.has('scroll')) {
    const el = document.getElementById(q.get('scroll'));
    if (el) { setTimeout(() => { el.scrollIntoView({behavior:'instant',block:'start'}); }, 300); }
  }
  if (q.has('phase')) {
    const p = clamp(parseFloat(q.get('phase')) || 0);
    stage.style.setProperty('--phase', p.toFixed(4));
    stage.style.setProperty('--name', (1 - smooth(0.05, 0.15, p)).toFixed(4));
    stage.style.setProperty('--statement', (smooth(0.12, 0.26, p) * (1 - smooth(0.56, 0.68, p))).toFixed(4));
    stage.style.setProperty('--cue', smooth(0.72, 0.86, p).toFixed(4));
    document.documentElement.setAttribute('data-dbg', 'phase:' + p + ' name:' + stage.style.getPropertyValue('--name') + ' hash:' + location.hash);
  }
})();
