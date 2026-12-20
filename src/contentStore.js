import { useEffect, useState } from 'react';
import { ABOUT, ARTICLES, PROFILE, PROJECTS, SKILLS } from './data.js';

export const CONTENT_URL = new URL('./content/portfolio.json', window.location.href).href;

let cachedContent = null;
let loadPromise = null;

function fallbackContent() {
  return {
    profile: PROFILE,
    about: ABOUT,
    projects: PROJECTS,
    skills: SKILLS,
    articles: {
      ...ARTICLES,
      url: PROFILE.links.medium,
    },
    contact: {
      text: 'Open to conversations about SOC work, detection engineering and lab projects.',
    },
  };
}

export function normalizeSections(content) {
  if (Array.isArray(content?.sections)) {
    return content.sections.filter((section) => section && section.id).map((section) => ({
      id: section.id,
      title: section.title || section.id,
      enabled: section.enabled !== false,
      desktop: { monitor: section.desktop?.monitor || 'right' },
      mobile: { terminal: section.mobile?.terminal || section.id },
      command: section.command || `cat ${section.id}.json`,
      contentType: section.contentType || 'paragraphs',
      content: section.content ?? [],
    }));
  }

  return [
    { id: 'about', title: 'About', enabled: true, desktop: { monitor: 'right' }, mobile: { terminal: 'about' }, command: 'cat about.txt', contentType: 'paragraphs', content: content.about || ABOUT },
    { id: 'projects', title: 'Projects', enabled: true, desktop: { monitor: 'left' }, mobile: { terminal: 'projects' }, command: 'cat projects.json', contentType: 'cards', content: content.projects || PROJECTS },
    { id: 'skills', title: 'Skills', enabled: true, desktop: { monitor: 'center' }, mobile: { terminal: 'skills' }, command: 'cat skills.txt', contentType: 'groups', content: content.skills || SKILLS },
    { id: 'articles', title: 'Articles', enabled: true, desktop: { monitor: 'right' }, mobile: { terminal: 'articles' }, command: 'cat articles.json', contentType: 'links', content: content.articles?.items || ARTICLES.items },
    { id: 'contact', title: 'Contact', enabled: true, desktop: { monitor: 'right' }, mobile: { terminal: 'contact' }, command: 'cat contact.json', contentType: 'contact', content: content.contact ? {
      text: content.contact.text,
      links: [
        { title: 'LinkedIn', url: content.profile?.links?.linkedin || '' },
        { title: 'GitHub', url: content.profile?.links?.github || '' },
        { title: 'Medium', url: content.profile?.links?.medium || '' },
      ],
    } : { text: 'Open to conversations about SOC work, detection engineering and lab projects.', links: [
      { title: 'LinkedIn', url: PROFILE.links.linkedin },
      { title: 'GitHub', url: PROFILE.links.github },
      { title: 'Medium', url: PROFILE.links.medium },
    ] } },
  ];
}

export function getEnabledSections(content) {
  return normalizeSections(content).filter((section) => section.enabled);
}

export function findSection(content, id) {
  return normalizeSections(content).find((section) => section.id === id);
}

export async function loadPortfolioContent() {
  if (cachedContent) return cachedContent;
  if (!loadPromise) {
    loadPromise = fetch(CONTENT_URL, { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load portfolio content (${response.status})`);
        return response.json();
      })
      .then((content) => {
        cachedContent = content;
        return content;
      })
      .catch((error) => {
        loadPromise = null;
        console.error(error);
        cachedContent = fallbackContent();
        return cachedContent;
      });
  }
  return loadPromise;
}

export function usePortfolioContent() {
  const [content, setContent] = useState(cachedContent);

  useEffect(() => {
    if (cachedContent) return;
    let active = true;
    loadPortfolioContent().then((loaded) => {
      if (active) setContent(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return content;
}
