// Dibuja figuras sencillas a partir de poses (lienzo de 120 x 80).
// Vista lateral por defecto; con `front: true` se dibuja de frente.
function figureSVG(p) {
  const L = (a, b, cls) => a && b ? `<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` : '';
  const pts = a => a.map(q => q.join(',')).join(' ');
  let s = `<svg viewBox="0 0 120 80" class="fig" role="img" aria-label="${p.label || ''}">`;
  s += '<defs><marker id="ah" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" refX="4" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" class="arrowhead"/></marker></defs>';
  if (p.floor !== false && !p.top) s += `<rect class="mat" x="4" y="${FLOOR}" width="112" height="3" rx="1.5"/>`;
  if (p.box) { const [x, y, w, h] = p.box; s += `<rect class="prop" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`; }
  if (p.bench) { const [x, y, w] = p.bench; s += `<rect class="propf" x="${x}" y="${y}" width="${w}" height="4" rx="1.5"/><line class="prop-line" x1="${x + 5}" y1="${y + 4}" x2="${x + 5}" y2="${FLOOR}"/><line class="prop-line" x1="${x + w - 5}" y1="${y + 4}" x2="${x + w - 5}" y2="${FLOOR}"/>`; }
  if (p.pad) { const [x, y1, y2] = p.pad; s += `<line class="prop-line thick" x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line class="prop-line thick" x1="${x}" y1="${y2}" x2="${x + 18}" y2="${y2}"/><line class="prop-line" x1="${x + 8}" y1="${y2}" x2="${x + 8}" y2="${FLOOR}"/>`; }
  if (p.post !== undefined) s += `<rect class="propf" x="${p.post - 2}" y="4" width="4" height="${FLOOR - 4}" rx="1"/>`;
  if (p.cable) s += `<line class="cable" x1="${p.cable[0][0]}" y1="${p.cable[0][1]}" x2="${p.cable[1][0]}" y2="${p.cable[1][1]}"/>`;
  if (p.bar) s += `<line class="barra" x1="${p.bar[0]}" y1="${p.bar[1]}" x2="${p.bar[2]}" y2="${p.bar[3]}"/>`;
  if (p.strap) s += `<line class="cable" x1="${p.strap[0][0]}" y1="${p.strap[0][1]}" x2="${p.strap[1][0]}" y2="${p.strap[1][1]}"/>`;
  if (p.rower) s += `<line class="prop-line thick" x1="6" y1="62" x2="104" y2="62"/><circle class="prop" cx="100" cy="48" r="11"/><circle class="propf" cx="100" cy="48" r="3"/><line class="cable" x1="92" y1="46" x2="${p.hand[0]}" y2="${p.hand[1]}"/><rect class="propf" x="${p.hip[0] - 8}" y="58" width="16" height="4" rx="1.5"/><rect class="propf" x="${p.foot[0] - 2}" y="54" width="5" height="8" rx="1"/><line class="prop-line" x1="10" y1="62" x2="10" y2="${FLOOR}"/><line class="prop-line" x1="100" y1="59" x2="100" y2="${FLOOR}"/>`;
  if (p.raw) s += p.raw;
  if (p.front) {
    s += `<polygon class="torso" points="${pts([p.sh, p.sh2, p.hip2, p.hip])}"/>`;
    s += L(p.hip, p.knee, 'limb') + L(p.knee, p.foot, 'limb') + L(p.hip2, p.knee2, 'limb') + L(p.knee2, p.foot2, 'limb');
    s += L(p.sh, p.elbow, 'limb') + L(p.elbow, p.hand, 'limb') + L(p.sh2, p.elbow2, 'limb') + L(p.elbow2, p.hand2, 'limb');
  } else if (p.sh) {
    s += L(p.hip, p.knee2, 'limb back') + L(p.knee2, p.foot2, 'limb back');
    s += L(p.sh, p.elbow2, 'limb back') + L(p.elbow2, p.hand2, 'limb back');
    if (p.spine) s += `<path class="trunk" d="M${p.sh[0]},${p.sh[1]} Q${p.spine[0]},${p.spine[1]} ${p.hip[0]},${p.hip[1]}"/>`;
    else s += L(p.sh, p.hip, 'trunk');
    s += L(p.hip, p.knee, 'limb') + L(p.knee, p.foot, 'limb');
    s += L(p.sh, p.elbow, 'limb') + L(p.elbow, p.hand, 'limb');
  }
  if (p.head) s += L(p.head, p.sh2 ? [(p.sh[0] + p.sh2[0]) / 2, (p.sh[1] + p.sh2[1]) / 2] : p.sh, 'limb') + `<circle class="head" cx="${p.head[0]}" cy="${p.head[1]}" r="5.5"/>`;
  for (const d of [].concat(p.db ? [p.db] : [], p.db2 ? [p.db2] : [])) s += d[2] === 'v' ? `<rect class="db" x="${d[0] - 2.5}" y="${d[1] - 6}" width="5" height="12" rx="2"/>` : `<rect class="db" x="${d[0] - 6}" y="${d[1] - 2.5}" width="12" height="5" rx="2"/>`;
  for (const a of p.arrows || []) {
    const d = a.length === 6 ? `M${a[0]},${a[1]} Q${a[2]},${a[3]} ${a[4]},${a[5]}` : `M${a[0]},${a[1]} L${a[2]},${a[3]}`;
    s += `<path class="arrow" d="${d}" marker-end="url(#ah)"/>`;
  }
  for (const t of p.notes || []) s += `<text class="fnote" x="${t[0]}" y="${t[1]}" text-anchor="${t[3] || 'middle'}">${t[2]}</text>`;
  s += '</svg>';
  return s;
}

function exerciseFigures(ex) {
  return `<div class="figs">${ex.poses.map((p, i) => `<figure>${figureSVG(p)}<figcaption>${ex.poses.length > 1 ? (i + 1) + '. ' : ''}${p.label}</figcaption></figure>`).join('')}</div>`;
}
