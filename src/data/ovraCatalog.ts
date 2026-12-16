export type ProductCategory = 'knitwear' | 'fleece' | 'bottoms' | 'accessories';
export type GenderFilter = 'all' | 'women' | 'men' | 'trending' | 'seasonal' | 'accessories';

export interface OvraProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  gender: 'women' | 'men' | 'unisex';
  price: number;
  priceFormatted: string;
  compareAtPrice?: number;
  colorName: string;
  colorHex: string;
  image: string;
  sizes: string[];
  badge?: string;
  trending?: boolean;
  seasonal?: boolean;
  description: string;
  fabricSpecs: string[];
}

export interface LookPin {
  x: number;
  y: number;
}

export interface LookPiece {
  productId: string;
  tag: string;
  pin: LookPin;
}

export interface OvraLook {
  index: number;
  key: string;
  number: string;
  name: string;
  title: string;
  subtitle: string;
  modelImage: string;
  pieces: [LookPiece, LookPiece, LookPiece];
}

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const ONE_SIZE = ['ONE SIZE'];

export const HERO_ATHLETE_URL = '/images/hero-athlete.png';

export const COLLAGE_SHEET_INNER =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261114_120327_e42374b9-471e-4799-9dca-07fe8b4d6536.png';

export const MARQUEE_SHEET_INNER =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261114_120324_90c4bb35-2fb2-47a8-aa6e-14a7c92e2214.png';

export const OVRA_PRODUCTS: Record<string, OvraProduct> = {
  'orchid-ribbed-funnel-zip': {
    id: 'orchid-ribbed-funnel-zip',
    slug: 'orchid-ribbed-funnel-zip',
    title: 'Orchid Ribbed Funnel Full-Zip',
    subtitle: 'Heavyweight Merino-Blend Knit',
    category: 'knitwear',
    gender: 'men',
    price: 168,
    priceFormatted: '$168.00',
    compareAtPrice: 195,
    colorName: 'Misty Orchid',
    colorHex: '#B68BC4',
    image: '/images/orchid-knit-zip.jpg',
    sizes: APPAREL_SIZES,
    badge: 'HERO DROP',
    trending: true,
    seasonal: true,
    description:
      'Engineered with an articulated drop shoulder and a tall funnel collar that locks in warmth during cold-weather warmups and late-night sessions.',
    fabricSpecs: [
      '420gsm breathable merino-nylon rib knit',
      'Two-way matte plum storm zipper',
      '4-way recovery stretch without bagging',
    ],
  },
  'lilac-fleece-half-zip': {
    id: 'lilac-fleece-half-zip',
    slug: 'lilac-fleece-half-zip',
    title: 'Brushed Lilac Fleece Half-Zip',
    subtitle: 'Thermal Loft Pullover',
    category: 'fleece',
    gender: 'women',
    price: 138,
    priceFormatted: '$138.00',
    colorName: 'Pale Lilac',
    colorHex: '#D8C0E1',
    image: '/images/lilac-fleece-halfzip.jpg',
    sizes: APPAREL_SIZES,
    badge: 'BESTSELLER',
    trending: true,
    seasonal: true,
    description:
      'Ultra-soft brushed interior with a wind-resistant outer face. Designed for loose shoulder mobility and heat retention without extra bulk.',
    fabricSpecs: [
      '340gsm double-brushed technical fleece',
      'Hidden zip kangaroo pocket',
      'Moisture-wicking collar lining',
    ],
  },
  'plum-fleece-joggers': {
    id: 'plum-fleece-joggers',
    slug: 'plum-fleece-joggers',
    title: 'Deep Plum Brushed Joggers',
    subtitle: 'Tailored Recovery Pant',
    category: 'bottoms',
    gender: 'men',
    price: 124,
    priceFormatted: '$124.00',
    colorName: 'Deep Plum',
    colorHex: '#4A2B52',
    image: '/images/plum-fleece-joggers.jpg',
    sizes: APPAREL_SIZES,
    trending: true,
    seasonal: true,
    description:
      'Clean architectural seam lines meet a plush brushed fleece interior. Built for icy morning runs and effortless post-session recovery.',
    fabricSpecs: [
      '360gsm brushed cotton-modal fleece',
      'Concealed zip phone pocket',
      'Ribbed ankle cuffs with tonal drawcord',
    ],
  },
  'orchid-cropped-knit-zip': {
    id: 'orchid-cropped-knit-zip',
    slug: 'orchid-cropped-knit-zip',
    title: 'Orchid Cropped Knit Zip Top',
    subtitle: 'Sculpted Studio Layer',
    category: 'knitwear',
    gender: 'women',
    price: 118,
    priceFormatted: '$118.00',
    colorName: 'Orchid',
    colorHex: '#A87CB8',
    image: '/images/orchid-cropped-zip.jpg',
    sizes: APPAREL_SIZES,
    badge: 'NEW',
    trending: true,
    seasonal: true,
    description:
      'Second-skin ribbed knit cropped silhouette with thumbhole cuffs and a contoured mock neck that moves seamlessly from mat to street.',
    fabricSpecs: [
      'Seamless 3D-knitted rib construction',
      'Sweat-wicking compression yarn',
      'Contoured cropped hem',
    ],
  },
  'lilac-fingerless-gloves': {
    id: 'lilac-fingerless-gloves',
    slug: 'lilac-fingerless-gloves',
    title: 'Lilac Knit Fingerless Gloves',
    subtitle: 'Cold-Session Hand Warmers',
    category: 'accessories',
    gender: 'unisex',
    price: 42,
    priceFormatted: '$42.00',
    colorName: 'Misty Lilac',
    colorHex: '#D8C0E1',
    image: '/images/lilac-fingerless-gloves.jpg',
    sizes: ONE_SIZE,
    badge: 'WINTER DROP',
    seasonal: true,
    description:
      'Extended ribbed wrist cuffs keep pulse points warm while leaving fingertips free for bar grip, phone control, and laces.',
    fabricSpecs: [
      'Merino-cashmere blend rib',
      'Reinforced palm weave',
      'Extended 4-inch wrist gaiter',
    ],
  },
  'lilac-technical-duffel': {
    id: 'lilac-technical-duffel',
    slug: 'lilac-technical-duffel',
    title: 'Misty Lilac Technical Duffel',
    subtitle: '28L Weatherproof Gym Bag',
    category: 'accessories',
    gender: 'unisex',
    price: 145,
    priceFormatted: '$145.00',
    colorName: 'Misty Lilac',
    colorHex: '#CDB4D6',
    image: '/images/lilac-duffel-bag.jpg',
    sizes: ONE_SIZE,
    trending: true,
    description:
      'Structured water-repellent ripstop shell with a ventilated shoe tunnel, padded 16" laptop sleeve, and matte plum hardware.',
    fabricSpecs: [
      '28L capacity · cabin compliant',
      'Waterproof coated nylon base',
      'Detachable padded shoulder strap',
    ],
  },
  'sport-wrap-glasses': {
    id: 'sport-wrap-glasses',
    slug: 'sport-wrap-glasses',
    title: 'Clear Wraparound Sport Glasses',
    subtitle: 'Anti-Fog UV400 Shield',
    category: 'accessories',
    gender: 'unisex',
    price: 96,
    priceFormatted: '$96.00',
    colorName: 'Crystal / Silver',
    colorHex: '#E8E2EC',
    image: '/images/sport-wrap-glasses.jpg',
    sizes: ONE_SIZE,
    badge: 'LIMITED',
    trending: true,
    description:
      'Featherweight rimless wraparound shield engineered for wind protection on dusk runs and crisp studio styling.',
    fabricSpecs: [
      '24g TR90 flexible frame',
      'Hydrophobic anti-fog lens coating',
      '100% UVA/UVB protection',
    ],
  },
  'lilac-knit-beanie': {
    id: 'lilac-knit-beanie',
    slug: 'lilac-knit-beanie',
    title: 'Ribbed Merino Knit Beanie',
    subtitle: 'Thermal Studio Cuff',
    category: 'accessories',
    gender: 'unisex',
    price: 48,
    priceFormatted: '$48.00',
    colorName: 'Soft Lilac',
    colorHex: '#D5BFE0',
    image: '/images/lilac-knit-beanie.jpg',
    sizes: ONE_SIZE,
    seasonal: true,
    description:
      'Breathable fisherman-rib merino beanie that regulates temperature without overheating during brisk outdoor intervals.',
    fabricSpecs: [
      '100% extra-fine Australian merino',
      'Double-fold ear band',
      'Tonal embroidered OVRA tab',
    ],
  },
};

export const OVRA_PRODUCT_LIST: OvraProduct[] = Object.values(OVRA_PRODUCTS);

export const OVRA_LOOKS: OvraLook[] = [
  {
    index: 0,
    key: 'look-orchid-hero',
    number: '01',
    name: 'Look 01',
    title: 'Orchid Funnel Knit',
    subtitle: 'Oversized ribbed full-zip layered with clear wraparound optics.',
    modelImage: HERO_ATHLETE_URL,
    pieces: [
      {
        productId: 'orchid-ribbed-funnel-zip',
        tag: 'Outer Layer',
        pin: { x: 50, y: 46 },
      },
      {
        productId: 'sport-wrap-glasses',
        tag: 'Optics',
        pin: { x: 50, y: 18 },
      },
      {
        productId: 'plum-fleece-joggers',
        tag: 'Bottoms',
        pin: { x: 52, y: 78 },
      },
    ],
  },
  {
    index: 1,
    key: 'look-lilac-fleece',
    number: '02',
    name: 'Look 02',
    title: 'Lilac Fleece Set',
    subtitle: 'Brushed lilac half-zip paired with cold-session fingerless gloves.',
    modelImage: '/images/look-lilac-set.jpg',
    pieces: [
      {
        productId: 'lilac-fleece-half-zip',
        tag: 'Top',
        pin: { x: 50, y: 34 },
      },
      {
        productId: 'lilac-fingerless-gloves',
        tag: 'Warmers',
        pin: { x: 35, y: 54 },
      },
      {
        productId: 'lilac-knit-beanie',
        tag: 'Headwear',
        pin: { x: 51, y: 12 },
      },
    ],
  },
  {
    index: 2,
    key: 'look-plum-recovery',
    number: '03',
    name: 'Look 03',
    title: 'Plum Recovery Kit',
    subtitle: 'Deep plum fleece joggers and technical 28L lilac gym duffel.',
    modelImage: '/images/look-plum-set.jpg',
    pieces: [
      {
        productId: 'plum-fleece-joggers',
        tag: 'Bottoms',
        pin: { x: 50, y: 66 },
      },
      {
        productId: 'lilac-technical-duffel',
        tag: 'Carry',
        pin: { x: 64, y: 54 },
      },
      {
        productId: 'orchid-ribbed-funnel-zip',
        tag: 'Layer',
        pin: { x: 48, y: 32 },
      },
    ],
  },
  {
    index: 3,
    key: 'look-orchid-studio',
    number: '04',
    name: 'Look 04',
    title: 'Orchid Studio Crop',
    subtitle: 'Sculpted cropped knit zip top built for high-intensity studio flow.',
    modelImage: '/images/look-orchid-set.jpg',
    pieces: [
      {
        productId: 'orchid-cropped-knit-zip',
        tag: 'Top',
        pin: { x: 50, y: 34 },
      },
      {
        productId: 'lilac-fingerless-gloves',
        tag: 'Accessories',
        pin: { x: 36, y: 52 },
      },
      {
        productId: 'lilac-knit-beanie',
        tag: 'Headwear',
        pin: { x: 50, y: 11 },
      },
    ],
  },
];

export function getOvraProduct(id: string): OvraProduct | undefined {
  return OVRA_PRODUCTS[id];
}

export function isValidOvraBagItem(productId: string, size: string): boolean {
  const product = getOvraProduct(productId);
  return Boolean(product && product.sizes.includes(size));
}

export function getLookBundlePricing(look: OvraLook) {
  const rawTotal = look.pieces.reduce((sum, piece) => {
    const p = getOvraProduct(piece.productId);
    return sum + (p ? p.price : 0);
  }, 0);
  const bundlePrice = Math.round(rawTotal * 0.85);
  return {
    compareAt: rawTotal,
    price: bundlePrice,
    compareAtFormatted: `$${rawTotal}.00`,
    priceFormatted: `$${bundlePrice}.00`,
    savings: rawTotal - bundlePrice,
  };
}
