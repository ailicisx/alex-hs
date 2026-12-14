// Lectura y escritura de archivos FIT de Garmin, todo dentro del dispositivo.
// - readFitFile: lee una actividad (FIT o ZIP de Garmin Connect) y saca series, reps y peso.
// - buildWorkoutFit: crea un entrenamiento (rutina) que el reloj puede seguir.

const FIT_EPOCH = 631065600; // 31-dic-1989 en segundos Unix
const CRC_TABLE = [0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401, 0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400];
function fitCrc(bytes, start = 0, end = bytes.length) {
  let crc = 0;
  for (let i = start; i < end; i++) {
    const b = bytes[i];
    let t = CRC_TABLE[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ CRC_TABLE[b & 0xF];
    t = CRC_TABLE[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ CRC_TABLE[(b >> 4) & 0xF];
  }
  return crc;
}

// ---------- ZIP (Garmin Connect entrega la actividad en .zip) ----------
async function unzipFirstFit(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('zip');
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  for (let k = 0; k < n; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (!/\.fit$/i.test(name)) continue;
    const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const data = u8.subarray(start, start + csize);
    if (method === 0) return data.slice().buffer;
    const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(ds).arrayBuffer();
  }
  throw new Error('sin .fit');
}

// ---------- Lectura de FIT ----------
function decodeFit(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  const hs = u8[0];
  if (u8.length < 12 || String.fromCharCode(u8[8], u8[9], u8[10], u8[11]) !== '.FIT') throw new Error('no es FIT');
  const end = Math.min(hs + dv.getUint32(4, true), u8.length);
  const defs = {}; const out = { sets: [], sessions: [] };
  let p = hs;
  const rd = (off, size, le) => size === 1 ? u8[off] : size === 2 ? dv.getUint16(off, le) : size === 4 ? dv.getUint32(off, le) : null;
  while (p < end) {
    const h = u8[p++];
    if (h & 0x80) { readData(defs[(h >> 5) & 3]); continue; }
    if (h & 0x40) {
      const local = h & 0x0F, dev = h & 0x20;
      const le = u8[p + 1] === 0; const g = dv.getUint16(p + 2, le); const nf = u8[p + 4]; p += 5;
      const fields = [];
      for (let i = 0; i < nf; i++) { fields.push({ num: u8[p], size: u8[p + 1], bt: u8[p + 2] }); p += 3; }
      let devSize = 0;
      if (dev) { const nd = u8[p++]; for (let i = 0; i < nd; i++) { devSize += u8[p + 1]; p += 3; } }
      defs[local] = { g, le, fields, devSize };
      continue;
    }
    readData(defs[h & 0x0F]);
  }
  function readData(d) {
    if (!d) throw new Error('FIT dañado');
    const f = {};
    for (const fl of d.fields) {
      const sz = fl.size, t = fl.bt & 0x1F;
      const unit = [4, 3, 11].includes(t) ? 2 : [6, 5, 12].includes(t) ? 4 : 1;
      if (t !== 7 && sz >= unit) f[fl.num] = rd(p, unit, d.le); // en arreglos, el primer valor
      p += sz;
    }
    p += d.devSize;
    if (d.g === 225) out.sets.push(f);
    else if (d.g === 18) out.sessions.push(f);
  }
  return out;
}

// Convierte la actividad en datos para la app
function fitToActivity(dec) {
  const s = dec.sessions[0] || {};
  const valid = (v, inv) => v === undefined || v === null || v === inv ? null : v;
  const start = valid(s[2], 0xFFFFFFFF);
  const date = start ? new Date((start + FIT_EPOCH) * 1000) : new Date();
  const sets = dec.sets.filter(x => x[5] === 1).map(x => ({
    cat: valid(x[7], 0xFFFF), name: valid(x[8], 0xFFFF),
    reps: valid(x[3], 0xFFFF), kg: valid(x[4], 0xFFFF) !== null ? Math.round(x[4] / 16 * 10) / 10 : null,
    sec: valid(x[0], 0xFFFFFFFF) !== null ? Math.round(x[0] / 1000) : null,
  }));
  const el = valid(s[7], 0xFFFFFFFF);
  return {
    date, sets,
    min: el !== null ? Math.round(el / 1000 / 60) : null,
    hr: valid(s[16], 0xFF), kcal: valid(s[11], 0xFFFF),
    km: valid(s[9], 0xFFFFFFFF) !== null ? Math.round(s[9] / 100 / 10) / 100 : null,
    sport: valid(s[5], 0xFF), subSport: valid(s[6], 0xFF),
  };
}

async function readFitFile(file) {
  let buf = await file.arrayBuffer();
  const u8 = new Uint8Array(buf);
  if (u8[0] === 0x50 && u8[1] === 0x4B) buf = await unzipFirstFit(buf);
  return fitToActivity(decodeFit(buf));
}

// ---------- Escritura de entrenamientos FIT ----------
// step: { name, kind: 'reps'|'time'|'open'|'repeat', value, intensity: 0 activo,1 descanso,2 calentamiento,3 enfriamiento,4 recuperación,
//         cat, ex, kg, notes, back (índice), times }
function buildWorkoutFit(name, sport, subSport, steps) {
  const bytes = [];
  const u8 = v => bytes.push(v & 0xFF);
  const u16 = v => { u8(v); u8(v >> 8); };
  const u32 = v => { u16(v & 0xFFFF); u16((v >>> 16) & 0xFFFF); };
  const str = (s, n) => { const b = new TextEncoder().encode(s || ''); let len = Math.min(b.length, n - 1); while (len > 0 && (b[len] & 0xC0) === 0x80) len--; for (let i = 0; i < n; i++) u8(i < len ? b[i] : 0); };
  const def = (local, global, fields) => { u8(0x40 | local); u8(0); u8(0); u16(global); u8(fields.length); for (const [num, size, bt] of fields) { u8(num); u8(size); u8(bt); } };
  // file_id
  def(0, 0, [[0, 1, 0x00], [1, 2, 0x84], [2, 2, 0x84], [3, 4, 0x8C], [4, 4, 0x86]]);
  u8(0); u8(5); u16(255); u16(0); u32((Math.random() * 0xFFFFFFF) | 1); u32(Math.floor(Date.now() / 1000) - FIT_EPOCH);
  // workout
  def(1, 26, [[8, 24, 0x07], [4, 1, 0x00], [11, 1, 0x00], [6, 2, 0x84]]);
  u8(1); str(name, 24); u8(sport); u8(subSport); u16(steps.length);
  // workout_step
  def(2, 27, [[254, 2, 0x84], [0, 16, 0x07], [1, 1, 0x00], [2, 4, 0x86], [3, 1, 0x00], [4, 4, 0x86], [7, 1, 0x00], [8, 48, 0x07], [10, 2, 0x84], [11, 2, 0x84], [12, 2, 0x84], [13, 2, 0x84]]);
  steps.forEach((st, i) => {
    u8(2); u16(i); str(st.name || '', 16);
    if (st.kind === 'repeat') { u8(6); u32(st.back); u8(0xFF); u32(st.times); u8(0xFF); }
    else {
      const dt = st.kind === 'reps' ? 29 : st.kind === 'time' ? 0 : 5;
      u8(dt); u32(st.kind === 'time' ? st.value * 1000 : st.kind === 'reps' ? st.value : 0xFFFFFFFF);
      u8(2); u32(0xFFFFFFFF); u8(st.intensity ?? 0);
    }
    str(st.notes || '', 48);
    u16(st.cat ?? 0xFFFF); u16(st.ex ?? 0xFFFF);
    u16(st.kg ? Math.round(st.kg * 100) : 0xFFFF); u16(st.kg ? 1 : 0xFFFF);
  });
  const data = new Uint8Array(bytes);
  const hdr = new Uint8Array(14); const hv = new DataView(hdr.buffer);
  hdr[0] = 14; hdr[1] = 0x20; hv.setUint16(2, 2132, true); hv.setUint32(4, data.length, true);
  hdr.set([0x2E, 0x46, 0x49, 0x54], 8); hv.setUint16(12, fitCrc(hdr, 0, 12), true);
  const out = new Uint8Array(14 + data.length + 2);
  out.set(hdr); out.set(data, 14);
  const c = fitCrc(out, 0, 14 + data.length); out[out.length - 2] = c & 0xFF; out[out.length - 1] = c >> 8;
  return out;
}
