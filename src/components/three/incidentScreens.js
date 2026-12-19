// Incident Mode monitör içerikleri (simülasyon). Çizim yardımcıları screens.js'ten gelir.
import { INCIDENT } from '../../data.js';
import { C, MONO, card, chip, fit, frame, rr, text } from './screens.js';

const RED = '#ef5350';

// Aktif olay: ekran çerçevesi nabız gibi kırmızı yanıp söner.
function alertFrame(ctx, w, h, t) {
  ctx.strokeStyle = `rgba(239,83,80,${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3))})`;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
}

function row(ctx, label, y, draw) {
  text(ctx, label, 34, y, { size: 12, weight: 700, color: C.muted });
  draw(y);
}

/* Sol monitör: alert kuyruğu */
export function drawIncidentAlerts(ctx, w, h, t) {
  frame(ctx, w, h, `Incident ${INCIDENT.id} · Alert Queue`);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);

  card(ctx, 16, 68, 640, 208);
  ctx.fillStyle = RED;
  rr(ctx, 16, 68, 6, 208, 3);
  ctx.fill();
  row(ctx, 'ALERT', 100, () => text(ctx, INCIDENT.alert, 150, 102, { size: 20, weight: 600 }));
  row(ctx, 'HOST', 136, () => text(ctx, INCIDENT.host, 150, 138, { size: 17, font: MONO }));
  row(ctx, 'MITRE', 172, () => text(ctx, INCIDENT.mitre, 150, 174, { size: 17, font: MONO, color: C.accent }));
  row(ctx, 'SEVERITY', 208, () => chip(ctx, INCIDENT.severity, 150, 192, RED, 84));
  row(ctx, 'STATUS', 244, () => {
    ctx.fillStyle = `rgba(245,158,11,${0.5 + 0.5 * pulse})`;
    ctx.beginPath();
    ctx.arc(158, 240, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, INCIDENT.status, 172, 246, { size: 17, color: C.high });
  });

  // Alert hacmi: 09:12 civarında sıçrama
  card(ctx, 672, 68, 336, 208);
  text(ctx, 'ALERT VOLUME · LAST HOUR', 690, 98, { size: 12, weight: 700, color: C.muted });
  const pts = Array.from({ length: 30 }, (_, i) => 0.18 + 0.06 * Math.sin(i * 1.1) + (i > 18 && i < 24 ? 0.5 * Math.sin(((i - 18) / 6) * Math.PI) : 0));
  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = 690 + (300 * i) / 29;
    const y = 252 - v * 130;
    return i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // İlişkili olaylar
  card(ctx, 16, 292, 992, 268);
  text(ctx, 'RELATED EVENTS', 34, 322, { size: 12, weight: 700, color: C.muted });
  const ev = [
    ['09:12:04', 'Sysmon · Process Create', 'powershell.exe -NoP -W Hidden -Enc JAB…', RED],
    ['09:12:06', 'Sysmon · Network Connect', 'powershell.exe → 203.0.113.50:443', C.high],
    ['09:12:31', 'Windows · Script Block Log', 'Obfuscated script block (EID 4104)', C.high],
    ['09:13:10', 'Wazuh · Rule 92027', 'Encoded PowerShell command detected', C.med],
  ];
  ev.forEach(([time, src, desc, col], i) => {
    const y = 338 + i * 54;
    ctx.fillStyle = C.line;
    ctx.fillRect(34, y, 956, 1);
    text(ctx, time, 34, y + 32, { size: 14, font: MONO, color: C.muted });
    text(ctx, src, 150, y + 32, { size: 14, weight: 600 });
    ctx.font = `400 14px ${MONO}`;
    text(ctx, fit(ctx, desc, 520), 380, y + 32, { size: 14, font: MONO, color: '#b8c7df' });
    chip(ctx, i === 0 ? 'high' : i < 3 ? 'medium' : 'info', 908, y + 16, col, 82);
  });
  alertFrame(ctx, w, h, t);
}

/* Orta monitör: soruşturma zaman çizelgesi */
export function drawIncidentTimeline(ctx, w, h, t) {
  frame(ctx, w, h, 'Investigation Timeline');
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  const last = INCIDENT.timeline.length - 1;

  card(ctx, 16, 68, 992, 300);
  INCIDENT.timeline.forEach(([time, label], i) => {
    const y = 104 + i * 66;
    const active = i === last;
    const col = active ? C.high : C.ok;
    if (i < last) {
      ctx.fillStyle = C.line;
      ctx.fillRect(139, y + 14, 2, 52);
    }
    ctx.fillStyle = active ? `rgba(245,158,11,${0.6 + 0.4 * pulse})` : col;
    ctx.beginPath();
    ctx.arc(140, y + 6, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, time, 40, y + 12, { size: 20, font: MONO, color: C.muted });
    text(ctx, label, 176, y + 12, { size: 22, weight: 600 });
    chip(ctx, active ? 'in progress' : 'done', 868, y - 6, col, 112);
  });

  card(ctx, 16, 384, 992, 176);
  text(ctx, 'NEXT ACTIONS', 34, 414, { size: 12, weight: 700, color: C.muted });
  ['Isolate WIN-CLIENT-05 from the network', 'Collect memory image and PowerShell logs', 'Block C2 indicator at the proxy'].forEach((s, i) => {
    text(ctx, `0${i + 1}`, 34, 452 + i * 36, { size: 15, font: MONO, color: C.accent });
    text(ctx, s, 76, 452 + i * 36, { size: 17 });
  });
  alertFrame(ctx, w, h, t);
}

/* Sağ monitör: endpoint süreç ağacı + IOC */
export function drawIncidentHost(ctx, w, h, t) {
  frame(ctx, w, h, `Endpoint · ${INCIDENT.host}`);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);

  card(ctx, 16, 68, 320, 96);
  text(ctx, 'HOST STATUS', 34, 94, { size: 12, weight: 700, color: C.muted });
  text(ctx, 'At risk', 34, 140, { size: 34, weight: 700, color: C.high });
  card(ctx, 352, 68, 320, 96);
  text(ctx, 'ISOLATION', 370, 94, { size: 12, weight: 700, color: C.muted });
  text(ctx, 'Pending', 370, 140, { size: 34, weight: 700 });
  card(ctx, 688, 68, 320, 96);
  text(ctx, 'SEVERITY', 706, 94, { size: 12, weight: 700, color: C.muted });
  text(ctx, INCIDENT.severity, 706, 140, { size: 34, weight: 700, color: RED });

  card(ctx, 16, 180, 600, 380);
  text(ctx, 'PROCESS TREE', 34, 210, { size: 12, weight: 700, color: C.muted });
  [['explorer.exe', 0, 0], ['winword.exe', 1, 0], ['powershell.exe -NoP -W Hidden -Enc …', 2, 1], ['whoami.exe', 3, 0]].forEach(([name, depth, bad], i) => {
    const y = 250 + i * 66;
    const x = 34 + depth * 40;
    if (bad) {
      ctx.fillStyle = `rgba(239,83,80,${0.12 + 0.1 * pulse})`;
      rr(ctx, x - 8, y - 22, 570 - depth * 40, 44, 8);
      ctx.fill();
    }
    text(ctx, depth ? '└' : '▸', x, y + 5, { size: 17, font: MONO, color: C.muted });
    ctx.font = `500 16px ${MONO}`;
    text(ctx, fit(ctx, name, 500 - depth * 40), x + 24, y + 5, { size: 16, font: MONO, weight: 500, color: bad ? RED : C.text });
  });

  card(ctx, 632, 180, 376, 380);
  text(ctx, 'IOC SEARCH', 650, 210, { size: 12, weight: 700, color: C.muted });
  INCIDENT.iocs.map(([k, v, hit]) => [k, v, hit ? 'match' : 'no hit']).forEach(([k, v, r], i) => {
    const y = 236 + i * 66;
    ctx.fillStyle = C.line;
    ctx.fillRect(650, y - 4, 340, 1);
    text(ctx, k.toUpperCase(), 650, y + 24, { size: 11, weight: 700, color: C.muted });
    text(ctx, v, 650, y + 46, { size: 14, font: MONO });
    chip(ctx, r, 906, y + 16, r === 'match' ? RED : C.ok, 84);
  });
  alertFrame(ctx, w, h, t);
}
