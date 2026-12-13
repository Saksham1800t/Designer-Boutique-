import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Adapter, PublishStatus, SiteData } from './types';
import { DEFAULT_DATA } from './defaults';
import { githubAdapter } from './adapters/github';
import { localAdapter } from './adapters/local';
import { idbDel, idbGet, idbSet } from './idb';

interface Ctx {
  adapter: Adapter;
  ready: boolean;
  live: SiteData;
  draft: SiteData;
  changeCount: number;
  update: (fn: (d: SiteData) => SiteData) => void;
  discard: () => void;
  publish: () => Promise<void>;
  status: PublishStatus;
  statusMsg: string;
  /** Last snapshot before a destructive action, for Undo. */
  snapshot: () => SiteData;
  restore: (d: SiteData) => void;
}

const SiteCtx = createContext<Ctx | null>(null);

export const adapter: Adapter = githubAdapter.isConfigured() ? githubAdapter : localAdapter;

function countChanges(live: SiteData, draft: SiteData): number {
  let n = 0;
  if (JSON.stringify(live.settings) !== JSON.stringify(draft.settings)) n++;
  if (JSON.stringify(live.categories) !== JSON.stringify(draft.categories)) n++;
  (Object.keys(draft.slots) as (keyof SiteData['slots'])[]).forEach((k) => {
    if (JSON.stringify(live.slots[k]) !== JSON.stringify(draft.slots[k])) n++;
  });
  const liveById = new Map(live.products.map((p) => [p.id, JSON.stringify(p)]));
  draft.products.forEach((p) => {
    if (liveById.get(p.id) !== JSON.stringify(p)) n++;
    liveById.delete(p.id);
  });
  n += liveById.size; // deleted
  return n;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<SiteData>(DEFAULT_DATA);
  const [draft, setDraftState] = useState<SiteData>(DEFAULT_DATA);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<PublishStatus>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  const saveTimer = useRef<number>();
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    (async () => {
      const [fromLive, savedDraft] = await Promise.all([adapter.load(), idbGet<SiteData>('draft')]);
      const l = fromLive ?? DEFAULT_DATA;
      setLive(l);
      setDraftState(savedDraft ?? l);
      setReady(true);
    })();
  }, []);

  const update = useCallback((fn: (d: SiteData) => SiteData) => {
    const next = fn(draftRef.current);
    draftRef.current = next;
    setDraftState(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => void idbSet('draft', next), 350);
  }, []);

  const discard = useCallback(() => {
    window.clearTimeout(saveTimer.current);
    setDraftState(live);
    draftRef.current = live;
    void idbDel('draft');
  }, [live]);

  const publish = useCallback(async () => {
    const d = draftRef.current;
    window.clearTimeout(saveTimer.current);
    setStatus('sending');
    setStatusMsg('');
    try {
      await adapter.publish(d, (s, msg) => {
        setStatus(s);
        setStatusMsg(msg ?? '');
      });
      // After a successful publish the draft becomes the live version
      // (photos keep their data: URL in-memory until the next reload — harmless).
      setLive(d);
      await idbDel('draft');
      if (adapter.kind === 'local') await idbSet('live', d);
    } catch (e) {
      setStatus('error');
      setStatusMsg(e instanceof Error ? e.message : 'UNKNOWN');
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      adapter,
      ready,
      live,
      draft,
      changeCount: countChanges(live, draft),
      update,
      discard,
      publish,
      status,
      statusMsg,
      snapshot: () => draftRef.current,
      restore: (d) => update(() => d),
    }),
    [ready, live, draft, update, discard, publish, status, statusMsg],
  );
  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}

export function useSite() {
  const c = useContext(SiteCtx);
  if (!c) throw new Error('useSite outside provider');
  return c;
}
