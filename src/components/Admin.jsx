import { useEffect, useRef, useState } from 'react';
import { loadPortfolioContent } from '../contentStore.js';

const SESSION_REPOSITORY = 'servantech-portfolio-repository';
const SESSION_PAT = 'servantech-portfolio-github-pat';
const SESSION_BRANCH = 'servantech-portfolio-github-branch';
const CONTENT_PATH = 'public/content/portfolio.json';

function TextArea({ label, value, onChange, rows = 4 }) {
  return (
    <label className="grid gap-2 text-sm text-soc-muted">
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 text-soc-text outline-none focus:border-soc-accent" />
    </label>
  );
}

function Input({ label, value, onChange, type = 'text' }) {
  return (
    <label className="grid gap-2 text-sm text-soc-muted">
      <span>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="rounded border border-soc-line bg-[#080e18] px-3 py-2 text-soc-text outline-none focus:border-soc-accent" />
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
  const [repository, setRepository] = useState(sessionStorage.getItem(SESSION_REPOSITORY) || 'servantech/servantech-portfolio');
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

  const remember = () => {
    sessionStorage.setItem(SESSION_REPOSITORY, repository.trim());
    sessionStorage.setItem(SESSION_BRANCH, branch.trim());
    if (pat) sessionStorage.setItem(SESSION_PAT, pat);
  };

  const publish = async () => {
    if (!pat.trim()) {
      setStatus('Enter a GitHub personal access token with repository contents write access.');
      return;
    }
    if (!repository.includes('/')) {
      setStatus('Repository must use owner/repository format.');
      return;
    }
    remember();
    setPublishing(true);
    setStatus('Committing portfolio.json...');
    try {
      const encodedPath = CONTENT_PATH.split('/').map(encodeURIComponent).join('/');
      const apiBase = `https://api.github.com/repos/${repository.trim()}/contents/${encodedPath}`;
      let sha;
      try {
        const existing = await githubJson(`${apiBase}?ref=${encodeURIComponent(branch.trim())}`, pat.trim());
        sha = existing.sha;
      } catch (error) {
        if (!String(error.message).includes('404')) throw error;
      }
      const bytes = new TextEncoder().encode(JSON.stringify(content, null, 2) + '\n');
      const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
      const result = await githubJson(apiBase, pat.trim(), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Update portfolio content',
          content: base64,
          branch: branch.trim(),
          ...(sha ? { sha } : {}),
        }),
      });
      setStatus(`Published commit ${result.commit.sha.slice(0, 7)}. GitHub Pages may take a moment to deploy.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setPublishing(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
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

  return (
    <main className="h-full overflow-y-auto bg-soc-bg px-4 py-6 text-soc-text">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.2em] text-soc-accent">Portfolio CMS</p><h1 className="mt-1 text-2xl font-semibold">Repository content editor</h1></div>
          <a href="/" className="rounded border border-soc-line px-3 py-2 text-sm text-soc-muted hover:border-soc-accent/50">Back to site</a>
        </div>

        <section className="mb-5 grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
          <h2 className="font-semibold text-soc-accent">GitHub publishing</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Input label="Repository (owner/name)" value={repository} onChange={setRepository} />
            <Input label="Branch" value={branch} onChange={setBranch} />
            <Input label="Personal access token" value={pat} onChange={setPat} type="password" />
          </div>
          <p className="text-xs text-soc-muted">The token is kept in this tab's session storage only. Use a fine-grained PAT limited to the portfolio repository and Contents write access.</p>
        </section>

        <div className="grid gap-5">
          <section className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
            <h2 className="font-semibold text-soc-accent">About</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Name" value={content.profile.name} onChange={(value) => update((draft) => { draft.profile.name = value; return draft; })} />
              <Input label="Role" value={content.profile.role} onChange={(value) => update((draft) => { draft.profile.role = value; return draft; })} />
              <Input label="Tagline" value={content.profile.tagline} onChange={(value) => update((draft) => { draft.profile.tagline = value; return draft; })} />
              <TextArea label="Focus areas (one per line)" value={content.profile.focus.join('\n')} onChange={(value) => update((draft) => { draft.profile.focus = value.split('\n').filter(Boolean); return draft; })} />
            </div>
            <TextArea label="About paragraphs (one per line)" value={content.about.join('\n')} onChange={(value) => update((draft) => { draft.about = value.split('\n').filter(Boolean); return draft; })} rows={6} />
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Quote" value={content.profile.quote.text} onChange={(value) => update((draft) => { draft.profile.quote.text = value; return draft; })} />
              <Input label="Quote author" value={content.profile.quote.by} onChange={(value) => update((draft) => { draft.profile.quote.by = value; return draft; })} />
            </div>
          </section>

          <section className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
            <div className="flex items-center justify-between"><h2 className="font-semibold text-soc-accent">Projects</h2><button type="button" onClick={() => update((draft) => { draft.projects.push({ title: '', text: '', tags: [], url: '', cta: '' }); return draft; })} className="rounded border border-soc-line px-3 py-1.5 text-sm">Add project</button></div>
            {content.projects.map((project, index) => (
              <div key={index} className="grid gap-3 border-t border-soc-line pt-4">
                <div className="flex justify-end"><button type="button" onClick={() => update((draft) => { draft.projects.splice(index, 1); return draft; })} className="text-sm text-red-300">Delete</button></div>
                <Input label="Title" value={project.title} onChange={(value) => update((draft) => { draft.projects[index].title = value; return draft; })} />
                <TextArea label="Description" value={project.text} onChange={(value) => update((draft) => { draft.projects[index].text = value; return draft; })} />
                <Input label="Tags (comma separated)" value={(project.tags || []).join(', ')} onChange={(value) => update((draft) => { draft.projects[index].tags = value.split(',').map((tag) => tag.trim()).filter(Boolean); return draft; })} />
                <div className="grid gap-4 md:grid-cols-2"><Input label="URL" value={project.url || ''} onChange={(value) => update((draft) => { draft.projects[index].url = value; return draft; })} /><Input label="Button text" value={project.cta || ''} onChange={(value) => update((draft) => { draft.projects[index].cta = value; return draft; })} /></div>
              </div>
            ))}
          </section>

          <section className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
            <div className="flex items-center justify-between"><h2 className="font-semibold text-soc-accent">Skills</h2><button type="button" onClick={() => update((draft) => { draft.skills.push({ group: '', items: [] }); return draft; })} className="rounded border border-soc-line px-3 py-1.5 text-sm">Add skill group</button></div>
            {content.skills.map((skill, index) => (
              <div key={index} className="grid gap-3 border-t border-soc-line pt-4 md:grid-cols-2">
                <div className="grid gap-3"><Input label="Group" value={skill.group} onChange={(value) => update((draft) => { draft.skills[index].group = value; return draft; })} /><button type="button" onClick={() => update((draft) => { draft.skills.splice(index, 1); return draft; })} className="justify-self-start text-sm text-red-300">Delete</button></div>
                <TextArea label="Skills (one per line)" value={skill.items.join('\n')} onChange={(value) => update((draft) => { draft.skills[index].items = value.split('\n').filter(Boolean); return draft; })} />
              </div>
            ))}
          </section>

          <section className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
            <div className="flex items-center justify-between"><h2 className="font-semibold text-soc-accent">Articles / Medium links</h2><button type="button" onClick={() => update((draft) => { draft.articles.items.push({ title: '', tag: '', url: '' }); return draft; })} className="rounded border border-soc-line px-3 py-1.5 text-sm">Add article link</button></div>
            <TextArea label="Articles introduction" value={content.articles.text} onChange={(value) => update((draft) => { draft.articles.text = value; return draft; })} />
            {content.articles.items.map((article, index) => (
              <div key={index} className="grid gap-3 border-t border-soc-line pt-4">
                <div className="flex justify-end"><button type="button" onClick={() => update((draft) => { draft.articles.items.splice(index, 1); return draft; })} className="text-sm text-red-300">Delete</button></div>
                <Input label="Title" value={article.title} onChange={(value) => update((draft) => { draft.articles.items[index].title = value; return draft; })} />
                <div className="grid gap-4 md:grid-cols-2"><Input label="Tag" value={article.tag} onChange={(value) => update((draft) => { draft.articles.items[index].tag = value; return draft; })} /><Input label="URL" value={article.url} onChange={(value) => update((draft) => { draft.articles.items[index].url = value; return draft; })} /></div>
              </div>
            ))}
          </section>

          <section className="grid gap-4 rounded-lg border border-soc-line bg-soc-panel/60 p-4">
            <h2 className="font-semibold text-soc-accent">Contact</h2>
            <TextArea label="Contact text" value={content.contact.text} onChange={(value) => update((draft) => { draft.contact.text = value; return draft; })} />
            <div className="grid gap-4 md:grid-cols-3">
              <Input label="LinkedIn URL" value={content.profile.links.linkedin} onChange={(value) => update((draft) => { draft.profile.links.linkedin = value; return draft; })} />
              <Input label="GitHub URL" value={content.profile.links.github} onChange={(value) => update((draft) => { draft.profile.links.github = value; return draft; })} />
              <Input label="Medium URL" value={content.profile.links.medium} onChange={(value) => update((draft) => { draft.profile.links.medium = value; return draft; })} />
            </div>
          </section>
        </div>

        <div className="sticky bottom-3 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-soc-line bg-[#080e18]/95 p-3 backdrop-blur">
          <div className="flex gap-2"><input ref={fileRef} type="file" accept=".json,application/json" onChange={importJson} className="hidden" /><button type="button" onClick={() => fileRef.current?.click()} className="text-sm text-soc-muted">Import JSON</button><button type="button" onClick={exportJson} className="text-sm text-soc-muted">Export JSON</button></div>
          <button type="button" onClick={publish} disabled={publishing} className="rounded bg-soc-accent px-4 py-2 font-semibold text-[#07101d] disabled:opacity-60">{publishing ? 'Publishing...' : 'Publish to GitHub'}</button>
        </div>
        {status && <p className="mt-3 text-sm text-soc-accent">{status}</p>}
      </div>
    </main>
  );
}
