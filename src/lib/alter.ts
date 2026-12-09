import { useSyncExternalStore } from 'react';

// The alter ego is the `alter` class on <html>, set by the dark mode switch's easter egg. Never
// stored: a reload always brings back the real site.
const EVENT = 'alterchange';

const read = () => document.documentElement.classList.contains('alter');

export function setAlter(on: boolean) {
  document.documentElement.classList.toggle('alter', on);
  dispatchEvent(new Event(EVENT));
}

const subscribe = (onChange: () => void) => {
  addEventListener(EVENT, onChange);
  return () => removeEventListener(EVENT, onChange);
};

/** True while the alter ego is on. Always false on the server and in the static HTML. */
export function useAlter() {
  return useSyncExternalStore(subscribe, read, () => false);
}
