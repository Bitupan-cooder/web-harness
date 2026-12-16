export type ParcelCategory =
  | 'Thrifted Hoodies'
  | 'Custom Designs'
  | 'Accessories & Caps';

export interface ParcelItem {
  id: string;
  parcelNumber: string;
  title: string;
  category: ParcelCategory;
  size: string;
  priceInr: number;
  priceLabel: string;
  edition: string;
  image: string;
  alt: string;
  provenance: string;
}

export interface SoldArchiveEntry {
  id: string;
  parcelNumber: string;
  title: string;
  category: ParcelCategory;
  size: string;
  status: string;
  destination: string;
}

export const TEA_TOWN_BRAND = {
  name: 'Tea Town Thrift',
  handle: '@tea_townthrift',
  instagramUrl: 'https://www.instagram.com/tea_townthrift/',
  location: 'Moranhat, Assam',
  crest: '/teatown/teatown-crest.png',
  postsCount: '389 posts',
  followersCount: '2,340 followers',
  policyHeadline: 'No Return / No COD / No Exchange',
  paymentMethod: 'Prepaid UPI or Bank Transfer',
  shippingNote:
    'Local pickup in Moranhat, Assam. Tracked parcel dispatch across Assam and Northeast India.',
  contacts: [
    {
      label: 'Primary Order Desk',
      display: '8811864205',
      tel: 'tel:+918811864205',
      whatsappBase: 'https://wa.me/918811864205',
    },
    {
      label: 'Secondary Order Desk',
      display: '9864874656',
      tel: 'tel:+919864874656',
      whatsappBase: 'https://wa.me/919864874656',
    },
  ],
} as const;

export const PARCEL_CATALOG: ParcelItem[] = [
  {
    id: 'parcel-01',
    parcelNumber: 'Parcel 01',
    title: 'Dickies Original Est. 1922 Crimson Hoodie',
    category: 'Thrifted Hoodies',
    size: 'L',
    priceInr: 1450,
    priceLabel: '₹1,450',
    edition: '1 of 1',
    image: '/teatown/dickies-red-hoodie.jpg',
    alt: 'Dickies Original Est. 1922 crimson heavyweight pullover hoodie',
    provenance: 'Heavyweight workwear fleece in deep crimson with chest print.',
  },
  {
    id: 'parcel-02',
    parcelNumber: 'Parcel 02',
    title: 'Carhartt Wave Graphic Cream Hoodie',
    category: 'Thrifted Hoodies',
    size: 'M/L',
    priceInr: 1650,
    priceLabel: '₹1,650',
    edition: '1 of 1',
    image: '/teatown/carhartt-cream-hoodie.jpg',
    alt: 'Carhartt cream hoodie featuring wave graphic print',
    provenance: 'Sun-faded cream fleece with back wave artwork and rib cuffs.',
  },
  {
    id: 'parcel-03',
    parcelNumber: 'Parcel 03',
    title: 'Custom Pattern-Sleeve Zip Jacket',
    category: 'Custom Designs',
    size: 'M',
    priceInr: 1850,
    priceLabel: '₹1,850',
    edition: 'Custom 1 of 1',
    image: '/teatown/custom-pattern-zip.jpg',
    alt: 'Custom reworked zip jacket with patterned contrast sleeves',
    provenance: 'Studio-reworked outer shell with hand-cut patterned sleeve panels.',
  },
  {
    id: 'parcel-04',
    parcelNumber: 'Parcel 04',
    title: 'World Series Skeleton Embroidered Fitted Cap',
    category: 'Accessories & Caps',
    size: '7 3/8',
    priceInr: 890,
    priceLabel: '₹890',
    edition: '1 of 1',
    image: '/teatown/skeleton-fitted-cap.jpg',
    alt: 'World Series skeleton embroidered structured fitted cap',
    provenance: 'Structured crown with raised skeleton embroidery and side patch.',
  },
  {
    id: 'parcel-05',
    parcelNumber: 'Parcel 05',
    title: 'LA & NY Paisleys Embroidered Cap Duo',
    category: 'Accessories & Caps',
    size: '7 1/4',
    priceInr: 850,
    priceLabel: '₹850 each',
    edition: '1 of 1 per piece',
    image: '/teatown/embroidered-caps-duo.jpg',
    alt: 'LA and NY paisley embroidered fitted caps',
    provenance: 'Paisley-stitched LA and NY crowns, available individually.',
  },
];

export const SOLD_ARCHIVE: SoldArchiveEntry[] = [
  {
    id: 'sold-01',
    parcelNumber: 'Archive 389',
    title: 'Vintage Timberland Heavy Fleece Pullover',
    category: 'Thrifted Hoodies',
    size: 'XL',
    status: 'Sold',
    destination: 'Dispatched from Moranhat',
  },
  {
    id: 'sold-02',
    parcelNumber: 'Archive 388',
    title: 'Hand-Distressed Utility Work Jacket',
    category: 'Custom Designs',
    size: 'L',
    status: 'Sold',
    destination: 'Dispatched to Guwahati',
  },
  {
    id: 'sold-03',
    parcelNumber: 'Archive 387',
    title: 'Cooperstown Embroidered Wool Fitted Cap',
    category: 'Accessories & Caps',
    size: '7 1/2',
    status: 'Sold',
    destination: 'Dispatched to Dibrugarh',
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildOrderSlipText(items: ParcelItem[]): string {
  if (items.length === 0) {
    return 'Hello Tea Town Thrift (@tea_townthrift), I would like to enquire about your current parcel drops.';
  }

  const lines = items.map(
    (item) =>
      `- ${item.parcelNumber}: ${item.title} (Size ${item.size}) — ${item.priceLabel}`
  );
  const total = items.reduce((sum, item) => sum + item.priceInr, 0);

  return [
    'Hello Tea Town Thrift (@tea_townthrift),',
    'I would like to book the following parcel(s):',
    '',
    ...lines,
    '',
    `Estimated Total: ${formatInr(total)} (plus applicable shipping)`,
    'Payment: Prepaid UPI / Bank Transfer',
    'Policy acknowledged: No Return / No COD / No Exchange',
  ].join('\n');
}

export function buildWhatsAppUrl(whatsappBase: string, items: ParcelItem[]): string {
  const message = encodeURIComponent(buildOrderSlipText(items));
  return `${whatsappBase}?text=${message}`;
}
