// Monitör içerikleri: gerçek veri değil, demo arayüz. Canvas 2D ile çizilir (hafif).

export const C = {
  bg: '#0a111f',
  bar: '#0d1627',
  panel: '#101a2e',
  line: '#1c2a45',
  accent: '#3b9dff',
  text: '#dbe6f5',
  muted: '#7f95b3',
  crit: '#ef5350',
  high: '#f59e0b',
  med: '#e3c340',
  low: '#4f8fd9',
  ok: '#4ec9a0',
};
export const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const pad = (n) => String(n).padStart(2, '0');
const hhmmss = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export function rr(ctx, x, y, w, h, r = 8) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export function card(ctx, x, y, w, h) {
  ctx.fillStyle = C.panel;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function text(ctx, s, x, y, { size = 16, color = C.text, weight = 400, font = SANS, align = 'left' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function fit(ctx, s, maxW) {
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
  return `${s}…`;
}

export function chip(ctx, label, x, y, color, w = 72) {
  ctx.fillStyle = `${color}26`;
  rr(ctx, x, y, w, 22, 11);
  ctx.fill();
  text(ctx, label, x + w / 2, y + 16, { size: 12, weight: 600, color, align: 'center' });
}

export function frame(ctx, w, h, title) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.bar;
  ctx.fillRect(0, 0, w, 52);
  ctx.fillStyle = C.line;
  ctx.fillRect(0, 52, w, 1);
  ctx.fillStyle = C.accent;
  rr(ctx, 18, 18, 16, 16, 4);
  ctx.fill();
  text(ctx, title, 46, 34, { size: 20, weight: 600 });
  text(ctx, 'SIMULATED · demo data', w - 118, 33, { size: 13, color: C.muted, align: 'right' });
  text(ctx, hhmmss(new Date()), w - 18, 34, { size: 15, font: MONO, align: 'right' });
}

/* ---------- Monitor 1: Splunk tarzı dashboard ---------- */
export function drawSplunk(ctx, w, h, t) {
  frame(ctx, w, h, 'Security Overview');

  // Active Alerts
  card(ctx, 16, 68, 320, 124);
  text(ctx, 'ACTIVE ALERTS', 34, 98, { size: 13, weight: 600, color: C.muted });
  text(ctx, String(47 + Math.round(Math.sin(t * 0.6) * 2)), 34, 160, { size: 56, weight: 700 });
  text(ctx, '+12% vs. yesterday', 34, 182, { size: 13, color: C.high });

  // Severity
  card(ctx, 352, 68, 320, 124);
  text(ctx, 'SEVERITY', 370, 98, { size: 13, weight: 600, color: C.muted });
  const sev = [
    ['Critical', 3, C.crit],
    ['High', 9, C.high],
    ['Medium', 21, C.med],
    ['Low', 14, C.low],
  ];
  sev.forEach(([name, n, col], i) => {
    const y = 112 + i * 20;
    text(ctx, name, 370, y + 10, { size: 12, color: C.muted });
    ctx.fillStyle = '#16233b';
    rr(ctx, 436, y + 2, 180, 8, 4);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, 436, y + 2, (180 * n) / 24, 8, 4);
    ctx.fill();
    text(ctx, String(n), 654, y + 10, { size: 12, font: MONO, align: 'right' });
  });

  // Detection Rules
  card(ctx, 688, 68, 320, 124);
  text(ctx, 'DETECTION RULES', 706, 98, { size: 13, weight: 600, color: C.muted });
  text(ctx, '128', 706, 160, { size: 56, weight: 700 });
  text(ctx, 'enabled · 4 under review', 706, 182, { size: 13, color: C.accent });

  // Alerts over time
  card(ctx, 16, 208, 480, 352);
  text(ctx, 'ALERTS · LAST 24 HOURS', 34, 238, { size: 13, weight: 600, color: C.muted });
  const cx = 52, cy = 262, cw = 426, ch = 250;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = cy + (ch * i) / 4;
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(cx + cw, y);
    ctx.stroke();
  }
  const pts = Array.from({ length: 24 }, (_, i) => {
    const v = 0.5 + 0.28 * Math.sin(i * 0.5) + 0.14 * Math.sin(i * 1.3 + 2) + 0.03 * Math.sin(t * 0.8 + i);
    return [cx + (cw * i) / 23, cy + ch - v * ch];
  });
  const grad = ctx.createLinearGradient(0, cy, 0, cy + ch);
  grad.addColorStop(0, 'rgba(59,157,255,0.35)');
  grad.addColorStop(1, 'rgba(59,157,255,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0][0], cy + ch);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(pts[pts.length - 1][0], cy + ch);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = C.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ['00:00', '06:00', '12:00', '18:00', 'now'].forEach((l, i) =>
    text(ctx, l, cx + (cw * i) / 4, cy + ch + 24, { size: 12, color: C.muted, font: MONO, align: i === 0 ? 'left' : i === 4 ? 'right' : 'center' }),
  );

  // Detection rules table
  card(ctx, 512, 208, 496, 352);
  text(ctx, 'TOP DETECTION RULES', 530, 238, { size: 13, weight: 600, color: C.muted });
  const rules = [
    ['PowerShell Encoded Command', 18 + (Math.floor(t / 7) % 3), 'High', C.high],
    ['Scheduled Task Created (schtasks)', 11, 'Medium', C.med],
    ['Run Key Persistence Modified', 6, 'High', C.high],
    ['Multiple Failed Logons', 24, 'Low', C.low],
    ['Suricata: Possible Port Scan', 9, 'Medium', C.med],
  ];
  ctx.font = `400 15px ${SANS}`;
  rules.forEach(([name, hits, sevLabel, col], i) => {
    const y = 262 + i * 58;
    ctx.fillStyle = C.line;
    ctx.fillRect(530, y - 6, 460, 1);
    ctx.font = `500 15px ${SANS}`;
    text(ctx, fit(ctx, name, 250), 530, y + 26, { size: 15, weight: 500 });
    text(ctx, String(hits), 836, y + 26, { size: 15, font: MONO, align: 'right' });
    chip(ctx, sevLabel, 892, y + 8, col, 82);
  });
}

/* ---------- Monitor 2: MITRE ATT&CK ---------- */
const TACTICS = [
  ['Initial Access', [['T1566', 'Phishing'], ['T1078', 'Valid Accounts'], ['T1190', 'Exploit Public App'], ['T1189', 'Drive-by Compromise'], ['T1133', 'External Remote Svc'], ['T1195', 'Supply Chain']]],
  ['Execution', [['T1059', 'Command & Scripting', 1], ['T1053', 'Scheduled Task/Job', 1], ['T1204', 'User Execution'], ['T1047', 'WMI'], ['T1106', 'Native API'], ['T1129', 'Shared Modules']]],
  ['Persistence', [['T1547', 'Boot/Logon Autostart', 1], ['T1136', 'Create Account'], ['T1098', 'Account Manipulation'], ['T1505', 'Server Software'], ['T1543', 'Create/Modify Service'], ['T1574', 'Hijack Exec Flow']]],
  ['Privilege Esc.', [['T1548', 'Abuse Elevation'], ['T1055', 'Process Injection'], ['T1134', 'Access Token Manip.'], ['T1068', 'Exploit for PrivEsc'], ['T1484', 'Domain Policy Mod.'], ['T1611', 'Escape to Host']]],
  ['Defense Evasion', [['T1027', 'Obfuscated Files'], ['T1036', 'Masquerading'], ['T1562', 'Impair Defenses'], ['T1070', 'Indicator Removal'], ['T1112', 'Modify Registry'], ['T1218', 'System Binary Proxy']]],
  ['Credential Access', [['T1003', 'OS Credential Dumping'], ['T1110', 'Brute Force'], ['T1056', 'Input Capture'], ['T1539', 'Steal Web Session'], ['T1555', 'Password Stores'], ['T1558', 'Steal/Forge Tickets']]],
];

export function drawMitre(ctx, w, h, t) {
  frame(ctx, w, h, 'MITRE ATT&CK® · Detection Coverage');
  const colW = 156, gap = 8, x0 = 24;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);

  TACTICS.forEach(([tactic, cells], c) => {
    const x = x0 + c * (colW + gap);
    text(ctx, tactic.toUpperCase(), x, 84, { size: 12, weight: 700, color: C.muted });
    ctx.fillStyle = C.line;
    ctx.fillRect(x, 92, colW, 1);
    cells.forEach(([id, name, hl], r) => {
      const y = 102 + r * 56;
      if (hl) {
        ctx.fillStyle = `rgba(59,157,255,${0.16 + 0.1 * pulse})`;
        rr(ctx, x, y, colW, 50, 8);
        ctx.fill();
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#0f192b';
        rr(ctx, x, y, colW, 50, 8);
        ctx.fill();
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      text(ctx, id, x + 10, y + 20, { size: 12, weight: 700, font: MONO, color: hl ? C.accent : C.muted });
      ctx.font = `500 13px ${SANS}`;
      text(ctx, fit(ctx, name, colW - 20), x + 10, y + 39, { size: 13, weight: 500, color: hl ? C.text : '#9db0cb' });
    });
  });

  card(ctx, 16, 446, 992, 114);
  text(ctx, 'OBSERVED IN LAB · LAST 24 HOURS', 34, 474, { size: 12, weight: 700, color: C.muted });
  const hits = [
    ['T1059', 'Command & Scripting Interpreter', 18],
    ['T1053', 'Scheduled Task/Job', 11],
    ['T1547', 'Boot or Logon Autostart Execution', 6],
  ];
  hits.forEach(([id, name, n], i) => {
    const x = 34 + i * 330;
    text(ctx, id, x, 512, { size: 26, weight: 700, font: MONO, color: C.accent });
    ctx.font = `500 14px ${SANS}`;
    text(ctx, fit(ctx, name, 290), x, 534, { size: 14, weight: 500 });
    text(ctx, `${n} events`, x + 130, 512, { size: 14, color: C.muted });
  });
}

/* ---------- Monitor 3: Wazuh / EDR ---------- */
const FEED = [
  [12, 'PowerShell encoded command executed', 'win10-client'],
  [10, 'Scheduled task created via schtasks', 'win10-client'],
  [8, 'Registry Run key modified', 'win10-client'],
  [7, 'Multiple failed SSH logins', 'ubuntu-server'],
  [10, 'Suricata: possible port scan', 'ubuntu-target'],
  [6, 'New user added to local group', 'win10-client'],
  [9, 'Cron job modified', 'ubuntu-target'],
  [5, 'sudo session opened', 'ubuntu-server'],
];
const lvlColor = (l) => (l >= 12 ? C.crit : l >= 9 ? C.high : l >= 7 ? C.med : C.low);

export function drawEdr(ctx, w, h, t) {
  frame(ctx, w, h, 'Endpoint Detection · Wazuh');

  const kpis = [
    ['AGENTS', '3', 'active · 0 disconnected', C.ok],
    ['EVENTS / MIN', String(1200 + Math.round(Math.sin(t * 0.9) * 40)), 'across 3 agents', C.accent],
    ['ALERTS (LEVEL ≥ 7)', '14', 'in the last 24 hours', C.high],
  ];
  kpis.forEach(([label, val, sub, col], i) => {
    const x = 16 + i * 336;
    card(ctx, x, 68, 320, 96);
    text(ctx, label, x + 18, 94, { size: 12, weight: 700, color: C.muted });
    text(ctx, val, x + 18, 140, { size: 40, weight: 700 });
    text(ctx, sub, x + 302, 140, { size: 13, color: col, align: 'right' });
  });

  // Agents
  card(ctx, 16, 180, 400, 380);
  text(ctx, 'AGENTS', 34, 210, { size: 12, weight: 700, color: C.muted });
  const agents = [
    ['win10-client', 'Windows 10'],
    ['ubuntu-server', 'Ubuntu'],
    ['ubuntu-target', 'Ubuntu'],
  ];
  agents.forEach(([name, os], i) => {
    const y = 228 + i * 54;
    ctx.fillStyle = C.line;
    ctx.fillRect(34, y - 4, 364, 1);
    text(ctx, name, 34, y + 22, { size: 15, weight: 600 });
    text(ctx, os, 34, y + 40, { size: 12, color: C.muted });
    chip(ctx, 'active', 318, y + 10, C.ok, 80);
  });
  text(ctx, 'TOP TACTICS · 24H', 34, 420, { size: 12, weight: 700, color: C.muted });
  [['Execution', 29, C.accent], ['Persistence', 17, C.accent], ['Defense Evasion', 9, C.accent]].forEach(([n, v, col], i) => {
    const y = 438 + i * 36;
    text(ctx, n, 34, y + 12, { size: 13, color: C.muted });
    ctx.fillStyle = '#16233b';
    rr(ctx, 160, y + 2, 190, 10, 5);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, 160, y + 2, (190 * v) / 30, 10, 5);
    ctx.fill();
    text(ctx, String(v), 398, y + 12, { size: 13, font: MONO, align: 'right' });
  });

  // Threat feed
  card(ctx, 432, 180, 576, 380);
  text(ctx, 'THREAT DETECTION · LIVE', 450, 210, { size: 12, weight: 700, color: C.muted });
  const start = Math.floor(t / 2.5) % FEED.length;
  const now = Date.now();
  for (let i = 0; i < 7; i++) {
    const [lvl, desc, agent] = FEED[(start + i) % FEED.length];
    const y = 232 + i * 46;
    ctx.fillStyle = C.line;
    ctx.fillRect(450, y - 4, 540, 1);
    text(ctx, hhmmss(new Date(now - i * 53000)), 450, y + 26, { size: 13, font: MONO, color: C.muted });
    ctx.font = `500 14px ${SANS}`;
    text(ctx, fit(ctx, desc, 300), 534, y + 20, { size: 14, weight: 500 });
    text(ctx, agent, 534, y + 37, { size: 11, color: C.muted, font: MONO });
    chip(ctx, `level ${lvl}`, 904, y + 10, lvlColor(lvl), 86);
  }
}
