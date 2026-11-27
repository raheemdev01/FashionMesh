export const PLATFORMS = ['Myntra', 'Ajio', 'Nykaa', 'Amazon']

export const PLATFORM_META = {
  Myntra: { color: '#ff3f6c', short: 'M' },
  Ajio: { color: '#2b6cb0', short: 'A' },
  Nykaa: { color: '#e80071', short: 'N' },
  Amazon: { color: '#ff9900', short: 'a' },
  'Local Store': { color: '#8b5cf6', short: 'L' },
}

export const CATEGORIES = ['Ethnic', 'Western', 'Fusion', 'Accessories', 'Footwear']
export const OCCASIONS = ['Wedding', 'Festive', 'Casual', 'Party', 'Office']

// One photo per product — every entry below is used exactly once, so no two
// products can ever show the same picture. Each shot was checked by eye:
// women's products only ever use women's photos, men's only men's photos.
const W = {
  bridalLehenga: 'https://images.unsplash.com/photo-1570212773364-e30cd076539e?w=600',
  goldAnarkali: 'https://images.unsplash.com/photo-1571908599407-cdb918ed83bf?w=600',
  bandhaniSaree: 'https://images.unsplash.com/photo-1587538018365-2a1f8b544c08?w=600',
  emeraldSaree: 'https://images.unsplash.com/photo-1597983073750-16f5ded1321f?w=600',
  chikankariKurta: 'https://images.unsplash.com/photo-1602210901882-071c6b9e239d?w=600',
  blueKurta: 'https://images.unsplash.com/photo-1604436607823-d721dfe2df46?w=600',
  banarasiSaree: 'https://images.unsplash.com/photo-1610189012906-4c0aa9b9781e?w=600',
  kanjivaramSaree: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600',
  organzaSaree: 'https://images.unsplash.com/photo-1619516388835-2b60acc4049e?w=600',
  purpleSaree: 'https://images.unsplash.com/photo-1641699862936-be9f49b1c38d?w=600',
  pinkLehenga: 'https://images.unsplash.com/photo-1729146768775-3662af38016e?w=600',
  champagneAnarkali: 'https://images.unsplash.com/photo-1688382654723-a7366006519b?w=600',
  tealSaree: 'https://images.unsplash.com/photo-1727430228383-aa1fb59db8bf?w=600',
  pinkSharara: 'https://images.unsplash.com/photo-1746372283841-dbb3838f9935?w=600',

  corsetJumpsuit: 'https://images.unsplash.com/photo-1495385794356-15371f348c31?w=600',
  floralMidi: 'https://images.unsplash.com/photo-1511130558090-00af810c21b1?w=600',
  miniDress: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600',
  blackSuit: 'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?w=600',
  oliveTrousers: 'https://images.unsplash.com/photo-1599505043552-fa95de5548ac?w=600',
  wrapDress: 'https://images.unsplash.com/photo-1602010069450-0a62034f235c?w=600',
  officeSuit: 'https://images.unsplash.com/photo-1614786269829-d24616faf56d?w=600',
  floralMaxi: 'https://images.unsplash.com/photo-1671848633245-79cc98b0dbe8?w=600',
  cityTrousers: 'https://images.unsplash.com/photo-1673180608353-63292b332e84?w=600',

  marigoldLehenga: 'https://images.unsplash.com/photo-1574847872646-abff244bbd87?w=600',
  capeGown: 'https://images.unsplash.com/photo-1601432093209-8af1fd74b054?w=600',
  sheerJacket: 'https://images.unsplash.com/photo-1601571115502-83ca3095735b?w=600',
  emeraldGown: 'https://images.unsplash.com/photo-1619715613791-89d35b51ff81?w=600',
  redGown: 'https://images.unsplash.com/photo-1668371679302-a8ec781e876e?w=600',
  printedKurta: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?w=600',

  redBag: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
  tanBag: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600',
  templeNecklace: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=600',
  earrings: 'https://images.unsplash.com/photo-1671642883395-0ab89c3ac890?w=600',
  whiteBag: 'https://images.unsplash.com/photo-1682745230951-8a5aa9a474a0?w=600',

  greyHeels: 'https://images.unsplash.com/photo-1524553879936-2ff074ae5816?w=600',
  pinkHeels: 'https://images.unsplash.com/photo-1573100925118-870b8efc799d?w=600',
  blackHeels: 'https://images.unsplash.com/photo-1596702874230-b5706dfb5bc7?w=600',
  whiteSneakers: 'https://images.unsplash.com/photo-1612905468542-585ca599afbc?w=600',
}

const M = {
  floralKurta: 'https://images.unsplash.com/photo-1624353656309-8be1a6c457be?w=600',
  maroonKurta: 'https://images.unsplash.com/photo-1628250521470-28c1fc54616c?w=600',
  pinkKurta: 'https://images.unsplash.com/photo-1629301085299-a0b879255825?w=600',
  twinKurtas: 'https://images.unsplash.com/photo-1634410251313-b65c51944ab3?w=600',
  whiteKurta: 'https://images.unsplash.com/photo-1647689662423-7948c8523256?w=600',
  mintKurta: 'https://images.unsplash.com/photo-1727835523545-70ee992b5763?w=600',
  blushKurta: 'https://images.unsplash.com/photo-1731577506253-0fd9cd00ab7f?w=600',
  whiteBandhgala: 'https://images.unsplash.com/photo-1734418038940-2e5ee6a1b478?w=600',
  navyKurta: 'https://images.unsplash.com/photo-1759567066672-4b9f48000096?w=600',
  blackKurta: 'https://images.unsplash.com/photo-1776630982364-60bbcef71c27?w=600',
  embroideredSet: 'https://images.unsplash.com/photo-1781106784087-d6f4432ad721?w=600',
  sherwani: 'https://images.unsplash.com/photo-1785613590448-c722e77bce68?w=600',

  blackSweatshirt: 'https://images.unsplash.com/photo-1505632958218-4f23394784a6?w=600',
  blazerWalk: 'https://images.unsplash.com/photo-1581381685617-4dc270458aa6?w=600',
  checkBlazer: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600',
  blueBlazerTie: 'https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=600',
  mintHoodie: 'https://images.unsplash.com/photo-1600950207944-0d63e8edbc3f?w=600',
  flannelShirt: 'https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?w=600',
  blackSuit: 'https://images.unsplash.com/photo-1617113930975-f9c7243ae527?w=600',
  suspenderShirt: 'https://images.unsplash.com/photo-1618001789159-ffffe6f96ef2?w=600',
  blackTee: 'https://images.unsplash.com/photo-1618886614638-80e3c103d31a?w=600',
  blueShirtTie: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600',
  greyBlazer: 'https://images.unsplash.com/photo-1621335829175-95f437384d7c?w=600',
  navyBlazer: 'https://images.unsplash.com/photo-1622450180332-3da1126f10a4?w=600',

  layeredJacket: 'https://images.unsplash.com/photo-1597436684771-9c1c4a4adce2?w=600',
  brownJacket: 'https://images.unsplash.com/photo-1642886513448-6e6997b8de4a?w=600',
  monochrome: 'https://images.unsplash.com/photo-1648489732715-07f1de6cfd0f?w=600',

  briefcase: 'https://images.unsplash.com/photo-1605733513597-a8f8341084e6?w=600',
  blackBag: 'https://images.unsplash.com/photo-1705909237050-7a7625b47fac?w=600',

  whiteSneaker: 'https://images.unsplash.com/photo-1597350584914-55bb62285896?w=600',
  brownLoafers: 'https://images.unsplash.com/photo-1615979474401-8a6a344de5bd?w=600',
  blackLoafers: 'https://images.unsplash.com/photo-1661332445185-6e2ca6754fc4?w=600',
  brownBoots: 'https://images.unsplash.com/photo-1673675270277-95e45ee5d2e8?w=600',
}

const K = {
  polkaGirl: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600',
  boyShorts: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600',
  redDress: 'https://images.unsplash.com/photo-1578897367107-2828e351c8a8?w=600',
  floralHat: 'https://images.unsplash.com/photo-1590480598135-3be152c87913?w=600',
  skateBoy: 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=600',
  yellowPair: 'https://images.unsplash.com/photo-1611428813653-aa606c998586?w=600',
  ethnicPair: 'https://images.unsplash.com/photo-1621452773781-0f992fd1f5cb?w=600',
  festivePair: 'https://images.unsplash.com/photo-1694400385102-da0564c30be5?w=600',
}

// Four platforms with staggered prices, so Compare always has something to show.
// The cheapest marketplace rotates product by product instead of every card
// claiming the same "best price".
const MULTIPLIERS = [
  [0.952, 0.99, 1.06, 1.0],
  [1.0, 0.952, 1.05, 0.985],
  [1.045, 1.02, 0.952, 1.01],
  [1.03, 1.015, 1.05, 0.952],
]

const offersFor = (base, rating, variant = 0) => {
  const round = (n) => Math.round(n / 10) * 10 - 1
  const [myntra, ajio, nykaa, amazon] = MULTIPLIERS[variant % MULTIPLIERS.length]
  return {
    Myntra: { price: round(base * myntra), rating, delivery: '3–4 days' },
    Ajio: { price: round(base * ajio), rating: +(rating - 0.2).toFixed(1), delivery: '2–4 days' },
    Nykaa: { price: round(base * nykaa), rating: +(rating - 0.3).toFixed(1), delivery: '4–5 days' },
    Amazon: { price: round(base * amazon), rating: +(rating - 0.4).toFixed(1), delivery: '1–3 days' },
  }
}

// [name, category, occasion, seller, image, price, rating, popularity]
const build = (startId, gender, rows) =>
  rows.map(([name, category, occasion, seller, image, price, rating, popularity], i) => ({
    id: startId + i,
    gender,
    name,
    category,
    occasion,
    popularity,
    seller,
    image,
    basePrice: price,
    rating,
    offers: offersFor(price, rating, i),
  }))

const WOMEN_PRODUCTS = build(1, 'women', [
  ['Bridal Lehenga — Deep Red', 'Ethnic', 'Wedding', 'Delhi Couture Lab', W.bridalLehenga, 12499, 4.8, 96],
  ['Gold Zardozi Anarkali', 'Ethnic', 'Wedding', 'Kashi Weaves', W.goldAnarkali, 8999, 4.7, 92],
  ['Bandhani Saree — Rose', 'Ethnic', 'Festive', 'Kutch Bandhani House', W.bandhaniSaree, 3299, 4.4, 84],
  ['Georgette Saree — Emerald', 'Ethnic', 'Festive', 'Meera Silk House, Varanasi', W.emeraldSaree, 4599, 4.5, 88],
  ['Chikankari Kurta Set — Ivory', 'Ethnic', 'Casual', 'Lucknowi Threads', W.chikankariKurta, 2899, 4.6, 86],
  ['Cotton Kurta — Powder Blue', 'Ethnic', 'Casual', 'Jaipur Block Co.', W.blueKurta, 1899, 4.3, 78],
  ['Banarasi Silk Saree — Maroon', 'Ethnic', 'Wedding', 'Meera Silk House, Varanasi', W.banarasiSaree, 5899, 4.7, 94],
  ['Kanjivaram Saree — Fuchsia', 'Ethnic', 'Wedding', 'Kanchipuram Weaves', W.kanjivaramSaree, 7499, 4.8, 91],
  ['Organza Saree — Magenta', 'Ethnic', 'Party', 'Mumbai Drape Studio', W.organzaSaree, 5299, 4.5, 85],
  ['Silk Saree — Royal Purple', 'Ethnic', 'Festive', 'Kashi Weaves', W.purpleSaree, 4899, 4.6, 89],
  ['Lehenga Choli — Blush Pink', 'Ethnic', 'Wedding', 'Delhi Couture Lab', W.pinkLehenga, 9999, 4.7, 90],
  ['Hand-Embroidered Lehenga — Sage', 'Ethnic', 'Wedding', 'Lucknowi Threads', W.champagneAnarkali, 6799, 4.6, 83],
  ['Silk Saree — Coral', 'Ethnic', 'Festive', 'Kanchipuram Weaves', W.tealSaree, 4199, 4.4, 81],
  ['Lehenga Choli — Rosewater', 'Ethnic', 'Wedding', 'Kutch Bandhani House', W.pinkSharara, 3699, 4.5, 87],

  ['Corset Jumpsuit — Cobalt', 'Western', 'Party', 'Mumbai Slip Studio', W.corsetJumpsuit, 2499, 4.3, 82],
  ['Floral Midi Dress', 'Western', 'Casual', 'Goa Breeze Boutique', W.floralMidi, 2199, 4.2, 76],
  ['Off-Shoulder Mini Dress', 'Western', 'Party', 'Studio Linen, Mumbai', W.miniDress, 1899, 4.1, 72],
  ['Tailored Blazer Suit — Black', 'Western', 'Office', 'Bandra Tailors', W.blackSuit, 4299, 4.6, 88],
  ['High-Rise Trouser Set — Olive', 'Western', 'Office', 'Studio Linen, Mumbai', W.oliveTrousers, 2799, 4.4, 80],
  ['Floral Wrap Dress', 'Western', 'Casual', 'Goa Breeze Boutique', W.wrapDress, 2099, 4.2, 74],
  ['Office Suit — Charcoal', 'Western', 'Office', 'Bandra Tailors', W.officeSuit, 4299, 4.4, 86],
  ['Floral Maxi Dress', 'Western', 'Casual', 'Goa Breeze Boutique', W.floralMaxi, 2599, 4.3, 77],
  ['Wide-Leg Trousers + Knit Top', 'Western', 'Office', 'Studio Linen, Mumbai', W.cityTrousers, 2699, 4.3, 73],

  ['Crop Top + Lehenga Skirt — Marigold', 'Fusion', 'Wedding', 'Delhi Couture Lab', W.marigoldLehenga, 6499, 4.7, 93],
  ['Indo-Western Cape Gown — Mint', 'Fusion', 'Wedding', 'Kashi Weaves', W.capeGown, 9999, 4.8, 95],
  ['Sheer Embroidered Jacket Set', 'Fusion', 'Party', 'Lucknowi Threads', W.sheerJacket, 7299, 4.6, 84],
  ['Indo-Western Gown — Emerald', 'Fusion', 'Wedding', 'Delhi Couture Lab', W.emeraldGown, 8499, 4.7, 89],
  ['Structured Gown — Scarlet', 'Fusion', 'Party', 'Mumbai Slip Studio', W.redGown, 6999, 4.5, 82],
  ['Printed Kurta + Palazzo', 'Fusion', 'Festive', 'Hyderabad Craft Collective', W.printedKurta, 3299, 4.4, 79],

  ['Top-Handle Bag — Scarlet', 'Accessories', 'Party', 'Bandra Leather Works', W.redBag, 3499, 4.6, 88],
  ['Woven Tote — Tan', 'Accessories', 'Office', 'Kolhapuri Leather Co.', W.tanBag, 2999, 4.5, 84],
  ['Temple Jewellery Necklace Set', 'Accessories', 'Wedding', 'Kashi Gold House', W.templeNecklace, 8999, 4.8, 94],
  ['Stone Drop Earrings', 'Accessories', 'Festive', 'Kashi Gold House', W.earrings, 4599, 4.6, 87],
  ['Structured Handbag — Ivory', 'Accessories', 'Office', 'Delhi Bag Studio', W.whiteBag, 3899, 4.4, 80],

  ['Grey Suede Heels', 'Footwear', 'Party', 'Mumbai Heel Studio', W.greyHeels, 2999, 4.4, 85],
  ['Satin Pink Stilettos', 'Footwear', 'Wedding', 'Delhi Shoe Room', W.pinkHeels, 2799, 4.3, 82],
  ['Black Pointed Heels', 'Footwear', 'Party', 'Mumbai Heel Studio', W.blackHeels, 3199, 4.5, 86],
  ['White Court Sneakers', 'Footwear', 'Casual', 'Delhi Shoe Room', W.whiteSneakers, 2499, 4.2, 78],
])

const MEN_PRODUCTS = build(101, 'men', [
  ['Floral Print Kurta Jacket', 'Ethnic', 'Festive', 'Jaipur Block Co.', M.floralKurta, 3299, 4.6, 90],
  ['Silk Kurta — Maroon', 'Ethnic', 'Wedding', 'Banaras Weave Co.', M.maroonKurta, 2999, 4.6, 88],
  ['Printed Cotton Kurta — Rose', 'Ethnic', 'Festive', 'Chikan Atelier, Lucknow', M.pinkKurta, 2299, 4.4, 81],
  ['Handloom Kurta Set — Indigo', 'Ethnic', 'Wedding', 'Banaras Weave Co.', M.twinKurtas, 3899, 4.7, 86],
  ['Classic White Kurta', 'Ethnic', 'Festive', 'Chikan Atelier, Lucknow', M.whiteKurta, 1899, 4.5, 89],
  ['Mint Chikankari Kurta', 'Ethnic', 'Casual', 'Lucknowi Threads', M.mintKurta, 2499, 4.4, 79],
  ['Blush Kurta Set', 'Ethnic', 'Wedding', 'New Delhi Couture Lab', M.blushKurta, 7499, 4.7, 92],
  ['Ivory Pleated Kurta Set', 'Ethnic', 'Wedding', 'New Delhi Couture Lab', M.whiteBandhgala, 9499, 4.8, 94],
  ['Navy Kurta with Placket', 'Ethnic', 'Festive', 'Chikan Atelier, Lucknow', M.navyKurta, 2699, 4.5, 83],
  ['Black Festive Kurta', 'Ethnic', 'Party', 'Banaras Weave Co.', M.blackKurta, 3099, 4.4, 80],
  ['Embroidered Kurta + Dupatta', 'Ethnic', 'Wedding', 'Jaipur Block Co.', M.embroideredSet, 4599, 4.6, 87],
  ['Festive Indo-Set — Charcoal', 'Ethnic', 'Wedding', 'New Delhi Couture Lab', M.sherwani, 11999, 4.8, 95],

  ['Oversized Sweatshirt — Black', 'Western', 'Casual', 'Studio Street, Bengaluru', M.blackSweatshirt, 1799, 4.2, 76],
  ['Tailored Blazer — Camel', 'Western', 'Office', 'Raymond Signature Store', M.blazerWalk, 6499, 4.6, 88],
  ['Check Blazer — Charcoal', 'Western', 'Office', 'Raymond Signature Store', M.checkBlazer, 5999, 4.5, 84],
  ['Navy Blazer + Tie Set', 'Western', 'Wedding', 'Raymond Signature Store', M.blueBlazerTie, 6999, 4.6, 90],
  ['Relaxed Hoodie Set — Mint', 'Western', 'Casual', 'Studio Street, Bengaluru', M.mintHoodie, 2299, 4.1, 73],
  ['Flannel Overshirt — Check', 'Western', 'Casual', 'Cotton Club, Coimbatore', M.flannelShirt, 1999, 4.2, 75],
  ['Slim Black Suit', 'Western', 'Party', 'Raymond Signature Store', M.blackSuit, 8499, 4.7, 91],
  ['Shirt + Suspenders — White', 'Western', 'Party', 'Bandra Tailors', M.suspenderShirt, 2599, 4.3, 78],
  ['Everyday Crew Tee — Black', 'Western', 'Casual', 'Cotton Club, Coimbatore', M.blackTee, 999, 4.1, 71],
  ['Oxford Shirt + Tie — Blue', 'Western', 'Office', 'Madras Linen House', M.blueShirtTie, 1899, 4.4, 82],
  ['Grey Textured Blazer', 'Western', 'Office', 'Raymond Signature Store', M.greyBlazer, 5499, 4.5, 85],
  ['Navy Suit — Slim Fit', 'Western', 'Wedding', 'Raymond Signature Store', M.navyBlazer, 7999, 4.6, 86],

  ['Layered Street Jacket', 'Fusion', 'Casual', 'Goa Breeze Menswear', M.layeredJacket, 3299, 4.3, 77],
  ['Tan Utility Jacket Set', 'Fusion', 'Casual', 'Goa Breeze Menswear', M.brownJacket, 3599, 4.4, 80],
  ['Monochrome Co-ord Set', 'Fusion', 'Party', 'Studio Street, Bengaluru', M.monochrome, 2999, 4.2, 74],

  ['Leather Briefcase — Grey', 'Accessories', 'Office', 'Kolhapuri Leather Co.', M.briefcase, 5499, 4.6, 83],
  ['Leather Satchel — Black', 'Accessories', 'Office', 'Bandra Leather Works', M.blackBag, 4299, 4.5, 79],

  ['White Leather Sneakers', 'Footwear', 'Casual', 'Delhi Shoe Room', M.whiteSneaker, 3499, 4.5, 88],
  ['Tan Leather Loafers', 'Footwear', 'Office', 'Agra Leather House', M.brownLoafers, 3999, 4.6, 85],
  ['Black Penny Loafers', 'Footwear', 'Party', 'Agra Leather House', M.blackLoafers, 3799, 4.5, 82],
  ['Brown Chelsea Boots', 'Footwear', 'Casual', 'Agra Leather House', M.brownBoots, 4499, 4.6, 84],
])

const KIDS_PRODUCTS = build(201, 'kids', [
  ['Girls Polka Dot Co-ord', 'Western', 'Casual', 'Playhouse, Coimbatore', K.polkaGirl, 999, 4.3, 78],
  ['Boys Cotton Shorts Set', 'Western', 'Casual', 'Playhouse, Coimbatore', K.boyShorts, 899, 4.2, 74],
  ['Girls Party Frock — Red', 'Fusion', 'Party', 'Bandra Little Boutique', K.redDress, 1199, 4.4, 82],
  ['Girls Floral Sun Dress', 'Western', 'Casual', 'Bandra Little Boutique', K.floralHat, 1099, 4.2, 71],
  ['Boys Graphic Tee + Joggers', 'Western', 'Casual', 'Tiny Denim Room, Mumbai', K.skateBoy, 1199, 4.1, 76],
  ['Kids Festive Set — Mustard', 'Ethnic', 'Festive', 'Little Threads, Jaipur', K.yellowPair, 1499, 4.5, 86],
  ['Boys Kurta Churidar — Ivory', 'Ethnic', 'Wedding', 'Little Threads, Jaipur', K.ethnicPair, 1699, 4.5, 88],
  ['Girls Lehenga Choli — Pink', 'Ethnic', 'Wedding', 'Chhoti Chikankari, Lucknow', K.festivePair, 1899, 4.6, 90],
])

export const ALL_PRODUCTS = [...WOMEN_PRODUCTS, ...MEN_PRODUCTS, ...KIDS_PRODUCTS]

// Strict separation: a gender view only ever shows that gender's clothes.
export const byGender = (gender) => ALL_PRODUCTS.filter((p) => p.gender === (gender || 'women'))

export const OUTFITS = [
  { id: 'o1', name: 'Banarasi Silk Saree', price: 4599, image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400', gender: 'women', category: 'ethnic' },
  { id: 'o2', name: 'Bridal Lehenga', price: 8999, image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400', gender: 'women', category: 'ethnic' },
  { id: 'o3', name: 'Indo-Western Gown', price: 5299, image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400', gender: 'women', category: 'fusion' },
  { id: 'o4', name: 'Crop Top Lehenga', price: 6499, image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400', gender: 'women', category: 'fusion' },
  { id: 'o5', name: 'Tailored Blazer Suit', price: 4799, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400', gender: 'women', category: 'western' },
  { id: 'o6', name: 'Floral Midi Dress', price: 2299, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', gender: 'women', category: 'western' },
  { id: 'o7', name: 'Chikankari Kurti Set', price: 1899, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', gender: 'women', category: 'ethnic' },
  { id: 'o8', name: 'Palazzo Co-ord Set', price: 2499, image: 'https://images.unsplash.com/photo-1649447265654-179bc3e96a06?w=400', gender: 'women', category: 'western' },
  { id: 'o9', name: 'Bandhani Sharara', price: 3299, image: 'https://images.unsplash.com/photo-1536902038534-a1f8aad4c826?w=400', gender: 'women', category: 'ethnic' },
  { id: 'o10', name: 'Sherwani Set', price: 7999, image: 'https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=400', gender: 'men', category: 'ethnic' },
  { id: 'o11', name: 'Nehru Jacket Set', price: 3499, image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400', gender: 'men', category: 'ethnic' },
  { id: 'o12', name: 'Pathani Suit', price: 2999, image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400', gender: 'men', category: 'ethnic' },
  { id: 'o13', name: 'Kurta Pajama', price: 1899, image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400', gender: 'men', category: 'ethnic' },
  { id: 'o14', name: 'Linen Blazer', price: 4299, image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=400', gender: 'men', category: 'western' },
  { id: 'o15', name: 'Casual Co-ord Set', price: 2199, image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=400', gender: 'men', category: 'western' },
  { id: 'o16', name: 'Denim Jacket + Chinos', price: 3499, image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=400', gender: 'men', category: 'western' },
  { id: 'o17', name: 'Indo-Western Jacket', price: 4999, image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400', gender: 'men', category: 'fusion' },
  { id: 'o18', name: 'Formal Suit', price: 6999, image: 'https://images.unsplash.com/photo-1627225793904-a1f4f3dc4b6d?w=400', gender: 'men', category: 'western' },
]

// Category tiles on /categories, each with the filter it should open.
export const CATEGORY_TILES = [
  {
    name: 'Ethnic Women',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600',
    to: '/discover?category=Ethnic&gender=women',
    match: (p) => p.gender === 'women' && p.category === 'Ethnic',
  },
  {
    name: 'Western Women',
    image: 'https://images.unsplash.com/photo-1668371679302-a8ec781e876e?w=600',
    to: '/discover?category=Western&gender=women',
    match: (p) => p.gender === 'women' && p.category === 'Western',
  },
  {
    name: 'Fusion',
    image: 'https://images.unsplash.com/photo-1601432093209-8af1fd74b054?w=600',
    to: '/discover?category=Fusion',
    match: (p) => p.category === 'Fusion',
  },
  {
    name: 'Ethnic Men',
    image: 'https://images.unsplash.com/photo-1785613590448-c722e77bce68?w=600',
    to: '/discover?category=Ethnic&gender=men',
    match: (p) => p.gender === 'men' && p.category === 'Ethnic',
  },
  {
    name: 'Western Men',
    image: 'https://images.unsplash.com/photo-1581381685617-4dc270458aa6?w=600',
    to: '/discover?category=Western&gender=men',
    match: (p) => p.gender === 'men' && p.category === 'Western',
  },
  {
    name: 'Kids',
    image: 'https://images.unsplash.com/photo-1621452773781-0f992fd1f5cb?w=600',
    to: '/discover?gender=kids',
    match: (p) => p.gender === 'kids',
  },
  {
    name: 'Accessories',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
    to: '/discover?category=Accessories',
    match: (p) => p.category === 'Accessories',
  },
  {
    name: 'Footwear',
    image: 'https://images.unsplash.com/photo-1573100925118-870b8efc799d?w=600',
    to: '/discover?category=Footwear',
    match: (p) => p.category === 'Footwear',
  },
]

export const bestOffer = (product) => {
  const entries = Object.entries(product.offers)
  return entries.reduce((best, cur) => (cur[1].price < best[1].price ? cur : best))
}

export const lowestPrice = (product) => bestOffer(product)[1].price
