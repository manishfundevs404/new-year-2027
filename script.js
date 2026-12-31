const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Personal name from ?name= (textContent keeps it safe) */
const name = (new URLSearchParams(location.search).get('name') || '').trim().slice(0, 40) || 'Someone Special';
$$('.name, .who').forEach(e => e.textContent = name);

/* Flowers: layered petals drawn as SVG */
$$('.flower').forEach((el, n) => {
  const blush = el.matches('.b, .corner');
  const petal = 'M0 0C-18-14-46-50-36-78C-28-98-8-94 0-86C10-97 32-94 38-74C46-48 18-14 0 0Z';
  let out = `<svg viewBox="-110 -110 220 220" aria-hidden="true"><defs><radialGradient id="g${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="98"><stop offset="0" stop-color="${blush ? '#b9777a' : '#c9b98d'}"/><stop offset=".45" stop-color="${blush ? '#edcbc4' : '#f4ecda'}"/><stop offset="1" stop-color="#fffdf7"/></radialGradient></defs>`;
  [[7, 1, 0], [6, .78, 27], [5, .54, 8]].forEach(([count, size, turn], layer) => {
    for (let i = 0; i < count; i++) {
      const r = turn + i * 360 / count + (i % 3) * 5, s = size * (1 - (i % 2) * .07);
      out += `<g class="petal" style="--r:${r}deg;--s:${s};--d:${layer * .35 + i * .08}s"><path d="${petal}" fill="url(#g${n})" stroke="#b5a17e" stroke-width=".7"/><path d="M0-8Q-6-40-14-68M0-8Q5-42 12-70M0-8V-60" fill="none" stroke="#a8916c" stroke-width=".5" opacity=".35"/></g>`;
    }
  });
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4, d = 3 + Math.sqrt(i) * 3.2;
    out += `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d}" r="2.2" fill="${i % 3 ? '#c29a45' : '#6f5523'}"/>`;
  }
  el.innerHTML = out + '</svg>';
});

/* Music: assets/music.mp3, with a generated tune as backup */
const song = new Audio('assets/music.mp3');
song.loop = true; song.volume = .45;
let ctx, loop, playing = false, useSong = true, step = 0;
function note(freq, at, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + .03);
  g.gain.exponentialRampToValueAtTime(.001, at + 3);
  o.connect(g).connect(ctx.destination);
  o.start(at); o.stop(at + 3.1);
}
function synth() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = ctx || new AC(); ctx.resume();
  const chords = [[48,64,67,71],[45,60,64,67],[41,57,60,64],[43,59,62,69]];
  const bar = () => chords[step++ % 4].forEach((m, i) => note(440 * 2 ** ((m - 69) / 12), ctx.currentTime + i * .55, i ? .06 : .08));
  clearInterval(loop); bar(); loop = setInterval(bar, 3200);
}
function setMusic(on) {
  playing = on;
  $('#music').textContent = on ? 'Music on' : 'Music off';
  $('#music').setAttribute('aria-pressed', on);
  if (!on) { song.pause(); clearInterval(loop); if (ctx) ctx.suspend(); return; }
  if (useSong) song.play().catch(() => { useSong = false; if (playing) synth(); });
  else synth();
}
$('#music').onclick = () => { setMusic(!playing); if (playing) $('#clip').pause(); };
document.addEventListener('visibilitychange', () => {
  if (!playing || !clip.paused) return;
  if (document.hidden) { song.pause(); if (ctx) ctx.suspend(); }
  else if (useSong) song.play().catch(() => {});
  else ctx && ctx.resume();
});

/* Scenes */
let current = 's1', timer;
function go(id) {
  current = id;
  $$('.scene').forEach(s => s.classList.toggle('on', s.id === id));
  $('#' + id).scrollTop = 0;
  /* letter lines appear one by one */
  $$('.letter p, .letter .btn').forEach((e, i) => e.style.animationDelay = `${.8 + i * 1.1}s`);
  bits = [];
  if (id === 'sv') { clip.currentTime = 0; clip.play().catch(() => {}); }
  else clip.pause();
}

/* Background music rests while the video plays */
const clip = $('#clip');
clip.onplay = () => { song.pause(); clearInterval(loop); if (ctx) ctx.suspend(); };
clip.onpause = () => { if (playing && !document.hidden) setMusic(true); };
$$('[data-go]').forEach(b => b.onclick = () => {
  if ($("#music").hidden) { $('#music').hidden = false; setMusic(true); }
  go(b.dataset.go);
});
$('#env').onclick = () => {
  if ($('#env').classList.contains('open')) return;
  $('#env').classList.add('open');
  timer = setTimeout(() => go('s4'), calm ? 200 : 2400);
};
$('#replay').onclick = () => {
  clearTimeout(timer);
  $('#env').classList.remove('open');
  $('#status').textContent = '';
  go('s1');
};
$('#share').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $('#status').textContent = 'Link copied';
  } catch {
    $('#status').textContent = 'Copy this link: ' + location.href;
    $('#status').style.cssText = 'user-select:all;overflow-wrap:anywhere;max-width:100%';
  }
};

/* Gold dust, petals and gentle fireworks */
const c = $('#sky'), x = c.getContext('2d');
let bits = [], W, H, tick = 0;
function size() { const d = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
const rnd = (a, b) => a + Math.random() * (b - a);
function burst() {
  const cx = rnd(.15, .85) * W, cy = rnd(.1, .4) * H;
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * 6.283, v = rnd(1, 2.4);
    bits.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .012, r: 1.6, life: 1, fade: .011 });
  }
}
function draw() {
  tick++;
  x.clearRect(0, 0, W, H);
  if ((current === 's1' || current === 's5' || current === 's6') && tick % 9 === 0)
    bits.push({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.1, .1), vy: -.15, g: 0, r: rnd(.6, 1.7), life: 1, fade: .004 });
  if (current === 's5') {
    if (tick % 80 === 1) burst();
    if (tick % 40 === 0) bits.push({ x: rnd(0, W), y: -20, vx: rnd(-.3, .5), vy: rnd(.6, 1.1), g: 0, r: rnd(6, 10), life: 1, fade: .0012, petal: true });
  }
  bits = bits.filter(p => (p.life -= p.fade) > 0);
  bits.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    x.globalAlpha = Math.min(1, p.life * (p.petal ? 1 : .9));
    x.fillStyle = p.petal ? '#f0d5cd' : '#e2c683';
    x.beginPath();
    if (p.petal) x.ellipse(p.x + Math.sin(p.y / 40) * 14, p.y, p.r, p.r * .6, p.y / 60, 0, 6.283);
    else x.arc(p.x, p.y, p.r, 0, 6.283);
    x.fill();
  });
  requestAnimationFrame(draw);
}
if (!calm) draw();
