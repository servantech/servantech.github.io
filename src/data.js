// Tüm içerik burada. Metinleri, bağlantıları ve sertifikaları sadece bu dosyadan düzenle.

export const PROFILE = {
  name: 'Şervan Alkan',
  role: 'SOC Analyst',
  tagline: 'Detect • Investigate • Respond',
  focus: ['Incident Response', 'Threat Hunting', 'Detection Engineering'],
  quote: { text: 'Every contact leaves a trace.', by: 'Edmond Locard' },
  links: {
    linkedin: 'https://www.linkedin.com/in/servanalkan/',
    github: 'https://github.com/servantech', // kullanıcı adın farklıysa güncelle
    medium: 'https://servanalkan.medium.com',
  },
};

export const ABOUT = [
  'I am a SOC Analyst focused on incident response, threat hunting and detection engineering.',
  'I run a home security lab where I simulate attacker techniques, study the telemetry they leave behind and turn what I learn into detections and write-ups.',
  'I care about understanding every step of an investigation, from the first alert to the final timeline.',
];

export const PROJECTS = [
  {
    title: 'Home SOC Lab',
    text: 'A virtualized lab on my own hardware with Windows and Ubuntu endpoints, a log pipeline and a detection stack for hands-on practice.',
    tags: ['Virtualization', 'Windows', 'Ubuntu', 'Log pipeline'],
  },
  {
    title: 'Wazuh + Splunk + Suricata Detection Lab',
    text: 'Endpoint, SIEM and network telemetry in one place. Wazuh agents and Suricata feed Splunk, where I build searches and dashboards for the behaviour I test.',
    tags: ['Wazuh', 'Splunk', 'Suricata', 'SPL'],
  },
  {
    title: 'Incident Response Labs',
    text: 'Scenario-based investigations: simulate a technique with Atomic Red Team, collect evidence, build a timeline, map it to MITRE ATT&CK and write it up.',
    tags: ['Incident Response', 'Timeline', 'MITRE ATT&CK', 'Reporting'],
  },
];

export const SKILLS = [
  { group: 'SIEM', items: ['Splunk (SPL)', 'Wazuh', 'Dashboards', 'Alert tuning'] },
  { group: 'EDR', items: ['Endpoint telemetry', 'Alert triage', 'Process analysis'] },
  { group: 'Log Analysis', items: ['Windows Event Logs', 'Linux auth logs', 'Network logs'] },
  { group: 'Threat Hunting', items: ['Hypothesis-driven hunts', 'Behavioural detection', 'Suricata'] },
  { group: 'MITRE ATT&CK', items: ['Technique mapping', 'Coverage review', 'Atomic Red Team'] },
];

export const CERTIFICATIONS = [
  { title: 'BGA Security', text: 'CEH-format training', placeholder: false },
  // Yeni sertifikaları buraya ekle: { title: '...', text: '...', placeholder: false }
  { title: 'Your next certification', text: 'Add it in src/data.js', placeholder: true },
  { title: 'Your next certification', text: 'Add it in src/data.js', placeholder: true },
];

export const ARTICLES = {
  text: 'Lab write-ups on detection, investigation and incident response.',
  url: PROFILE.links.medium,
  // Makale ekle: { title: '...', url: '...' }
  items: [],
};

// Incident Mode senaryosu (simülasyon, gerçek olay değil).
export const INCIDENT = {
  id: '#2026-001',
  alert: 'Suspicious PowerShell Execution',
  host: 'WIN-CLIENT-05',
  mitre: 'T1059.001 PowerShell',
  severity: 'HIGH',
  status: 'Investigating',
  timeline: [
    ['09:12', 'Alert Generated'],
    ['09:15', 'Analyst Review'],
    ['09:20', 'IOC Search'],
    ['09:35', 'Containment'],
  ],
  iocs: [
    ['IP', '203.0.113.50', true],
    ['Domain', 'update-check.example', true],
    ['Hash', 'a41f…9c2e', false],
  ],
};
