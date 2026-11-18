import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanComment, countFromRange, timeAgo } from './postApi.ts';

test('cleanComment trims and keeps a valid comment', () => {
  assert.deepEqual(cleanComment('  Sam ', '  nice shot  '), { name: 'Sam', body: 'nice shot' });
});

test('cleanComment rejects an empty name or comment', () => {
  assert.equal(cleanComment('   ', 'hi'), null);
  assert.equal(cleanComment('Sam', '   '), null);
});

test('cleanComment rejects a name over 40 or a comment over 300 characters', () => {
  assert.equal(cleanComment('a'.repeat(41), 'hi'), null);
  assert.equal(cleanComment('Sam', 'a'.repeat(301)), null);
  assert.notEqual(cleanComment('a'.repeat(40), 'a'.repeat(300)), null);
});

test('countFromRange reads the total from a Content-Range header', () => {
  assert.equal(countFromRange('0-0/17'), 17);
  assert.equal(countFromRange('*/0'), 0);
  assert.equal(countFromRange(null), 0);
});

test('timeAgo gives short relative times', () => {
  const now = new Date('2026-11-18T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  assert.equal(timeAgo(ago(20_000), now), 'now');
  assert.equal(timeAgo(ago(5 * 60_000), now), '5m');
  assert.equal(timeAgo(ago(3 * 3600_000), now), '3h');
  assert.equal(timeAgo(ago(2 * 86400_000), now), '2d');
  assert.equal(timeAgo(ago(29 * 86400_000), now), '4w');
});
