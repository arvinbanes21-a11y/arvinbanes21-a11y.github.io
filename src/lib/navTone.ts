export type Tone = 'cream' | 'navy';

/** The nav reads this attribute to pick its text color over the section beneath it. */
export function setNavTone(tone: Tone): void {
  // Called every scrub frame during the dive; skip the write (and style invalidation) when unchanged.
  if (document.documentElement.dataset.navTone !== tone) document.documentElement.dataset.navTone = tone;
}
