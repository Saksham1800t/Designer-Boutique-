import type { Adapter, PublishStatus, SiteData } from '../types';

const REPO = __REPO__; // "owner/repo", injected at build time by GitHub Actions
const BRANCH = __BRANCH__;
const API = 'https://api.github.com';
export const TOKEN_KEY = 'boutique.token.v1';

export function getToken(): string | null {
  return sessionStorage.getItem('boutique.token.unlocked');
}

async function gh<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  if (!token) throw new Error('NO_TOKEN');
  const res = await fetch(API + path, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 401) throw new Error('BAD_TOKEN');
  // 403 = the key is valid but not allowed to do this (usually "Contents: Read and write" missing); 404 = repo or branch not visible to the key
  if (res.status === 403) throw new Error('NO_WRITE');
  if (res.status === 404) throw new Error('NO_REPO');
  if (!res.ok) throw new Error(`GITHUB_${res.status}`);
  return (await res.json()) as T;
}

/** Quick check used when the owner first connects. */
export async function verifyToken(token: string): Promise<'ok' | 'bad' | 'noaccess'> {
  const res = await fetch(`${API}/repos/${REPO}`, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) return 'bad';
  if (!res.ok) return 'noaccess';
  const j = (await res.json()) as { permissions?: { push?: boolean } };
  if (!j.permissions?.push) return 'noaccess';
  // The line above reflects the account, not the key. Really try a write: an empty, unreferenced blob is harmless
  // and fails with 403/404 when the key lacks "Contents: Read and write".
  const w = await fetch(`${API}/repos/${REPO}/git/blobs`, {
    method: 'POST',
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: '', encoding: 'utf-8' }),
  });
  return w.ok ? 'ok' : 'noaccess';
}

function dataUrlToBase64(u: string) {
  return u.slice(u.indexOf(',') + 1);
}
function extOf(u: string) {
  return u.startsWith('data:image/webp') ? 'webp' : u.startsWith('data:image/png') ? 'png' : 'jpg';
}
async function shortHash(s: string) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function utf8ToBase64(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

interface Ref { object: { sha: string } }
interface Commit { tree: { sha: string } }
interface Tree { tree: { path: string; type: string }[] }
interface Run { status: string; conclusion: string | null }

export const githubAdapter: Adapter = {
  kind: 'github',
  isConfigured: () => !!REPO,

  async load() {
    try {
      const res = await fetch(`./data/site.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      return (await res.json()) as SiteData;
    } catch {
      return null;
    }
  },

  async publish(data: SiteData, onStatus: (s: PublishStatus, msg?: string) => void) {
    onStatus('sending');
    // 1. Turn every freshly picked photo (data: URL) into a file in public/uploads/.
    const files = new Map<string, string>(); // repo path -> base64
    const out: SiteData = JSON.parse(JSON.stringify(data));
    const fix = async (pic: { src: string }) => {
      if (!pic.src.startsWith('data:')) return;
      const name = `${await shortHash(pic.src)}.${extOf(pic.src)}`;
      files.set(`public/uploads/${name}`, dataUrlToBase64(pic.src));
      pic.src = `uploads/${name}`;
    };
    for (const k of Object.keys(out.slots) as (keyof SiteData['slots'])[]) await fix(out.slots[k]);
    for (const p of out.products) await fix(p.pic);
    files.set('public/data/site.json', utf8ToBase64(JSON.stringify(out, null, 2) + '\n'));

    // Photos still referenced after this publish — everything else in uploads/ is removed.
    const keep = new Set<string>();
    const note = (s: string) => s.startsWith('uploads/') && keep.add('public/' + s);
    Object.values(out.slots).forEach((p) => note(p.src));
    out.products.forEach((p) => note(p.pic.src));

    // 2. One atomic commit via the Git Data API.
    const ref = await gh<Ref>(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
    const parent = ref.object.sha;
    const parentCommit = await gh<Commit>(`/repos/${REPO}/git/commits/${parent}`);
    const baseTree = await gh<Tree>(`/repos/${REPO}/git/trees/${parentCommit.tree.sha}?recursive=1`);

    const entries: { path: string; mode: string; type: string; sha: string | null }[] = [];
    for (const [path, content] of files) {
      const blob = await gh<{ sha: string }>(`/repos/${REPO}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content, encoding: 'base64' }),
      });
      entries.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    for (const t of baseTree.tree) {
      if (t.type === 'blob' && t.path.startsWith('public/uploads/') && !t.path.endsWith('.gitkeep') && !keep.has(t.path)) {
        entries.push({ path: t.path, mode: '100644', type: 'blob', sha: null });
      }
    }
    const tree = await gh<{ sha: string }>(`/repos/${REPO}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree: entries }),
    });
    const commit = await gh<{ sha: string }>(`/repos/${REPO}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Update website from Admin', tree: tree.sha, parents: [parent] }),
    });
    await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, {
      method: 'PATCH',
      body: JSON.stringify({ sha: commit.sha }),
    });

    // 3. Watch the deploy.
    onStatus('building');
    const started = Date.now();
    while (Date.now() - started < 6 * 60_000) {
      await new Promise((r) => setTimeout(r, 5000));
      try {
        const runs = await gh<{ workflow_runs: Run[] }>(`/repos/${REPO}/actions/runs?head_sha=${commit.sha}`);
        const run = runs.workflow_runs[0];
        if (run && run.status === 'completed') {
          if (run.conclusion === 'success') return onStatus('live');
          return onStatus('error', 'BUILD_FAILED');
        }
      } catch {
        /* keep polling — transient */
      }
    }
    onStatus('error', 'TIMEOUT');
  },
};
