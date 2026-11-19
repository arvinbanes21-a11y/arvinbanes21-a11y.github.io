import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as site from './site.ts';
import { projects, timeline, certs, getProject, getNextProject } from './site.ts';

test('slugs are unique', () => assert.equal(new Set(projects.map(p => p.slug)).size, projects.length));
test('getProject finds by slug', () => assert.equal(getProject('ai-quiz-engine')?.title, 'AI Note-Taking & Quiz Synthesis Engine'));
test('getProject misses cleanly', () => assert.equal(getProject('nope'), undefined));
test('getNextProject wraps', () => assert.equal(getNextProject(projects.at(-1)!.slug).slug, projects[0].slug));
test('every project has case-study copy', () => assert.ok(projects.every(p => p.problem && p.built && p.result)));
test('no placeholder links', () => assert.ok(projects.every(p => p.liveUrl !== 'https://github.com' && p.githubUrl !== 'https://github.com')));
test('no em or en dashes in content', () => assert.doesNotMatch(JSON.stringify(site), /[—–]/));
test('exactly one timeline entry is now', () => assert.equal(timeline.filter(t => t.now).length, 1));
test('every project sits in one folder: web, app or game', () => assert.ok(projects.every(p => ['web', 'app', 'game'].includes(p.category))));
test('projectsIn splits the folders as agreed', () => {
  assert.deepEqual(site.projectsIn('web').map(p => p.slug), ['ai-quiz-engine', 'online-tutoring-hub', 'aura-digital-wealth']);
  assert.deepEqual(site.projectsIn('app').map(p => p.slug), ['ar-depth-fusion', 'java-class-scheduler']);
  assert.deepEqual(site.projectsIn('game').map(p => p.slug), ['warlords-uprising']);
});

const inPublic = (path: string) => existsSync(new URL(`../../public${path}`, import.meta.url));
test('every linked cert has a preview image, and both files exist', () => {
  for (const c of certs.filter(c => c.url)) assert.ok(c.image && inPublic(c.url!) && inPublic(c.image), c.title);
});
test('every cert preview image exists', () => {
  for (const c of certs.filter(c => c.image)) assert.ok(inPublic(c.image!), c.title);
});
