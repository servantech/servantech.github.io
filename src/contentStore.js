import { useEffect, useState } from 'react';

export const CONTENT_URL = './content/portfolio.json';

let cachedContent = null;
let loadPromise = null;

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
        throw error;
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
