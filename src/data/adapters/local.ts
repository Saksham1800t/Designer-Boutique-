import type { Adapter, SiteData } from '../types';
import { idbGet, idbSet } from '../idb';

/** Demo / preview mode: "publishing" just saves to this browser. */
export const localAdapter: Adapter = {
  kind: 'local',
  isConfigured: () => true,
  async load() {
    return (await idbGet<SiteData>('live')) ?? null;
  },
  async publish(data, onStatus) {
    onStatus('sending');
    await idbSet('live', data);
    onStatus('live');
  },
};
