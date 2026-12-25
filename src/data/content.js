export const TRUST_POINTS = [
  { id: 'shipping', icon: 'truck', title: 'Free shipping', desc: 'On prepaid orders above ₹799' },
  { id: 'cod', icon: 'cod', title: 'Cash on delivery', desc: 'Across India · ₹49 COD fee' },
  { id: 'returns', icon: 'returns', title: '7-day returns', desc: 'On unused items in original packaging' },
  { id: 'warranty', icon: 'shield', title: '6-month warranty', desc: 'Against manufacturing defects' },
]

export const REVIEWS = [
  {
    id: 'r1',
    name: 'Ananya R.',
    city: 'Bengaluru',
    rating: 5,
    date: '2 weeks ago',
    product: 'Clear Case — iPhone 16 Series',
    quote:
      'Fits my 16 Pro like it was made for it — the camera cutout lines up perfectly and it still feels slim in hand. The anti-yellow coating has held up on the back.',
  },
  {
    id: 'r2',
    name: 'Rohan M.',
    city: 'Pune',
    rating: 5,
    date: '1 month ago',
    product: 'Magnetic Clear Case — Galaxy S25 Ultra',
    quote:
      'The magnet ring snaps on to my desk stand first try. Delivery was three days and the COD confirmation came on WhatsApp the same evening.',
  },
  {
    id: 'r3',
    name: 'Sneha K.',
    city: 'Hyderabad',
    rating: 4,
    date: '1 month ago',
    product: 'Tempered Glass Screen Protector (2-Pack) — Galaxy S25 Series',
    quote:
      'The alignment tray did all the work — no bubbles. Wish the cloth was a bit bigger, but the glass is clear and works with the fingerprint sensor.',
  },
]

export const REVIEW_SUMMARY = {
  average: 4.7,
  total: '12,400+',
  breakdown: [
    { stars: 5, pct: 78 },
    { stars: 4, pct: 15 },
    { stars: 3, pct: 5 },
    { stars: 2, pct: 1 },
    { stars: 1, pct: 1 },
  ],
}

export const OFFER_LINES = [
  'Clear Case + Screen Protector + Lens Protector from ₹1,299',
  'Buy 2 cases, save an extra 10% automatically at checkout',
  'Free shipping on prepaid orders above ₹799',
]
