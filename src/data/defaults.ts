import type { Product, SiteData } from './types';

const mk = (no: number, name: string, category: string, price: number | null, details: string, extra: Partial<Product> = {}): Product => ({
  id: `p${no}`,
  no,
  name,
  price,
  category,
  details,
  pic: { src: `swatch:${name}-${no}`, x: 50, y: 50 },
  visible: true,
  soldOut: false,
  isNew: false,
  ...extra,
});

export const DEFAULT_DATA: SiteData = {
  version: 1,
  settings: {
    name: 'Designer Boutique',
    tagline: 'Designer wear, chosen with care.',
    taglineHi: 'हर पोशाक, दिल से चुनी हुई।',
    story:
      'Every piece in our boutique is picked by hand — for the way the fabric falls, the way the colour catches light, and the way it makes you feel when you walk in. We work closely with weavers and designers, and we stitch to your measure when you need it.\n\nCome in for a cup of chai, try a few things on, and take your time.',
    quote: 'A good outfit should feel like it was always yours.',
    whatsapp: '919999999999',
    instagram: 'designer.boutique',
    address: 'Shop No. 12, Main Market Road, Your City',
    hours: 'Mon – Sat · 11 am – 8 pm\nSunday by appointment',
    mapLink: '',
  },
  slots: {
    hero1: { src: 'swatch:hero-madder', x: 50, y: 50 },
    hero2: { src: 'swatch:hero-indigo-9', x: 50, y: 50 },
    hero3: { src: 'swatch:hero-green-3', x: 50, y: 50 },
    story: { src: 'swatch:story-portrait-5', x: 50, y: 50 },
  },
  categories: ['Sarees', 'Suits', 'Lehengas', 'Kurtis', 'Gowns'],
  products: [
    mk(1, 'Madder Chanderi Saree', 'Sarees', 6800, 'Soft chanderi with a woven zari border. Light enough for a summer wedding.', { isNew: true }),
    mk(2, 'Indigo Bandhani Suit', 'Suits', 4200, 'Three-piece set: hand-tied bandhani kurta, straight pants and a mul dupatta.', { isNew: true }),
    mk(3, 'Marigold Wedding Lehenga', 'Lehengas', 18500, 'Hand-embroidered lehenga with a contrast blouse. Made to measure in 3 weeks.', { isNew: true }),
    mk(4, 'Bottle Green Kurti', 'Kurtis', 1650, 'Block-printed cotton, side pockets, easy everyday fit.'),
    mk(5, 'Rani Pink Silk Saree', 'Sarees', 9400, 'Pure silk with a temple border. Fall and pico done in-house.', { soldOut: true }),
    mk(6, 'Dusk Blue Gown', 'Gowns', 7200, 'Floor-length indo-western gown with a cape sleeve.'),
    mk(7, 'Terracotta Anarkali', 'Suits', 5300, 'Flared anarkali with hand-done mirror work on the yoke.', { isNew: true }),
    mk(8, 'Kohl Ikat Kurti', 'Kurtis', 1900, 'Handloom ikat in earthy tones. Pairs with jeans or palazzos.'),
  ],
};
