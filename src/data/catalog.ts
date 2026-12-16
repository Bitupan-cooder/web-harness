export interface Product {
  id: string;
  slug: string;
  title: string;
  vendor: string;
  price: number;
  priceFormatted: string;
  image: string;
  url: string;
  sizes: string[];
  variantIds: Record<string, string>;
}

export interface LookPin {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
}

export interface LookPiece {
  productId: string;
  tag?: string;
  pin: LookPin;
}

export interface Look {
  index: number;
  key: string;
  number: string;
  name: string;
  title: string;
  modelImage: string;
  fullImage: string;
  pieces: [LookPiece, LookPiece, LookPiece];
}

export interface BundleInfo {
  compareAtFormatted: string;
  priceFormatted: string;
  compareAt: number;
  price: number;
  savingsNote: string;
}

const ASSET_BASE = 'https://reel-ref-try-the-look.vercel.app/assets';
const SHOPIFY_BASE = 'https://nike-makknzjs.myshopify.com/products';

const SHOE_SIZES = ['40', '41', '42', '43', '44', '45', '46'];
const APPAREL_SIZES = ['S', 'L', 'M', 'XL'];

export const PRODUCTS: Record<string, Product> = {
  'tatum-5-orbit-copy': {
    id: 'tatum-5-orbit-copy',
    slug: 'tatum-5-orbit-copy',
    title: 'Air Jordan 12 Retro',
    vendor: 'Nikey | Password: 1',
    price: 149,
    priceFormatted: '$149.00',
    image: `${ASSET_BASE}/air-jordan-12-retro.webp`,
    url: `${SHOPIFY_BASE}/tatum-5-orbit-copy`,
    sizes: SHOE_SIZES,
    variantIds: {
      '40': '4980100140',
      '41': '4980100141',
      '42': '4980100142',
      '43': '4980100143',
      '44': '4980100144',
      '45': '4980100145',
      '46': '4980100146',
    },
  },
  'tatum-5-orbit': {
    id: 'tatum-5-orbit',
    slug: 'tatum-5-orbit',
    title: 'Tatum 5 Orbit',
    vendor: 'Nikey | Password: 1',
    price: 149,
    priceFormatted: '$149.00',
    image: `${ASSET_BASE}/tatum-5-orbit.webp`,
    url: `${SHOPIFY_BASE}/tatum-5-orbit`,
    sizes: SHOE_SIZES,
    variantIds: {
      '40': '4980100240',
      '41': '4980100241',
      '42': '4980100242',
      '43': '4980100243',
      '44': '4980100244',
      '45': '4980100245',
      '46': '4980100246',
    },
  },
  'air-jordan-12-retro-copy': {
    id: 'air-jordan-12-retro-copy',
    slug: 'air-jordan-12-retro-copy',
    title: 'Luka 5',
    vendor: 'Nikey | Password: 1',
    price: 149,
    priceFormatted: '$149.00',
    image: `${ASSET_BASE}/luka-5.webp`,
    url: `${SHOPIFY_BASE}/air-jordan-12-retro-copy`,
    sizes: SHOE_SIZES,
    variantIds: {
      '40': '4980100340',
      '41': '4980100341',
      '42': '4980100342',
      '43': '4980100343',
      '44': '4980100344',
      '45': '4980100345',
      '46': '4980100346',
    },
  },
  tshirt: {
    id: 'tshirt',
    slug: 'tshirt',
    title: 'Tshirt',
    vendor: 'Nike',
    price: 199,
    priceFormatted: '$199.00',
    image: `${ASSET_BASE}/tshirt.webp`,
    url: `${SHOPIFY_BASE}/tshirt`,
    sizes: APPAREL_SIZES,
    variantIds: {
      S: '4980200101',
      L: '4980200102',
      M: '4980200103',
      XL: '4980200104',
    },
  },
  sweatshirt: {
    id: 'sweatshirt',
    slug: 'sweatshirt',
    title: 'Sweatshirt',
    vendor: 'Nike',
    price: 199,
    priceFormatted: '$199.00',
    image: `${ASSET_BASE}/sweatshirt.webp`,
    url: `${SHOPIFY_BASE}/sweatshirt`,
    sizes: APPAREL_SIZES,
    variantIds: {
      S: '4980200201',
      L: '4980200202',
      M: '4980200203',
      XL: '4980200204',
    },
  },
  'hoodie-black': {
    id: 'hoodie-black',
    slug: 'hoodie-black',
    title: 'Hoodie Black',
    vendor: 'Nike',
    price: 199,
    priceFormatted: '$199.00',
    image: `${ASSET_BASE}/hoodie-black.webp`,
    url: `${SHOPIFY_BASE}/hoodie-black`,
    sizes: APPAREL_SIZES,
    variantIds: {
      S: '4980200301',
      L: '4980200302',
      M: '4980200303',
      XL: '4980200304',
    },
  },
  'sweatshirt-plus': {
    id: 'sweatshirt-plus',
    slug: 'sweatshirt-plus',
    title: 'Sweatshirt Plus',
    vendor: 'Nike',
    price: 199,
    priceFormatted: '$199.00',
    image: `${ASSET_BASE}/sweatshirt-plus.webp`,
    url: `${SHOPIFY_BASE}/sweatshirt-plus`,
    sizes: APPAREL_SIZES,
    variantIds: {
      S: '4980200401',
      L: '4980200402',
      M: '4980200403',
      XL: '4980200404',
    },
  },
  hoodie: {
    id: 'hoodie',
    slug: 'hoodie',
    title: 'Hoodie',
    vendor: 'Nike',
    price: 199,
    priceFormatted: '$199.00',
    image: `${ASSET_BASE}/hoodie.webp`,
    url: `${SHOPIFY_BASE}/hoodie`,
    sizes: APPAREL_SIZES,
    variantIds: {
      S: '4980200501',
      L: '4980200502',
      M: '4980200503',
      XL: '4980200504',
    },
  },
};

export const LOOKS: Look[] = [
  {
    index: 0,
    key: 'bndthK',
    number: '01',
    name: 'The City Edit',
    title: '01 The City Edit',
    modelImage: `${ASSET_BASE}/model-1-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-1.webp`,
    pieces: [
      { productId: 'tatum-5-orbit-copy', pin: { x: 47, y: 27 } },
      { productId: 'tshirt', pin: { x: 48, y: 58 } },
      { productId: 'sweatshirt', pin: { x: 45, y: 96 } },
    ],
  },
  {
    index: 1,
    key: 'XckgG6',
    number: '02',
    name: 'Gallery Opening',
    title: '02 Gallery Opening',
    modelImage: `${ASSET_BASE}/model-5-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-5.webp`,
    pieces: [
      { productId: 'tatum-5-orbit', pin: { x: 50, y: 28 } },
      { productId: 'hoodie-black', tag: 'New', pin: { x: 48, y: 58 } },
      { productId: 'tshirt', pin: { x: 45, y: 88 } },
    ],
  },
  {
    index: 2,
    key: 'rLfAhC',
    number: '03',
    name: 'Gallery Opening',
    title: '03 Gallery Opening',
    modelImage: `${ASSET_BASE}/model-4-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-4.webp`,
    pieces: [
      { productId: 'sweatshirt-plus', pin: { x: 50, y: 28 } },
      { productId: 'tatum-5-orbit', tag: 'New', pin: { x: 48, y: 58 } },
      { productId: 'tshirt', pin: { x: 45, y: 88 } },
    ],
  },
  {
    index: 3,
    key: 'FKg67q',
    number: '04',
    name: 'Studio Day',
    title: '04 Studio Day',
    modelImage: `${ASSET_BASE}/model-6-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-6.webp`,
    pieces: [
      { productId: 'hoodie-black', pin: { x: 50, y: 28 } },
      { productId: 'tatum-5-orbit-copy', pin: { x: 48, y: 58 } },
      { productId: 'tshirt', pin: { x: 45, y: 88 } },
    ],
  },
  {
    index: 4,
    key: '8KREEE',
    number: '05',
    name: 'Studio Day',
    title: '05 Studio Day',
    modelImage: `${ASSET_BASE}/model-3-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-3.webp`,
    pieces: [
      { productId: 'sweatshirt', pin: { x: 50, y: 28 } },
      { productId: 'tatum-5-orbit', pin: { x: 48, y: 58 } },
      { productId: 'tshirt', pin: { x: 45, y: 88 } },
    ],
  },
  {
    index: 5,
    key: 'N3bfm9',
    number: '06',
    name: 'Studio Day',
    title: '06 Studio Day',
    modelImage: `${ASSET_BASE}/model-2-640.webp`,
    fullImage: `${ASSET_BASE}/original-look-2.webp`,
    pieces: [
      { productId: 'hoodie', pin: { x: 50, y: 28 } },
      { productId: 'air-jordan-12-retro-copy', pin: { x: 48, y: 58 } },
      { productId: 'tshirt', pin: { x: 45, y: 88 } },
    ],
  },
];

export const BUNDLE_INFO: BundleInfo = {
  compareAt: 547,
  price: 492.3,
  compareAtFormatted: '$547.00',
  priceFormatted: '$492.30',
  savingsNote: 'Bundle all 3 and save 10%',
};

export function getProduct(productId: string): Product | undefined {
  return PRODUCTS[productId];
}

export function isValidBagItem(productId: string, size: string): boolean {
  const product = PRODUCTS[productId];
  if (!product) return false;
  return product.sizes.includes(size);
}
