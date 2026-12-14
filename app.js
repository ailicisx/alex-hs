// Alex H&S: todo se guarda solo en este dispositivo (localStorage).
'use strict';

const KEY = 'misalud.v1';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Fechas ----------
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtDate = s => { const d = parseYmd(s); return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`; };
const fmtShort = s => { const d = parseYmd(s); return `${d.getDate()} ${MESES[d.getMonth()]}`; };

// ---------- Estado ----------
const CARES = {
  extRot: 'Evitar extensión y rotación de tronco con carga',
  presion: 'Presión arterial: no aguantar la respiración ni hacer esfuerzos máximos',
  rodilla: 'Rodilla: sin saltos ni impacto',
  manana: 'Sin carga durante la primera hora después de levantarme',
};

function blankState() {
  return {
    version: 1,
    setupDone: false,
    settings: { medName: '', cares: {}, mckenzie: true, routineOverride: {}, trainDays: [1, 2, 4, 5, 6] },
    checkins: {},   // fecha -> registro
    sessions: [],   // sesiones de rutina terminadas
    activities: [], // actividades Garmin / manuales
    health: {},     // fecha -> datos importados de Salud
    notes: [],
    levels: {},     // ejercicio -> { level, greens, pendingUp }
    draft: null,    // sesión en curso
    messages: [],   // avisos de progresión
  };
}
let S;
function load() {
  try { S = Object.assign(blankState(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); }
  catch { S = blankState(); }
  S.settings = Object.assign(blankState().settings, S.settings || {});
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ---------- Niveles y progresión ----------
function lvl(id) {
  const ex = EXERCISES[id];
  if (!S.levels[id]) S.levels[id] = { level: 1, greens: 0, pendingUp: null };
  const st = S.levels[id];
  st.level = Math.min(Math.max(1, st.level), ex.levels.length);
  return st;
}
function presc(id) { return EXERCISES[id].levels[lvl(id).level - 1]; }

function baseline(date) {
  const vals = Object.keys(S.checkins).filter(d => d < date).sort().slice(-7).map(d => S.checkins[d].pain).filter(v => v !== undefined && v !== null);
  if (!vals.length) return null;
  const s = [...vals].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

function applySession(sess) {
  const msgs = [];
  for (const it of sess.items) {
    const ex = EXERCISES[it.id];
    if (!ex || ex.fixed || !it.light) continue;
    const st = lvl(it.id);
    if (it.light === 'rojo') {
      if (st.level > 1) { st.level--; msgs.push(`${ex.name}: baja al nivel ${st.level} por dolor alto.`); }
      st.greens = 0; st.pendingUp = null;
    } else if (it.light === 'amarillo') {
      st.greens = 0; st.pendingUp = null;
    } else if (it.light === 'verde') {
      st.greens++;
      if (st.greens >= 2 && st.level < ex.levels.length) st.pendingUp = sess.date;
    }
  }
  if (Object.values(S.levels).some(l => l.pendingUp === sess.date)) msgs.push('Algunos ejercicios subirán de nivel si mañana amaneces sin más dolor de lo normal.');
  return msgs;
}

function applyCheckin(date) {
  const c = S.checkins[date];
  const base = baseline(date);
  const ok = base === null ? c.pain <= 4 : c.pain <= base + 1;
  const msgs = [];
  for (const [id, st] of Object.entries(S.levels)) {
    if (!st.pendingUp || st.pendingUp >= date) continue;
    const ex = EXERCISES[id];
    if (ok) { st.level = Math.min(st.level + 1, ex.levels.length); msgs.push(`Sube de nivel: ${ex.name} → ${ex.levels[st.level - 1].label}`); }
    else msgs.push(`Se mantiene: ${ex.name} (amaneciste con más dolor).`);
    st.greens = 0; st.pendingUp = null;
  }
  if (msgs.length) S.messages.unshift({ date, text: msgs });
  S.messages = S.messages.slice(0, 20);
}

function careDay(date = today()) {
  const c = S.checkins[date];
  if (!c) return false;
  const base = baseline(date);
  return base !== null && c.pain >= base + 3 || c.pain >= 7;
}

// Plan semanal: los días de entrenamiento alternan fuerza y remo + piso; los demás son descanso activo.
function planFor(date) {
  const order = d => (d + 6) % 7; // lunes primero
  const days = [...S.settings.trainDays].sort((a, b) => order(a) - order(b));
  const i = days.indexOf(parseYmd(date).getDay());
  return i < 0 ? 'descanso' : (i % 2 === 0 ? 'fuerza' : 'cardio');
}
function routineFor(date) { return S.settings.routineOverride[date] || planFor(date); }
function routineItems(key) {
  return ROUTINES[key].items.filter(id => id !== 'mckenzie' || S.settings.mckenzie);
}

// ---------- Interfaz ----------
let view = 'semana';
const views = { semana: viewSemana, hoy: viewHoy, rutina: viewRutina, historial: viewHistorial, tendencias: viewTendencias, notas: viewNotas, ajustes: viewAjustes };

function render() {
  if (!S.setupDone) { $('#main').innerHTML = viewSetup(); bindSetup(); $('#tabs').hidden = true; return; }
  $('#tabs').hidden = false;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  $('#main').innerHTML = views[view]();
  window.scrollTo(0, 0);
}
function go(v) { view = v; render(); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2600); }

// ---------- Bienvenida ----------
function viewSetup() {
  return `<section class="card">
    <p class="brand">Alex H&amp;S</p><h1>Bienvenido</h1>
    <p>Esta app guarda todo <b>solo en este iPhone</b>. No hay cuentas ni servidor. Para no perder tus datos, haz un respaldo cifrado cada semana desde Ajustes.</p>
    <label>Medicamento diario (opcional)<input id="medName" placeholder="Nombre del medicamento"></label>
    <h3>Cuidados que debe respetar la app</h3>
    ${Object.entries(CARES).map(([k, t]) => `<label class="check"><input type="checkbox" data-care="${k}"> ${t}</label>`).join('')}
    <label class="check"><input type="checkbox" id="mck" checked> Incluir ejercicios McKenzie (progresivos)</label>
    <p class="muted">Esta app registra y organiza. No sustituye a tu médico ni a tu fisioterapeuta.</p>
    <button class="primary" id="startBtn">Empezar</button>
  </section>`;
}
function bindSetup() {
  $('#startBtn').onclick = () => {
    S.settings.medName = $('#medName').value.trim();
    document.querySelectorAll('[data-care]').forEach(c => S.settings.cares[c.dataset.care] = c.checked);
    S.settings.mckenzie = $('#mck').checked;
    S.setupDone = true; save(); render();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  };
}


// ---------- SEMANA ----------
const DCORTO = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const monday = s => { const d = parseYmd(s); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return ymd(d); };
function dayDone(d) {
  const ses = S.sessions.filter(x => x.date === d);
  const acts = S.activities.filter(a => a.date === d && (a.min || 0) >= 10 || a.date === d && a.sets && a.sets.length);
  return { ses, acts, done: ses.length > 0 || acts.length > 0 };
}
function routineSummary(key) {
  const items = routineItems(key);
  const main = items.filter(id => ['fuerza', 'cardio'].includes(EXERCISES[id].block));
  const rest = items.length - main.length;
  return { main, rest, items };
}
function viewSemana() {
  const t = today(), mon = monday(t);
  const week = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const planned = week.filter(d => ROUTINES[routineFor(d)].train).length;
  const doneN = week.filter(d => d <= t && dayDone(d).done).length;
  const mins = week.reduce((a, d) => a + S.sessions.filter(x => x.date === d).reduce((b, x) => b + (x.minutes || 0), 0) + S.activities.filter(x => x.date === d).reduce((b, x) => b + (x.min || 0), 0), 0);
  const pains = week.map(d => S.checkins[d] && S.checkins[d].pain).filter(v => v != null);
  let html = `<header class="page ${S.settings.cover ? 'cover' : ''}">${S.settings.cover ? `<img src="${S.settings.cover}" alt="">` : ''}<div><p class="brand">Alex H&amp;S</p><h1>Tu semana</h1><p class="muted">${fmtShort(mon)} – ${fmtShort(addDays(mon, 6))}</p></div></header>
  <section class="card"><div class="weekstrip">${week.map(d => {
    const rk = routineFor(d), r = ROUTINES[rk], dd = dayDone(d), c = S.checkins[d];
    const st = d < t ? (dd.done ? 'done' : (r.train ? 'miss' : 'rest')) : d === t ? (dd.done ? 'done today' : 'today') : (r.train ? 'plan' : 'rest');
    return `<button class="day ${st}" data-act="dayDetail" data-d="${d}"><b>${DCORTO[parseYmd(d).getDay()]}</b><span>${parseYmd(d).getDate()}</span><i>${dd.done ? '✓' : r.train ? (rk === 'fuerza' ? 'F' : 'R') : '·'}</i><small>${c ? 'dolor ' + c.pain : ''}</small></button>`;
  }).join('')}</div>
  <div class="stats"><div><span class="big">${doneN}/${planned}</span><small>sesiones</small></div><div><span class="big">${mins}</span><small>min de ejercicio</small></div><div><span class="big">${pains.length ? (pains.reduce((a, b) => a + b, 0) / pains.length).toFixed(1) : '–'}</span><small>dolor promedio</small></div></div>
  <p class="muted small">F = fuerza · R = remo + piso · ✓ = registrado. Toca un día para cambiar su rutina.</p></section>
  <h2 class="sec">Hoy y próximos días</h2>`;
  for (let i = 0; i < 7; i++) {
    const d = addDays(t, i), rk = routineFor(d), r = ROUTINES[rk], sm = routineSummary(rk), dd = dayDone(d);
    html += `<section class="card dayc ${i === 0 ? 'hoy' : ''}"><div class="row between"><h3>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : fmtDate(d)}${i < 2 ? ` <span class="muted">· ${fmtDate(d)}</span>` : ''}</h3><span class="pill">${r.short}</span></div>
      <p><b>${r.name}</b> · aprox. ${r.minutes} min${dd.done && i === 0 ? ' · ✓ registrado' : ''}</p>
      ${sm.main.length ? `<ul class="plan">${sm.main.map(id => `<li><span>${EXERCISES[id].name}</span><small>${presc(id).label}</small></li>`).join('')}</ul>` : ''}
      <details><summary>${sm.main.length ? `+ ${sm.rest} ejercicios de movilidad y core` : `Ver los ${sm.items.length} ejercicios`}</summary><ul class="plan">${sm.items.filter(id => !sm.main.includes(id)).map(id => `<li><span>${EXERCISES[id].name}</span><small>${presc(id).label}</small></li>`).join('')}</ul></details>
      ${i === 0 ? `<button class="primary" data-act="startRoutine">${S.draft && S.draft.date === t ? 'Continuar sesión' : 'Empezar rutina de hoy'}</button>` : ''}
    </section>`;
  }
  html += `<p class="muted small">Los niveles pueden subir o bajar según tu semáforo de dolor.</p>`;
  return html;
}
function dayDetail(d) {
  const rk = routineFor(d);
  modal(`<h2>${fmtDate(d)}</h2><p>Plan: <b>${ROUTINES[rk].name}</b></p>
  <p class="muted">Cambiar la rutina de este día:</p>
  ${Object.entries(ROUTINES).map(([k, v]) => `<button class="${k === rk ? 'primary' : ''}" data-act="setRoutine" data-d="${d}" data-r="${k}">${v.name}</button>`).join('')}
  ${S.settings.routineOverride[d] ? `<button class="link" data-act="resetDay" data-d="${d}">Volver al plan original</button>` : ''}`);
}

// ---------- HOY ----------
const scale = (name, val, max = 10, min = 0) => `<div class="scale" data-name="${name}">${Array.from({ length: max - min + 1 }, (_, i) => i + min).map(n => `<button type="button" data-v="${n}" class="${val === n ? 'sel' : ''} ${name === 'pain' ? 'p' + Math.min(n, 10) : ''}">${n}</button>`).join('')}</div>`;

function viewHoy() {
  const d = today();
  const c = S.checkins[d];
  const h = S.health[d];
  const rk = routineFor(d);
  const r = ROUTINES[rk];
  const cares = Object.entries(S.settings.cares).filter(([, v]) => v).map(([k]) => CARES[k]);
  let html = `<header class="page"><h1>Hoy</h1><p class="muted">${fmtDate(d)}</p></header>`;

  if (c && c.alarms && c.alarms.length) html += `<section class="card alarm"><h2>⚠️ Llama a tu médico hoy</h2><p>Marcaste: ${c.alarms.map(esc).join(', ')}. Si es intenso o empeora rápido, ve a urgencias.</p></section>`;

  for (const m of S.messages.filter(m => m.date === d)) html += `<section class="card info"><h3>Ajustes de tu rutina</h3><ul>${m.text.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`;

  if (!c) {
    html += checkinForm({}, h);
  } else {
    const base = baseline(d);
    html += `<section class="card"><div class="row between"><h2>Registro de la mañana</h2><button class="link" data-act="editCheckin">Editar</button></div>
      <div class="stats">
        <div><span class="big p${c.pain}">${c.pain}</span><small>dolor</small></div>
        <div><span class="big">${c.sleepH ?? '–'}</span><small>h sueño real${c.sleepFenix != null ? ` (Fenix ${c.sleepFenix})` : ''}</small></div>
        <div><span class="big">${c.mood ?? '–'}</span><small>ánimo</small></div>
        <div><span class="big">${c.energy ?? '–'}</span><small>energía</small></div>
      </div>
      ${base !== null ? `<p class="muted">Tu dolor habitual (últimos 7 registros): ${base}/10</p>` : ''}
      ${S.settings.medName ? `<p>${c.med ? '✅' : '⬜️'} ${esc(S.settings.medName)}</p>` : ''}
      ${c.analgesic ? `<p>💊 ${esc(c.analgesic)}</p>` : ''}
    </section>`;
  }

  if (careDay(d) && rk !== 'suave') {
    html += `<section class="card warn"><h3>Hoy es día de cuidado</h3><p>Amaneciste con más dolor de lo normal. Te sugiero cambiar a movilidad suave y caminata.</p><button data-act="setRoutine" data-r="suave">Cambiar a rutina suave</button></section>`;
  }

  const done = S.sessions.find(s => s.date === d);
  html += `<section class="card"><h2>Rutina de hoy: ${r.name}</h2>
    <p class="muted">Aprox. ${r.minutes} min · ${routineItems(rk).length} ejercicios</p>
    ${done ? `<p>✅ Sesión registrada hoy.</p>` : ''}
    <button class="primary" data-act="startRoutine">${S.draft && S.draft.date === d ? 'Continuar sesión' : 'Empezar rutina'}</button>
    <div class="row gap">${Object.entries(ROUTINES).filter(([k]) => k !== rk).map(([k, v]) => `<button class="small" data-act="setRoutine" data-r="${k}">Cambiar a ${v.name}</button>`).join('')}</div>
  </section>`;

  if (h) html += `<section class="card"><h3>Del Garmin / Salud</h3><p>${healthLine(h)}</p></section>`;

  if (cares.length) html += `<section class="card subtle"><h3>Tus cuidados</h3><ul>${cares.map(t => `<li>${t}</li>`).join('')}</ul></section>`;
  return html;
}
function healthLine(h) {
  const p = [];
  if (h.sleepH) p.push(`Sueño ${h.sleepH} h`);
  if (h.rhr) p.push(`FC reposo ${h.rhr}`);
  if (h.hrv) p.push(`VFC ${h.hrv} ms`);
  if (h.steps) p.push(`${Number(h.steps).toLocaleString('es-MX')} pasos`);
  return p.join(' · ') || 'Sin datos';
}

function checkinForm(c, h) {
  const fenix = c.sleepFenix ?? (h && h.sleepH) ?? '';
  return `<section class="card" id="checkin"><h2>Registro de la mañana</h2>
    <label>Dolor lumbar al despertar (0-10)</label>${scale('pain', c.pain)}
    <label>Rigidez</label><div class="seg" data-name="stiff">${['Nada', 'Leve', 'Moderada', 'Fuerte'].map((t, i) => `<button type="button" data-v="${i}" class="${c.stiff === i ? 'sel' : ''}">${t}</button>`).join('')}</div>
    <h3>Sueño</h3>
    <div class="row gap"><label class="grow">Según el Fenix (h)<input type="number" step="0.1" inputmode="decimal" id="sleepFenix" value="${fenix}" placeholder="—"></label>
    <label class="grow">Según tú (h reales)<input type="number" step="0.1" inputmode="decimal" id="sleepH" value="${c.sleepH ?? ''}" placeholder="${fenix}"></label></div>
    <label>Despertares en la noche</label><div class="seg" data-name="wakes">${['0', '1', '2', '3+'].map((t, i) => `<button type="button" data-v="${i}" class="${c.wakes === i ? 'sel' : ''}">${t}</button>`).join('')}</div>
    <label>¿Qué tan descansado te sientes? (1-5)</label>${scale('sleepQ', c.sleepQ, 5, 1)}
    <p class="muted small">Si no escribes tus horas, se usan las del Fenix.</p>
    <label>Ánimo (1-5)</label>${scale('mood', c.mood, 5, 1)}
    <label>Energía (1-5)</label>${scale('energy', c.energy, 5, 1)}
    ${S.settings.medName ? `<label class="check"><input type="checkbox" id="med" ${c.med ? 'checked' : ''}> Tomé ${esc(S.settings.medName)}</label>` : ''}
    <label>Analgésico (si tomaste: cuál y cuánto)<input id="analgesic" value="${esc(c.analgesic || '')}" placeholder="Ej. 1 tableta"></label>
    <details ${c.alarms && c.alarms.length ? 'open' : ''}><summary>Datos de alarma (márcalos solo si aparecen)</summary>
      ${ALARMS.map(a => `<label class="check"><input type="checkbox" data-alarm="${esc(a)}" ${(c.alarms || []).includes(a) ? 'checked' : ''}> ${a}</label>`).join('')}
    </details>
    <label>Nota<textarea id="cnote" rows="2">${esc(c.note || '')}</textarea></label>
    <button class="primary" data-act="saveCheckin">Guardar</button>
  </section>`;
}

function saveCheckin() {
  const get = n => { const b = $(`.scale[data-name="${n}"] .sel, .seg[data-name="${n}"] .sel`); return b ? Number(b.dataset.v) : null; };
  const pain = get('pain');
  if (pain === null) { toast('Marca tu dolor de 0 a 10'); return; }
  const d = today();
  const isNew = !S.checkins[d];
  S.checkins[d] = {
    pain, stiff: get('stiff'), sleepQ: get('sleepQ'), mood: get('mood'), energy: get('energy'),
    sleepFenix: $('#sleepFenix').value === '' ? null : Number($('#sleepFenix').value),
    sleepH: $('#sleepH').value !== '' ? Number($('#sleepH').value) : ($('#sleepFenix').value === '' ? null : Number($('#sleepFenix').value)),
    sleepOwn: $('#sleepH').value !== '',
    wakes: get('wakes'),
    med: $('#med') ? $('#med').checked : null,
    analgesic: $('#analgesic').value.trim(),
    alarms: [...document.querySelectorAll('[data-alarm]:checked')].map(x => x.dataset.alarm),
    note: $('#cnote').value.trim(),
  };
  if (isNew) applyCheckin(d);
  save(); render(); toast('Registro guardado');
}

// ---------- RUTINA ----------
function startRoutine() {
  const d = today();
  if (!S.draft || S.draft.date !== d) {
    const rk = routineFor(d);
    S.draft = { id: uid(), date: d, routine: rk, start: Date.now(), painBefore: null, painAfter: null, items: routineItems(rk).map(id => ({ id, light: null, level: lvl(id).level })) };
    save();
  }
  go('rutina');
}

function viewRutina() {
  const dr = S.draft;
  if (!dr) return `<header class="page"><h1>Rutina</h1></header><section class="card"><p>No hay sesión en curso.</p><button class="primary" data-act="startRoutine">Empezar la rutina de hoy</button></section>${catalogHTML()}`;
  const r = ROUTINES[dr.routine];
  const doneN = dr.items.filter(i => i.light).length;
  let html = `<header class="page"><h1>${r.name}</h1><p class="muted">${dr.date !== today() ? `Registro del ${fmtDate(dr.date)} · ` : ''}${doneN}/${dr.items.length} ejercicios</p></header>
  <section class="card"><label>Dolor antes de empezar (0-10)</label>${scale('painBefore', dr.painBefore)}</section>
  <section class="card subtle"><h3>Semáforo de dolor</h3><p>Al terminar cada ejercicio marca cómo fue el dolor <b>durante</b> el ejercicio:<br>🟢 0-3 sigue igual o progresa · 🟡 4-5 se mantiene · 🔴 más de 5 baja de nivel. Si algo duele fuerte, detente.</p></section>`;
  dr.items.forEach((it, i) => { html += exerciseCard(it.id, i, it); });
  html += `<section class="card"><label>Dolor al terminar (0-10)</label>${scale('painAfter', dr.painAfter)}
    <label>Nota de la sesión<textarea id="snote" rows="2">${esc(dr.note || '')}</textarea></label>
    <button class="primary" data-act="finishRoutine">Terminar y guardar</button>
    <button class="link danger" data-act="cancelRoutine">Descartar sesión</button></section>`;
  return html;
}

function exerciseCard(id, i, it) {
  const ex = EXERCISES[id];
  const st = lvl(id);
  const p = presc(id);
  const timer = p.sec ? p.sec : (p.min ? p.min * 60 : 0);
  return `<section class="card ex ${it && it.light ? 'done ' + it.light : ''}" id="ex${i}">
    <div class="row between"><h2>${ex.name}</h2>${ex.fixed ? '' : `<span class="pill">Nivel ${st.level}/${ex.levels.length}</span>`}</div>
    <p class="presc">${p.label}</p>
    ${(() => { const lf = lastFenix(id); return lf ? `<p class="fenix">⌚ Último en el Fenix (${fmtShort(lf.date)}): ${setsSummary(lf.sets)}</p>` : ''; })()}
    ${exerciseFigures(ex)}
    <div class="why">
      <p><b>Esto me ayuda para</b> ${ex.why.ayuda}.</p>
      <p><b>Me beneficia en</b> ${ex.why.beneficia}.</p>
      <p><b>Me dará ganancia en</b> ${ex.why.ganancia}.</p>
    </div>
    <h4>Calidad</h4><ol class="tips">${ex.tips.map(t => `<li>${t}</li>`).join('')}</ol>
    ${ex.caution ? `<p class="caution">⚠️ ${ex.caution}</p>` : ''}
    ${timer ? `<button class="small timer" data-act="timer" data-s="${timer}">⏱ ${timer >= 60 ? Math.round(timer / 60) + ' min' : timer + ' s'}</button>` : ''}
    ${it ? `<div class="lights" data-i="${i}">
      <button data-light="verde" class="${it.light === 'verde' ? 'sel' : ''}">🟢 0-3</button>
      <button data-light="amarillo" class="${it.light === 'amarillo' ? 'sel' : ''}">🟡 4-5</button>
      <button data-light="rojo" class="${it.light === 'rojo' ? 'sel' : ''}">🔴 &gt;5</button>
      <button data-light="omitido" class="${it.light === 'omitido' ? 'sel' : ''}">Omitir</button>
    </div>` : ''}
  </section>`;
}

function catalogHTML() {
  const blocks = { calentamiento: 'Calentamiento', movilidad: 'Movilidad (diario)', core: 'Core (diario)', fuerza: 'Fuerza', cardio: 'Cardio' };
  return `<section class="card subtle"><h2>Catálogo de ejercicios</h2>${Object.entries(blocks).map(([b, t]) => `<h3>${t}</h3><ul class="plain">${Object.entries(EXERCISES).filter(([, e]) => e.block === b).map(([id, e]) => `<li><button class="link" data-act="showEx" data-id="${id}">${e.name}</button> <span class="muted">${e.fixed ? '' : 'nivel ' + lvl(id).level}</span></li>`).join('')}</ul>`).join('')}</section><div id="exDetail"></div>`;
}

function finishRoutine() {
  const dr = S.draft;
  dr.note = $('#snote').value.trim();
  if (!dr.items.some(i => i.light && i.light !== 'omitido')) { toast('Marca al menos un ejercicio con el semáforo'); return; }
  dr.minutes = Math.round((Date.now() - dr.start) / 60000);
  if (dr.minutes < 5 || dr.minutes > 180 || dr.past) dr.minutes = dr.fixedMin || ROUTINES[dr.routine].minutes;
  const msgs = applySession(dr);
  S.sessions.push(dr);
  S.draft = null;
  if (msgs.length) S.messages.unshift({ date: today(), text: msgs });
  save(); go('hoy'); toast('Sesión guardada');
}

// ---------- Temporizador ----------
let timerInt = null;
function startTimer(sec) {
  clearInterval(timerInt);
  const el = $('#timerBar');
  let left = sec;
  const show = () => { el.innerHTML = `<span>${Math.floor(left / 60)}:${pad(left % 60)}</span><button data-act="stopTimer">Detener</button>`; };
  el.hidden = false; show();
  timerInt = setInterval(() => {
    left--; show();
    if (left <= 0) { clearInterval(timerInt); el.innerHTML = '<span>¡Listo!</span><button data-act="stopTimer">Cerrar</button>'; if (navigator.vibrate) navigator.vibrate(400); beep(); }
  }, 1000);
}
function beep() { try { const a = new AudioContext(); const o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); o.stop(a.currentTime + 0.4); } catch { } }

// ---------- HISTORIAL ----------
function viewHistorial() {
  const items = [
    ...S.sessions.map(s => ({ date: s.date, kind: 'sesion', s })),
    ...S.activities.map(a => ({ date: a.date, kind: 'act', a })),
  ].sort((x, y) => (y.date + (y.a ? y.a.time || '' : '')).localeCompare(x.date + (x.a ? x.a.time || '' : '')));
  let html = `<header class="page"><h1>Historial</h1></header>
  <section class="card"><button class="primary" data-act="pastRoutine">+ Registrar rutina ya hecha</button><button data-act="addActivity">+ Registrar otra actividad</button>
  <p class="muted">Las actividades del Fenix se importan en Ajustes.</p></section>`;
  if (!items.length) html += `<section class="card"><p class="muted">Aún no hay registros.</p></section>`;
  for (const x of items.slice(0, 120)) {
    if (x.kind === 'sesion') {
      const s = x.s; const c = k => s.items.filter(i => i.light === k).length;
      html += `<section class="card hist"><div class="row between"><b>${ROUTINES[s.routine].name}</b><span class="muted">${fmtShort(s.date)}</span></div>
      <p>${s.minutes} min · 🟢${c('verde')} 🟡${c('amarillo')} 🔴${c('rojo')}${s.painBefore !== null ? ` · dolor ${s.painBefore}→${s.painAfter ?? '?'}` : ''}</p>${s.note ? `<p class="muted">${esc(s.note)}</p>` : ''}
      <button class="link danger small" data-act="delSession" data-id="${s.id}">Borrar</button></section>`;
    } else {
      const a = x.a;
      html += `<section class="card hist"><div class="row between"><b>${esc(a.type)}</b><span class="muted">${fmtShort(a.date)}${a.time ? ' ' + esc(a.time) : ''}</span></div>
      <p>${[a.min && `${a.min} min`, a.km && `${a.km} km`, a.hr && `FC ${a.hr}`, a.kcal && `${a.kcal} kcal`, a.totalSets && `${a.totalSets} series`, a.totalReps && `${a.totalReps} reps`].filter(Boolean).join(' · ')}${a.source ? ` <span class="pill">${esc(a.source)}</span>` : ''}</p>${a.note ? `<p class="muted">${esc(a.note)}</p>` : ''}
      ${a.sets && a.sets.length ? `<ul class="plan">${groupSets(a.sets).map(g => `<li><span>${esc(g.name)}</span><small>${setsSummary(g.sets)}</small></li>`).join('')}</ul>` : ''}
      <button class="link danger small" data-act="delActivity" data-id="${a.id}">Borrar</button></section>`;
    }
  }
  return html;
}
function activityForm() {
  return modal(`<h2>Registrar actividad</h2>
    <label>Tipo<select id="aType">${['Remo Concept2', 'Fuerza Weider', 'Mancuernas', 'Caminata', 'Buceo', 'Natación', 'Bicicleta', 'Otra'].map(t => `<option>${t}</option>`).join('')}</select></label>
    <div class="row gap"><label class="grow">Fecha<input type="date" id="aDate" value="${today()}"></label><label class="grow">Minutos<input type="number" id="aMin" inputmode="numeric"></label></div>
    <div class="row gap"><label class="grow">FC media<input type="number" id="aHr" inputmode="numeric"></label><label class="grow">kcal<input type="number" id="aKcal" inputmode="numeric"></label><label class="grow">km<input type="number" step="0.01" id="aKm" inputmode="decimal"></label></div>
    <label>Nota<textarea id="aNote" rows="2"></textarea></label>
    <button class="primary" data-act="saveActivity">Guardar</button>`);
}
function num(v) { return v === '' || v === null || v === undefined ? null : Number(v); }

// ---------- TENDENCIAS ----------
function viewTendencias() {
  const days = Array.from({ length: 30 }, (_, i) => addDays(today(), i - 29));
  const pain = days.map(d => ({ x: d, y: S.checkins[d] ? S.checkins[d].pain : null }));
  const sleep = days.map(d => ({ x: d, y: S.checkins[d] && S.checkins[d].sleepH != null ? S.checkins[d].sleepH : null }));
  const sleepF = days.map(d => ({ x: d, y: S.checkins[d] && S.checkins[d].sleepFenix != null ? S.checkins[d].sleepFenix : (S.health[d] && S.health[d].sleepH) || null }));
  const diffs = days.filter(d => S.checkins[d] && S.checkins[d].sleepOwn && S.checkins[d].sleepFenix != null).map(d => S.checkins[d].sleepFenix - S.checkins[d].sleepH);
  const gap = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : null;
  // minutos por semana (8 semanas, semana inicia lunes)
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(monday(today()), (i - 7) * 7));
  const mins = weeks.map(w => {
    const end = addDays(w, 7);
    const m = S.sessions.filter(s => s.date >= w && s.date < end).reduce((a, s) => a + (s.minutes || 0), 0)
      + S.activities.filter(a => a.date >= w && a.date < end).reduce((a, x) => a + (x.min || 0), 0);
    return { x: w, y: m };
  });
  const avg = arr => { const v = arr.filter(p => p.y !== null); return v.length ? (v.reduce((a, p) => a + p.y, 0) / v.length) : null; };
  const a7 = avg(pain.slice(-7)), p7 = avg(pain.slice(-14, -7));
  const trend = a7 !== null && p7 !== null ? (a7 < p7 - 0.4 ? 'bajando ↓' : a7 > p7 + 0.4 ? 'subiendo ↑' : 'estable') : '–';
  return `<header class="page"><h1>Progreso</h1></header>
  <section class="card"><div class="stats">
    <div><span class="big">${a7 !== null ? a7.toFixed(1) : '–'}</span><small>dolor prom. 7 días</small></div>
    <div><span class="big">${trend}</span><small>vs semana anterior</small></div>
    <div><span class="big">${mins[7].y}</span><small>min ejercicio esta semana</small></div>
  </div></section>
  <section class="card"><h3>Dolor al despertar (0-10), últimos 30 días</h3>${lineChart(pain, 0, 10, 'pain')}${tableView(pain, 'Dolor')}</section>
  <section class="card"><h3>Horas de sueño, últimos 30 días</h3>
    <div class="legend"><span class="sw s1"></span>Según tú <span class="sw s2"></span>Según el Fenix</div>
    ${lineChart(sleep, 0, 10, 'sleep', sleepF)}
    ${gap !== null ? `<p class="muted">En promedio el Fenix marca ${Math.abs(gap).toFixed(1)} h ${gap >= 0 ? 'más' : 'menos'} de lo que tú registras (${diffs.length} noches comparadas).</p>` : ''}
    ${tableView(sleep, 'Horas (tú)')}</section>
  <section class="card"><h3>Minutos de ejercicio por semana</h3>${barChart(mins)}${tableView(mins, 'Minutos', true)}</section>`;
}
function tableView(arr, label, week) {
  const rows = arr.filter(p => p.y !== null && p.y !== 0 || week).map(p => `<tr><td>${week ? 'Sem. ' : ''}${fmtShort(p.x)}</td><td>${p.y ?? '–'}</td></tr>`).join('');
  return `<details><summary>Ver tabla</summary><table><tr><th>Fecha</th><th>${label}</th></tr>${rows || '<tr><td colspan="2">Sin datos</td></tr>'}</table></details>`;
}
function lineChart(pts, min, max, id, pts2) {
  const W = 320, H = 150, L = 26, R = 8, T = 10, B = 22;
  const x = i => L + i * (W - L - R) / (pts.length - 1);
  const y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  let path = '', pen = false;
  pts.forEach((p, i) => { if (p.y === null) { pen = false; return; } path += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)} `; pen = true; });
  const grid = [0, 5, 10].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('');
  const lbls = [0, 14, 29].map(i => `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 29 ? 'end' : 'middle'}">${fmtShort(pts[i].x)}</text>`).join('');
  let path2 = ''; pen = false;
  (pts2 || []).forEach((p, i) => { if (p.y === null) { pen = false; return; } path2 += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)} `; pen = true; });
  const dots = pts.map((p, i) => p.y === null ? '' : `<circle class="dot" cx="${x(i)}" cy="${y(p.y)}" r="4"/>`).join('')
    + (pts2 || []).map((p, i) => p.y === null ? '' : `<circle class="dot d2" cx="${x(i)}" cy="${y(p.y)}" r="3.5"/>`).join('');
  const hits = pts.map((p, i) => (p.y === null && !(pts2 && pts2[i].y !== null)) ? '' : `<rect class="hit" x="${x(i) - 5}" y="${T}" width="10" height="${H - T - B}" data-tip="${fmtShort(p.x)}: ${p.y ?? '–'}${pts2 ? ` (Fenix ${pts2[i].y ?? '–'})` : ''}"/>`).join('');
  const has = pts.some(p => p.y !== null);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}">${grid}${lbls}${path2 ? `<path class="line l2" d="${path2}"/>` : ''}<path class="line" d="${path}"/>${dots}${hits}${has ? '' : `<text class="axis" x="${W / 2}" y="${H / 2}" text-anchor="middle">Sin registros todavía</text>`}</svg><div class="tip"></div></div>`;
}
function barChart(pts) {
  const W = 320, H = 150, L = 30, R = 8, T = 10, B = 22;
  const max = Math.max(60, ...pts.map(p => p.y));
  const bw = (W - L - R) / pts.length;
  const y = v => T + (H - T - B) * (1 - v / max);
  const bars = pts.map((p, i) => {
    const h = (H - T - B) * p.y / max; const bx = L + i * bw + 3;
    return `<path class="bar" d="M${bx},${H - B} V${H - B - h + Math.min(4, h)} q0,-${Math.min(4, h)} ${Math.min(4, h)},-${Math.min(4, h)} H${bx + bw - 6 - Math.min(4, h)} q${Math.min(4, h)},0 ${Math.min(4, h)},${Math.min(4, h)} V${H - B} Z"/>
    <rect class="hit" x="${bx}" y="${T}" width="${bw - 6}" height="${H - T - B}" data-tip="Semana del ${fmtShort(p.x)}: ${p.y} min"/>`;
  }).join('');
  const grid = [0, Math.round(max / 2), max].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('');
  const lbls = [0, 7].map(i => `<text class="axis" x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${fmtShort(pts[i].x)}</text>`).join('');
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}">${grid}${bars}${lbls}</svg><div class="tip"></div></div>`;
}

// ---------- NOTAS ----------
const NOTE_KINDS = ['Indicación médica', 'Cita', 'Pregunta para el médico', 'Fisioterapia', 'Otra'];
function viewNotas() {
  const list = [...S.notes].sort((a, b) => b.date.localeCompare(a.date));
  return `<header class="page"><h1>Notas médicas</h1></header>
  <section class="card">
    <div class="row gap"><label class="grow">Tipo<select id="nKind">${NOTE_KINDS.map(k => `<option>${k}</option>`).join('')}</select></label><label class="grow">Fecha<input type="date" id="nDate" value="${today()}"></label></div>
    <label>Texto<textarea id="nText" rows="3"></textarea></label>
    <button class="primary" data-act="saveNote">Agregar nota</button>
  </section>
  <section class="card"><button data-act="report">📋 Resumen de 4 semanas para mi médico</button></section>
  ${list.map(n => `<section class="card hist"><div class="row between"><span class="pill">${esc(n.kind)}</span><span class="muted">${fmtShort(n.date)}</span></div><p>${esc(n.text).replace(/\n/g, '<br>')}</p><button class="link danger small" data-act="delNote" data-id="${n.id}">Borrar</button></section>`).join('')}`;
}
function reportText() {
  const end = today(), start = addDays(end, -27);
  const cs = Object.entries(S.checkins).filter(([d]) => d >= start && d <= end).sort();
  const pains = cs.map(([, c]) => c.pain);
  const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '–';
  const first = pains.slice(0, Math.ceil(pains.length / 2)), second = pains.slice(Math.ceil(pains.length / 2));
  const sess = S.sessions.filter(s => s.date >= start);
  const acts = S.activities.filter(a => a.date >= start);
  const reds = {};
  sess.forEach(s => s.items.forEach(i => { if (i.light === 'rojo') reds[i.id] = (reds[i.id] || 0) + 1; }));
  const analg = cs.filter(([, c]) => c.analgesic);
  const alarms = cs.filter(([, c]) => c.alarms && c.alarms.length);
  const qs = S.notes.filter(n => n.kind === 'Pregunta para el médico' && n.date >= addDays(end, -90));
  const lines = [
    `Resumen ${fmtShort(start)} – ${fmtShort(end)}`,
    '',
    `Dolor lumbar al despertar: promedio ${avg(pains)}/10 (${pains.length} registros). Primera mitad ${avg(first)}, segunda mitad ${avg(second)}. Mínimo ${pains.length ? Math.min(...pains) : '–'}, máximo ${pains.length ? Math.max(...pains) : '–'}.`,
    `Sueño promedio: ${avg(cs.map(([, c]) => c.sleepH).filter(v => v != null))} h según mi registro; ${avg(cs.map(([, c]) => c.sleepFenix).filter(v => v != null))} h según el Fenix.`,
    `Sesiones de rutina: ${sess.length}. Otras actividades: ${acts.length} (${acts.reduce((a, x) => a + (x.min || 0), 0)} min).`,
    `Ejercicios con dolor >5 durante la ejecución: ${Object.keys(reds).length ? Object.entries(reds).map(([id, n]) => `${EXERCISES[id].name} (${n})`).join(', ') : 'ninguno'}.`,
    `Niveles actuales: ${Object.keys(EXERCISES).filter(id => !EXERCISES[id].fixed).map(id => `${EXERCISES[id].name} ${lvl(id).level}/${EXERCISES[id].levels.length}`).join('; ')}.`,
    S.settings.medName ? `${S.settings.medName}: tomado ${cs.filter(([, c]) => c.med).length} de ${cs.length} días registrados.` : '',
    `Días con analgésico: ${analg.length}${analg.length ? ' (' + analg.map(([d, c]) => `${fmtShort(d)}: ${c.analgesic}`).join('; ') + ')' : ''}.`,
    alarms.length ? `Datos de alarma reportados: ${alarms.map(([d, c]) => `${fmtShort(d)}: ${c.alarms.join(', ')}`).join('; ')}.` : 'Sin datos de alarma reportados.',
    qs.length ? '\nPreguntas:\n' + qs.map(q => '- ' + q.text).join('\n') : '',
  ];
  return lines.filter(l => l !== '').join('\n');
}

// ---------- AJUSTES ----------
function viewAjustes() {
  return `<header class="page"><h1>Ajustes</h1></header>
  <section class="card"><h2>Respaldo cifrado</h2>
    <p>Crea un archivo protegido con contraseña. Guárdalo en iCloud Drive o en Archivos. Sirve para no perder datos y para pasarlos al iPad o la Mac.</p>
    <label>Contraseña del respaldo<input type="password" id="bkPass" autocomplete="new-password"></label>
    <button class="primary" data-act="exportBk">Crear respaldo</button>
    <label class="filebtn">Restaurar respaldo<input type="file" id="bkFile" accept=".json,application/json"></label>
    <p class="muted">Si olvidas la contraseña, el respaldo no se puede abrir. Nadie puede recuperarla.</p>
  </section>
  <section class="card"><h2>Foto de portada</h2>
    <p class="muted">Se guarda solo en este iPhone y aparece en la pantalla Semana.</p>
    ${S.settings.cover ? `<img class="coverprev" src="${S.settings.cover}" alt="">` : ''}
    <label class="filebtn">${S.settings.cover ? 'Cambiar foto' : 'Elegir foto'}<input type="file" id="coverFile" accept="image/*"></label>
    ${S.settings.cover ? '<button class="link danger" data-act="removeCover">Quitar foto</button>' : ''}
  </section>
  <section class="card"><h2>Días de entrenamiento</h2>
    <p class="muted">Recomendado: 4 o 5 días. Se alternan fuerza y remo + piso; los demás días son descanso activo (movilidad 12 min).</p>
    <div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${S.settings.trainDays.includes(d) ? 'sel' : ''}" data-act="toggleDay" data-day="${d}">${DIAS[d].slice(0, 3)}</button>`).join('')}</div>
    <p>${S.settings.trainDays.length} días por semana${S.settings.trainDays.length < 4 || S.settings.trainDays.length > 5 ? ' · <span class="warnt">fuera de tu rango habitual de 4-5</span>' : ''}</p>
  </section>
  <section class="card"><h2>Pesos y series del Fenix</h2>
    <p>Así no registras dos veces: tú anotas en el Fenix y la app lee series, repeticiones y kilos del archivo de la actividad.</p>
    <ol class="steps"><li>En Safari abre connect.garmin.com e inicia sesión.</li><li>Abre la actividad de fuerza → engrane ⚙︎ → <b>Exportar archivo</b> (o “Exportar original”).</li><li>Se guarda un .zip en Archivos. Tócalo aquí abajo.</li></ol>
    <label class="filebtn">Importar actividad del Fenix (.zip o .fit)<input type="file" id="fitFile" accept=".zip,.fit,application/zip,application/octet-stream"></label>
  </section>
  <section class="card"><h2>Mandar rutinas al Fenix</h2>
    <p>Genera tus rutinas con los niveles actuales para que el reloj te guíe ejercicio por ejercicio.</p>
    <div class="row gap"><button data-act="exportFit" data-k="fuerza">Fuerza (.fit)</button><button data-act="exportFit" data-k="remo">Remo (.fit)</button><button data-act="exportFit" data-k="piso">Piso (.fit)</button><button data-act="exportFit" data-k="descanso">Movilidad (.fit)</button></div>
    <p class="muted small">Pásalos a la Mac (AirDrop), conecta el Fenix por cable y cópialos a la carpeta GARMIN/NewFiles del reloj. Aparecen en Entrenamientos.</p>
    <button class="link" data-act="recipe">Prefiero crearlas a mano en Garmin Connect: ver receta</button>
  </section>
  <section class="card"><h2>Sueño y actividades de Apple Salud</h2>
    <p><b>Atajo de Salud:</b> corre tu atajo y luego toca:</p>
    <button data-act="pasteHealth">Pegar datos de Salud</button>
    <textarea id="healthText" rows="3" placeholder="O pega aquí el texto del atajo"></textarea>
    <button class="small" data-act="importHealthText">Importar texto</button>
    <p><b>CSV de Garmin Connect:</b> en connect.garmin.com → Actividades → Exportar CSV.</p>
    <label class="filebtn">Importar CSV de actividades<input type="file" id="csvFile" accept=".csv,text/csv"></label>
    <button class="small" data-act="proposeLevels">Ajustar niveles según mi historial</button>
  </section>
  <section class="card"><h2>Cuidados y medicamento</h2>
    <label>Medicamento diario<input id="setMed" value="${esc(S.settings.medName)}"></label>
    ${Object.entries(CARES).map(([k, t]) => `<label class="check"><input type="checkbox" data-setcare="${k}" ${S.settings.cares[k] ? 'checked' : ''}> ${t}</label>`).join('')}
    <label class="check"><input type="checkbox" id="setMck" ${S.settings.mckenzie ? 'checked' : ''}> Incluir ejercicios McKenzie</label>
    <button data-act="saveSettings">Guardar</button>
  </section>
  <section class="card"><h2>Niveles de ejercicio</h2><p class="muted">Ajusta a mano si tu fisio te lo indica.</p>
    ${Object.entries(EXERCISES).filter(([, e]) => !e.fixed).map(([id, e]) => `<div class="lvlrow"><span>${e.name}<br><small class="muted">${presc(id).label}</small></span><span class="row"><button class="small" data-act="lvl" data-id="${id}" data-d="-1">−</button><b>${lvl(id).level}</b><button class="small" data-act="lvl" data-id="${id}" data-d="1">+</button></span></div>`).join('')}
  </section>
  <section class="card"><h2>Privacidad</h2><p>Tus datos viven solo en este dispositivo. La app no envía nada a internet. Si borras los datos de Safari o la app de la pantalla de inicio, se pierden: por eso el respaldo.</p>
    <button class="link danger" data-act="wipe">Borrar todos mis datos</button></section>`;
}

// ---------- Importación de Salud / Garmin ----------
function importHealthText(txt) {
  if (!txt || !txt.trim()) { toast('No hay texto para importar'); return; }
  let date = today(); const h = {}; let acts = 0;
  for (const raw of txt.split(/\r?\n|;(?=\s*\w+=)/)) {
    const m = raw.match(/^\s*([\wáéíóúñ_]+)\s*[=:]\s*(.+?)\s*$/i);
    if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2];
    const n = parseFloat(v.replace(',', '.'));
    if (k === 'fecha') date = v.slice(0, 10);
    else if (/sue/.test(k)) h.sleepH = k.includes('min') ? +(n / 60).toFixed(1) : +n.toFixed(1);
    else if (/reposo|rhr/.test(k)) h.rhr = Math.round(n);
    else if (/vfc|hrv/.test(k)) h.hrv = Math.round(n);
    else if (/pasos|steps/.test(k)) h.steps = Math.round(n);
    else if (/entreno|workout/.test(k)) {
      const [type, start, min, hr, kcal, km] = v.split('|').map(s => s.trim());
      const d = (start || date).slice(0, 10);
      const a = { id: uid(), date: d, time: (start || '').slice(11, 16), type: type || 'Entrenamiento', min: num(min) && Math.round(num(min)), hr: num(hr) && Math.round(num(hr)), kcal: num(kcal) && Math.round(num(kcal)), km: num(km), source: 'Salud' };
      if (!S.activities.some(x => x.date === a.date && x.time === a.time && x.type === a.type)) { S.activities.push(a); acts++; }
    }
  }
  if (Object.keys(h).length) S.health[date] = Object.assign(S.health[date] || {}, h);
  save(); render();
  toast(`Importado: ${Object.keys(h).length} datos del día y ${acts} entrenamientos`);
}

function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
function importGarminCSV(text) {
  const rows = parseCSV(text.replace(/^﻿/, ''));
  if (rows.length < 2) { toast('El archivo no tiene actividades'); return; }
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const hdr = rows[0].map(norm);
  const col = (...res) => hdr.findIndex(h => res.some(r => r.test(h)));
  const cType = col(/^activity type$/, /^tipo de actividad$/, /tipo/);
  const cDate = col(/^date$/, /^fecha$/);
  const cTitle = col(/^title$/, /^titulo$/);
  const cDist = col(/^distance$/, /^distancia$/);
  const cCal = col(/^calories$/, /^calorias$/);
  const cTime = col(/^time$/, /^tiempo$/, /^duracion$/);
  const cHr = col(/^avg hr$/, /fc media/, /frecuencia cardiaca media/);
  const cSets = col(/^total sets$/, /series totales/, /^series$/);
  const cReps = col(/^total reps$/, /repeticiones totales/, /^repeticiones$/);
  if (cDate < 0) { toast('No reconocí el formato del CSV'); return; }
  const n = s => { if (s == null) return null; const v = parseFloat(String(s).replace(/,/g, '').replace(/[^\d.]/g, '')); return isNaN(v) ? null : v; };
  const dur = s => { if (!s) return null; const p = s.split(':').map(parseFloat); if (p.some(isNaN)) return null; return Math.round(p.length === 3 ? p[0] * 60 + p[1] + p[2] / 60 : p[0] + (p[1] || 0) / 60); };
  let added = 0;
  for (const r of rows.slice(1)) {
    const dt = (r[cDate] || '').trim();
    const m = dt.match(/(\d{4})-(\d{2})-(\d{2})[ T]?(\d{2}:\d{2})?/);
    if (!m) continue;
    const rawType = cType >= 0 ? r[cType] : '';
    const a = { id: uid(), date: `${m[1]}-${m[2]}-${m[3]}`, time: m[4] || '', type: typeES(rawType) || (cTitle >= 0 && r[cTitle]) || 'Actividad', kind: kindOf(rawType), min: cTime >= 0 ? dur(r[cTime]) : null, hr: cHr >= 0 ? n(r[cHr]) : null, kcal: cCal >= 0 ? n(r[cCal]) : null, km: cDist >= 0 ? n(r[cDist]) || null : null, totalSets: cSets >= 0 ? n(r[cSets]) : null, totalReps: cReps >= 0 ? n(r[cReps]) : null, source: 'Garmin' };
    if (S.activities.some(x => x.date === a.date && x.time === a.time)) continue;
    S.activities.push(a); added++;
  }
  save(); render(); toast(`${added} actividades nuevas importadas`);
  if (added) setTimeout(() => proposeLevels(), 400);
}
function kindOf(t) { t = (t || '').toLowerCase(); return /row|remo/.test(t) ? 'remo' : /strength|fuerza/.test(t) ? 'fuerza' : /walk|camin|hik|sender/.test(t) ? 'caminata' : 'otra'; }
function typeES(t) { const k = kindOf(t); return { remo: 'Remo', fuerza: 'Fuerza', caminata: /hik|sender/i.test(t) ? 'Senderismo' : 'Caminata' }[k] || t; }

// Ajusta los niveles de inicio según tu historial de Garmin (últimas 4 semanas).
// La bisagra y McKenzie siempre empiezan en el nivel más bajo, como pediste.
function historyProfile() {
  const since = addDays(today(), -28);
  const acts = S.activities.filter(a => a.date >= since);
  const str = acts.filter(a => (a.kind || kindOf(a.type)) === 'fuerza' || (a.sets && a.sets.length));
  const row = acts.filter(a => (a.kind || kindOf(a.type)) === 'remo' && a.min);
  const med = v => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
  return { weeks: 4, strN: str.length, strMin: med(str.map(a => a.min).filter(Boolean)), strSets: med(str.map(a => a.totalSets).filter(Boolean)), rowN: row.length, rowMin: med(row.map(a => a.min)), rowHr: med(row.map(a => a.hr).filter(Boolean)), sessionsPerWeek: +(acts.filter(a => (a.min || 0) >= 20).length / 4).toFixed(1) };
}
function suggestedLevels(h) {
  const out = {};
  if (h.strN >= 4 && (h.strMin || 0) >= 35) Object.assign(out, { sentadilla: 3, remoMancuerna: 3, pressPecho: 3, jalon: 3, pallof: 2, maleta: 2, puente: 2, puenteMarcha: 2, birddog: 2, deadbug: 2, curlup: 2, plancha: 2, planchaFrontal: 2, abduccion: 2 });
  if (h.rowN >= 1 && h.rowMin) { const lv = EXERCISES.remoC2.levels.map((l, i) => [l.min, i + 1, l.intervals]).filter(([m, , iv]) => !iv && m <= h.rowMin * 0.9).pop(); if (lv) out.remoC2 = Math.min(lv[1], 6); }
  return Object.fromEntries(Object.entries(out).filter(([id, l]) => l > lvl(id).level));
}
function proposeLevels() {
  const h = historyProfile(), sug = suggestedLevels(h);
  const lines = Object.entries(sug).map(([id, l]) => `<li><span>${EXERCISES[id].name}</span><small>nivel ${lvl(id).level} → ${l}: ${EXERCISES[id].levels[l - 1].label}</small></li>`).join('');
  modal(`<h2>Tu historial de Garmin</h2>
    <p>Últimas 4 semanas: <b>${h.strN}</b> sesiones de fuerza${h.strMin ? ` (mediana ${h.strMin} min${h.strSets ? `, ${h.strSets} series` : ''})` : ''}, <b>${h.rowN}</b> de remo${h.rowMin ? ` (mediana ${h.rowMin} min${h.rowHr ? `, FC media ${h.rowHr}` : ''})` : ''}. Unas ${h.sessionsPerWeek} sesiones por semana.</p>
    ${h.rowHr && h.rowHr > 125 ? '<p class="warnt">Tu remo va a una FC media alta para ser zona 2. Revisa tus zonas en el Fenix: la mayor parte del remo debería ser suave.</p>' : ''}
    ${lines ? `<p>Ya tienes base, así que no tiene caso empezar desde cero. Propongo subir estos niveles de inicio:</p><ul class="plan">${lines}</ul>
    <p class="muted small">La bisagra y McKenzie se quedan en el nivel más bajo para ver cómo responde tu dolor. El semáforo sigue ajustando todo.</p>
    <button class="primary" data-act="applyLevels">Aplicar estos niveles</button>` : '<p>Tus niveles ya van de acuerdo con tu historial.</p>'}`);
}

// ---------- Respaldo cifrado (AES-GCM + PBKDF2) ----------
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function exportBackup() {
  const pass = $('#bkPass').value;
  if (pass.length < 8) { toast('Usa una contraseña de al menos 8 caracteres'); return; }
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(S)));
  // b64 en bloques para no exceder límites con datos grandes
  const bytes = new Uint8Array(data); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const out = JSON.stringify({ app: 'alexhs', v: 1, salt: b64(salt), iv: b64(iv), data: btoa(bin) });
  await shareFile(out, `respaldo-alexhs-${today()}.json`, 'application/json');
}
async function shareFile(content, name, type) {
  const file = new File([content], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); toast('Archivo listo'); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
  toast('Archivo descargado');
}

// ---------- Garmin: importar series del Fenix y exportar rutinas ----------
const GNAME = { gato: 'Cat Camel', basculacion: 'Neutral Pelvic Position', rodillasPecho: 'Lying Knee To Chest Stretch', isquios: 'Hamstring Stretch', piriforme: 'Lying Piriformis Stretch', mckenzie: 'Cobra', puente: 'Hip Raise', puenteMarcha: 'Marching Hip Raise', birddog: 'Quadruped With Leg Lift', deadbug: 'Dead Bug', curlup: 'McGill Curl-Up', plancha: 'Side Plank', planchaFrontal: 'Kneeling Plank', abduccion: 'Side Lying Leg Raise', sentadilla: 'Goblet Squat', bisagra: 'Romanian Deadlift', remoMancuerna: 'Dumbbell Row', pressPecho: 'Bench Press (categoría)', jalon: 'Lat Pulldown', pallof: 'Cable Core Press', maleta: "Farmer's Walk", remoC2: 'Rowing Machine', remoC2warm: 'Rowing Machine' };
function exFromGarmin(cat, name) {
  const all = Object.entries(EXERCISES).filter(([, e]) => e.g && e.g[0] === cat);
  const exact = all.find(([, e]) => e.g[1] === name);
  return (exact || all[0] || [null])[0];
}
async function importFit(file) {
  try {
    const a = await readFitFile(file);
    const date = ymd(a.date), time = `${pad(a.date.getHours())}:${pad(a.date.getMinutes())}`;
    const sets = a.sets.map(x => Object.assign(x, { exId: exFromGarmin(x.cat, x.name) }));
    const type = sets.length ? 'Fuerza (Fenix)' : a.sport === 15 ? 'Remo (Fenix)' : a.sport === 11 ? 'Caminata (Fenix)' : 'Actividad (Fenix)';
    if (S.activities.some(x => x.date === date && x.time === time && x.source === 'Fenix')) { toast('Esa actividad ya estaba importada'); return; }
    S.activities.push({ id: uid(), date, time, type, min: a.min, hr: a.hr, kcal: a.kcal, km: a.km, source: 'Fenix', sets });
    save(); render();
    toast(sets.length ? `Importadas ${sets.length} series de ${new Set(sets.map(x => x.exId || x.cat)).size} ejercicios` : 'Actividad importada');
  } catch (e) { toast('No pude leer ese archivo. Usa el .zip o .fit exportado de Garmin Connect.'); }
}
function setsSummary(sets) {
  const reps = sets.map(x => x.reps).filter(v => v != null), kgs = sets.map(x => x.kg).filter(v => v);
  return `${sets.length} ${sets.length === 1 ? 'serie' : 'series'}${reps.length ? ' · ' + reps.join('/') + ' reps' : ''}${kgs.length ? ' · ' + Math.max(...kgs) + ' kg' : ''}`;
}
function groupSets(sets) {
  const g = {};
  for (const x of sets) { const k = x.exId || 'c' + x.cat; (g[k] = g[k] || []).push(x); }
  return Object.entries(g).map(([k, v]) => ({ name: EXERCISES[k] ? EXERCISES[k].name : (GARMIN_CAT[v[0].cat] || 'Ejercicio'), sets: v }));
}
function lastFenix(exId) {
  const acts = S.activities.filter(a => a.sets && a.sets.some(x => x.exId === exId)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  if (!acts.length) return null;
  return { date: acts[0].date, sets: acts[0].sets.filter(x => x.exId === exId) };
}
function fitSteps(ids) {
  const steps = [];
  for (const id of ids) {
    const ex = EXERCISES[id], p = presc(id), g = ex.g || [];
    if (ex.cardio === 'rowing' || ex.warm) {
      if (ex.warm || !p.intervals) {
        if (!ex.warm && p.min > 8) steps.push({ kind: 'time', value: 300, intensity: 2, cat: g[0], ex: g[1], notes: 'Calentamiento suave' });
        steps.push({ kind: 'time', value: (ex.warm ? p.min : p.min - (p.min > 8 ? 5 : 0)) * 60, intensity: ex.warm ? 2 : 0, cat: g[0], ex: g[1], notes: ex.warm ? 'Calentamiento muy suave' : 'Zona 2: puedes platicar' });
      } else {
        steps.push({ kind: 'time', value: 600, intensity: 2, cat: g[0], ex: g[1], notes: 'Calentamiento zona 1-2' });
        const first = steps.length;
        steps.push({ kind: 'time', value: 60, intensity: 0, cat: g[0], ex: g[1], notes: 'Firme (zona 3-4)' });
        steps.push({ kind: 'time', value: 120, intensity: 4, cat: g[0], ex: g[1], notes: 'Suave' });
        steps.push({ kind: 'repeat', back: first, times: p.intervals });
        steps.push({ kind: 'time', value: Math.max(5, p.min - 10 - p.intervals * 3) * 60, intensity: 3, cat: g[0], ex: g[1], notes: 'Zona 2 y enfriamiento' });
      }
      continue;
    }
    if (ex.cardio) { steps.push({ kind: 'time', value: p.min * 60, intensity: 0, notes: ex.name }); continue; }
    const first = steps.length;
    steps.push({ kind: p.reps ? 'reps' : p.sec ? 'time' : 'open', value: p.reps || p.sec, intensity: 0, cat: g[0], ex: g[1], kg: p.kg || null, notes: p.label });
    if ((p.sets || 1) > 1) {
      steps.push({ kind: 'time', value: ex.block === 'fuerza' ? 75 : 30, intensity: 1, notes: 'Descanso' });
      steps.push({ kind: 'repeat', back: first, times: p.sets });
    }
  }
  return steps;
}
const FIT_PACKS = {
  fuerza: () => ({ name: 'AHS Fuerza', sport: 10, sub: 20, ids: routineItems('fuerza') }),
  remo: () => ({ name: 'AHS Remo', sport: 15, sub: 14, ids: ['remoC2'] }),
  piso: () => ({ name: 'AHS Piso', sport: 10, sub: 20, ids: routineItems('cardio').filter(id => id !== 'remoC2') }),
  descanso: () => ({ name: 'AHS Movilidad', sport: 10, sub: 19, ids: routineItems('descanso') }),
};
async function exportFit(k) {
  const pk = FIT_PACKS[k]();
  const bytes = buildWorkoutFit(pk.name, pk.sport, pk.sub, fitSteps(pk.ids));
  await shareFile(bytes, `${pk.name.replace(/\s+/g, '_')}.fit`, 'application/octet-stream');
}
function showRecipe() {
  const block = (title, ids) => `<h3>${title}</h3><ol class="steps">${ids.map(id => { const p = presc(id), ex = EXERCISES[id]; return `<li><b>${ex.name}</b> — ${p.label}${GNAME[id] ? `<br><small class="muted">En Garmin búscalo como: ${GNAME[id]}</small>` : ''}</li>`; }).join('')}</ol>`;
  modal(`<h2>Receta para Garmin Connect</h2>
  <p>En la app Garmin Connect: <b>Más → Entrenamiento y planificación → Entrenamientos → Crear entrenamiento → Fuerza</b>. Agrega cada ejercicio con sus series, repeticiones y peso. Guarda y toca <b>Enviar al dispositivo</b>. Los nombres de los menús pueden variar un poco según la versión.</p>
  ${block('AHS Fuerza', routineItems('fuerza'))}
  ${block('AHS Piso', routineItems('cardio').filter(id => id !== 'remoC2'))}
  ${block('AHS Remo (entrenamiento de remo en interior)', ['remoC2'])}
  <p class="muted small">Cuando la app suba un nivel, actualiza el peso o las repeticiones en Connect.</p>`);
}
async function importBackup(file) {
  const pass = $('#bkPass').value;
  if (!pass) { toast('Escribe primero la contraseña del respaldo'); return; }
  try {
    const j = JSON.parse(await file.text());
    const key = await deriveKey(pass, unb64(j.salt));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, key, unb64(j.data));
    const data = JSON.parse(new TextDecoder().decode(plain));
    if (!confirmBox('Esto reemplazará los datos de este dispositivo con los del respaldo.')) return;
    S = Object.assign(blankState(), data); save(); render(); toast('Respaldo restaurado');
  } catch { toast('Contraseña incorrecta o archivo dañado'); }
}

// ---------- Foto de portada (se reduce y se guarda solo aquí) ----------
async function setCover(file) {
  try {
    const bmp = await createImageBitmap(file);
    const W = 900, sc = Math.min(1, W / bmp.width);
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    S.settings.cover = c.toDataURL('image/jpeg', 0.8); save(); render(); toast('Foto guardada');
  } catch { toast('No pude abrir esa foto'); }
}

// ---------- Modal / confirmación ----------
function modal(inner) { const m = $('#modal'); m.innerHTML = `<div class="sheet"><button class="close" data-act="closeModal">✕</button>${inner}</div>`; m.hidden = false; return m; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
function confirmBox(t) { return window.confirm(t); }

// ---------- Eventos ----------
document.addEventListener('click', async e => {
  const t = e.target.closest('button, [data-act]');
  if (!t) return;
  // escalas y segmentos
  const sc = t.closest('.scale, .seg');
  if (sc && t.dataset.v !== undefined) {
    sc.querySelectorAll('button').forEach(b => b.classList.remove('sel'));
    t.classList.add('sel');
    if (S.draft && (sc.dataset.name === 'painBefore' || sc.dataset.name === 'painAfter')) { S.draft[sc.dataset.name] = Number(t.dataset.v); save(); }
    return;
  }
  const li = t.closest('.lights');
  if (li && t.dataset.light) {
    const i = Number(li.dataset.i);
    S.draft.items[i].light = t.dataset.light; save();
    li.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b === t));
    const card = $('#ex' + i); card.className = `card ex done ${t.dataset.light}`;
    const next = $('#ex' + (i + 1)); if (next) setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    return;
  }
  const act = t.dataset.act;
  if (t.closest('#tabs')) { go(t.dataset.v); return; }
  switch (act) {
    case 'saveCheckin': saveCheckin(); break;
    case 'editCheckin': { const d = today(); $('#main').innerHTML = `<header class="page"><h1>Hoy</h1></header>` + checkinForm(S.checkins[d], S.health[d]); S._editing = true; break; }
    case 'setRoutine': S.settings.routineOverride[t.dataset.d || today()] = t.dataset.r; closeModal(); for (const k of Object.keys(S.settings.routineOverride)) if (k < addDays(today(), -30)) delete S.settings.routineOverride[k]; if (S.draft && S.draft.date === today() && !S.draft.items.some(i => i.light)) S.draft = null; save(); render(); break;
    case 'startRoutine': startRoutine(); break;
    case 'dayDetail': dayDetail(t.dataset.d); break;
    case 'resetDay': delete S.settings.routineOverride[t.dataset.d]; save(); closeModal(); render(); break;
    case 'toggleDay': { const d = Number(t.dataset.day); const a = S.settings.trainDays; const i = a.indexOf(d); if (i >= 0) a.splice(i, 1); else a.push(d); save(); render(); break; }
    case 'exportFit': exportFit(t.dataset.k); break;
    case 'recipe': showRecipe(); break;
    case 'applyLevels': { const sug = suggestedLevels(historyProfile()); for (const [id, l] of Object.entries(sug)) { const st = lvl(id); st.level = l; st.greens = 0; st.pendingUp = null; } save(); closeModal(); render(); toast('Niveles ajustados a tu historial'); break; }
    case 'proposeLevels': proposeLevels(); break;
    case 'removeCover': delete S.settings.cover; save(); render(); break;
    case 'finishRoutine': finishRoutine(); break;
    case 'cancelRoutine': if (confirmBox('¿Descartar la sesión en curso?')) { S.draft = null; save(); go('hoy'); } break;
    case 'timer': startTimer(Number(t.dataset.s)); break;
    case 'stopTimer': clearInterval(timerInt); $('#timerBar').hidden = true; break;
    case 'showEx': { const id = t.dataset.id; modal(exerciseCard(id, 0, null)); break; }
    case 'addActivity': activityForm(); break;
    case 'pastRoutine': modal(`<h2>Registrar rutina ya hecha</h2>
      <label>¿Qué día?<input type="date" id="prDate" value="${today()}" max="${today()}"></label>
      <label>Rutina<select id="prRoutine">${Object.entries(ROUTINES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label>
      <label>Duración (min)<input type="number" id="prMin" inputmode="numeric" placeholder="aprox."></label>
      <p class="muted small">Después marcas el semáforo de cada ejercicio que hiciste y omites los que no.</p>
      <button class="primary" data-act="startPast">Continuar</button>`); break;
    case 'startPast': {
      const d = $('#prDate').value || today(), rk = $('#prRoutine').value;
      S.draft = { id: uid(), date: d > today() ? today() : d, routine: rk, start: Date.now(), past: true, fixedMin: num($('#prMin').value), painBefore: null, painAfter: null, items: routineItems(rk).map(id => ({ id, light: null, level: lvl(id).level })) };
      save(); closeModal(); go('rutina'); break;
    }
    case 'saveActivity': {
      S.activities.push({ id: uid(), date: $('#aDate').value || today(), time: '', type: $('#aType').value, min: num($('#aMin').value), hr: num($('#aHr').value), kcal: num($('#aKcal').value), km: num($('#aKm').value), note: $('#aNote').value.trim(), source: 'Manual' });
      save(); closeModal(); render(); toast('Actividad guardada'); break;
    }
    case 'delActivity': if (confirmBox('¿Borrar esta actividad?')) { S.activities = S.activities.filter(a => a.id !== t.dataset.id); save(); render(); } break;
    case 'delSession': if (confirmBox('¿Borrar esta sesión? Los niveles no se recalculan.')) { S.sessions = S.sessions.filter(a => a.id !== t.dataset.id); save(); render(); } break;
    case 'saveNote': { const txt = $('#nText').value.trim(); if (!txt) { toast('Escribe la nota'); break; } S.notes.push({ id: uid(), kind: $('#nKind').value, date: $('#nDate').value || today(), text: txt }); save(); render(); toast('Nota guardada'); break; }
    case 'delNote': if (confirmBox('¿Borrar esta nota?')) { S.notes = S.notes.filter(n => n.id !== t.dataset.id); save(); render(); } break;
    case 'report': { const txt = reportText(); modal(`<h2>Resumen para tu médico</h2><pre class="report">${esc(txt)}</pre><div class="row gap"><button data-act="copyReport">Copiar</button>${navigator.share ? '<button data-act="shareReport">Compartir…</button>' : ''}</div><p class="muted">Tú decides con quién compartirlo.</p>`); break; }
    case 'copyReport': try { await navigator.clipboard.writeText(reportText()); toast('Copiado'); } catch { toast('No se pudo copiar'); } break;
    case 'shareReport': try { await navigator.share({ text: reportText() }); } catch { } break;
    case 'closeModal': closeModal(); break;
    case 'exportBk': exportBackup(); break;
    case 'pasteHealth': try { importHealthText(await navigator.clipboard.readText()); } catch { toast('Pega el texto en el cuadro de abajo'); } break;
    case 'importHealthText': importHealthText($('#healthText').value); break;
    case 'saveSettings':
      S.settings.medName = $('#setMed').value.trim();
      document.querySelectorAll('[data-setcare]').forEach(c => S.settings.cares[c.dataset.setcare] = c.checked);
      S.settings.mckenzie = $('#setMck').checked; save(); toast('Guardado'); break;
    case 'lvl': { const st = lvl(t.dataset.id); st.level += Number(t.dataset.d); st.greens = 0; st.pendingUp = null; lvl(t.dataset.id); save(); render(); break; }
    case 'wipe': if (confirmBox('¿Borrar TODOS tus datos de este dispositivo? No se puede deshacer.') && confirmBox('¿Seguro? Asegúrate de tener un respaldo.')) { localStorage.removeItem(KEY); load(); render(); } break;
    case 'settings': go('ajustes'); break;
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'bkFile' && e.target.files[0]) importBackup(e.target.files[0]);
  if (e.target.id === 'csvFile' && e.target.files[0]) e.target.files[0].text().then(importGarminCSV);
  if (e.target.id === 'fitFile' && e.target.files[0]) importFit(e.target.files[0]);
  if (e.target.id === 'coverFile' && e.target.files[0]) setCover(e.target.files[0]);
});
// Tooltips de las gráficas (toque o puntero)
document.addEventListener('pointerover', e => {
  const h = e.target.closest('.hit'); if (!h) return;
  const ch = h.closest('.chart'); const tip = $('.tip', ch);
  tip.textContent = h.dataset.tip; tip.classList.add('show');
});
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('.hit');
  document.querySelectorAll('.chart .tip').forEach(t => t.classList.remove('show'));
  if (!h) return; const tip = $('.tip', h.closest('.chart')); tip.textContent = h.dataset.tip; tip.classList.add('show');
});

// ---------- Inicio ----------
load();
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
