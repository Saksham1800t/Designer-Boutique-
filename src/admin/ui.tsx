import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Pic } from '../data/types';
import { processImage } from '../data/image';
import { resolveSrc } from '../data/swatch';
import { useT } from './strings';

/* ---------- icons (simple, hand-drawn feel) ---------- */
const I = (d: ReactNode) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const Icons = {
  home: I(<><path d="M4 15 16 5l12 10" /><path d="M7 13v14h18V13" /><path d="M13 27v-8h6v8" /></>),
  photo: I(<><rect x="3" y="7" width="26" height="19" rx="3" /><circle cx="16" cy="16.5" r="5" /><path d="M11 7l1.5-3h7L21 7" /></>),
  hanger: I(<><path d="M16 9a3 3 0 1 0-3-3" /><path d="M16 9v3" /><path d="M16 12 3 24a2 2 0 0 0 1.3 3.5h23.4A2 2 0 0 0 29 24Z" /></>),
  pencil: I(<><path d="M5 27l1.2-6L22 5a2.8 2.8 0 0 1 4 4L10.2 24.8Z" /><path d="M19 8l5 5" /></>),
  eye: I(<><path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16Z" /><circle cx="16" cy="16" r="4" /></>),
  lock: I(<><rect x="6" y="14" width="20" height="14" rx="3" /><path d="M10 14V10a6 6 0 0 1 12 0v4" /></>),
  check: I(<path d="m6 17 7 7L26 8" />),
  trash: I(<><path d="M5 8h22" /><path d="M12 8V5h8v3" /><path d="M8 8l1.2 19h13.6L24 8" /></>),
  plus: I(<path d="M16 5v22M5 16h22" />),
  close: I(<path d="M7 7l18 18M25 7 7 25" />),
  move: I(<><path d="M16 3v26M3 16h26" /><path d="m12 7 4-4 4 4M12 25l4 4 4-4M7 12l-4 4 4 4M25 12l4 4-4 4" /></>),
};

/* ---------- toast with Undo ---------- */
interface ToastApi { show: (msg: string, undo?: () => void) => void }
const ToastCtx = createContext<ToastApi>({ show: () => {} });
export const useToast = () => useContext(ToastCtx);

export function ToastHost({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ msg: string; undo?: () => void; id: number } | null>(null);
  const timer = useRef<number>();
  const t_ = useT();
  const show = useCallback((msg: string, undo?: () => void) => {
    window.clearTimeout(timer.current);
    setT({ msg, undo, id: Date.now() });
    timer.current = window.setTimeout(() => setT(null), undo ? 7000 : 2600);
  }, []);
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="toast-zone" role="status" aria-live="polite">
        {t && (
          <div className="toast" key={t.id}>
            <span>{t.msg}</span>
            {t.undo && <button onClick={() => { t.undo!(); setT(null); }}>{t_('undo')}</button>}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- switch ---------- */
export function Switch({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="switch">
      <span>
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

/* ---------- sheet (native dialog = focus trap + Esc for free) ---------- */
export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`sheet ${wide ? 'wide' : ''}`} onClose={onClose} aria-label={title}>
      {open && children}
    </dialog>
  );
}

/* ---------- photo field: choose → reposition → use ---------- */
export type Shape = 'arch' | 'round' | 'card';

export function PhotoField({ pic, shape, onChange, big, label }: { pic: Pic | null; shape: Shape; onChange: (p: Pic) => void; big?: boolean; label?: string }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Pic | null>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const src = await processImage(f);
      setEdit({ src, x: 50, y: 50 });
    } catch {
      alert('This photo could not be opened. Please try another one.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className={`pf pf--${shape} ${big ? 'pf--big' : ''}`}>
      <button type="button" className="pf__frame" onClick={() => input.current?.click()} tabIndex={-1} aria-hidden="true" title={label}>
        {pic ? <img src={resolveSrc(pic.src)} alt="" style={{ objectPosition: `${pic.x}% ${pic.y}%` }} /> : <span className="pf__empty">{Icons.photo}<b>{t('addPhoto')}</b></span>}
        {busy && <span className="pf__busy">{t('working')}</span>}
      </button>
      <div className="pf__btns">
        <button type="button" className="abtn abtn--solid" onClick={() => input.current?.click()}>{Icons.photo}{t('changePhoto')}</button>
        {pic && <button type="button" className="abtn" onClick={() => setEdit(pic)}>{Icons.move}{t('movePhoto')}</button>}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={t('editorTitle')}>
        {edit && <Editor pic={edit} shape={shape} onCancel={() => setEdit(null)} onUse={(p) => { onChange(p); setEdit(null); }} />}
      </Sheet>
    </div>
  );
}

function Editor({ pic, shape, onCancel, onUse }: { pic: Pic; shape: Shape; onCancel: () => void; onUse: (p: Pic) => void }) {
  const t = useT();
  const [pos, setPos] = useState({ x: pic.x, y: pic.y });
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(100, n));
    setPos({ x: clamp(d.px - ((e.clientX - d.x) / r.width) * 100), y: clamp(d.py - ((e.clientY - d.y) / r.height) * 100) });
  };
  return (
    <div className="editor">
      <h2>{t('editorTitle')}</h2>
      <p>{t('editorHint')}</p>
      <div ref={frame} className={`editor__frame editor__frame--${shape}`} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
        <img src={resolveSrc(pic.src)} alt="" draggable={false} style={{ objectPosition: `${pos.x}% ${pos.y}%` }} />
        <span className="editor__grip">{Icons.move}</span>
      </div>
      <div className="editor__btns">
        <button type="button" className="abtn" onClick={onCancel}>{t('cancel')}</button>
        <button type="button" className="abtn abtn--solid" onClick={() => onUse({ src: pic.src, x: Math.round(pos.x), y: Math.round(pos.y) })}>{Icons.check}{t('usePhoto')}</button>
      </div>
    </div>
  );
}
