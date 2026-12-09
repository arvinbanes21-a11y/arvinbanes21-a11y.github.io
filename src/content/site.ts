// All site content lives here. No path aliases: `npm test` runs this file directly in Node.

export const BREATH_SECONDS = 7;

export interface Profile {
  name: string;
  headline: string;
  currently: string;
  bio: string[];
  services: string[];
  portraitUrl: string;
  resumeUrl: string;
  social: { github?: string; twitter?: string; linkedin?: string; email: string };
}

/** Which folder a project sits in on the home page. */
export type Category = 'web' | 'app' | 'game';

export interface Project {
  slug: string;
  category: Category;
  title: string;
  outcome: string;
  role: string;
  year: string;
  stack: string[];
  coverImage: string;
  images: string[];
  problem: string;
  built: string;
  result: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface TimelineItem {
  period: string;
  role: string;
  org: string;
  description: string;
  now?: boolean;
}

export interface Cert {
  title: string;
  issuer: string;
  date: string;
  url?: string;
  /** A light preview of the certificate that pops up on hover. */
  image?: string;
}

export const profile: Profile = {
  name: 'Arvin F. Bañes',
  headline: 'I design and ship AI-powered web & mobile apps.',
  currently: 'Currently building an AR food-portion app for my thesis.',
  bio: [
    "Hi, I'm Arvin! I'm a Computer Science student at the University of San Agustin in Iloilo, and I enjoy building apps from start to finish: sketching the idea, designing the screens, and wiring up the database behind them.",
    "I'm still learning, and I learn best by making real things. So far that's a peer tutoring platform, an AI quiz maker, a game with my team, and Sally, an offline point-of-sale app for sari-sari stores. Right now I'm leading my thesis on estimating food portions from a single photo with AR and computer vision.",
    "I care about making things that work well, look good, and feel easy to use. If you have an idea, I'd love to hear it.",
  ],
  services: [
    'Web apps for your business or idea',
    'Offline-first tools for small shops',
    'AI integrations for your business',
  ],
  portraitUrl: '/profile-light.png',
  resumeUrl: '/resume.pdf',
  social: {
    github: 'https://github.com/abanes-creator',
    twitter: 'https://x.com/banes_arvin',
    email: 'arvinbanes21@gmail.com',
  },
};

export const projects: Project[] = [
  {
    slug: 'ar-depth-fusion',
    category: 'app',
    title: 'AR-Anchored Monocular Depth Fusion',
    outcome: 'Estimates food volume and macros from one overhead photo.',
    role: 'Thesis group leader',
    year: '2026-2027',
    stack: ['Flutter', 'Python', 'Depth Anything V2', 'ARKit / ARCore', 'Computer Vision'],
    coverImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=1200',
    images: [
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=1200',
    ],
    problem: 'Logging meals by hand means guessing portion sizes, and those guesses make calorie and macronutrient logs inaccurate.',
    built: 'A Flutter app that takes a single overhead photo, estimates depth with Depth Anything V2, anchors the scale with AR, and estimates the food volume and macronutrients.',
    result: 'In progress as my senior thesis, which I lead. The goal is portion logging that needs only one photo.',
  },
  {
    slug: 'sally-pos',
    category: 'app',
    title: 'Sally: Offline Store POS',
    outcome: 'Turns a phone into an offline cash register for sari-sari stores.',
    role: 'Developer',
    year: '2026',
    stack: ['React Native', 'Expo', 'SQLite', 'Supabase', 'Zustand'],
    coverImage: '/projects/sally-cover.jpg',
    images: ['/projects/sally-screens.jpg'],
    problem: 'Sari-sari stores keep sales and utang in paper notebooks, so change gets miscounted, credit gets forgotten, and the cash drawer rarely matches the day.',
    built: 'A phone POS where the camera works as a barcode scanner and everything runs offline: scan to sell, quick items for goods without barcodes, instant change, an utang list with credit limits, Bluetooth receipts, and closing the day against the cash drawer.',
    result: 'A store can run its counter from one phone with no internet, with daily backups, an optional Google sign-in that syncs the product list between phones, and a home screen where Sally says what to restock.',
  },
  {
    slug: 'ai-quiz-engine',
    category: 'web',
    title: 'AI Note-Taking & Quiz Synthesis Engine',
    outcome: 'Turns lecture notes into quizzes and flashcards.',
    role: 'Developer, Programming 2 project',
    year: '2025',
    stack: ['Next.js', 'TypeScript', 'LLM API', 'Prisma', 'Tailwind CSS'],
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
    images: ['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200'],
    problem: 'Students have notes and learning modules but no quick way to practice with them before an exam.',
    built: 'A web app where students add their notes or modules, and an AI API turns them into quizzes, flashcards, and personalized study guides.',
    result: 'A live app students can use to review and reinforce what they have studied.',
    liveUrl: 'https://noter-steel.vercel.app/',
    githubUrl: 'https://github.com/arvinbanes21-a11y/noter',
  },
  {
    slug: 'java-class-scheduler',
    category: 'app',
    title: 'Automated Class Scheduling System',
    outcome: 'Generates clash-free class timetables from constraints.',
    role: 'Java developer',
    year: '2025',
    stack: ['Java', 'Constraint Solver', 'Algorithms', 'SQLite', 'JavaFX'],
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200',
    images: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200'],
    problem: 'Building a school timetable by hand means juggling teacher availability, subjects, classrooms, and sections, and conflicts slip through.',
    built: 'My first Java system: administrators enter teachers, subjects, classrooms, and sections, and a constraint solver generates a schedule that satisfies every rule.',
    result: 'Valid, clash-free schedules without building the timetable by hand.',
  },
  {
    slug: 'online-tutoring-hub',
    category: 'web',
    title: 'Web-Based Online Tutoring Hub',
    outcome: 'Connects student tutors with students who need help.',
    role: 'Developer, Software Engineering capstone',
    year: '2026',
    stack: ['Next.js', 'PostgreSQL', 'Prisma', 'NextAuth', 'Tailwind CSS'],
    coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200',
    images: ['https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200'],
    problem: 'Students who need help in a subject have no simple way to find a tutor, and students who could tutor have no place to offer it.',
    built: 'A web platform where students offer tutoring or find and hire tutors, with appointment booking, direct messaging, and subject reviews.',
    result: 'Shipped as our Software Engineering capstone and live on GitHub Pages.',
    liveUrl: 'https://arvinbanes21-a11y.github.io/spts/',
    githubUrl: 'https://github.com/arvinbanes21-a11y/spts',
  },
  {
    slug: 'warlords-uprising',
    category: 'game',
    title: 'Warlords: Uprising',
    outcome: 'A strategy auto-battler: buy troops, build defenses, then watch the battle play out.',
    role: 'Creator and developer',
    year: '2026',
    stack: ['Phaser 3', 'Vite', 'Cloudflare Workers'],
    coverImage: '/projects/warlords-cover.jpg',
    images: [
      'https://warlords-site.warlords-uprising.workers.dev/img/shots/thunder-strike.jpg',
      'https://warlords-site.warlords-uprising.workers.dev/img/shots/ice-man.jpg',
      'https://warlords-site.warlords-uprising.workers.dev/img/shots/battle-report.jpg',
    ],
    problem: 'I wanted a strategy game where the plan wins the fight, not fast clicking, and that two friends can play in any browser with nothing to install.',
    built: 'A 2D strategy auto-battler for desktop and mobile web browsers, where two players buy troops, build defenses, and position their armies before the battle plays out on its own.',
    result: 'Live and free in the browser, with a best-of-3 duel, a nine-battle campaign, and online matches against a friend by room code.',
    liveUrl: 'https://warlords-site.warlords-uprising.workers.dev/',
  },
];

export const timeline: TimelineItem[] = [
  {
    period: 'June 2023',
    role: 'Earned TESDA Computer Systems Servicing NC II',
    org: 'TESDA',
    description: 'Hands-on competency in computer hardware, system configuration, networking, server setup, troubleshooting, and maintenance.',
  },
  {
    period: 'August 2023',
    role: 'Began BS Computer Science',
    org: 'University of San Agustin',
    description: 'The start of my formal journey in software development, problem-solving, and computing.',
  },
  {
    period: 'March 2025',
    role: 'Java system developer',
    org: 'Automated Class Scheduling System',
    description: 'Built a Java system that generates valid class schedules from teacher availability, subjects, classrooms, and sections.',
  },
  {
    period: 'December 2025',
    role: 'AI-powered application developer',
    org: 'AI Note-Taking & Quiz Engine',
    description: 'Built a web app that turns notes and learning modules into quizzes and flashcards using an AI API.',
  },
  {
    period: 'April 2026',
    role: 'Developer, Software Engineering capstone',
    org: 'Web-Based Online Tutoring Hub',
    description: 'Built a tutoring platform where students offer tutoring or find and hire tutors.',
  },
  {
    period: '2026-2027',
    role: 'Thesis group leader',
    org: 'University of San Agustin',
    description: 'Leading a Flutter app that estimates food volume and macronutrients from a single overhead photo.',
    now: true,
  },
];

export const certs: Cert[] = [
  { title: 'Cloud Computing Fundamentals', issuer: 'Simplilearn SkillUp', date: 'November 2026', url: '/certs/cloud-computing-fundamentals.pdf', image: '/certs/cloud-computing-fundamentals.jpg' },
  { title: 'Introduction to Modern AI', issuer: 'Cisco Networking Academy', date: 'November 2026', url: '/certs/intro-to-modern-ai.pdf', image: '/certs/intro-to-modern-ai.jpg' },
  { title: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', date: 'September 2026', url: '/certs/intro-to-cybersecurity.pdf', image: '/certs/intro-to-cybersecurity.jpg' },
  { title: 'Networking Basics', issuer: 'Cisco Networking Academy', date: 'September 2026', url: '/certs/networking-basics.pdf', image: '/certs/networking-basics.jpg' },
  { title: 'Introduction to Data Science', issuer: 'Cisco Networking Academy', date: 'August 2026', url: '/certs/intro-to-data-science.pdf', image: '/certs/intro-to-data-science.jpg' },
  { title: 'JavaScript Essentials 1', issuer: 'Cisco Networking Academy', date: 'August 2026', url: '/certs/javascript-essentials-1.pdf', image: '/certs/javascript-essentials-1.jpg' },
  { title: 'Computer Systems Servicing NC II', issuer: 'TESDA', date: 'June 2023', image: '/certs/computer-systems-servicing.jpg' },
];

export const skillCategories: { category: string; skills: string[] }[] = [
  { category: 'Building with AI', skills: ['Prompt engineering', 'AI-assisted development (Claude Code)', 'Reviewing and testing AI-written code'] },
  { category: 'Building and shipping', skills: ['Next.js / React', 'Java', 'Flutter (thesis, in progress)', 'AI API integration', 'Git and GitHub', 'Deployment (Netlify, GitHub Pages)'] },
  { category: 'Certified foundations', skills: ['Modern AI (Cisco)', 'Cloud Computing (Simplilearn)', 'Cybersecurity (Cisco)', 'Networking Basics (Cisco)', 'Data Science Fundamentals (Cisco)', 'JavaScript Essentials (Cisco)', 'Computer Systems Servicing (TESDA NC II)'] },
  { category: 'Research and teamwork', skills: ['AR and computer vision (thesis research)', 'Thesis group leadership', 'Team collaboration (capstone group)'] },
];

export function projectsIn(category: Category): Project[] {
  return projects.filter((p) => p.category === category);
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
