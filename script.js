// Edit these to personalise the gift. {name} is replaced with ?name=
const CONFIG = {
  defaultName: 'Someone Special',
  musicOnEnter: true, // starts only after the visitor clicks the entrance button
  message: `Dear {name},

As another year begins, I hope it brings you countless reasons to smile, new opportunities to grow, and moments worth remembering.

May 2027 be filled with happiness, peace, courage and beautiful surprises.

Here’s to new beginnings and everything that lies ahead.

Wishing you a wonderful year.

Happy New Year 2027!`
};

const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const name = (new URLSearchParams(location.search).get('name') || '').trim().slice(0, 40) || CONFIG.defaultName;
document.querySelectorAll('.name').forEach(el => el.textContent = name); // textContent: no HTML injection
$('#note').textContent = CONFIG.message.replaceAll('{name}', () => name);

let timers = [], scene = 'welcome';
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

/* Sound */
const audio = $('#audio'), music = $('#music');
let soundOn = false, ctx;
function setSound(on) {
  soundOn = on;
  music.setAttribute('aria-pressed', on);
  music.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  music.classList.toggle('on', on && !music.dataset.missing);
  if (on && !music.dataset.missing) audio.play().catch(() => setSound(false));
  else audio.pause();
}
function missing() {
  music.dataset.missing = 1; music.disabled = true; music.classList.remove('on');
  music.title = 'Music file not found';
  music.setAttribute('aria-label', 'Music unavailable');
}
audio.addEventListener('error', missing);
if (audio.error) missing();
music.onclick = () => setSound(!soundOn);
function chime(freq) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !AC) return;
  ctx ||= new AC(); ctx.resume();
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.frequency.value = freq;
  g.gain.setValueAtTime(.18, t);
  g.gain.exponentialRampToValueAtTime(.001, t + .7);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + .7);
}

/* Scenes */
function go(id) {
  timers.forEach(clearTimeout); timers = [];
  scene = id; sparks = [];
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== id);
  scrollTo(0, 0);
  if (id === 'letter') {
    $('#envelope').className = ''; $('#envelope').hidden = false;
    $('#open').hidden = false; $('#open').disabled = false;
    $('#note').hidden = $('#next').hidden = true;
  }
  if (id === 'countdown') return count(3);
  $(`#${id} [tabindex]`).focus({ preventScroll: true });
  $('#status').textContent = '';
  if (id === 'celebrate') volley(7, 380);
  if (id === 'final' || id === 'celebrate') ambient();
  if (calm) draw();
}
function count(n) {
  if (!n) return go('celebrate');
  const el = $('#count');
  el.textContent = n;
  el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
  el.focus({ preventScroll: true });
  chime(330 + (3 - n) * 110);
  later(() => count(n - 1), 1000);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
  if (b.dataset.go === 'countdown' && CONFIG.musicOnEnter) setSound(true);
  go(b.dataset.go);
});
$('#open').onclick = () => {
  $('#open').disabled = true;
  $('#envelope').classList.add('open');
  chime(660);
  later(() => {
    $('#envelope').hidden = $('#open').hidden = true;
    $('#note').hidden = $('#next').hidden = false;
    $('#note').focus({ preventScroll: true });
  }, calm ? 100 : 2000);
};

/* Share: copies a personalised link (no native share popup) */
function wish() {
  const friend = $('#friend').value.trim();
  const url = location.href.split(/[?#]/)[0] + (friend ? '?name=' + encodeURIComponent(friend) : '');
  return { url, text: `May your 2027 be extraordinary. ${url}` };
}
const setWa = () => $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(wish().text);
$('#friend').oninput = () => { setWa(); $('#status').textContent = ''; };
setWa();
$('#share').onclick = async () => {
  const { url, text } = wish();
  try {
    await navigator.clipboard.writeText(text);
    $('#status').textContent = 'Copied. Paste it in any chat to send it.';
  } catch {
    $('#status').textContent = `Press and hold to copy: ${url}`;
  }
};

/* Sky: stars, drifting dust, fireworks */
const canvas = $('#sky'), c = canvas.getContext('2d');
let W, H, stars = [], sparks = [];
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: Math.min(110, W / 8 | 0) + 30 }, (_, i) => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .3,
    p: Math.random() * 6, v: i % 4 ? 0 : Math.random() * .25 + .08 }));
  if (calm) draw();
}
function burst(x = W * (.12 + Math.random() * .76), y = H * (.1 + Math.random() * .4)) {
  const n = W < 600 ? 55 : 90, color = ['#D8B46A', '#F5E8C8', '#f0c566'][Math.random() * 3 | 0];
  const power = (W < 600 ? 3.4 : 5) * (scene === 'final' ? .7 : 1);
  for (let i = 0; i < n && sparks.length < 700; i++) {
    const a = i / n * 6.283, s = power * (.35 + Math.random() * .65);
    sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}
function volley(n, gap) { if (!calm) for (let i = 0; i < n; i++) later(burst, i * gap); }
function ambient() { if (!calm) later(() => { burst(); ambient(); }, scene === 'final' ? 2600 : 1500); }
let last = 0;
function draw(t = 0) {
  const k = Math.min((t - last) / 16.7 || 1, 3); last = t; // same speed on 60 and 120 Hz
  c.clearRect(0, 0, W, H);
  for (const s of stars) {
    if (!calm && s.v) s.y = (s.y - s.v * k + H) % H;
    c.globalAlpha = calm ? .6 : .35 + .5 * Math.abs(Math.sin(t / 900 + s.p));
    c.fillStyle = s.v ? '#D8B46A' : '#F5E8C8';
    c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill();
  }
  c.globalCompositeOperation = 'lighter';
  c.lineWidth = 1.8;
  for (const p of sparks) {
    p.vx *= .975 ** k; p.vy = p.vy * .975 ** k + .035 * k;
    p.x += p.vx * k; p.y += p.vy * k; p.life -= .012 * k;
    c.globalAlpha = Math.max(p.life, 0); c.strokeStyle = p.color;
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 4, p.y - p.vy * 4); c.stroke();
  }
  sparks = sparks.filter(p => p.life > 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (!calm) requestAnimationFrame(draw);
}
addEventListener('resize', resize);
resize();
if (!calm) requestAnimationFrame(draw);
