import { useEffect, type CSSProperties } from 'react';
import type { Pic } from '../data/types';
import { resolveSrc } from '../data/swatch';

export const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm0 1.9a8 8 0 1 1-4.1 14.9l-.3-.18-3.08.89.9-3-.2-.31A8 8 0 0 1 12.04 3.9Zm-3 3.6c-.2 0-.5.07-.75.35-.26.28-1 .98-1 2.4s1.03 2.8 1.17 3c.15.2 2 3.2 4.95 4.35 2.45.97 2.95.78 3.48.73.53-.05 1.7-.7 1.95-1.37.24-.68.24-1.26.17-1.38-.07-.12-.27-.2-.56-.34-.3-.15-1.7-.84-1.97-.94-.26-.1-.46-.15-.65.15-.2.3-.75.94-.92 1.13-.17.2-.34.22-.63.07a7.9 7.9 0 0 1-2.3-1.42 8.7 8.7 0 0 1-1.6-2c-.17-.3-.02-.46.13-.6l.43-.5c.14-.17.2-.3.3-.5.1-.2.05-.37-.02-.52l-.9-2.2c-.24-.58-.48-.5-.65-.5Z" />
  </svg>
);
export const InstaIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
);
export const Star = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c.8 6.6 5.4 11.2 12 12-6.6.8-11.2 5.4-12 12-.8-6.6-5.4-11.2-12-12C6.6 11.2 11.2 6.6 12 0Z" /></svg>
);
export const Hook = () => (
  <svg className="hook" viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M32 2v0c-5 0-8 3-8 6s3 5 8 5v7" />
    <path d="M32 20 4 50h56Z" fill="none" />
  </svg>
);

export function Photo({ pic, alt, eager, className }: { pic: Pic; alt: string; eager?: boolean; className?: string }) {
  const style: CSSProperties = { objectPosition: `${pic.x}% ${pic.y}%` };
  return <img className={className} src={resolveSrc(pic.src)} alt={alt} style={style} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

export const rupees = (n: number | null) => (n == null ? '' : '₹' + n.toLocaleString('en-IN'));

export function waLink(number: string, text: string) {
  const n = number.replace(/\D/g, '');
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

/** Fade sections in as they scroll into view. */
export function useReveal(dep: unknown) {
  useEffect(() => {
    document.documentElement.classList.add('js');
    const els = document.querySelectorAll<HTMLElement>('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add('in'), io.unobserve(en.target))),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [dep]);
}

/** Split "Designer Boutique" → ["Designer", "Boutique"] so the last word can be set in italic. */
export function splitName(name: string): [string, string] {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return ['', parts[0] || ''];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}
