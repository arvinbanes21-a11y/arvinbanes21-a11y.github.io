export type Tone = 'cream' | 'navy';

/** The nav reads this attribute to pick its text color over the section beneath it. */
export function setNavTone(tone: Tone): void {
  document.documentElement.dataset.navTone = tone;
}
