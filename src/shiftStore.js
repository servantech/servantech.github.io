import { useEffect, useState } from 'react';

export const SHIFT_KEY = 'servantech-shift-mode';

export function getShiftMode() {
  if (typeof window === 'undefined') return 'night';
  return window.localStorage.getItem(SHIFT_KEY) === 'day' ? 'day' : 'night';
}

export function setShiftMode(mode) {
  if (typeof window === 'undefined') return;
  const next = mode === 'day' ? 'day' : 'night';
  window.localStorage.setItem(SHIFT_KEY, next);
  window.dispatchEvent(new CustomEvent('shift-mode-change', { detail: next }));
}

export function useShiftMode() {
  const [mode, setMode] = useState(getShiftMode);

  useEffect(() => {
    const onChange = (event) => setMode(event.detail);
    const onStorage = (event) => {
      if (event.key === SHIFT_KEY) setMode(event.newValue === 'day' ? 'day' : 'night');
    };
    window.addEventListener('shift-mode-change', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('shift-mode-change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return [mode, (nextMode) => setShiftMode(nextMode)];
}
