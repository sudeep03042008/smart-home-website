const home = new HomeController();
const $ = s => document.querySelector(s);
const grid = $('#grid'), logBox = $('#log'), energyBox = $('#energy');
let filter = 'All', dragging = false;

function control(d) {
  if (d instanceof Light) return `<input type="range" min="0" max="100" step="10" value="${d.brightness}" aria-label="${d.name} brightness">`;
  if (d instanceof Fan) return `<div class="seg">${[0, 1, 2, 3].map(n => `<button data-speed="${n}">${n}</button>`).join('')}</div>`;
  if (d instanceof AirConditioner) return `<div class="step"><button data-t="-1" aria-label="Cooler">−</button><span>Temp</span><button data-t="1" aria-label="Warmer">+</button></div>`;
  if (d instanceof DoorLock) return `<button class="act" data-lock>Unlock</button>`;
  return `<span class="note">Hallway · motion area</span>`;
}

function build() {
  grid.innerHTML = home.devices().map(d => `
    <div class="dev" data-id="${d.id}" data-room="${d.room}">
      <div class="top"><span>${d.name}<small class="rm">${d.room}</small></span><button class="sw" role="switch" aria-label="${d.name} power"></button></div>
      <div><div class="val"></div><small class="det"></small></div>
      <div class="ctl">${control(d)}</div>
    </div>`).join('');
  grid.querySelectorAll('.dev').forEach(card => {
    const d = home.d[card.dataset.id];
    card.querySelector('.sw').onclick = () => home.power(d.id, !d.on);
    const r = card.querySelector('input[type=range]');
    if (r) {
      r.oninput = () => { card.querySelector('.val').textContent = r.value > 0 ? r.value + '%' : 'Off'; };
      r.onchange = () => home.set(d.id, +r.value, r.value > 0 ? r.value + '%' : 'OFF');
    }
    card.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => home.set(d.id, +b.dataset.speed, +b.dataset.speed ? 'speed ' + b.dataset.speed : 'OFF'));
    card.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = Math.min(30, Math.max(16, d.temp + +b.dataset.t)); home.set(d.id, t, t + '°'); });
    const lk = card.querySelector('[data-lock]');
    if (lk) lk.onclick = () => home.power(d.id, !d.on);
  });
}

function render() {
  grid.querySelectorAll('.dev').forEach(card => {
    const d = home.d[card.dataset.id];
    card.classList.toggle('off', !d.on);
    card.classList.toggle('hide', filter !== 'All' && d.room !== filter);
    card.classList.toggle('locked', home.guest && d.restricted);
    const sw = card.querySelector('.sw');
    sw.classList.toggle('on', d.on);
    sw.setAttribute('aria-checked', d.on);
    const val = card.querySelector('.val');
    if (val.textContent !== d.status()) { val.textContent = d.status(); val.classList.remove('pop'); void val.offsetWidth; val.classList.add('pop'); }
    card.querySelector('.det').textContent = d.detail() + (home.guest && d.restricted ? ' · locked for guests' : '');
    const r = card.querySelector('input[type=range]');
    if (r && document.activeElement !== r) r.value = d.on ? d.brightness : 0;
    card.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === (d.on ? d.speed : 0)));
    const lk = card.querySelector('[data-lock]');
    if (lk) lk.textContent = d.on ? 'Unlock' : 'Lock';
  });
  $('#undoN').textContent = home.history.length;
  $('#undo').disabled = !home.history.length;
  $('#guest').classList.toggle('on', home.guest);
  renderEnergy();
}

function renderEnergy() {
  const list = home.devices(), max = Math.max(...list.map(d => d.kwh), 0.01), total = home.totalKwh();
  energyBox.innerHTML = `<div class="eh"><span>Energy today</span><b>${total.toFixed(2)} kWh</b></div>` + list.map(d =>
    `<div class="er"><span>${d.name}</span><i><em style="width:${(d.kwh / max * 100).toFixed(1)}%"></em></i><b>${d.kwh.toFixed(2)}</b></div>`).join('');
  const stat = $('#kwhStat');
  if (stat && stat.dataset.live) stat.textContent = total.toFixed(2);
}

function log(kind, text) {
  const row = document.createElement('div');
  row.className = 'l ' + kind;
  row.innerHTML = `<time>${home.clock()}</time><span>${text}</span>`;
  logBox.prepend(row);
  while (logBox.children.length > 7) logBox.lastChild.remove();
  render();
}

function syncClock() {
  $('#clock').textContent = home.clock();
  if (!dragging) $('#time').value = home.minute;
  $('#time').style.setProperty('--p', (home.minute / 1439 * 100) + '%');
  $('#night').textContent = home.minute >= 1380 || home.minute < 360 ? 'Night · rule active' : 'Rule active after 23:00';
}

home.on(log);
build();
render();
syncClock();
log('info', 'Smart home ready → 6 devices in 3 rooms');

$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('b'); if (!b) return;
  filter = b.dataset.room;
  $('#tabs').querySelectorAll('b').forEach(x => x.classList.toggle('on', x === b));
  render();
});
$('#undo').onclick = () => home.undo();
$('#motion').onclick = () => { home.triggerMotion(); $('#motion').classList.remove('ping'); void $('#motion').offsetWidth; $('#motion').classList.add('ping'); };
$('#houseOff').onclick = () => home.houseOff();
$('#guest').onclick = () => home.setGuest(!home.guest);
const time = $('#time');
time.oninput = () => { dragging = true; home.minute = +time.value; syncClock(); };
time.onchange = () => { dragging = false; };
$('#late').onclick = () => { home.minute = 23 * 60 + 5; syncClock(); log('info', 'Clock moved to 23:05'); };

document.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => {
  home.scene(b.dataset.scene);
  const t = b.textContent;
  b.textContent = '✓ Done — see dashboard';
  b.classList.add('done');
  setTimeout(() => { b.textContent = t; b.classList.remove('done'); }, 1800);
}));

setInterval(() => { home.tick(1); syncClock(); renderEnergy(); }, 1000);
