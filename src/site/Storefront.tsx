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
import SplitText from '../reactbits/SplitText.jsx';
import ShinyText from '../reactbits/ShinyText.jsx';
import CurvedLoop from '../reactbits/CurvedLoop.jsx';
import ClickSpark from '../reactbits/ClickSpark.jsx';
import CircularGallery from '../reactbits/CircularGallery.jsx';
import '../reactbits/ShinyText.css';
import '../reactbits/CurvedLoop.css';
import '../reactbits/CircularGallery.css';
import { resolveSrc } from '../data/swatch';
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
          <p className="hv-kick reveal"><ShinyText text="Boutique · हस्त-चयनित" color="#D9A441" shineColor="#FFFFFF" speed={3} delay={1.5} /></p>
          <h1 id="hv-h1" className="hv-h1 reveal" style={d(0.08)}>{head && <><SplitText tag="span" text={head} splitType="words" effect="rise" trigger="load" delay={90} duration={1} textAlign="left" /> </>}<em><ShinyText text={tail} color="#D9A441" shineColor="#FFF3C9" speed={3.2} delay={1} shineWidth={55} /></em></h1>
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
  return (
    <div className="hv-band hv-band--curve" role="presentation" aria-hidden="true">
      <CurvedLoop marqueeText={cats.join('   ')} separator="✦" speed={1.6} curveAmount={90} fontSize={46} fontWeight={400} color="#3A0A12" separatorColor="#6B1220" interactive />
    </div>
  );
}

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
  const shown = useMemo(() => (filter === 'All' ? visible : visible.filter((p) => p.category === filter)), [visible, filter]);
  const arrivals = useMemo(() => visible.filter((p) => p.isNew && !p.soldOut), [visible]);
  const [open, setOpen] = useState<number | null>(null);
  const [openList, setOpenList] = useState<Product[]>([]);
  useReveal(shown.length + filter);

  useEffect(() => { if (root.current) return mountMotion(root.current); }, []);
  useEffect(() => { if (filter !== 'All' && !cats.includes(filter)) setFilter('All'); }, [cats, filter]);
  useEffect(() => {
    document.title = `${s.name} — ${s.tagline}`;
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ClothingStore', name: s.name, description: s.tagline, address: s.address, telephone: '+' + s.whatsapp.replace(/\D/g, '') });
    document.head.appendChild(ld);
    return () => { ld.remove(); };
  }, [s.name, s.tagline, s.address, s.whatsapp]);

  const lookSrc = useMemo(() => visible.slice(0, 10), [visible]);
  const [lookUrls, setLookUrls] = useState<string[]>([]);
  useEffect(() => {
    let dead = false;
    // WebGL cannot read SVG patterns directly, so redraw every picture onto a canvas first.
    Promise.all(lookSrc.map((p) => new Promise<string>((ok) => {
      const url = new URL(resolveSrc(p.pic.src), document.baseURI).href;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 600; c.height = 800;
        const g = c.getContext('2d')!;
        const r = Math.max(600 / (img.naturalWidth || 600), 800 / (img.naturalHeight || 800));
        const w = (img.naturalWidth || 600) * r, h = (img.naturalHeight || 800) * r;
        g.drawImage(img, (600 - w) * (p.pic.x / 100), (800 - h) * (p.pic.y / 100), w, h);
        ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => ok(url);
      img.src = url;
    }))).then((u) => { if (!dead) setLookUrls(u); });
    return () => { dead = true; };
  }, [lookSrc]);
  const lookbook = useMemo(() => (lookUrls.length === lookSrc.length ? lookSrc.map((p, i) => ({ image: lookUrls[i], text: p.name })) : []), [lookUrls, lookSrc]);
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
    <ClickSpark sparkColor="#D9A441" sparkSize={12} sparkRadius={34} sparkCount={10} duration={650} glow={0.5} className="hv-spark" style={{ height: 'auto' }}>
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
              <p className="hv-sub reveal" style={d(0.08)}>{shown.length} {shown.length === 1 ? 'piece' : 'pieces'}</p>
            </div>
            {cats.length > 1 && (
              <div className="hv-chips reveal" role="group" aria-label="Filter by category">
                {['All', ...cats].map((c) => (
                  <button key={c} className="hv-chipbtn" aria-pressed={filter === c} onClick={() => setFilter(c)}>
                    {c} <small>{c === 'All' ? visible.length : visible.filter((p) => p.category === c).length}</small>
                  </button>
                ))}
              </div>
            )}
            {shown.length ? (
              <div className="hv-grid">
                {shown.map((p, i) => (
                  <div key={p.id} className="hv-card reveal" style={d((i % 3) * 0.07)} data-tilt="6">
                    <Piece p={p} onOpen={() => openFrom(shown, p)} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="hv-empty">New pieces are being hung up. Check back very soon.</p>
            )}
          </div>
        </section>

        {lookbook.length >= 3 && (
          <section id="lookbook" className="hv-sec hv-look" aria-labelledby="hv-look-h">
            <div className="hv-wrap hv-head">
              <h2 id="hv-look-h" className="hv-h2 hv-h2--light">The <em>lookbook</em></h2>
              <p className="hv-sub hv-sub--light">Drag, swipe or scroll sideways. Tap a piece to read about it.</p>
            </div>
            <div className="hv-look__stage">
              <CircularGallery items={lookbook} bend={2.4} font="600 30px Hind" textColor="#FBF3E1" borderRadius={0.06} scrollSpeed={2} itemAspect={0.78} showTitles openOnClick={false} onItemClick={(_: unknown, i: number) => openFrom(visible, lookSrc[i])} />
            </div>
          </section>
        )}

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

      <a className="hv-fab" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsAppIcon /></a>
      <Detail list={openList} index={open} setIndex={setOpen} data={data} />
      {preview && (
        <div className="previewbar">
          <span>👁 Preview — only you can see this. Not published yet.</span>
          <Link to="/admin">← Back to my admin</Link>
        </div>
      )}
    </div>
    </ClickSpark>
  );
}
