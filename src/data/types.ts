export interface Pic {
  /** URL, `swatch:<seed>` (generated placeholder) or data: URL (local demo). */
  src: string;
  /** Focus point (0–100) so the important part stays visible when cropped. */
  x: number;
  y: number;
}

export interface Product {
  id: string;
  no: number; // catalogue number shown on the hang tag
  name: string;
  price: number | null;
  category: string;
  details: string;
  pic: Pic;
  visible: boolean;
  soldOut: boolean;
  isNew: boolean;
}

export interface Settings {
  name: string;
  tagline: string;
  taglineHi: string;
  story: string;
  quote: string;
  whatsapp: string; // digits with country code, e.g. 919876543210
  instagram: string; // handle without @
  address: string;
  hours: string;
  mapLink: string;
}

export type SlotKey = 'hero1' | 'hero2' | 'hero3' | 'story';

export interface SiteData {
  version: 1;
  settings: Settings;
  slots: Record<SlotKey, Pic>;
  categories: string[];
  products: Product[];
}

export interface PublishFiles {
  /** path (relative to repo root) -> base64 content of a new/changed file */
  [path: string]: string;
}

export type PublishStatus = 'idle' | 'sending' | 'building' | 'live' | 'error';

export interface Adapter {
  readonly kind: 'local' | 'github';
  /** Load the live site data. */
  load(): Promise<SiteData | null>;
  /** Make a (possibly large) image blob into a storable ref. For github this stays a data URL until publish. */
  isConfigured(): boolean;
  /** Persist whole document; github: one commit incl. pending images; returns commit sha when relevant. */
  publish(data: SiteData, onStatus: (s: PublishStatus, msg?: string) => void): Promise<void>;
}
