import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as site from './site.ts';
import { projects, timeline, getProject, getNextProject } from './site.ts';

test('slugs are unique', () => assert.equal(new Set(projects.map(p => p.slug)).size, projects.length));
test('getProject finds by slug', () => assert.equal(getProject('ai-quiz-engine')?.title, 'AI Note-Taking & Quiz Synthesis Engine'));
test('getProject misses cleanly', () => assert.equal(getProject('nope'), undefined));
test('getNextProject wraps', () => assert.equal(getNextProject(projects.at(-1)!.slug).slug, projects[0].slug));
test('every project has case-study copy', () => assert.ok(projects.every(p => p.problem && p.built && p.result)));
test('no placeholder links', () => assert.ok(projects.every(p => p.liveUrl !== 'https://github.com' && p.githubUrl !== 'https://github.com')));
test('no em or en dashes in content', () => assert.doesNotMatch(JSON.stringify(site), /[—–]/));
test('exactly one timeline entry is now', () => assert.equal(timeline.filter(t => t.now).length, 1));
