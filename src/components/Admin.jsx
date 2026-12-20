import { useEffect, useRef, useState } from 'react';
import { loadPortfolioContent, normalizeSections } from '../contentStore.js';

const SESSION_REPOSITORY = 'servantech-portfolio-repository';
const SESSION_PAT = 'servantech-portfolio-github-pat';
const SESSION_BRANCH = 'servantech-portfolio-github-branch';
const CONTENT_PATH = 'public/content/portfolio.json';

function Input({ label, value, onChange, type = 'text' }) {
  return (
    <label className="grid gap-2 text-sm text-soc-muted">
      <span>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 text-soc-text outline-none focus:border-soc-accent" />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 8 }) {
  return (
    <label className="grid gap-2 text-sm text-soc-muted">
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 font-mono text-xs text-soc-text outline-none focus:border-soc-accent" />
    </label>
  );
}

async function githubJson(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || `GitHub request failed (${response.status})`);
  return body;
}

export default function Admin() {
  const [content, setContent] = useState(null);
  const [repository, setRepository] = useState(sessionStorage.getItem(SESSION_REPOSITORY) || 'servantech/servantech.github.io');
  const [branch, setBranch] = useState(sessionStorage.getItem(SESSION_BRANCH) || 'main');
  const [pat, setPat] = useState(sessionStorage.getItem(SESSION_PAT) || '');
  const [status, setStatus] = useState('');
  const [publishing, setPublishing] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    loadPortfolioContent().then(setContent).catch((error) => setStatus(error.message));
  }, []);

  const update = (updater) => setContent((current) => {
    const draft = JSON.parse(JSON.stringify(current));
    return updater(draft);
  });

  const updateSection = (index, updater) => update((draft) => {
    if (!draft.sections) draft.sections = normalizeSections(draft);
    updater(draft.sections[index]);
    return draft;
  });

  const remember = () => {
    sessionStorage.setItem(SESSION_REPOSITORY, repository.trim());
    sessionStorage.setItem(SESSION_BRANCH, branch.trim());
    if (pat) sessionStorage.setItem(SESSION_PAT, pat);
  };

  const publish = async () => {
    if (!pat.trim()) return setStatus('Enter a GitHub personal access token with repository contents write access.');
    if (!repository.includes('/')) return setStatus('Repository must use owner/repository format.');
    remember();
    setPublishing(true);
    setStatus('Committing portfolio.json...');
    try {
      const encodedPath = CONTENT_PATH.split('/').map(encodeURIComponent).join('/');
      const apiBase = `https://api.github.com/repos/${repository.trim()}/contents/${encodedPath}`;
      let sha;
      try {
        sha = (await githubJson(`${apiBase}?ref=${encodeURIComponent(branch.trim())}`, pat.trim())).sha;
      } catch (error) {
        if (!String(error.message).includes('404')) throw error;
      }
      const payload = { ...content, sections: normalizeSections(content) };
      const bytes = new TextEncoder().encode(JSON.stringify(payload, null, 2) + '\n');
      const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
      const result = await githubJson(apiBase, pat.trim(), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Update dynamic portfolio sections', content: base64, branch: branch.trim(), ...(sha ? { sha } : {}) }),
      });
      setStatus(`Published commit ${result.commit.sha.slice(0, 7)}. GitHub Pages may take a moment to deploy.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setPublishing(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...content, sections: normalizeSections(content) }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'portfolio.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setContent(JSON.parse(await file.text()));
      setStatus('Imported JSON. Review it, then publish.');
    } catch {
      setStatus('The selected file is not valid JSON.');
    } finally {
      event.target.value = '';
    }
  };

  if (!content) return <main className="h-full bg-soc-bg p-6 text-soc-text">Loading portfolio content...</main>;
  if (!content.sections) content.sections = normalizeSections(content);
  const sections = content.sections;

  return (
    <main className="h-full overflow-y-auto bg-soc-bg px-4 py-6 text-soc-text">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.2em] text-soc-accent">Portfolio CMS</p><h1 className="mt-1 text-2xl font-semibold">Dynamic section editor</h1></div>
          <a href="/" className="rounded border border-soc-line px-3 py-2 text-sm text-soc-muted hover:border-soc-accent/50">Back to site</a>
        </div>

        <section className="mb-5 grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
          <h2 className="font-semibold text-soc-accent">GitHub publishing</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Input label="Repository (owner/name)" value={repository} onChange={setRepository} />
            <Input label="Branch" value={branch} onChange={setBranch} />
            <Input label="Personal access token" value={pat} onChange={setPat} type="password" />
          </div>
        </section>

        <section className="mb-5 grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
          <h2 className="font-semibold text-soc-accent">Profile</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Name" value={content.profile.name} onChange={(value) => update((draft) => { draft.profile.name = value; return draft; })} />
            <Input label="Role" value={content.profile.role} onChange={(value) => update((draft) => { draft.profile.role = value; return draft; })} />
            <Input label="Tagline" value={content.profile.tagline} onChange={(value) => update((draft) => { draft.profile.tagline = value; return draft; })} />
            <TextArea label="Focus areas (one per line)" value={content.profile.focus.join('\n')} onChange={(value) => update((draft) => { draft.profile.focus = value.split('\n').filter(Boolean); return draft; })} rows={4} />
          </div>
        </section>

        <div className="mb-5 flex justify-end">
          <button type="button" onClick={() => update((draft) => { draft.sections.push({ id: '', title: 'New section', enabled: true, desktop: { monitor: 'right' }, mobile: { terminal: '' }, command: 'cat section.json', contentType: 'paragraphs', content: [] }); return draft; })} className="rounded border border-soc-accent/50 px-3 py-2 text-sm text-soc-accent">Create section</button>
        </div>

        <div className="grid gap-5">
          {sections.map((section, index) => (
            <section key={`${section.id}-${index}`} className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold text-soc-accent">{section.title || 'Untitled section'}</h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-soc-muted"><input type="checkbox" checked={section.enabled !== false} onChange={(event) => updateSection(index, (draft) => { draft.enabled = event.target.checked; })} />Enabled</label>
                  <button type="button" onClick={() => update((draft) => { draft.sections.splice(index, 1); return draft; })} className="text-sm text-red-300">Delete section</button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Section name" value={section.title} onChange={(value) => updateSection(index, (draft) => { draft.title = value; })} />
                <Input label="Section ID" value={section.id} onChange={(value) => updateSection(index, (draft) => { draft.id = value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'); })} />
                <label className="grid gap-2 text-sm text-soc-muted"><span>Desktop monitor</span><select value={section.desktop?.monitor || 'right'} onChange={(event) => updateSection(index, (draft) => { draft.desktop.monitor = event.target.value; })} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 text-soc-text"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
                <Input label="Mobile terminal" value={section.mobile?.terminal || section.id} onChange={(value) => updateSection(index, (draft) => { draft.mobile.terminal = value; })} />
                <Input label="Terminal command" value={section.command} onChange={(value) => updateSection(index, (draft) => { draft.command = value; })} />
                <label className="grid gap-2 text-sm text-soc-muted"><span>Content type</span><select value={section.contentType} onChange={(event) => updateSection(index, (draft) => { draft.contentType = event.target.value; })} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 text-soc-text"><option value="paragraphs">Paragraphs</option><option value="cards">Cards</option><option value="groups">Groups</option><option value="links">Links</option><option value="contact">Contact</option></select></label>
              </div>
              <TextArea label="Content JSON" value={JSON.stringify(section.content ?? [], null, 2)} onChange={(value) => updateSection(index, (draft) => { try { draft.content = JSON.parse(value); } catch { draft.content = value; } })} rows={12} />
            </section>
          ))}
        </div>

        <div className="sticky bottom-3 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-soc-line bg-[#080e18]/95 p-3 backdrop-blur">
          <div className="flex gap-2"><input ref={fileRef} type="file" accept=".json,application/json" onChange={importJson} className="hidden" /><button type="button" onClick={() => fileRef.current?.click()} className="text-sm text-soc-muted">Import JSON</button><button type="button" onClick={exportJson} className="text-sm text-soc-muted">Export JSON</button></div>
          <button type="button" onClick={publish} disabled={publishing} className="rounded bg-soc-accent px-4 py-2 font-semibold text-[#07101d] disabled:opacity-60">{publishing ? 'Publishing...' : 'Publish sections'}</button>
        </div>
        {status && <p className="mt-3 text-sm text-soc-accent">{status}</p>}
      </div>
    </main>
  );
}
