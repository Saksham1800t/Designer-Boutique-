import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product, SiteData } from '../data/types';
import { Hook, InstaIcon, Photo, Star, WhatsAppIcon, rupees, splitName, useReveal, waLink } from './bits';
import '../styles/site.css';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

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
  return (
    <>
      <header className={`hdr ${solid || open ? 'solid' : ''}`}>
        <div className="wrap hdr__in">
          <a className="brand display" href="#/" onClick={(e) => { e.preventDefault(); setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label={`${s.name} — home`}>
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name">{s.name}</span>
          </a>
          <nav className="nav" aria-label="Main">
            {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={go(id)}>{label}</a>)}
          </nav>
          <a className="btn btn--solid hdr__cta" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Chat with us</a>
          <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><span /><span /></button>
        </div>
      </header>
      <div className={`menu ${open ? 'open' : ''}`} id="menu" aria-hidden={!open}>
        <nav aria-label="Mobile">
          {links.map(([id, label, hi]) => (
            <a key={id} className="big display" href={`#${id}`} onClick={go(id)} tabIndex={open ? 0 : -1}>
              {label} <span className="hi" style={{ fontSize: '0.45em' }}>{hi}</span>
            </a>
          ))}
        </nav>
        <a className="btn btn--solid" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}><WhatsAppIcon /> Chat on WhatsApp</a>
      </div>
    </>
  );
}

/* ---------------------------------------------------------- Hero */
function Hero({ data }: { data: SiteData }) {
  const { settings: s, slots } = data;
  const [pre, last] = splitName(s.name);
  const ring = 'hand-picked · made with love · ';
  return (
    <section className="hero" aria-labelledby="h1">
      <div className="wrap hero__grid">
        <div>
          <p className="eyebrow reveal">Boutique · हस्त-चयनित</p>
          <h1 id="h1" className="hero__title display reveal" style={{ '--d': '0.1s' } as React.CSSProperties}>
            {pre && <>{pre} </>}
            <em>{last}</em>
          </h1>
          <p className="hero__tag reveal" style={{ '--d': '0.2s' } as React.CSSProperties}>{s.tagline}</p>
          <p className="hero__hi hi reveal" lang="hi" style={{ '--d': '0.25s' } as React.CSSProperties}>{s.taglineHi}</p>
          <div className="hero__cta reveal" style={{ '--d': '0.3s' } as React.CSSProperties}>
            <a className="btn btn--madder" href="#collection" onClick={(e) => { e.preventDefault(); scrollToId('collection'); }}>Browse the collection</a>
            <a className="btn" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Chat on WhatsApp</a>
          </div>
        </div>
        <div className="cluster" aria-hidden="false">
          <div className="arch a1 rise"><Photo pic={slots.hero1} alt={`${s.name} — featured outfit`} eager /></div>
          <div className="arch a2 rise" style={{ '--d': '0.25s' } as React.CSSProperties}><Photo pic={slots.hero2} alt="" eager /></div>
          <div className="a3 rise" style={{ '--d': '0.45s' } as React.CSSProperties}><Photo pic={slots.hero3} alt="" eager /></div>
          <div className="stamp" aria-hidden="true">
            <svg className="ring" viewBox="0 0 100 100">
              <defs><path id="circ" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
              <text><textPath href="#circ" textLength="236" lengthAdjust="spacing">{ring}</textPath></text>
            </svg>
            <span className="core" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee({ cats }: { cats: string[] }) {
  if (!cats.length) return null;
  const row = (k: string) => (
    <div className="marquee__item display" key={k} aria-hidden={k !== 'a'}>
      {cats.map((c) => <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: '1.6rem' }}>{c}<Star /></span>)}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">{row('a')}{row('b')}{row('c')}{row('d')}</div>
    </div>
  );
}

/* ---------------------------------------------------------- Piece card */
function Piece({ p, onOpen, hanging }: { p: Product; onOpen: () => void; hanging?: boolean }) {
  const card = (
    <button className={`piece ${p.soldOut ? 'is-sold' : ''}`} onClick={onOpen} aria-label={`${p.name}${p.price ? ', ' + rupees(p.price) : ''}${p.soldOut ? ', sold' : ''}. View details`}>
      <span className="piece__img">
        <Photo pic={p.pic} alt="" />
      </span>
      {p.isNew && !p.soldOut && <span className="piece__new">New</span>}
      {p.soldOut && <span className="piece__sold">Sold</span>}
      <span className="piece__tag">
        <span className="piece__no">No. {String(p.no).padStart(3, '0')}</span>
        <span className="piece__name">{p.name}</span>
        {p.price != null && <span className="piece__price">{rupees(p.price)}</span>}
      </span>
    </button>
  );
  return hanging ? <div className="hang"><Hook />{card}</div> : card;
}

/* ---------------------------------------------------------- Detail dialog */
function Detail({ list, index, setIndex, data }: { list: Product[]; index: number | null; setIndex: (i: number | null) => void; data: SiteData }) {
  const ref = useRef<HTMLDialogElement>(null);
  const p = index != null ? list[index] : null;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p && !d.open) d.showModal();
    if (!p && d.open) d.close();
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
    <dialog ref={ref} className="dlg" onClose={() => setIndex(null)} onClick={(e) => e.target === ref.current && setIndex(null)} aria-label={p?.name}>
      {p && (
        <>
          <button className="dlg__close" onClick={() => setIndex(null)} aria-label="Close">×</button>
          <div className="dlg__grid">
            <div className="dlg__img"><Photo pic={p.pic} alt={p.name} eager /></div>
            <div className="dlg__body">
              <span className="eyebrow">{p.category} · No. {String(p.no).padStart(3, '0')}</span>
              <h2 className="dlg__title display">{p.name}</h2>
              {p.price != null && <p className="dlg__price">{rupees(p.price)}</p>}
              {p.soldOut && <p style={{ color: 'var(--madder)', fontWeight: 800 }}>This piece has been sold — ask us about something similar.</p>}
              {p.details && <p className="dlg__details">{p.details}</p>}
              <div className="dlg__actions">
                <a className="btn btn--madder" target="_blank" rel="noreferrer" href={waLink(s.whatsapp, `Hi ${s.name}! I'm interested in "${p.name}" (No. ${String(p.no).padStart(3, '0')}). Is it available?`)}>
                  <WhatsAppIcon /> {p.soldOut ? 'Ask for something similar' : 'Ask on WhatsApp'}
                </a>
                {list.length > 1 && (
                  <div className="dlg__nav">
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

/* ---------------------------------------------------------- Storefront */
export default function Storefront({ data, preview }: { data: SiteData; preview?: boolean }) {
  const s = data.settings;
  const visible = useMemo(() => data.products.filter((p) => p.visible), [data.products]);
  const cats = useMemo(() => data.categories.filter((c) => visible.some((p) => p.category === c)), [data.categories, visible]);
  const [filter, setFilter] = useState<string>('All');
  const shown = useMemo(() => (filter === 'All' ? visible : visible.filter((p) => p.category === filter)), [visible, filter]);
  const arrivals = useMemo(() => visible.filter((p) => p.isNew && !p.soldOut), [visible]);
  const [open, setOpen] = useState<number | null>(null);
  const [openList, setOpenList] = useState<Product[]>([]);
  useReveal(shown.length + filter);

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
  const [storyPre, storyLast] = ['Our', 'story'];

  return (
    <>
      <Header data={data} />
      <main>
        <Hero data={data} />
        <Marquee cats={data.categories} />

        {arrivals.length > 0 && (
          <section className="sec rail-sec" aria-labelledby="new-h">
            <div className="wrap sec__head reveal">
              <h2 id="new-h" className="sec__title display">Just <em>arrived</em></h2>
              <p className="sec__count">Fresh on the rail this week →</p>
            </div>
            <div className="rail">
              <div className="rail__scroll" tabIndex={0} role="region" aria-label="New arrivals">
                {arrivals.map((p) => <Piece key={p.id} p={p} hanging onOpen={() => openFrom(arrivals, p)} />)}
              </div>
            </div>
          </section>
        )}

        <section id="collection" className="sec" aria-labelledby="col-h">
          <div className="wrap">
            <div className="sec__head reveal">
              <h2 id="col-h" className="sec__title display">The <em>collection</em></h2>
              <p className="sec__count">{shown.length} {shown.length === 1 ? 'piece' : 'pieces'}</p>
            </div>
            {cats.length > 1 && (
              <div className="chips reveal" role="group" aria-label="Filter by category">
                {['All', ...cats].map((c) => (
                  <button key={c} className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>
                    {c} <small>{c === 'All' ? visible.length : visible.filter((p) => p.category === c).length}</small>
                  </button>
                ))}
              </div>
            )}
            {shown.length ? (
              <div className="grid">
                {shown.map((p, i) => (
                  <div key={p.id} className="reveal" style={{ '--d': `${(i % 4) * 0.07}s` } as React.CSSProperties}>
                    <Piece p={p} onOpen={() => openFrom(shown, p)} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">New pieces are being hung up — check back very soon.</p>
            )}
          </div>
        </section>

        <section id="story" className="sec story" aria-labelledby="story-h">
          <div className="wrap story__grid">
            <div className="story__img reveal"><div className="arch"><Photo pic={data.slots.story} alt={`${s.name} — our story`} /></div></div>
            <div className="reveal" style={{ '--d': '0.1s' } as React.CSSProperties}>
              <p className="eyebrow">{storyPre} {storyLast}</p>
              <h2 id="story-h" className="sr">About {s.name}</h2>
              <p className="story__quote display" style={{ marginTop: '1rem' }}>{s.quote}</p>
              <p className="story__text">{s.story}</p>
            </div>
          </div>
        </section>

        <section id="visit" className="sec" aria-labelledby="visit-h">
          <div className="wrap">
            <div className="sec__head reveal"><h2 id="visit-h" className="sec__title display">Come <em>visit</em></h2><p className="sec__count hi" lang="hi">मिलने आइए</p></div>
            <div className="visit__grid">
              <div className="card visit__wa reveal">
                <h3 className="display">Can't visit? Show us what you're looking for on WhatsApp.</h3>
                <a className="btn btn--solid" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Message us</a>
              </div>
              <div className="card reveal" style={{ '--d': '0.08s' } as React.CSSProperties}>
                <h3 className="display">Find us</h3>
                <p>{s.address}</p>
                <a href={s.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ' ' + s.address)}`} target="_blank" rel="noreferrer">Open in Maps →</a>
              </div>
              <div className="card reveal" style={{ '--d': '0.16s' } as React.CSSProperties}>
                <h3 className="display">Opening hours</h3>
                <p>{s.hours}</p>
                {s.instagram && <a href={`https://instagram.com/${s.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><span style={{ width: 20 }}><InstaIcon /></span> @{s.instagram.replace('@', '')}</a>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ftr">
        <div className="wrap">
          <p className="ftr__big display">{s.name}</p>
          <div className="ftr__row">
            <span>© {new Date().getFullYear()} {s.name}. All rights reserved.</span>
            <Link to="/admin">Owner login</Link>
          </div>
        </div>
      </footer>

      <a className="fab" href={waLink(s.whatsapp, `Hi ${s.name}! I'd like to know more.`)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsAppIcon /></a>
      <Detail list={openList} index={open} setIndex={setOpen} data={data} />
      {preview && (
        <div className="previewbar">
          <span>👁 Preview — only you can see this. Not published yet.</span>
          <Link to="/admin">← Back to my admin</Link>
        </div>
      )}
    </>
  );
}
