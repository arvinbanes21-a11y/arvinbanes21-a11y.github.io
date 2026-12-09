// The alter ego: what the site says after the dark mode switch is dragged past its end. Same
// design, same name, joke copy. It only reaches the page through the JS bundle after that drag,
// so the static HTML (and search engines) keep the real content from site.ts.
import type { Cert, TimelineItem } from './site';

export const alter = {
  headline: 'I design and ship bugs, then blame the AI.',
  currently: 'Currently loading. Please wait. Please wait. Please wait.',
  portraitUrl: '/profile-dark.png',
  bio: [
    "Hi, I'm Arvin! I'm a Computer Science student at the University of San Agustin, which mostly means I'm a professional at turning coffee into error messages.",
    "So far I've built a tutoring platform (because I needed tutoring), an AI quiz maker (so I'd never write a quiz again), a game with my team (we still argue about the balance), and a point-of-sale app for sari-sari stores (paid in Skyflakes). Right now I'm leading my thesis, which mostly means keeping the group chat alive.",
    "I care about making things that work on my machine. If you have an idea, I'd love to tell you it's easy and then go quiet for three weeks.",
  ],
  services: [
    'A website that works on my laptop',
    'Offline-first tools, mostly because the Wi-Fi is down again',
    'AI integrations that confidently answer the wrong question',
  ],
  skillCategories: [
    { category: 'Building with AI', skills: ['Prompting until it works', 'Saying please to the AI', 'Pasting the error back into the chat'] },
    { category: 'Building and shipping', skills: ['Next.js (when it builds)', 'Java (with suffering)', 'Flutter (thesis, in denial)', 'git push --force', 'Deploying on a Friday'] },
    { category: 'Certified foundations', skills: ['Kamote Fundamentals', 'Certified Selena God', 'Vibe Coding', 'Computer Sayangs'] },
    { category: 'Research and teamwork', skills: ['Elite Ball Knowledge', '72 hours of doomscrolling', 'Yearning', 'Opening the group chat at 3 AM'] },
  ],
  timeline: [
    { period: 'June 2023', role: 'Earned TESDA Computer Systems Servicing NC II', org: 'TESDA', description: 'Learned that most problems are fixed by turning it off and on again. Still my main debugging strategy.' },
    { period: 'August 2023', role: 'Began BS Computer Science', org: 'University of San Agustin', description: 'Signed up for computers. Was handed math.' },
    { period: 'March 2025', role: 'Java system developer', org: 'Automated Class Scheduling System', description: 'Built a scheduler that finds a free slot for every class, unlike my own calendar.' },
    { period: 'December 2025', role: 'AI-powered application developer', org: 'AI Note-Taking & Quiz Engine', description: 'Made an AI write quizzes so I could stop writing quizzes. It now writes harder ones than my professors.' },
    { period: 'April 2026', role: 'Developer, Software Engineering capstone', org: 'Web-Based Online Tutoring Hub', description: 'Built a tutoring platform. Spent most of the semester being tutored by Stack Overflow.' },
    { period: '2026-2027', role: 'Thesis group leader', org: 'University of San Agustin', description: 'Teaching a phone to guess how much rice is on my plate. The answer is always "not enough".', now: true },
  ] as TimelineItem[],
  certs: [
    { title: 'Kamote Fundamentals', issuer: 'Kamote Academy', date: 'October 2023', image: '/certs/mock-kamote-fundamentals.jpeg' },
    { title: 'Certified Selena God', issuer: 'Institute of Mobile Legends', date: 'November 2023', image: '/certs/mock-selena-god.jpeg' },
    { title: 'Vibe Coding', issuer: 'YouTube University', date: '2023', image: '/certs/mock-vibe-coding.jpeg' },
    { title: 'Computer Sayangs', issuer: 'Enchong Dee University', date: '2023', image: '/certs/mock-computer-sayangs.jpeg' },
  ] as Cert[],
  /** Each project's one-liner and role, by slug. Titles, covers and links stay real. */
  projects: {
    'ar-depth-fusion': { outcome: 'Points a phone at your plate and quietly judges you.', role: 'Thesis group leader (by default)' },
    'sally-pos': { outcome: 'Turns a phone into a cash register, so the tindera can stop writing utang on the wall.', role: 'Developer and suki' },
    'ai-quiz-engine': { outcome: 'Turns lecture notes into quizzes, so I never have to read the notes.', role: 'Developer, actively avoiding studying' },
    'java-class-scheduler': { outcome: 'Schedules every class with zero conflicts. My love life remains unscheduled.', role: 'Java developer (it compiles)' },
    'online-tutoring-hub': { outcome: 'Connects students who need help with students who also need help.', role: 'Developer, capstone survivor' },
    'warlords-uprising': { outcome: 'Buy troops, build walls, then watch the battle play out without you, just like group projects.', role: 'Creator, developer, and main playtester (loses a lot)' },
  } as Record<string, { outcome: string; role: string }>,
  caption: 'Pretending to touch grass so the commits look natural.',
  contactLine: 'A product, a role, or a bug you need someone to blame. Tell me everything.',
  disclaimer: 'Alter-ego mode is for laughs. The real Arvin is one switch away.',
};
