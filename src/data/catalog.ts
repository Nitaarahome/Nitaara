export type ProductCategory = string;

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  'Lighting',
  'Ceramics & Stone',
  'Objects & Textiles',
];

export interface ProductVariant {
  id: string;
  name: string;
  swatchHex: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  material: string;
  price: number;
  inStock: boolean;
  availability: 'In Stock' | 'Limited Run';
  dimensions: string;
  weight: string;
  room: string;
  imageUrl?: string;
  svgStudioId?: 'nocturne-sconce';
  description: string;
  craftNotes: string;
  careInstructions: string;
  variants: ProductVariant[];
}

export interface UpiSettings {
  upiId: string;
  payeeName: string;
  currencySymbol: '₹' | '$';
  whatsappNumber: string;
}

export const DEFAULT_UPI_SETTINGS: UpiSettings = {
  upiId: 'nitaara@upi',
  payeeName: 'nitaara Home Atelier',
  currencySymbol: '₹',
  whatsappNumber: '919876543210',
};

export const BRAND_LOGO_URL = '/assets/aistudio/Screenshot_20261205_033443_Gallery_ee4b380b.jpg';
export const WEBSITE_DOMAIN = 'nitaara.com';
export const WEBSITE_URL = 'https://nitaara.com';
export const HERO_IMAGE_URL = '/src/assets/images/hero_nitaara_living_1797292351580.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'nt-solis-lamp',
    slug: 'solis-alabaster-dome-lamp',
    name: 'Solis Alabaster Dome Lamp',
    category: 'Lighting',
    material: 'Spanish Alabaster & Brass',
    price: 4850,
    inStock: true,
    availability: 'In Stock',
    dimensions: '28 cm Ø × 36 cm H',
    weight: '4.6 kg',
    room: 'Living Room · Bedside',
    imageUrl: '/src/assets/images/product_alabaster_lamp_1797292351742.jpg',
    description:
      'Carved from translucent Spanish alabaster and anchored on a solid Roman travertine plinth, Solis diffuses warm, low-glare ambient light across quiet architectural surfaces.',
    craftNotes:
      'Hand-turned dome with relief detailing and an unlacquered brushed brass stem that develops a richer patina over years of use. Includes warm-dim 2700K LED bulb and braided linen cord.',
    careInstructions:
      'Dust alabaster with a dry microfiber cloth. Avoid moisture or abrasive cleaners on unsealed travertine.',
    variants: [
      { id: 'solis-brushed', name: 'Brushed Brass / Travertine', swatchHex: '#B69A64', priceDelta: 0 },
      { id: 'solis-bronze', name: 'Aged Bronze / Travertine', swatchHex: '#5C4E3C', priceDelta: 450 },
    ],
  },
  {
    id: 'nt-vera-bowl',
    slug: 'vera-fluted-travertine-bowl',
    name: 'Vera Fluted Travertine Bowl',
    category: 'Ceramics & Stone',
    material: 'Roman Travertine',
    price: 3200,
    inStock: true,
    availability: 'In Stock',
    dimensions: '30 cm Ø × 21 cm H',
    weight: '5.2 kg',
    room: 'Dining · Entry Console',
    imageUrl: '/src/assets/images/product_travertine_bowl_1797292351913.jpg',
    description:
      'A monolithic pedestal vessel milled and hand-fluted from solid Tivoli quarry travertine. Celebrates natural mineral cavities and honed matte warmth.',
    craftNotes:
      'Each bowl is cut from a single stone block so natural veining flows uninterrupted from the fluted basin down to the stepped pedestal foot.',
    careInstructions:
      'Wipe gently with a damp cloth and pH-neutral stone soap. Suitable for dry botanicals or wrapped fruit.',
    variants: [
      { id: 'vera-ivory', name: 'Ivory Roman Travertine', swatchHex: '#DED7C8', priceDelta: 0 },
      { id: 'vera-silver', name: 'Silver Vein Travertine', swatchHex: '#9E9B94', priceDelta: 400 },
    ],
  },
  {
    id: 'nt-kuro-amphora',
    slug: 'kuro-charcoal-amphora',
    name: 'Kuro Charcoal Amphora',
    category: 'Ceramics & Stone',
    material: 'Raw Matte Stoneware',
    price: 2450,
    inStock: true,
    availability: 'Limited Run',
    dimensions: '22 cm W × 27 cm H',
    weight: '2.4 kg',
    room: 'Shelving · Fireplace Hearth',
    imageUrl: '/src/assets/images/product_stoneware_vessel_1797292351597.jpg',
    description:
      'Wheel-thrown and hand-altered dark grogged stoneware vessel with twin organic lug handles and an intentionally raw, volcanic mineral surface.',
    craftNotes:
      'Reduction-fired at 1240°C in small batches of twenty pieces. Watertight interior glaze allows fresh cut branches alongside sculptural dry foliage.',
    careInstructions:
      'Rinse interior with lukewarm water. Do not scrub the raw exterior clay texture.',
    variants: [
      { id: 'kuro-charcoal', name: 'Volcanic Charcoal', swatchHex: '#2C2C2A', priceDelta: 0 },
      { id: 'kuro-ash', name: 'Kiln Ash Grey', swatchHex: '#7A7974', priceDelta: 0 },
    ],
  },
  {
    id: 'nt-arko-tapers',
    slug: 'arko-brushed-brass-tapers',
    name: 'Arko Geometric Taper Pair',
    category: 'Objects & Textiles',
    material: 'Solid Unlacquered Brass',
    price: 1650,
    inStock: true,
    availability: 'In Stock',
    dimensions: '6.5 cm × 14 cm & 11 cm H',
    weight: '1.1 kg (pair)',
    room: 'Dining Table · Mantel',
    imageUrl: '/src/assets/images/product_brass_tapers_1797292351764.jpg',
    description:
      'A weighted pair of faceted solid brass candle holders cast and hand-brushed to catch soft evening reflections. Supplied with four hand-dipped ivory beeswax tapers.',
    craftNotes:
      'Machined from solid architectural brass bar stock with felt-lined bases to protect timber and stone surfaces.',
    careInstructions:
      'Warm water removes cooled wax residue. Polish with brass balm for sheen or leave unpolished for organic patina.',
    variants: [
      { id: 'arko-brass', name: 'Brushed Natural Brass', swatchHex: '#C2A86D', priceDelta: 0 },
      { id: 'arko-patina', name: 'Burnished Patina', swatchHex: '#6F5E45', priceDelta: 250 },
    ],
  },
  {
    id: 'nt-sora-linen',
    slug: 'sora-belgian-flax-set',
    name: 'Sora Belgian Flax Linen Set',
    category: 'Objects & Textiles',
    material: '100% Belgian Flax Linen',
    price: 3490,
    inStock: true,
    availability: 'In Stock',
    dimensions: 'Throw 140 × 200 cm · 2 Cushions 50 × 50 cm',
    weight: '1.9 kg',
    room: 'Living Room · Bedroom',
    imageUrl: '/src/assets/images/product_linen_textiles_1797292353036.jpg',
    description:
      'Heavyweight stone-washed flax throw with hand-knotted fringe paired with two tailored square cushion covers in complementary oat and warm ash weaves.',
    craftNotes:
      'Woven from long-staple Belgian flax and garment-washed with mineral enzymes for immediate drape without synthetic softeners. Feather-down inserts included.',
    careInstructions:
      'Machine wash cold on gentle cycle with mild detergent; line dry to preserve flax fiber structure.',
    variants: [
      { id: 'sora-oat', name: 'Oat & Warm Ash', swatchHex: '#C9C0B1', priceDelta: 0 },
      { id: 'sora-slate', name: 'Flax & Mineral Slate', swatchHex: '#8C8B84', priceDelta: 0 },
    ],
  },
  {
    id: 'nt-nocturne-sconce',
    slug: 'nocturne-pleated-brass-sconce',
    name: 'Nocturne Brass Wall Sconce',
    category: 'Lighting',
    material: 'Spun Brass & Opal Glass',
    price: 3800,
    inStock: true,
    availability: 'Limited Run',
    dimensions: '18 cm W × 32 cm H × 11 cm D',
    weight: '1.7 kg',
    room: 'Hallway · Reading Nook',
    svgStudioId: 'nocturne-sconce',
    description:
      'An architectural wall sconce pairing a fluted spun-brass reflector dish with a hand-blown matte opal glass diffuser for soft indirect illumination.',
    craftNotes:
      'Hardwired or plug-in adaptable brass backplate. UL-listed warm LED G9 lamping casts a halo glow along plaster or timber walls.',
    careInstructions:
      'Wipe glass shade and brass dish with a clean, dry cotton cloth.',
    variants: [
      { id: 'nocturne-brass', name: 'Satin Brass / Opal', swatchHex: '#C5AA6A', priceDelta: 0 },
      { id: 'nocturne-black', name: 'Oil-Rubbed Bronze / Opal', swatchHex: '#353430', priceDelta: 350 },
    ],
  },
];

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 149;
