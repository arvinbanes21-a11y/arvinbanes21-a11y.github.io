// The About post's likes and comments, stored in Supabase through its REST API (plain fetch, no SDK).
// No path aliases: `npm test` imports this file directly in Node.

export interface PostComment {
  id: number;
  name: string;
  body: string;
  created_at: string;
}

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True once the database keys are set; without them the post works on this device only. */
export const postApiReady = Boolean(URL_BASE && KEY);

/** A trimmed comment, or null when the name or text is empty or too long. */
export function cleanComment(name: string, body: string): { name: string; body: string } | null {
  const n = name.trim();
  const b = body.trim();
  if (!n || !b || n.length > 40 || b.length > 300) return null;
  return { name: n, body: b };
}

/** The total in a Content-Range header such as "0-0/17" or "*\/0". */
export function countFromRange(header: string | null): number {
  const total = Number(header?.split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

/** "now", "5m", "3h", "2d", "4w": how long ago a comment was posted. */
export function timeAgo(iso: string, now = new Date()): string {
  const s = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return `${Math.floor(s / 604800)}w`;
}

async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: KEY!, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...init.headers },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res;
}

export async function listComments(): Promise<PostComment[]> {
  const res = await rest('post_comments?select=id,name,body,created_at&order=created_at.asc&limit=200');
  return res.json();
}

export async function addComment(name: string, body: string): Promise<PostComment> {
  const res = await rest('post_comments', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ name, body }),
  });
  return (await res.json())[0];
}

export async function likeCount(): Promise<number> {
  const res = await rest('post_likes?select=visitor', { method: 'HEAD', headers: { Prefer: 'count=exact', Range: '0-0' } });
  return countFromRange(res.headers.get('content-range'));
}

export async function like(visitor: string): Promise<void> {
  await rest('post_likes', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify({ visitor }) });
}

export async function unlike(visitor: string): Promise<void> {
  await rest(`post_likes?visitor=eq.${encodeURIComponent(visitor)}`, { method: 'DELETE' });
}
