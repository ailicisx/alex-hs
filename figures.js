// Dibuja figuras sencillas (monigotes) a partir de poses.
function figureSVG(p) {
  const L = (a, b, cls = 'limb') => a && b ? `<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` : '';
  let s = `<svg viewBox="0 0 120 80" class="fig" role="img" aria-label="${p.label || ''}">`;
  // Accesorios
  if (p.floor) s += `<line class="floor" x1="2" y1="${FLOOR + 1}" x2="118" y2="${FLOOR + 1}"/>`;
  if (p.box) { const [x, y, w, h] = p.box; s += `<rect class="prop" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`; }
  if (p.bench) { const [x, y, w] = p.bench; s += `<rect class="prop" x="${x}" y="${y}" width="${w}" height="4" rx="1"/><line class="prop-line" x1="${x + 4}" y1="${y + 4}" x2="${x + 4}" y2="${FLOOR}"/><line class="prop-line" x1="${x + w - 4}" y1="${y + 4}" x2="${x + w - 4}" y2="${FLOOR}"/>`; }
  if (p.pad) { const [x, y1, y2] = p.pad; s += `<line class="prop-line thick" x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line class="prop-line thick" x1="${x}" y1="${y2}" x2="${x + 14}" y2="${y2}"/><line class="prop-line" x1="${x + 6}" y1="${y2}" x2="${x + 6}" y2="${FLOOR}"/>`; }
  if (p.post !== undefined) s += `<line class="prop-line thick" x1="${p.post}" y1="4" x2="${p.post}" y2="${FLOOR}"/>`;
  if (p.cable) s += `<line class="cable" x1="${p.cable[0][0]}" y1="${p.cable[0][1]}" x2="${p.cable[1][0]}" y2="${p.cable[1][1]}"/>`;
  if (p.strap) s += `<line class="cable" x1="${p.strap[0][0]}" y1="${p.strap[0][1]}" x2="${p.strap[1][0]}" y2="${p.strap[1][1]}"/>`;
  if (p.rower) s += `<line class="prop-line thick" x1="6" y1="62" x2="104" y2="62"/><circle class="prop" cx="100" cy="48" r="11"/><line class="cable" x1="92" y1="46" x2="${p.hand[0]}" y2="${p.hand[1]}"/><rect class="prop" x="${p.hip[0] - 7}" y="59" width="14" height="3" rx="1"/><line class="prop-line" x1="10" y1="62" x2="10" y2="${FLOOR}"/><line class="prop-line" x1="100" y1="59" x2="100" y2="${FLOOR}"/>`;
  // Extremidades "de atrás" (más claras)
  s += L(p.hip, p.knee2, 'limb back') + L(p.knee2, p.foot2, 'limb back');
  s += L(p.sh, p.elbow2, 'limb back') + L(p.elbow2, p.hand2, 'limb back');
  // Tronco (recto o curvo)
  if (p.spine) s += `<path class="limb" d="M${p.sh[0]},${p.sh[1]} Q${p.spine[0]},${p.spine[1]} ${p.hip[0]},${p.hip[1]}" fill="none"/>`;
  else s += L(p.sh, p.hip);
  s += L(p.head, p.sh, 'limb neck');
  s += L(p.hip, p.knee) + L(p.knee, p.foot);
  s += L(p.sh, p.elbow) + L(p.elbow, p.hand);
  s += `<circle class="head" cx="${p.head[0]}" cy="${p.head[1]}" r="5"/>`;
  if (p.db) s += `<rect class="db" x="${p.db[0] - 5}" y="${p.db[1] - 2}" width="10" height="4" rx="2"/>`;
  if (p.arrow) { const [x1, y1, x2, y2] = p.arrow; s += `<line class="arrow" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 - 3}" marker-end="url(#ah)"/><defs><marker id="ah" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" class="arrowhead"/></marker></defs>`; }
  s += '</svg>';
  return s;
}

function exerciseFigures(ex) {
  return `<div class="figs">${ex.poses.map(p => `<figure>${figureSVG(p)}<figcaption>${p.label}</figcaption></figure>`).join('')}</div>`;
}
