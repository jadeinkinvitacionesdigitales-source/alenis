const FECHA = new Date('2027-01-16T19:00:00-05:00'); // hora de Panamá
const WHATSAPP = '50762845912';

const $ = s => document.querySelector(s);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const musica = $('#musica'), libro = $('#libro'), intro = $('#intro');

/* ---- intro ---- */
let abierta = false;
function entrar() {
  if (abierta) return;
  abierta = true;
  intro.classList.add('fuera');
  libro.pause();
  document.body.classList.add('en-retrato');
  setTimeout(verInvitacion, 5000); // la foto pasa sola
  $('#flotante').hidden = false;
  musica.muted = false;
  musica.currentTime = 0;
  musica.play().catch(() => {});
}
$('#abrir').onclick = () => {
  $('#abrir').hidden = true;
  $('#saltar').hidden = false;
  // desbloquea el audio dentro del toque (iPhone) y lo deja en pausa hasta que acabe el libro
  musica.muted = true;
  musica.play().then(() => { if (!abierta) musica.pause(); }).catch(() => {});
  libro.play().catch(entrar);
};
$('#saltar').onclick = entrar;
function verInvitacion() {
  $('#retrato').classList.add('fuera');
  document.body.classList.remove('cerrado', 'en-retrato');
  document.body.classList.add('abierto');
  scrollTo({ top: 0, behavior: 'instant' });
}
history.scrollRestoration = 'manual';
libro.addEventListener('timeupdate', () => { if (libro.currentTime > 8) entrar(); });
libro.addEventListener('ended', entrar);

/* ---- música ---- */
const alternar = () => {
  musica.muted = false;
  musica.paused ? musica.play().catch(() => {}) : musica.pause();
};
$('#flotante').onclick = alternar;
const estado = () => document.body.classList.toggle('sonando', !musica.paused && !musica.muted);
['play', 'pause', 'volumechange'].forEach(e => musica.addEventListener(e, estado));
document.addEventListener('visibilitychange', () => { if (document.hidden) musica.pause(); });

/* ---- cuenta regresiva ---- */
function contar() {
  const s = Math.max(0, Math.floor((FECHA - Date.now()) / 1000));
  const v = { d: s / 86400, h: s % 86400 / 3600, m: s % 3600 / 60, s: s % 60 };
  for (const k in v) $(`[data-u=${k}]`).textContent = String(Math.floor(v[k])).padStart(2, '0');
  if (!s) $('.faltan').textContent = '¡LLEGÓ EL DÍA!';
}
contar();
setInterval(contar, 1000);

/* ---- aparición al bajar ---- */
const ojo = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.ver').forEach(el => ojo.observe(el));

/* ---- paralaje de fotos y cambio de fondo ---- */
const fotos = [...document.querySelectorAll('.foto:not(.principal)')], capaB = $('.fondo-capa.b');
let pendiente = false;
function mover() {
  pendiente = false;
  for (const f of fotos) {
    const r = f.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    const p = (r.top + r.height) / (innerHeight + r.height); // 0 → 1
    f.firstElementChild.style.setProperty('--p', `${(p - 1) * 10.7}%`);
  }
  const total = document.documentElement.scrollHeight - innerHeight;
  capaB.style.opacity = total > 0 ? (1 - Math.cos(scrollY / total * Math.PI * 4)) / 2 : 0;
}
if (!quieto) addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });

/* ---- luciérnagas y pétalos ---- */
const lienzo = $('#magia'), c = lienzo.getContext('2d');
let W, H;
function medir() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  lienzo.width = W * dpr; lienzo.height = H * dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
}
medir();
addEventListener('resize', medir);

const luz = document.createElement('canvas');
luz.width = luz.height = 32;
const g = luz.getContext('2d'), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
grad.addColorStop(0, 'rgba(255,250,210,1)');
grad.addColorStop(.25, 'rgba(255,215,120,.8)');
grad.addColorStop(1, 'rgba(255,200,90,0)');
g.fillStyle = grad; g.fillRect(0, 0, 32, 32);

const azar = (a, b) => a + Math.random() * (b - a);
const luces = Array.from({ length: 38 }, () => ({ x: Math.random(), y: Math.random(), r: azar(5, 15), v: azar(.006, .025), f: azar(0, 6.3) }));
const petalos = Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), r: azar(3, 6), v: azar(.025, .055), f: azar(0, 6.3) }));
let antes = 0;
function pintar(t) {
  const dt = Math.min((t - antes) / 1000, .05);
  antes = t;
  c.clearRect(0, 0, W, H);
  for (const l of luces) {
    l.y -= l.v * dt; if (l.y < -.03) { l.y = 1.03; l.x = Math.random(); }
    c.globalAlpha = .35 + .55 * Math.abs(Math.sin(t / 900 + l.f));
    c.drawImage(luz, l.x * W + Math.sin(t / 1700 + l.f) * 22, l.y * H, l.r, l.r);
  }
  c.globalAlpha = .7;
  c.fillStyle = '#ffc3d1';
  for (const p of petalos) {
    p.y += p.v * dt; if (p.y > 1.03) { p.y = -.03; p.x = Math.random(); }
    c.beginPath();
    c.ellipse(p.x * W + Math.sin(t / 1100 + p.f) * 34, p.y * H, p.r, p.r * .55, t / 800 + p.f, 0, 6.3);
    c.fill();
  }
  requestAnimationFrame(pintar);
}
if (!quieto) requestAnimationFrame(pintar);

/* ---- puestos y confirmación por WhatsApp ---- */
const reservados = CuposAlenis.leer(location.search);
$('#puestos-reservados').textContent = reservados;
$('#puestos-etiqueta').textContent = reservados === 1 ? 'puesto' : 'puestos';

const asistencia = $('#asistencia');
const asistentes = $('#asistentes');
for (let cantidad = 1; cantidad <= reservados; cantidad++) {
  asistentes.add(new Option(String(cantidad), String(cantidad)));
}
asistentes.value = String(reservados);

function mostrarAsistentes() {
  const confirma = asistencia.value === 'si';
  $('#asistentes-etiqueta').hidden = !confirma;
  asistentes.hidden = !confirma;
  asistentes.disabled = !confirma;
}
asistencia.addEventListener('change', mostrarAsistentes);
addEventListener('pageshow', mostrarAsistentes);
mostrarAsistentes();

$('#rsvp').addEventListener('submit', e => {
  e.preventDefault();
  const nombre = $('#nombre').value.trim();
  const respuesta = asistencia.value;
  const confirma = respuesta === 'si';
  const cantidad = CuposAlenis.validar(asistentes.value);
  const error = $('#error');

  if (!nombre || (respuesta !== 'si' && respuesta !== 'no')) {
    error.textContent = 'Por favor escribe tu nombre y selecciona una opción.';
    error.hidden = false;
    return;
  }
  if (confirma && (cantidad === null || cantidad > reservados)) {
    error.textContent = 'Selecciona la cantidad de personas que asistirán.';
    error.hidden = false;
    return;
  }

  error.hidden = true;
  const texto = [
    'Hola, deseo responder a la invitación de los XV de Alenis.',
    '',
    `Nombre completo: ${nombre}`,
    `Respuesta: ${asistencia.selectedOptions[0].textContent}`
  ];
  if (confirma) texto.push(`Personas que asistirán: ${cantidad}`);
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto.join('\n'))}`;
});
