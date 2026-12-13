import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import '../styles/admin.css';
import { adapter, useSite } from '../data/store';
import { LangCtx, useT, type Lang } from './strings';
import { Icons, PhotoField, Sheet, Switch, ToastHost, useToast } from './ui';
import type { Product, SiteData, SlotKey } from '../data/types';
import { resolveSrc } from '../data/swatch';
import { createVault, forget, hasVault, isUnlocked, lock, unlock } from '../data/vault';
import { verifyToken } from '../data/adapters/github';
import { rupees } from '../site/bits';

/* ====================================================== Gate (setup + PIN) */
function PinPad({ title, sub, onDone, error }: { title: string; sub?: string; onDone: (pin: string) => void; error?: string }) {
  const [pin, setPin] = useState('');
  useEffect(() => { if (pin.length === 4) { const p = pin; setPin(''); onDone(p); } }, [pin, onDone]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) setPin((p) => (p.length < 4 ? p + e.key : p));
      if (e.key === 'Backspace') setPin((p) => p.slice(0, -1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="gate__card">
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
      <div className="pin__dots" aria-label={`${pin.length} of 4 digits`}>{[0, 1, 2, 3].map((i) => <i key={i} className={i < pin.length ? 'on' : ''} />)}</div>
      <p className="gate__err" role="alert">{error}</p>
      <div className="pin__pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} onClick={() => setPin(pin + n)} aria-label={String(n)}>{n}</button>)}
        <span />
        <button onClick={() => setPin(pin + 0)} aria-label="0">0</button>
        <button onClick={() => setPin(pin.slice(0, -1))} aria-label="Delete">⌫</button>
      </div>
    </div>
  );
}

function Gate({ onOpen }: { onOpen: () => void }) {
  const t = useT();
  const { lang, setLang } = useLangCtx();
  const [stage, setStage] = useState<'setup' | 'pin1' | 'pin2' | 'unlock'>(hasVault() ? 'unlock' : 'setup');
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [first, setFirst] = useState('');

  const check = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await verifyToken(token.trim());
      if (r === 'ok') setStage('pin1');
      else setMsg(r === 'bad' ? t('setupBad') : t('setupNoAccess'));
    } catch { setMsg(t('errNet')); }
    setBusy(false);
  };

  return (
    <div className="gate">
      <Link to="/" className="gate__back">← {t('viewSite')}</Link>
      <button className="abtn gate__lang" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>{t('langSwitch')}</button>
      {stage === 'setup' && (
        <div className="gate__card">
          <h1>{t('setupTitle')}</h1>
          <p>{t('setupHelp')}</p>
          <label className="field">
            <span>{t('setupStep1')}</span>
            <textarea rows={3} value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          </label>
          <p className="gate__err" role="alert">{msg}</p>
          <button className="abtn abtn--solid abtn--wide" disabled={busy || token.trim().length < 20} onClick={check}>{busy ? t('checking') : t('setupBtn')}</button>
        </div>
      )}
      {stage === 'pin1' && <PinPad title={t('setupPin')} sub={t('setupPinSub')} onDone={(p) => { setFirst(p); setStage('pin2'); }} />}
      {stage === 'pin2' && (
        <PinPad title={t('setupPin2')} error={msg} onDone={async (p) => {
          if (p !== first) { setMsg(t('pinMismatch')); setStage('pin1'); return; }
          await createVault(token.trim(), p);
          onOpen();
        }} />
      )}
      {stage === 'unlock' && (
        <>
          <PinPad title={t('lockedTitle')} error={msg} onDone={async (p) => { if (await unlock(p)) onOpen(); else setMsg(t('wrongPin')); }} />
          <button className="linkbtn" onClick={() => { if (confirm(t('forgetKey') + '?')) { forget(); setStage('setup'); } }}>{t('forgetKey')}</button>
        </>
      )}
    </div>
  );
}

/* ====================================================== Publish bar */
function PublishBar() {
  const t = useT();
  const { changeCount, publish, status, statusMsg, discard } = useSite();
  const [ask, setAsk] = useState(false);
  const busy = status === 'sending' || status === 'building';
  const msgFor = (m: string) => (m === 'BAD_TOKEN' || m === 'NO_TOKEN' ? t('errKey') : m === 'NO_WRITE' || m === 'NO_REPO' ? t('errPerm') : m === 'BUILD_FAILED' || m === 'TIMEOUT' ? t('errBuild') : m === 'Failed to fetch' ? t('errNet') : t('errGeneric'));

  if (status === 'live' && changeCount === 0) {
    return <div className="pub pub--ok" role="status"><span>{Icons.check}{t('live')}</span><a className="abtn" href="./" target="_blank" rel="noreferrer">{t('viewLive')}</a></div>;
  }
  if (busy) return <div className="pub pub--busy" role="status"><span className="spin" />{status === 'sending' ? t('sending') : t('building')}</div>;
  if (status === 'error') {
    return <div className="pub pub--err" role="alert"><span>{msgFor(statusMsg)}</span><button className="abtn abtn--solid" onClick={publish}>{t('retry')}</button></div>;
  }
  if (changeCount === 0) return null;
  return (
    <>
      <div className="pub" role="status">
        <span className="pub__txt">
          <b>{changeCount === 1 ? t('waiting1') : t('waitingN', { n: changeCount })}</b>
          <button className="linkbtn" onClick={() => setAsk(true)}>{t('discard')}</button>
        </span>
        <button className="abtn abtn--solid" onClick={publish}>{Icons.check}{t('publish')}</button>
      </div>
      <Sheet open={ask} onClose={() => setAsk(false)} title={t('discard')}>
        <div className="confirm">
          <p>{t('discardAsk')}</p>
          <div className="editor__btns">
            <button className="abtn" onClick={() => setAsk(false)}>{t('no')}</button>
            <button className="abtn abtn--danger" onClick={() => { discard(); setAsk(false); }}>{t('yes')}</button>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/* ====================================================== Pages */
function HomePage() {
  const t = useT();
  const { changeCount } = useSite();
  const tiles: [string, string, string, JSX.Element][] = [
    ['photos', t('tilePhotos'), t('tilePhotosSub'), Icons.photo],
    ['products', t('tileProducts'), t('tileProductsSub'), Icons.hanger],
    ['details', t('tileDetails'), t('tileDetailsSub'), Icons.pencil],
  ];
  return (
    <>
      <header className="ahead"><h1 className="display">{t('hello')} <span aria-hidden="true">🙏</span></h1><p>{t('helloSub')}</p></header>
      <div className="tiles">
        {tiles.map(([to, a, b, ic]) => (
          <Link key={to} to={`/admin/${to}`} className="tile"><span className="tile__ic">{ic}</span><b>{a}</b><small>{b}</small></Link>
        ))}
        <a className="tile tile--alt" href="./" target="_blank" rel="noreferrer"><span className="tile__ic">{Icons.eye}</span><b>{t('tileView')}</b><small>{t('tileViewSub')}</small></a>
      </div>
      {changeCount > 0 && <Link to="/preview" className="abtn abtn--wide previewlink">{Icons.eye}<span className="two"><b>{t('preview')}</b><small>{t('previewSub')}</small></span></Link>}
      {changeCount === 0 && <p className="allgood">{t('nothingWaiting')}</p>}
    </>
  );
}

const SLOTS: { key: SlotKey; label: 'slotHero1' | 'slotHero2' | 'slotHero3' | 'slotStory'; hint: 'slotHero1Hint' | 'slotHero2Hint' | 'slotHero3Hint' | 'slotStoryHint'; shape: 'arch' | 'round' }[] = [
  { key: 'hero1', label: 'slotHero1', hint: 'slotHero1Hint', shape: 'arch' },
  { key: 'hero2', label: 'slotHero2', hint: 'slotHero2Hint', shape: 'arch' },
  { key: 'hero3', label: 'slotHero3', hint: 'slotHero3Hint', shape: 'round' },
  { key: 'story', label: 'slotStory', hint: 'slotStoryHint', shape: 'arch' },
];

function PhotosPage() {
  const t = useT();
  const { draft, update } = useSite();
  const toast = useToast();
  return (
    <>
      <header className="ahead"><h1 className="display">{t('photosTitle')}</h1><p>{t('photosHint')}</p></header>
      <div className="slots">
        {SLOTS.map((s) => (
          <section key={s.key} className="slot">
            <div><h2>{t(s.label)}</h2><p>{t(s.hint)}</p></div>
            <PhotoField pic={draft.slots[s.key]} shape={s.shape} onChange={(p) => { update((d) => ({ ...d, slots: { ...d.slots, [s.key]: p } })); toast.show(t('saved')); }} />
          </section>
        ))}
      </div>
    </>
  );
}

function ProductsPage() {
  const t = useT();
  const { draft } = useSite();
  const nav = useNavigate();
  return (
    <>
      <header className="ahead ahead--row">
        <h1 className="display">{t('productsTitle')} <small>({draft.products.length})</small></h1>
        <button className="abtn abtn--solid abtn--big" onClick={() => nav('/admin/products/new')}>{t('addPiece')}</button>
      </header>
      {draft.products.length === 0 && <p className="allgood">{t('noProducts')}</p>}
      <ul className="plist">
        {[...draft.products].reverse().map((p) => (
          <li key={p.id}>
            <Link to={`/admin/products/${p.id}`} className="prow">
              <img src={resolveSrc(p.pic.src)} alt="" style={{ objectPosition: `${p.pic.x}% ${p.pic.y}%` }} />
              <span className="prow__t">
                <b>{p.name}</b>
                <small>{p.category}{p.price != null ? ' · ' + rupees(p.price) : ''}</small>
                <span className="badges">
                  {!p.visible && <em className="b b--grey">{t('badgeHidden')}</em>}
                  {p.soldOut && <em className="b b--red">{t('badgeSold')}</em>}
                  {p.isNew && <em className="b b--gold">{t('badgeNew')}</em>}
                </span>
              </span>
              <span className="prow__go" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function ProductEditor() {
  const t = useT();
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { draft, update, snapshot, restore } = useSite();
  const existing = id && id !== 'new' ? draft.products.find((p) => p.id === id) : undefined;
  const blank = useMemo<Product>(() => ({
    id: 'p' + Date.now(), no: Math.max(0, ...draft.products.map((p) => p.no)) + 1, name: '', price: null,
    category: draft.categories[0] || 'Other', details: '', pic: null as unknown as Product['pic'], visible: true, soldOut: false, isNew: true,
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [p, setP] = useState<Product>(existing ?? blank);
  const [priceTxt, setPriceTxt] = useState(existing?.price != null ? String(existing.price) : '');
  const [newCat, setNewCat] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((o) => ({ ...o, [k]: v }));

  if (id && id !== 'new' && !existing) return <Navigate to="/admin/products" replace />;

  const save = () => {
    if (!p.name.trim()) return setErr(t('needName'));
    if (!p.pic) return setErr(t('needPhoto'));
    const price = priceTxt.trim() === '' ? null : Number(priceTxt.replace(/[^\d.]/g, '')) || null;
    const finalP = { ...p, name: p.name.trim(), price };
    update((d) => {
      const exists = d.products.some((x) => x.id === finalP.id);
      const cats = d.categories.includes(finalP.category) ? d.categories : [...d.categories, finalP.category];
      return { ...d, categories: cats, products: exists ? d.products.map((x) => (x.id === finalP.id ? finalP : x)) : [...d.products, finalP] };
    });
    toast.show(t('saved'));
    nav('/admin/products');
  };
  const del = () => {
    const before = snapshot();
    update((d) => ({ ...d, products: d.products.filter((x) => x.id !== p.id) }));
    toast.show(t('deleted'), () => restore(before));
    nav('/admin/products');
  };
  const cats = draft.categories.includes(p.category) ? draft.categories : [...draft.categories, p.category];

  return (
    <div className="editorpage">
      <header className="ahead ahead--row">
        <h1 className="display">{existing ? t('editPiece') : t('newPiece')}</h1>
        <Link to="/admin/products" className="abtn">{t('cancel')}</Link>
      </header>
      <div className="form">
        <div className="field"><span>{t('fPhoto')}</span><PhotoField pic={p.pic} shape="card" big onChange={(pic) => { set('pic', pic); setErr(''); }} /></div>
        <label className="field"><span>{t('fName')}</span><input value={p.name} onChange={(e) => { set('name', e.target.value); setErr(''); }} placeholder={t('fNamePh')} maxLength={80} /></label>
        <label className="field"><span>{t('fPrice')}</span>
          <div className="price"><i>₹</i><input inputMode="numeric" value={priceTxt} onChange={(e) => setPriceTxt(e.target.value.replace(/[^\d]/g, ''))} placeholder={t('fPricePh')} /></div>
          <small>{t('fPriceHint')}</small>
        </label>
        <div className="field"><span>{t('fCategory')}</span>
          <div className="cchips">
            {cats.map((c) => <button type="button" key={c} className="cchip" aria-pressed={p.category === c} onClick={() => set('category', c)}>{c}</button>)}
            {newCat === null
              ? <button type="button" className="cchip cchip--add" onClick={() => setNewCat('')}>{t('fNewCat')}</button>
              : <span className="cchip-add"><input autoFocus value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder={t('fNewCatPh')} maxLength={24} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), newCat.trim() && (set('category', newCat.trim()), setNewCat(null)))} /><button type="button" className="abtn abtn--solid" onClick={() => { if (newCat.trim()) { set('category', newCat.trim()); } setNewCat(null); }}>{t('add')}</button></span>}
          </div>
        </div>
        <label className="field"><span>{t('fDetails')}</span><textarea rows={4} value={p.details} onChange={(e) => set('details', e.target.value)} placeholder={t('fDetailsPh')} maxLength={600} /></label>
        <div className="switches">
          <Switch label={t('tShow')} checked={p.visible} onChange={(v) => set('visible', v)} />
          <Switch label={t('tNew')} checked={p.isNew} onChange={(v) => set('isNew', v)} />
          <Switch label={t('tSold')} checked={p.soldOut} onChange={(v) => set('soldOut', v)} />
        </div>
        {existing && <button type="button" className="abtn abtn--danger abtn--wide" onClick={del}>{Icons.trash}{t('del')}</button>}
      </div>
      <div className="savebar">
        <p className="savebar__err" role="alert">{err}</p>
        <button className="abtn abtn--solid abtn--big abtn--wide" onClick={save}>{Icons.check}{t('save')}</button>
      </div>
    </div>
  );
}

function DetailsPage() {
  const t = useT();
  const { draft, update } = useSite();
  const s = draft.settings;
  const [newCat, setNewCat] = useState('');
  const [catMsg, setCatMsg] = useState('');
  const set = (k: keyof SiteData['settings'], v: string) => update((d) => ({ ...d, settings: { ...d.settings, [k]: v } }));
  const field = (k: keyof SiteData['settings'], label: string, o: { rows?: number; hint?: string; ph?: string; inputMode?: 'tel' | 'url' } = {}) => (
    <label className="field" key={k}><span>{label}</span>
      {o.rows ? <textarea rows={o.rows} value={s[k]} onChange={(e) => set(k, e.target.value)} placeholder={o.ph} />
        : <input value={s[k]} inputMode={o.inputMode} onChange={(e) => set(k, e.target.value)} placeholder={o.ph} />}
      {o.hint && <small>{o.hint}</small>}
    </label>
  );
  const whatsDisplay = s.whatsapp;
  return (
    <>
      <header className="ahead"><h1 className="display">{t('detailsTitle')}</h1></header>
      <div className="form">
        {field('name', t('dName'))}
        {field('tagline', t('dTagline'))}
        <label className="field"><span>{t('dTaglineHi')}</span><input lang="hi" className="hi" value={s.taglineHi} onChange={(e) => set('taglineHi', e.target.value)} /></label>
        <label className="field"><span>{t('dWhats')}</span>
          <input inputMode="tel" value={whatsDisplay} onChange={(e) => { let v = e.target.value.replace(/\D/g, ''); set('whatsapp', v); }} onBlur={() => s.whatsapp.length === 10 && set('whatsapp', '91' + s.whatsapp)} placeholder="9876543210" />
          <small>{t('dWhatsHint')}</small></label>
        {field('instagram', t('dInsta'), { ph: 'your.boutique' })}
        {field('address', t('dAddr'), { rows: 3 })}
        {field('hours', t('dHours'), { rows: 3 })}
        {field('quote', t('dQuote'), { rows: 2 })}
        {field('story', t('dStory'), { rows: 7 })}
        {field('mapLink', t('dMap'), { inputMode: 'url', ph: 'https://maps.app.goo.gl/…' })}
        <section className="catbox">
          <h2>{t('catsTitle')}</h2><p>{t('catsHint')}</p>
          <div className="cchips">
            {draft.categories.map((c) => (
              <span key={c} className="cchip cchip--rm">{c}
                <button aria-label={`Delete ${c}`} onClick={() => {
                  if (draft.products.some((p) => p.category === c)) return setCatMsg(t('catInUse'));
                  setCatMsg(''); update((d) => ({ ...d, categories: d.categories.filter((x) => x !== c) }));
                }}>{Icons.close}</button></span>
            ))}
          </div>
          <p className="gate__err" role="alert">{catMsg}</p>
          <div className="cchip-add">
            <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder={t('fNewCatPh')} maxLength={24} />
            <button className="abtn abtn--solid" onClick={() => { const c = newCat.trim(); if (c && !draft.categories.includes(c)) update((d) => ({ ...d, categories: [...d.categories, c] })); setNewCat(''); }}>{t('add')}</button>
          </div>
        </section>
      </div>
    </>
  );
}

/* ====================================================== Shell */
function Shell() {
  const t = useT();
  const { lang, setLang } = useLangCtx();
  const nav: [string, string, JSX.Element][] = [['/admin', t('navHome'), Icons.home], ['/admin/photos', t('navPhotos'), Icons.photo], ['/admin/products', t('navProducts'), Icons.hanger], ['/admin/details', t('navDetails'), Icons.pencil]];
  return (
    <div className="shell">
      <aside className="side">
        <Link to="/admin" className="side__brand display">Admin</Link>
        <nav aria-label="Admin">
          {nav.map(([to, label, ic]) => <NavLink key={to} to={to} end={to === '/admin'} className="navlink">{ic}<span>{label}</span></NavLink>)}
        </nav>
        <div className="side__foot">
          <button className="abtn" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>{t('langSwitch')}</button>
          <a className="abtn" href="./" target="_blank" rel="noreferrer">{Icons.eye}{t('viewSite')}</a>
          {adapter.kind === 'github' && <button className="abtn" onClick={() => { lock(); location.reload(); }}>{Icons.lock}{t('lock')}</button>}
        </div>
      </aside>
      <div className="main">
        {adapter.kind === 'local' && <p className="demo">{t('demo')}</p>}
        <Routes>
          <Route index element={<HomePage />} />
          <Route path="photos" element={<PhotosPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductEditor />} />
          <Route path="details" element={<DetailsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
      <PublishBar />
      <nav className="tabs" aria-label="Admin">
        {nav.map(([to, label, ic]) => <NavLink key={to} to={to} end={to === '/admin'} className="tab">{ic}<span>{label}</span></NavLink>)}
      </nav>
    </div>
  );
}

const useLangCtx = () => useContext(LangCtx);

export default function Admin() {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('boutique.lang') as Lang) || 'en');
  const setLang = (l: Lang) => { localStorage.setItem('boutique.lang', l); setLangState(l); };
  const [open, setOpen] = useState(adapter.kind === 'local' || isUnlocked());
  useEffect(() => { document.title = 'Admin'; document.documentElement.lang = lang; }, [lang]);
  return (
    <LangCtx.Provider value={{ lang, setLang }}>
      <div className="admin" lang={lang}>
        <ToastHost>{open ? <Shell /> : <Gate onOpen={() => setOpen(true)} />}</ToastHost>
      </div>
    </LangCtx.Provider>
  );
}
