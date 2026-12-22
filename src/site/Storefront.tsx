import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/yeseva-one/latin-400.css';
import '@fontsource/yeseva-one/latin-ext-400.css';
import '@fontsource/hind/latin-400.css';
import '@fontsource/hind/latin-500.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/devanagari-400.css';
import '@fontsource/hind/devanagari-600.css';
import type { Product, SiteData } from '../data/types';
import { InstaIcon, Photo, WhatsAppIcon, rupees, useReveal, waLink } from './bits';
import { ARCH_OGEE, diya, mandala, skyline } from './motifs';
import { mountMotion } from './motion';
import '../styles/haveli.css';

const html = (svg: string) => ({ __html: svg });
const d = (s: number): CSSProperties => ({ '--d': `${s}s` } as CSSProperties);

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Stable pseudo-random so petals do not jump between renders. */
const petals = Array.from({ length: 14 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 97.3 + n * 12.9898) * 43758.5453) % 1 + 1) % 1;
  return { left: r(1) * 100, size: 9 + r(2) * 13, t: 10 + r(3) * 9, dl: -r(4) * 16, sw: 20 + r(5) * 60, rot: (r(6) > 0.5 ? 1 : -1) * (180 + r(7) * 360), c: ['#F29A1F', '#FFB52E', '#E5801C', '#F6D58B'][i % 4] };
});

/* ---------------------------------------------------------- Header */
function Header({ data }: { data: SiteData }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const s = data.settings;
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); setTimeout(() => scrollToId(id), open ? 350 : 0); };
  const links: [string, string, string][] = [['collection', 'Collection', 'संग्रह'], ['story', 'Our story', 'हमारी कहानी'], ['visit', 'Visit us', 'मिलने आइए']];
  const hello = waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`);
  return (
    <>
      <header className={`hv-hdr ${solid || open ? 'is-solid' : ''}`}>
        <div className="hv-wrap hv-hdr__in">
          <a className="hv-brand" href="#/" onClick={(e) => { e.preventDefault(); setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label={`${s.name}, home`}>
            <i aria-hidden="true" />{s.name}
          </a>
          <nav className="hv-nav" aria-label="Main">
            {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={go(id)}>{label}</a>)}
          </nav>
          <a className="hv-btn hv-hdr__cta" href={hello} target="_blank" rel="noreferrer" data-mag><WhatsAppIcon /> Chat with us</a>
          <button className="hv-burger" aria-expanded={open} aria-controls="hv-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><span /><span /></button>
        </div>
      </header>
      <div className={`hv-menu ${open ? 'is-open' : ''}`} id="hv-menu" aria-hidden={!open}>
        <nav aria-label="Mobile">
          {links.map(([id, label, hi]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} tabIndex={open ? 0 : -1}>{label} <span className="hi">{hi}</span></a>
          ))}
        </nav>
        <a className="hv-btn" href={hello} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}><WhatsAppIcon /> Chat on WhatsApp</a>
      </div>
    </>
  );
}

/* ---------------------------------------------------------- Hero */
function Hero({ data, hasNew }: { data: SiteData; hasNew: boolean }) {
  const { settings: s, slots } = data;
  const words = s.tagline.trim().split(/\s+/);
  const cut = words.length > 3 ? words.length - 2 : Math.max(0, words.length - 1);
  const head = words.slice(0, cut).join(' ');
  const tail = words.slice(cut).join(' ');
  const mand = useMemo(() => mandala(['#D9A441', '#F29A1F', '#B3202F', '#D9A441'], '#6B1220'), []);
  const sk = useMemo(() => [skyline(1200, 300, 7, '#9A2A2A'), skyline(1200, 260, 21, '#7A1426'), skyline(1200, 200, 5, '#3A0A12')], []);
  return (
    <section className="hv-hero" aria-labelledby="hv-h1">
      <div className="hv-hero__mand" data-sp aria-hidden="true" dangerouslySetInnerHTML={html(mand)} />
      <div className="hv-wrap hv-hero__grid">
        <div>
          <p className="hv-kick reveal">Boutique · हस्त-चयनित</p>
          <h1 id="hv-h1" className="hv-h1 reveal" style={d(0.08)}>{head}{head && ' '}<em>{tail}</em></h1>
          {s.quote && <p className="hv-lead reveal" style={d(0.16)}>{s.quote}</p>}
          <div className="hv-cta reveal" style={d(0.24)}>
            <a className="hv-btn" href="#collection" data-mag onClick={(e) => { e.preventDefault(); scrollToId('collection'); }}>Browse the collection →</a>
            <a className="hv-btn hv-btn--ghost" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" data-mag><WhatsAppIcon /> Chat on WhatsApp</a>
          </div>
          <p className="hv-hero__hi hi reveal" lang="hi" style={d(0.32)}>{s.taglineHi}</p>
        </div>
        <div className="hv-stage reveal reveal--zoom" style={d(0.15)}>
          <div className="hv-scene" data-scene="9">
            <div className="hv-win">
              <div className="hv-sun" data-px="0.2" />
              <div className="hv-sk hv-sk--a" data-px="0.14" aria-hidden="true" dangerouslySetInnerHTML={html(sk[0])} />
              <div className="hv-sk hv-sk--b" data-px="0.08" aria-hidden="true" dangerouslySetInnerHTML={html(sk[1])} />
              <div className="hv-sk hv-sk--c" data-px="0.02" aria-hidden="true" dangerouslySetInnerHTML={html(sk[2])} />
            </div>
            <svg className="hv-frame" viewBox="0 0 100 142" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 142 V64 C0 40 12 26 30 14 C40 8.5 46 4.3 50 0 C54 4.3 60 8.5 70 14 C88 26 100 40 100 64 V142" strokeWidth="7" />
              <path d="M0 142 V64 C0 40 12 26 30 14 C40 8.5 46 4.3 50 0 C54 4.3 60 8.5 70 14 C88 26 100 40 100 64 V142" strokeWidth="2" transform="translate(5 8) scale(.9 .94)" className="hv-frame__in" />
            </svg>
            <div className="hv-toran" aria-hidden="true">
              {[8, 24, 40, 55, 62, 55, 40, 24, 8].map((h, i) => <i key={i} style={{ '--i': i, '--h': h } as CSSProperties} />)}
            </div>
            <div className="hv-pop"><div className="hv-pop__in"><Photo pic={slots.hero1} alt={`${s.name}: featured outfit`} eager /></div></div>
            <div className="hv-mini hv-mini--a"><Photo pic={slots.hero2} alt="" eager /></div>
            <div className="hv-mini hv-mini--b"><Photo pic={slots.hero3} alt="" eager /></div>
            {hasNew && <div className="hv-chip">New this season</div>}
          </div>
        </div>
      </div>
      <div className="hv-petals" aria-hidden="true">
        {petals.map((p, i) => <i key={i} style={{ left: `${p.left}%`, '--s': `${p.size}px`, '--c': p.c, '--t': `${p.t}s`, '--dl': `${p.dl}s`, '--sw': `${p.sw}px`, '--r': `${p.rot}deg` } as CSSProperties} />)}
      </div>
    </section>
  );
}

function Band({ cats }: { cats: string[] }) {
  if (!cats.length) return null;
  const row = (k: string) => <div key={k} aria-hidden={k !== 'a'}>{[...cats, ...cats].map((c, i) => <span key={i}>{c}</span>)}</div>;
  return <div className="hv-band" role="presentation"><div className="hv-marquee">{row('a')}{row('b')}</div></div>;
}

/* ---------------------------------------------------------- Find & sort helpers */
type Sort = 'featured' | 'new' | 'low' | 'high';
type Band = 'any' | 'u3' | 'm' | 'o8';
const BANDS: { id: Band; label: string; test: (n: number) => boolean }[] = [
  { id: 'any', label: 'Any price', test: () => true },
  { id: 'u3', label: 'Under ₹3,000', test: (n) => n < 3000 },
  { id: 'm', label: '₹3,000 – ₹8,000', test: (n) => n >= 3000 && n <= 8000 },
  { id: 'o8', label: 'Above ₹8,000', test: (n) => n > 8000 },
];
interface Filters { cat: string; band: Band; q: string; avail: boolean }
function passes(p: Product, f: Filters) {
  if (f.cat !== 'All' && p.category !== f.cat) return false;
  if (f.avail && p.soldOut) return false;
  if (f.band !== 'any') {
    if (p.price == null) return false;
    if (!BANDS.find((b) => b.id === f.band)!.test(p.price)) return false;
  }
  const words = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length) {
    const hay = `${p.name} ${p.category} ${p.details}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) return false;
  }
  return true;
}
function sortPieces(list: Product[], sort: Sort) {
  const arr = [...list];
  const byPrice = (a: Product, b: Product, dir: 1 | -1) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir);
  arr.sort((a, b) => {
    if (a.soldOut !== b.soldOut) return a.soldOut ? 1 : -1; // pieces you can still buy come first
    if (sort === 'low') return byPrice(a, b, 1);
    if (sort === 'high') return byPrice(a, b, -1);
    if (sort === 'new') return Number(b.isNew) - Number(a.isNew) || b.no - a.no;
    return 0; // featured: the owner's own order
  });
  return arr;
}
const GridIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></svg>;
const ListIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="2" /><rect x="3" y="10" width="18" height="4" rx="2" /><rect x="3" y="16" width="18" height="4" rx="2" /></svg>;

/* ---------------------------------------------------------- Piece card */
function Piece({ p, onOpen }: { p: Product; onOpen: () => void }) {
  return (
    <button className={`hv-piece ${p.soldOut ? 'is-sold' : ''}`} onClick={onOpen} aria-label={`${p.name}${p.price ? ', ' + rupees(p.price) : ''}${p.soldOut ? ', sold' : ''}. View details`}>
      <span className="hv-piece__pic"><Photo pic={p.pic} alt="" /></span>
      {p.isNew && !p.soldOut && <span className="hv-tag hv-tag--new">New</span>}
      {p.soldOut && <span className="hv-tag hv-tag--sold">Sold</span>}
      <span className="hv-piece__meta">
        <span className="hv-piece__name">{p.name}</span>
        {p.price != null && <span className="hv-piece__price">{rupees(p.price)}</span>}
      </span>
      <span className="hv-piece__cat">{p.category}{p.soldOut ? ' · Sold' : ' · Available'}</span>
      <span className="hv-piece__no">No. {String(p.no).padStart(3, '0')}</span>
      <span className="hv-glare" />
    </button>
  );
}

/* ---------------------------------------------------------- Detail dialog */
function Detail({ list, index, setIndex, data }: { list: Product[]; index: number | null; setIndex: (i: number | null) => void; data: SiteData }) {
  const ref = useRef<HTMLDialogElement>(null);
  const p = index != null ? list[index] : null;
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (p && !dlg.open) dlg.showModal();
    if (!p && dlg.open) dlg.close();
  }, [p]);
  useEffect(() => {
    if (index == null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((index + 1) % list.length);
      if (e.key === 'ArrowLeft') setIndex((index - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [index, list.length, setIndex]);
  const s = data.settings;
  return (
    <dialog ref={ref} className="hv-dlg" onClose={() => setIndex(null)} onClick={(e) => e.target === ref.current && setIndex(null)} aria-label={p?.name}>
      {p && (
        <>
          <button className="hv-dlg__close" onClick={() => setIndex(null)} aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <div className="hv-dlg__grid">
            <div className="hv-dlg__img"><Photo pic={p.pic} alt={p.name} eager /></div>
            <div className="hv-dlg__body">
              <span className="hv-kick hv-kick--dark">{p.category} · No. {String(p.no).padStart(3, '0')}</span>
              <h2 className="hv-dlg__title">{p.name}</h2>
              {p.price != null && <p className="hv-dlg__price">{rupees(p.price)}</p>}
              {p.soldOut && <p className="hv-dlg__sold">This piece has been sold. Ask us about something similar.</p>}
              {p.details && <p className="hv-dlg__details">{p.details}</p>}
              <div className="hv-dlg__actions">
                <a className="hv-btn" target="_blank" rel="noreferrer" href={waLink(s.whatsapp, `Hi ${s.name}! I'm interested in "${p.name}" (No. ${String(p.no).padStart(3, '0')}). Is it available?`)}>
                  <WhatsAppIcon /> {p.soldOut ? 'Ask for something similar' : 'Ask on WhatsApp'}
                </a>
                {list.length > 1 && (
                  <div className="hv-dlg__nav">
                    <button onClick={() => setIndex((index! - 1 + list.length) % list.length)}>← Previous</button>
                    <span>{index! + 1} / {list.length}</span>
                    <button onClick={() => setIndex((index! + 1) % list.length)}>Next →</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

const STEPS: [string, string, string][] = [
  ['१', 'Browse', 'Look through the collection and open any piece for its details and price.'],
  ['२', 'Ask on WhatsApp', 'Tap the button on a piece. It sends us the name and number, and we confirm it is available.'],
  ['३', 'Visit and try', 'Come to the boutique, try it on, and have it fitted if you need it.'],
];

/* ---------------------------------------------------------- Storefront */
export default function Storefront({ data, preview }: { data: SiteData; preview?: boolean }) {
  const s = data.settings;
  const root = useRef<HTMLDivElement>(null);
  const visible = useMemo(() => data.products.filter((p) => p.visible), [data.products]);
  const cats = useMemo(() => data.categories.filter((c) => visible.some((p) => p.category === c)), [data.categories, visible]);
  const [filter, setFilter] = useState<string>('All');
  const [sort, setSort] = useState<Sort>('featured');
  const [band, setBand] = useState<Band>('any');
  const [query, setQuery] = useState('');
  const [avail, setAvail] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const f: Filters = { cat: filter, band, q: query, avail };
  const shown = useMemo(() => sortPieces(visible.filter((p) => passes(p, f)), sort), [visible, filter, band, query, avail, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const countCat = (c: string) => visible.filter((p) => passes(p, { ...f, cat: c })).length;
  const bandsShown = BANDS.filter((b) => b.id === 'any' || visible.some((p) => p.price != null && b.test(p.price)));
  const countBand = (b: Band) => visible.filter((p) => passes(p, { ...f, band: b })).length;
  const filtered = filter !== 'All' || band !== 'any' || query.trim() !== '' || avail;
  const clearAll = () => { setFilter('All'); setBand('any'); setQuery(''); setAvail(false); };
  const arrivals = useMemo(() => visible.filter((p) => p.isNew && !p.soldOut), [visible]);
  const [open, setOpen] = useState<number | null>(null);
  const [openList, setOpenList] = useState<Product[]>([]);
  useReveal(shown.map((p) => p.id).join() + view);

  useEffect(() => { if (root.current) return mountMotion(root.current); }, []);
  const fab = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    // Fade the floating WhatsApp button while scrolling so it never hides a price
    let t = 0;
    const on = () => { fab.current?.classList.add('is-quiet'); window.clearTimeout(t); t = window.setTimeout(() => fab.current?.classList.remove('is-quiet'), 700); };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); window.clearTimeout(t); };
  }, []);
  useEffect(() => { if (filter !== 'All' && !cats.includes(filter)) setFilter('All'); }, [cats, filter]);
  useEffect(() => {
    document.title = `${s.name} — ${s.tagline}`;
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ClothingStore', name: s.name, description: s.tagline, address: s.address, telephone: '+' + s.whatsapp.replace(/\D/g, '') });
    document.head.appendChild(ld);
    return () => { ld.remove(); };
  }, [s.name, s.tagline, s.address, s.whatsapp]);

  const openFrom = (list: Product[], p: Product) => { setOpenList(list); setOpen(list.indexOf(p)); };
  const coverOf = (c: string) => visible.find((p) => p.category === c && !p.soldOut) ?? visible.find((p) => p.category === c);
  const pickCat = (c: string) => { setFilter(c); setTimeout(() => scrollToId('collection'), 30); };
  const mand2 = useMemo(() => mandala(['#D9A441', '#F29A1F', '#B3202F', '#FBF3E1'], '#6B1220'), []);
  const lamp = useMemo(() => diya('#D9A441', '#FFB52E'), []);
  const foot = useMemo(() => [skyline(1400, 200, 11, '#B3202F'), skyline(1400, 160, 3, '#6B1220')], []);
  const paras = s.story.split(/\n{2,}/).filter(Boolean);
  const ig = s.instagram.replace('@', '');
  const phone = s.whatsapp.replace(/\D/g, '');
  const phoneNice = phone.length > 10 ? `+${phone.slice(0, phone.length - 10)} ${phone.slice(-10, -5)} ${phone.slice(-5)}` : phone;

  return (
    <div className="hv" ref={root}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false"><defs><clipPath id="hvArch" clipPathUnits="objectBoundingBox"><path d={ARCH_OGEE} /></clipPath></defs></svg>
      <Header data={data} />
      <main>
        <Hero data={data} hasNew={arrivals.length > 0} />
        <Band cats={data.categories} />

        {cats.length > 0 && (
          <section className="hv-sec" aria-labelledby="hv-courts-h">
            <div className="hv-wrap">
              <div className="hv-head">
                <h2 id="hv-courts-h" className="hv-h2 reveal">Shop by <em>category</em></h2>
                <p className="hv-sub reveal" style={d(0.08)}>Each opens like a window in a haveli wall. Pick one and walk in.</p>
              </div>
              <div className="hv-courts">
                {cats.map((c, i) => {
                  const cover = coverOf(c);
                  return (
                    <button key={c} className="hv-court reveal" style={{ ...d((i % 4) * 0.08), '--px': i % 2 ? -0.035 : 0.025 } as CSSProperties} data-px={i % 2 ? -0.035 : 0.025} onClick={() => pickCat(c)} aria-label={`Show ${c}`}>
                      <span className="hv-court__arch" data-tilt="7"><span className="hv-court__in">{cover && <Photo pic={cover.pic} alt="" />}</span></span>
                      <span className="hv-court__name">{c}<small>{(() => { const n = visible.filter((p) => p.category === c).length; return `${n} ${n === 1 ? 'piece' : 'pieces'}`; })()}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {arrivals.length > 0 && (
          <section className="hv-sec hv-sec--cream" aria-labelledby="hv-new-h">
            <div className="hv-wrap">
              <div className="hv-head">
                <h2 id="hv-new-h" className="hv-h2 reveal">Fresh on <em>the rail</em></h2>
                <p className="hv-sub reveal" style={d(0.08)}>New this week. Hover a tag and the piece swings on its hook.</p>
              </div>
            </div>
            <div className="hv-rail" tabIndex={0} role="region" aria-label="New arrivals">
              <div className="hv-rail__in">
                {arrivals.map((p) => (
                  <div key={p.id} className="hv-hang"><i className="hv-hook" /><div className="hv-swing"><div className="hv-card" data-tilt="6"><Piece p={p} onOpen={() => openFrom(arrivals, p)} /></div></div></div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="collection" className="hv-sec" aria-labelledby="col-h">
          <div className="hv-wrap">
            <div className="hv-head">
              <h2 id="col-h" className="hv-h2 reveal">The <em>collection</em></h2>
              <p className="hv-sub reveal" style={d(0.08)}>{visible.length} {visible.length === 1 ? 'piece' : 'pieces'}, each one hand-picked.</p>
            </div>
            {visible.length > 0 && (
              <div className="hv-find">
                <div className="hv-find__top">
                  <label className="hv-search">
                    <span className="sr">Search the collection</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search saree, lehenga, colour…" enterKeyHint="search" autoComplete="off" />
                  </label>
                  <div className="hv-seg" role="group" aria-label="Layout">
                    <button aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label="Grid view"><GridIcon /></button>
                    <button aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label="List view"><ListIcon /></button>
                  </div>
                </div>
                {cats.length > 1 && (
                  <div className="hv-chips" role="group" aria-label="Filter by category">
                    {['All', ...cats].map((c) => (
                      <button key={c} className="hv-chipbtn" aria-pressed={filter === c} onClick={() => setFilter(c)}>
                        {c} <small>{countCat(c)}</small>
                      </button>
                    ))}
                  </div>
                )}
                <div className="hv-find__row">
                  {bandsShown.length > 2 && (
                    <div className="hv-chips hv-chips--price" role="group" aria-label="Filter by price">
                      {bandsShown.map((bd) => (
                        <button key={bd.id} className="hv-chipbtn hv-chipbtn--sm" aria-pressed={band === bd.id} onClick={() => setBand(bd.id)}>
                          {bd.label} {bd.id !== 'any' && <small>{countBand(bd.id)}</small>}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="hv-find__ctrl">
                    <label className="hv-switch">
                      <input type="checkbox" checked={avail} onChange={(e) => setAvail(e.target.checked)} />
                      <span>Available only</span>
                    </label>
                    <label className="hv-sort">
                      <span className="hv-sort__l">Sort</span>
                      <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                        <option value="featured">Featured</option>
                        <option value="new">Newest first</option>
                        <option value="low">Price: low to high</option>
                        <option value="high">Price: high to low</option>
                      </select>
                    </label>
                  </div>
                </div>
                <p className="hv-summary" role="status" aria-live="polite">
                  <span>Showing <b>{shown.length}</b> of {visible.length} {visible.length === 1 ? 'piece' : 'pieces'}</span>
                  {filtered && <button className="hv-clear" onClick={clearAll}>Clear filters</button>}
                </p>
              </div>
            )}
            {shown.length ? (
              <div className={`hv-grid ${view === 'list' ? 'hv-grid--list' : ''}`}>
                {shown.map((p, i) => (
                  <div key={p.id} className="hv-card reveal" style={d((i % 3) * 0.07)} data-tilt={view === 'list' ? undefined : '6'}>
                    <Piece p={p} onOpen={() => openFrom(shown, p)} />
                  </div>
                ))}
              </div>
            ) : visible.length ? (
              <div className="hv-empty">
                <p>No piece matches that yet.</p>
                <div className="hv-empty__act">
                  <button className="hv-btn hv-btn--outline" onClick={clearAll}>Show everything</button>
                  <a className="hv-btn" target="_blank" rel="noreferrer" href={waLink(s.whatsapp, `Hi ${s.name}! I am looking for ${query.trim() || (filter !== 'All' ? filter : 'something special')}. Do you have it?`)}><WhatsAppIcon /> Ask us on WhatsApp</a>
                </div>
              </div>
            ) : (
              <p className="hv-empty">New pieces are being hung up. Check back very soon.</p>
            )}
          </div>
        </section>

        <section id="story" className="hv-sec hv-story" aria-labelledby="story-h" data-sp>
          <div className="hv-story__mand" aria-hidden="true" dangerouslySetInnerHTML={html(mand2)} />
          <div className="hv-wrap hv-story__grid">
            <div className="hv-story__img reveal"><div className="hv-arch" data-tilt="6"><div className="hv-arch__in"><Photo pic={data.slots.story} alt={`${s.name}: our story`} /></div></div></div>
            <div className="reveal" style={d(0.1)}>
              <p className="hv-kick">Our story</p>
              <h2 id="story-h" className="sr">About {s.name}</h2>
              <p className="hv-quote">{s.quote}</p>
              {paras.map((t, i) => <p key={i} className="hv-story__text">{t}</p>)}
            </div>
          </div>
          <div className="hv-wrap">
            <ol className="hv-steps">
              {STEPS.map(([n, t, x], i) => <li key={n} className="hv-step reveal" style={d(i * 0.09)}><b className="hi" aria-hidden="true">{n}</b><h3>{t}</h3><p>{x}</p></li>)}
            </ol>
          </div>
        </section>

        <section id="visit" className="hv-sec hv-visit" aria-labelledby="visit-h">
          <div className="hv-wrap hv-visit__grid">
            <div>
              <h2 id="visit-h" className="hv-h2 reveal">Come and <em>visit</em></h2>
              <p className="hv-sub hv-sub--left reveal" lang="hi" style={d(0.06)}><span className="hi">मिलने आइए</span></p>
              <p className="hv-lead hv-lead--dark reveal" style={d(0.1)}>Cannot make it today? Send us a photo of what you are looking for on WhatsApp and we will help from there.</p>
              <div className="hv-cta reveal" style={d(0.16)}>
                <a className="hv-btn" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" data-mag><WhatsAppIcon /> Message us</a>
                <a className="hv-btn hv-btn--dark" href={s.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ' ' + s.address)}`} target="_blank" rel="noreferrer" data-mag>Open in Maps →</a>
              </div>
            </div>
            <div className="hv-vcard reveal reveal--zoom" style={d(0.1)}>
              <div className="hv-diya" aria-hidden="true" dangerouslySetInnerHTML={html(lamp)} />
              <dl>
                <dt>Address</dt><dd>{s.address}</dd>
                <dt>Open</dt><dd>{s.hours}</dd>
                <dt>WhatsApp</dt><dd>{phoneNice}</dd>
                {ig && <><dt>Instagram</dt><dd><a href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer"><span className="hv-ig"><InstaIcon /></span>@{ig}</a></dd></>}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="hv-ftr">
        <div className="hv-ftr__sk hv-ftr__sk--a" data-px="0.05" aria-hidden="true" dangerouslySetInnerHTML={html(foot[0])} />
        <div className="hv-ftr__sk hv-ftr__sk--b" aria-hidden="true" dangerouslySetInnerHTML={html(foot[1])} />
        <div className="hv-ftr__row">
          <span>© {new Date().getFullYear()} {s.name}. All rights reserved.</span>
        </div>
      </footer>

      <a ref={fab} className="hv-fab" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsAppIcon /></a>
      <Detail list={openList} index={open} setIndex={setOpen} data={data} />
      {preview && (
        <div className="previewbar">
          <span>👁 Preview — only you can see this. Not published yet.</span>
          <Link to="/admin">← Back to my admin</Link>
        </div>
      )}
    </div>
  );
}
