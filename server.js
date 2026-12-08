import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SPRING_BOOT_URL = (process.env.SPRING_BOOT_URL || '').replace(/\/$/, '');
const IS_PROD = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Seeded In-Memory Clothes Shop Data (matches Spring Boot Java 21 DTOs)
// ---------------------------------------------------------------------------
const CATEGORIES = [
  { id: 1, name: 'Tops & Tees', slug: 'tops', description: 'Everyday organic cotton tees, polos, and shirts' },
  { id: 2, name: 'Hoodies & Knitwear', slug: 'knitwear', description: 'French terry hoodies and ribbed merino layers' },
  { id: 3, name: 'Trousers & Joggers', slug: 'bottoms', description: 'Tailored pleated trousers and relaxed twill joggers' },
  { id: 4, name: 'Outerwear', slug: 'outerwear', description: 'Trench coats, linen overshirts, and denim jackets' },
  { id: 5, name: 'Dresses', slug: 'dresses', description: 'Minimalist silhouettes cut for effortless drape' },
  { id: 6, name: 'Kids', slug: 'kids', description: 'Soft organic cotton essentials for kids' },
];

function makeVariants(baseId, sizes, color, stock = 18) {
  return sizes.map((size, idx) => ({
    id: baseId * 100 + idx + 1,
    size,
    color,
    stock: stock - idx * 2 > 4 ? stock - idx * 2 : 6,
  }));
}

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Heavyweight Cotton Tee',
    slug: 'heavyweight-cotton-tee',
    description: 'Boxy 260gsm organic cotton crewneck tee with ribbed collar and clean drape.',
    price: 32.0,
    imageUrl: '/images/prod-cotton-tee.jpg',
    gender: 'UNISEX',
    categoryId: 1,
    featured: true,
    active: true,
    variants: makeVariants(1, ['S', 'M', 'L', 'XL'], 'Ivory', 24),
  },
  {
    id: 2,
    name: 'Washed French Terry Hoodie',
    slug: 'washed-french-terry-hoodie',
    description: 'Relaxed heavyweight loopback cotton hoodie with double-lined hood and kangaroo pocket.',
    price: 78.0,
    imageUrl: '/images/prod-terry-hoodie.jpg',
    gender: 'UNISEX',
    categoryId: 2,
    featured: true,
    active: true,
    variants: makeVariants(2, ['S', 'M', 'L', 'XL'], 'Charcoal', 20),
  },
  {
    id: 3,
    name: 'Tailored Oxford Shirt',
    slug: 'tailored-oxford-shirt',
    description: 'Breathable brushed cotton Oxford button-down built for workdays and weekend layering.',
    price: 64.0,
    imageUrl: '/images/prod-oxford-shirt.jpg',
    gender: 'MEN',
    categoryId: 1,
    featured: true,
    active: true,
    variants: makeVariants(3, ['S', 'M', 'L', 'XL'], 'Sky Blue', 18),
  },
  {
    id: 4,
    name: 'Olive Linen Utility Overshirt',
    slug: 'olive-linen-utility-overshirt',
    description: 'Garment-washed linen-cotton overshirt finished with dual flap pockets and horn buttons.',
    price: 89.0,
    imageUrl: '/images/prod-linen-overshirt.jpg',
    gender: 'MEN',
    categoryId: 4,
    featured: true,
    active: true,
    variants: makeVariants(4, ['M', 'L', 'XL'], 'Olive Sage', 16),
  },
  {
    id: 5,
    name: 'Pleated Wool-Blend Trousers',
    slug: 'pleated-wool-blend-trousers',
    description: 'Relaxed wide-leg double-pleated trousers tailored in a crisp year-round drape.',
    price: 96.0,
    imageUrl: '/images/prod-pleated-trousers.jpg',
    gender: 'WOMEN',
    categoryId: 3,
    featured: true,
    active: true,
    variants: makeVariants(5, ['XS', 'S', 'M', 'L'], 'Espresso', 16),
  },
  {
    id: 6,
    name: 'Ribbed Merino Cardigan',
    slug: 'ribbed-merino-cardigan',
    description: 'Chunky 5-gauge merino wool cardigan with tortoiseshell buttons and relaxed sleeves.',
    price: 112.0,
    imageUrl: '/images/prod-knit-cardigan.jpg',
    gender: 'WOMEN',
    categoryId: 2,
    featured: true,
    active: true,
    variants: makeVariants(6, ['XS', 'S', 'M', 'L'], 'Oatmeal', 14),
  },
  {
    id: 7,
    name: 'Selvedge Denim Trucker Jacket',
    slug: 'selvedge-denim-trucker-jacket',
    description: 'Vintage-washed 13oz indigo denim jacket with classic chest flap pockets.',
    price: 118.0,
    imageUrl: '/images/prod-denim-jacket.jpg',
    gender: 'UNISEX',
    categoryId: 4,
    featured: false,
    active: true,
    variants: makeVariants(7, ['S', 'M', 'L'], 'Indigo', 14),
  },
  {
    id: 8,
    name: 'Bias-Cut Satin Midi Dress',
    slug: 'bias-cut-satin-midi-dress',
    description: 'Fluid satin slip dress cut on the bias with adjustable straps and subtle sheen.',
    price: 104.0,
    imageUrl: '/images/prod-slip-dress.jpg',
    gender: 'WOMEN',
    categoryId: 5,
    featured: true,
    active: true,
    variants: makeVariants(8, ['XS', 'S', 'M'], 'Terracotta', 12),
  },
  {
    id: 9,
    name: 'Double-Breasted Gabardine Trench',
    slug: 'double-breasted-gabardine-trench',
    description: 'Water-repellent cotton gabardine trench coat with belted waist and storm flap.',
    price: 168.0,
    imageUrl: '/images/prod-trench-coat.jpg',
    gender: 'WOMEN',
    categoryId: 4,
    featured: true,
    active: true,
    variants: makeVariants(9, ['S', 'M', 'L'], 'Warm Sand', 9),
  },
  {
    id: 10,
    name: 'Relaxed Twill Joggers',
    slug: 'relaxed-twill-joggers',
    description: 'Tapered garment-dyed cotton twill joggers with elasticated drawcord waist.',
    price: 62.0,
    imageUrl: '/images/prod-cargo-joggers.jpg',
    gender: 'MEN',
    categoryId: 3,
    featured: false,
    active: true,
    variants: makeVariants(10, ['S', 'M', 'L', 'XL'], 'Navy', 20),
  },
  {
    id: 11,
    name: 'Fine Ribbed Knit Polo',
    slug: 'fine-ribbed-knit-polo',
    description: 'Short-sleeve combed cotton knit polo with open placket and structured collar.',
    price: 58.0,
    imageUrl: '/images/prod-polo-knit.jpg',
    gender: 'MEN',
    categoryId: 1,
    featured: false,
    active: true,
    variants: makeVariants(11, ['S', 'M', 'L'], 'Espresso', 16),
  },
  {
    id: 12,
    name: 'Kids Soft Fleece Crewneck',
    slug: 'kids-soft-fleece-crewneck',
    description: 'Everyday brushed organic cotton sweatshirt tailored for comfort and durability.',
    price: 42.0,
    imageUrl: '/images/prod-kids-sweatshirt.jpg',
    gender: 'KIDS',
    categoryId: 6,
    featured: true,
    active: true,
    variants: makeVariants(12, ['6Y', '8Y', '10Y'], 'Sage Green', 18),
  },
];

function createStore() {
  const users = [
    {
      id: 1,
      username: process.env.ADMIN_USERNAME || 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@clothesshop.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      fullName: 'Clothes Shop Admin',
      role: 'ROLE_ADMIN',
      title: 'Store Manager',
      enabled: true,
      createdAt: '2026-06-12T08:30:00Z',
    },
  ];

  const categories = CATEGORIES.map((c) => ({ ...c }));
  const products = INITIAL_PRODUCTS.map((p) => {
    const cat = categories.find((c) => c.id === p.categoryId);
    return {
      ...p,
      categoryName: cat ? cat.name : '',
      categorySlug: cat ? cat.slug : '',
      variants: p.variants.map((v) => ({ ...v })),
    };
  });

  const orders = [
    {
      id: 10428,
      userId: 3,
      customerEmail: 'olivia@example.com',
      shippingName: 'Olivia Johnson',
      shippingAddress: 'St. 240, Daun Penh',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120201',
      shippingCountry: 'Cambodia',
      status: 'DELIVERED',
      paymentMethod: 'cod',
      totalAmount: 128.5,
      createdAt: '2026-07-23T09:15:00Z',
      items: [{ id: 1, productName: 'Heavyweight Cotton Tee', size: 'M', color: 'Ivory', quantity: 1, unitPrice: 128.5 }],
    },
    {
      id: 10427,
      userId: 4,
      customerEmail: 'ethan@example.com',
      shippingName: 'Ethan Carter',
      shippingAddress: 'No. 18, Street 310, BKK1',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120102',
      shippingCountry: 'Cambodia',
      status: 'SHIPPED',
      paymentMethod: 'cod',
      totalAmount: 64.9,
      createdAt: '2026-07-23T08:40:00Z',
      items: [
        { id: 2, productName: 'Tailored Oxford Shirt', size: 'M', color: 'Sky Blue', quantity: 1, unitPrice: 32.9 },
        { id: 3, productName: 'Heavyweight Cotton Tee', size: 'L', color: 'Ivory', quantity: 1, unitPrice: 32.0 },
      ],
    },
    {
      id: 10426,
      userId: 5,
      customerEmail: 'sophia@example.com',
      shippingName: 'Sophia Martinez',
      shippingAddress: 'Riverside Blvd 44',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120203',
      shippingCountry: 'Cambodia',
      status: 'PENDING',
      paymentMethod: 'cod',
      totalAmount: 212.3,
      createdAt: '2026-07-23T07:55:00Z',
      items: [
        { id: 4, productName: 'Double-Breasted Gabardine Trench', size: 'S', color: 'Warm Sand', quantity: 1, unitPrice: 168.0 },
        { id: 5, productName: 'Kids Soft Fleece Crewneck', size: '8Y', color: 'Sage Green', quantity: 1, unitPrice: 44.3 },
      ],
    },
    {
      id: 10425,
      userId: 2,
      customerEmail: 'sokha@clothesshop.com',
      shippingName: 'Alex Mercer',
      shippingAddress: 'Street 63, Tonle Bassac',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120101',
      shippingCountry: 'Cambodia',
      status: 'PAID',
      paymentMethod: 'cod',
      totalAmount: 89.99,
      createdAt: '2026-07-23T06:30:00Z',
      items: [
        { id: 6, productName: 'Olive Linen Utility Overshirt', size: 'L', color: 'Olive Sage', quantity: 1, unitPrice: 89.99 },
      ],
    },
    {
      id: 10424,
      userId: 2,
      customerEmail: 'sokha@clothesshop.com',
      shippingName: 'Jordan Lee',
      shippingAddress: 'Toul Kork Ave 12',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120404',
      shippingCountry: 'Cambodia',
      status: 'CANCELLED',
      paymentMethod: 'cod',
      totalAmount: 45.0,
      createdAt: '2026-07-23T05:10:00Z',
      items: [{ id: 7, productName: 'Kids Soft Fleece Crewneck', size: '6Y', color: 'Sage Green', quantity: 1, unitPrice: 45.0 }],
    },
    {
      id: 10423,
      userId: 3,
      customerEmail: 'olivia@example.com',
      shippingName: 'Taylor Smith',
      shippingAddress: 'Norodom Blvd 102',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120105',
      shippingCountry: 'Cambodia',
      status: 'DELIVERED',
      paymentMethod: 'cod',
      totalAmount: 356.75,
      createdAt: '2026-07-22T18:20:00Z',
      items: [
        { id: 8, productName: 'Double-Breasted Gabardine Trench', size: 'M', color: 'Warm Sand', quantity: 1, unitPrice: 168.0 },
        { id: 9, productName: 'Ribbed Merino Cardigan', size: 'M', color: 'Oatmeal', quantity: 1, unitPrice: 112.0 },
        { id: 10, productName: 'Washed French Terry Hoodie', size: 'L', color: 'Charcoal', quantity: 1, unitPrice: 76.75 },
      ],
    },
    {
      id: 10422,
      userId: 4,
      customerEmail: 'ethan@example.com',
      shippingName: 'Jamie Parker',
      shippingAddress: 'Monivong Blvd 88',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120208',
      shippingCountry: 'Cambodia',
      status: 'DELIVERED',
      paymentMethod: 'cod',
      totalAmount: 73.2,
      createdAt: '2026-07-22T14:15:00Z',
      items: [{ id: 11, productName: 'Fine Ribbed Knit Polo', size: 'M', color: 'Espresso', quantity: 1, unitPrice: 73.2 }],
    },
    {
      id: 10421,
      userId: 5,
      customerEmail: 'sophia@example.com',
      shippingName: 'Morgan Reed',
      shippingAddress: 'Mao Tse Toung 204',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120110',
      shippingCountry: 'Cambodia',
      status: 'DELIVERED',
      paymentMethod: 'cod',
      totalAmount: 159.95,
      createdAt: '2026-07-22T11:05:00Z',
      items: [{ id: 12, productName: 'Bias-Cut Satin Midi Dress', size: 'S', color: 'Terracotta', quantity: 1, unitPrice: 159.95 }],
    },
    {
      id: 10420,
      userId: 2,
      customerEmail: 'sokha@clothesshop.com',
      shippingName: 'Casey Taylor',
      shippingAddress: 'Koh Pich St 5',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120101',
      shippingCountry: 'Cambodia',
      status: 'DELIVERED',
      paymentMethod: 'cod',
      totalAmount: 32.0,
      createdAt: '2026-07-21T19:45:00Z',
      items: [{ id: 13, productName: 'Heavyweight Cotton Tee', size: 'S', color: 'Ivory', quantity: 1, unitPrice: 32.0 }],
    },
    {
      id: 10419,
      userId: 3,
      customerEmail: 'olivia@example.com',
      shippingName: 'Riley Johnson',
      shippingAddress: 'Street 155, Toul Tom Poung',
      shippingCity: 'Phnom Penh',
      shippingPostalCode: '120107',
      shippingCountry: 'Cambodia',
      status: 'SHIPPED',
      paymentMethod: 'cod',
      totalAmount: 96.0,
      createdAt: '2026-07-21T16:00:00Z',
      items: [{ id: 14, productName: 'Pleated Wool-Blend Trousers', size: 'M', color: 'Espresso', quantity: 1, unitPrice: 96.0 }],
    },
  ];

  const promotions = [
    {
      id: 1,
      code: 'WELCOME15',
      name: 'First wardrobe order 15% off',
      percentOff: 15,
      minOrder: 60,
      startsOn: '2026-07-01',
      endsOn: '2026-10-31',
      active: true,
    },
    {
      id: 2,
      code: 'FREESHIP',
      name: 'Free delivery from $60',
      percentOff: 0,
      minOrder: 60,
      startsOn: '2026-07-01',
      endsOn: '2026-12-31',
      active: true,
    },
  ];

  const returns = [
    {
      id: 1,
      orderId: 10424,
      customerEmail: 'sokha@clothesshop.com',
      reason: 'Need size 8Y exchange for Kids Soft Fleece Crewneck',
      status: 'REQUESTED',
      createdAt: '2026-07-23T06:00:00Z',
    },
  ];

  const settings = {
    storeName: 'Clothes Shop',
    currency: 'USD',
    country: 'Cambodia',
    supportEmail: 'hello@clothesshop.com',
    promoBar: 'FREE SHIPPING ON ALL CLOTHES ORDERS $60+',
    shippingNote: 'Free delivery on orders $60+. Easy 30-day size exchanges.',
  };

  return {
    users,
    categories,
    products,
    carts: new Map(),
    orders,
    promotions,
    returns,
    settings,
    nextUserId: 6,
    nextCatId: 7,
    nextProductId: 13,
    nextVariantId: 1300,
    nextCartId: 1,
    nextCartItemId: 1,
    nextOrderId: 10429,
    nextOrderItemId: 50,
    nextPromoId: 3,
    nextReturnId: 2,
  };
}

const store = createStore();

function slugify(str) {
  return String(str || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'item';
}

function makeToken(user) {
  const payload = {
    uid: user.id,
    email: user.email,
    role: user.role,
    name: user.fullName,
    exp: Date.now() + 86400000,
  };
  return 'cs.' + Buffer.from(JSON.stringify(payload)).toString('base64url');
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function setSessionCookie(res, token) {
  const isHttps = Boolean(process.env.APP_URL && process.env.APP_URL.startsWith('https://')) || process.env.NODE_ENV === 'production';
  res.cookie('cs_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    maxAge: 86400000,
    path: '/',
  });
}

function resolveBaseUrl(req) {
  if (process.env.APP_URL && process.env.APP_URL.trim()) {
    return process.env.APP_URL.trim().replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

function readUserFromReq(req) {
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const cookies = parseCookies(req.headers.cookie);
  const token = bearer || cookies.cs_session || '';
  if (!token) return null;
  try {
    const raw = token.startsWith('cs.') ? token.slice(3) : token.split('.')[1] || '';
    const decoded = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (decoded.uid) {
      return store.users.find((u) => u.id === Number(decoded.uid)) || null;
    }
    if (decoded.sub || decoded.email) {
      const email = String(decoded.sub || decoded.email).toLowerCase();
      return store.users.find((u) => u.email.toLowerCase() === email) || null;
    }
  } catch {
    return null;
  }
  return null;
}

function requireUser(req, res) {
  const user = readUserFromReq(req);
  if (!user) {
    res.status(401).json({ message: 'Please sign in to continue.' });
    return null;
  }
  if (!user.enabled) {
    res.status(403).json({ message: 'Account disabled.' });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== 'ROLE_ADMIN') {
    res.status(403).json({ message: 'Admin privileges required.' });
    return null;
  }
  return user;
}

function buildCartResponse(userId) {
  const cart = store.carts.get(userId) || { id: userId, items: [] };
  const items = [];
  for (const ci of cart.items) {
    for (const prod of store.products) {
      const variant = prod.variants.find((v) => v.id === ci.variantId);
      if (variant) {
        items.push({
          id: ci.id,
          variantId: variant.id,
          productId: prod.id,
          productName: prod.name,
          productSlug: prod.slug,
          imageUrl: prod.imageUrl,
          size: variant.size,
          color: variant.color,
          unitPrice: prod.price,
          quantity: ci.quantity,
          lineTotal: Number((prod.price * ci.quantity).toFixed(2)),
        });
        break;
      }
    }
  }
  const totalAmount = Number(items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  return { id: cart.id, items, totalAmount };
}

// ---------------------------------------------------------------------------
// Express App
// ---------------------------------------------------------------------------
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Optional proxy to live Spring Boot backend when SPRING_BOOT_URL is set
if (SPRING_BOOT_URL) {
  app.use('/api', async (req, res) => {
    try {
      const targetUrl = `${SPRING_BOOT_URL}${req.originalUrl}`;
      const headers = { 'content-type': 'application/json' };
      if (req.headers.authorization) headers.authorization = req.headers.authorization;
      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
      });
      const text = await upstream.text();
      res.status(upstream.status);
      if (text) {
        try {
          res.json(JSON.parse(text));
        } catch {
          res.send(text);
        }
      } else {
        res.end();
      }
    } catch (err) {
      res.status(502).json({ message: 'Unable to reach Spring Boot API: ' + err.message });
    }
  });
}

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'clothes-shop-api', mode: SPRING_BOOT_URL ? 'proxy' : 'embedded' });
});

function buildAuthPayload(user) {
  const token = makeToken(user);
  return {
    token,
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    authProvider: user.authProvider || 'local',
  };
}

// Auth
app.post('/api/auth/login', (req, res) => {
  const identifier = String(req.body?.email || req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const user = store.users.find(
    (u) =>
      ((u.username && u.username.toLowerCase() === identifier) ||
        u.email.toLowerCase() === identifier) &&
      u.password === password
  );
  if (!user) {
    return res.status(401).json({ message: 'Invalid username/email or password' });
  }
  if (!user.enabled) {
    return res.status(403).json({ message: 'Account disabled' });
  }
  const payload = buildAuthPayload(user);
  setSessionCookie(res, payload.token);
  return res.json(payload);
});

app.post('/api/auth/register', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const fullName = String(req.body?.fullName || '').trim();
  if (!email || !password || !fullName) {
    return res.status(400).json({ message: 'Email, full name, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }
  if (store.users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(400).json({ message: 'Email already registered' });
  }
  const user = {
    id: store.nextUserId++,
    email,
    password,
    fullName,
    role: 'ROLE_USER',
    authProvider: 'local',
    enabled: true,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  const payload = buildAuthPayload(user);
  setSessionCookie(res, payload.token);
  return res.json(payload);
});

app.get('/api/auth/me', (req, res) => {
  const user = readUserFromReq(req);
  if (!user || !user.enabled) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  return res.json(buildAuthPayload(user));
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('cs_session', { path: '/' });
  return res.status(204).end();
});

app.get('/api/auth/google/url', (req, res) => {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    return res.status(400).json({
      message: 'Google OAuth2 is not configured yet. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment settings.',
    });
  }
  const redirectUri = `${resolveBaseUrl(req)}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
  });
  return res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

async function handleGoogleCallback(req, res) {
  const escapeHtml = (str) =>
    String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  try {
    const errParam = String(req.query.error || '').trim();
    if (errParam) {
      throw new Error('Google sign-in was cancelled.');
    }
    const code = String(req.query.code || '').trim();
    if (!code) {
      throw new Error('Missing Google authorization code.');
    }
    const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
    if (!clientId || !clientSecret) {
      throw new Error('Google OAuth2 credentials are missing on the server.');
    }
    const redirectUri = `${resolveBaseUrl(req)}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Google token exchange failed.');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();
    if (!userRes.ok || !profile.email) {
      throw new Error('Unable to read Google account profile.');
    }

    const email = String(profile.email).trim().toLowerCase();
    const fullName = String(profile.name || email.split('@')[0]).trim();
    let user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      user = {
        id: store.nextUserId++,
        email,
        password: null,
        fullName,
        role: 'ROLE_USER',
        authProvider: 'google',
        enabled: true,
        createdAt: new Date().toISOString(),
      };
      store.users.push(user);
    } else if (!user.enabled) {
      throw new Error('This account has been disabled.');
    } else if (user.role === 'ROLE_USER') {
      user.fullName = fullName;
      user.authProvider = 'google';
    }

    const payload = buildAuthPayload(user);
    setSessionCookie(res, payload.token);
    return res.send(`<!doctype html><html><body><script>
      if (window.opener) {
        window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', auth: ${JSON.stringify(payload)} }, '*');
        window.close();
      } else {
        window.location.href = '/';
      }
    </script><p>Authentication successful. This window will close automatically.</p></body></html>`);
  } catch (err) {
    const safeMsg = escapeHtml(err.message || 'Google sign-in failed');
    return res.status(400).send(`<!doctype html><html><body><script>
      if (window.opener) {
        window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: ${JSON.stringify(safeMsg)} }, '*');
        window.close();
      }
    </script><p>${safeMsg}</p></body></html>`);
  }
}

app.get(['/api/auth/google/callback', '/api/auth/google/callback/'], handleGoogleCallback);

// Public Catalog
app.get('/api/categories', (_req, res) => {
  res.json(store.categories);
});

app.get('/api/products/featured', (_req, res) => {
  res.json(store.products.filter((p) => p.active && p.featured));
});

app.get('/api/products', (req, res) => {
  const category = String(req.query.category || '').trim().toLowerCase();
  const gender = String(req.query.gender || '').trim().toUpperCase();
  const q = String(req.query.q || '').trim().toLowerCase();

  const result = store.products.filter((p) => {
    if (!p.active) return false;
    if (category && category !== 'all' && p.categorySlug.toLowerCase() !== category) return false;
    if (gender && gender !== 'ALL') {
      const matchesExact = p.gender === gender;
      const matchesUnisex = (gender === 'MEN' || gender === 'WOMEN') && p.gender === 'UNISEX';
      if (!matchesExact && !matchesUnisex) return false;
    }
    if (q) {
      const hay = `${p.name} ${p.description} ${p.categoryName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  res.json(result);
});

app.get('/api/products/:idOrSlug', (req, res) => {
  const key = req.params.idOrSlug;
  const found = /^\d+$/.test(key)
    ? store.products.find((p) => p.id === Number(key))
    : store.products.find((p) => p.slug === key);
  if (!found) return res.status(404).json({ message: 'Product not found' });
  return res.json(found);
});

// Cart
app.get('/api/cart', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  res.json(buildCartResponse(user.id));
});

app.post('/api/cart/items', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const variantId = Number(req.body?.variantId);
  const quantity = Math.max(1, Number(req.body?.quantity || 1));

  let matchedVariant = null;
  for (const prod of store.products) {
    const v = prod.variants.find((item) => item.id === variantId);
    if (v) {
      matchedVariant = v;
      break;
    }
  }
  if (!matchedVariant) return res.status(400).json({ message: 'Variant not found' });
  if (matchedVariant.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

  let cart = store.carts.get(user.id);
  if (!cart) {
    cart = { id: store.nextCartId++, items: [] };
    store.carts.set(user.id, cart);
  }
  const existing = cart.items.find((ci) => ci.variantId === variantId);
  if (existing) {
    if (matchedVariant.stock < existing.quantity + quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    existing.quantity += quantity;
  } else {
    cart.items.push({ id: store.nextCartItemId++, variantId, quantity });
  }
  res.json(buildCartResponse(user.id));
});

app.patch('/api/cart/items/:itemId', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const itemId = Number(req.params.itemId);
  const quantity = Math.max(1, Number(req.body?.quantity || 1));
  const cart = store.carts.get(user.id);
  const ci = cart?.items.find((i) => i.id === itemId);
  if (!ci) return res.status(404).json({ message: 'Cart item not found' });
  ci.quantity = quantity;
  res.json(buildCartResponse(user.id));
});

app.delete('/api/cart/items/:itemId', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const itemId = Number(req.params.itemId);
  const cart = store.carts.get(user.id);
  if (cart) {
    cart.items = cart.items.filter((i) => i.id !== itemId);
  }
  res.json(buildCartResponse(user.id));
});

// Orders (Customer)
app.post('/api/orders', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const cartResp = buildCartResponse(user.id);
  if (!cartResp.items.length) {
    return res.status(400).json({ message: 'Your shopping bag is empty.' });
  }

  for (const item of cartResp.items) {
    for (const prod of store.products) {
      const v = prod.variants.find((vr) => vr.id === item.variantId);
      if (v) {
        if (v.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${prod.name}` });
        }
        v.stock -= item.quantity;
      }
    }
  }

  const rawMethod = String(req.body?.paymentMethod || 'cod').trim().toLowerCase();
  const paymentMethod = ['cod', 'bank_transfer', 'card', 'standard'].includes(rawMethod) ? rawMethod : 'cod';

  const order = {
    id: store.nextOrderId++,
    userId: user.id,
    customerEmail: user.email,
    shippingName: String(req.body?.shippingName || user.fullName).trim(),
    shippingAddress: String(req.body?.shippingAddress || '').trim(),
    shippingCity: String(req.body?.shippingCity || 'Phnom Penh').trim(),
    shippingPostalCode: String(req.body?.shippingPostalCode || '120000').trim(),
    shippingCountry: String(req.body?.shippingCountry || 'Cambodia').trim(),
    status: paymentMethod === 'card' ? 'PAID' : 'PENDING',
    paymentMethod,
    totalAmount: cartResp.totalAmount,
    createdAt: new Date().toISOString(),
    items: cartResp.items.map((item) => ({
      id: store.nextOrderItemId++,
      productName: item.productName,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };

  store.orders.unshift(order);
  const cart = store.carts.get(user.id);
  if (cart) cart.items = [];
  res.json(order);
});

app.get('/api/orders/me', (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const myOrders = store.orders.filter((o) => o.userId === user.id || o.customerEmail === user.email);
  res.json(myOrders);
});

// ---------------------------------------------------------------------------
// Admin APIs
// ---------------------------------------------------------------------------
app.get('/api/admin/products', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.products);
});

app.get('/api/admin/products/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const prod = store.products.find((p) => p.id === Number(req.params.id));
  if (!prod) return res.status(404).json({ message: 'Product not found' });
  res.json(prod);
});

app.post('/api/admin/products', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const body = req.body || {};
  const category = store.categories.find((c) => c.id === Number(body.categoryId)) || store.categories[0];
  const baseSlug = slugify(body.slug || body.name);
  let slug = baseSlug;
  let n = 1;
  while (store.products.some((p) => p.slug === slug)) slug = `${baseSlug}-${n++}`;

  const product = {
    id: store.nextProductId++,
    name: String(body.name || 'Untitled Garment').trim(),
    slug,
    description: String(body.description || '').trim(),
    price: Number(body.price || 0),
    imageUrl: String(body.imageUrl || '/images/prod-cotton-tee.jpg').trim(),
    gender: String(body.gender || 'UNISEX').toUpperCase(),
    categoryId: category.id,
    categoryName: category.name,
    categorySlug: category.slug,
    featured: Boolean(body.featured),
    active: body.active === undefined ? true : Boolean(body.active),
    variants: Array.isArray(body.variants) && body.variants.length
      ? body.variants.map((v) => ({
          id: store.nextVariantId++,
          size: String(v.size || 'M').trim(),
          color: String(v.color || 'Black').trim(),
          stock: Math.max(0, Number(v.stock ?? 10)),
        }))
      : [{ id: store.nextVariantId++, size: 'M', color: 'Default', stock: 15 }],
  };
  store.products.unshift(product);
  res.json(product);
});

app.put('/api/admin/products/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const prod = store.products.find((p) => p.id === Number(req.params.id));
  if (!prod) return res.status(404).json({ message: 'Product not found' });
  const body = req.body || {};
  const category = store.categories.find((c) => c.id === Number(body.categoryId)) || store.categories[0];
  prod.name = String(body.name || prod.name).trim();
  if (body.slug) prod.slug = slugify(body.slug);
  prod.description = String(body.description ?? prod.description);
  prod.price = Number(body.price ?? prod.price);
  prod.imageUrl = String(body.imageUrl || prod.imageUrl);
  prod.gender = String(body.gender || prod.gender).toUpperCase();
  prod.categoryId = category.id;
  prod.categoryName = category.name;
  prod.categorySlug = category.slug;
  prod.featured = Boolean(body.featured);
  prod.active = body.active === undefined ? prod.active : Boolean(body.active);
  if (Array.isArray(body.variants)) {
    prod.variants = body.variants.map((v) => ({
      id: v.id ? Number(v.id) : store.nextVariantId++,
      size: String(v.size || 'M').trim(),
      color: String(v.color || 'Default').trim(),
      stock: Math.max(0, Number(v.stock ?? 0)),
    }));
  }
  res.json(prod);
});

app.delete('/api/admin/products/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const idx = store.products.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });
  store.products.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/admin/categories', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.categories);
});

app.post('/api/admin/categories', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Category name required' });
  const cat = {
    id: store.nextCatId++,
    name,
    slug: slugify(req.body?.slug || name),
    description: String(req.body?.description || ''),
  };
  store.categories.push(cat);
  res.json(cat);
});

app.delete('/api/admin/categories/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const idx = store.categories.findIndex((c) => c.id === Number(req.params.id));
  if (idx !== -1) store.categories.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/admin/orders', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.orders);
});

app.post('/api/admin/orders', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const body = req.body || {};
  const reqItems = Array.isArray(body.items) ? body.items : [];
  if (!reqItems.length) return res.status(400).json({ message: 'Select at least one garment item.' });

  const orderItems = [];
  let totalAmount = 0;
  for (const ri of reqItems) {
    let matchedProd = null;
    let matchedVar = null;
    for (const prod of store.products) {
      const v = prod.variants.find((vr) => vr.id === Number(ri.variantId));
      if (v) {
        matchedProd = prod;
        matchedVar = v;
        break;
      }
    }
    if (!matchedProd || !matchedVar) {
      return res.status(400).json({ message: 'Variant not found' });
    }
    const qty = Math.max(1, Number(ri.quantity || 1));
    matchedVar.stock = Math.max(0, matchedVar.stock - qty);
    totalAmount += matchedProd.price * qty;
    orderItems.push({
      id: store.nextOrderItemId++,
      productName: matchedProd.name,
      size: matchedVar.size,
      color: matchedVar.color,
      quantity: qty,
      unitPrice: matchedProd.price,
    });
  }

  const order = {
    id: store.nextOrderId++,
    userId: 2,
    customerEmail: String(body.customerEmail || 'sokha@clothesshop.com').trim(),
    shippingName: String(body.shippingName || 'Walk-in Customer').trim(),
    shippingAddress: String(body.shippingAddress || 'Phnom Penh Boutique').trim(),
    shippingCity: String(body.shippingCity || 'Phnom Penh').trim(),
    shippingPostalCode: String(body.shippingPostalCode || '120000').trim(),
    shippingCountry: String(body.shippingCountry || 'Cambodia').trim(),
    status: String(body.status || 'PAID').toUpperCase(),
    paymentMethod: 'cod',
    totalAmount: Number(totalAmount.toFixed(2)),
    createdAt: new Date().toISOString(),
    items: orderItems,
  };
  store.orders.unshift(order);
  res.json(order);
});

app.patch('/api/admin/orders/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const order = store.orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const nextStatus = String(req.body?.status || '').toUpperCase();
  if (!['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(nextStatus)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  order.status = nextStatus;
  res.json(order);
});

app.get('/api/admin/customers', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const list = store.users
    .filter((u) => u.role === 'ROLE_USER')
    .map(({ id, email, fullName, enabled, createdAt }) => ({ id, email, fullName, enabled, createdAt }));
  res.json(list);
});

app.patch('/api/admin/customers/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const user = store.users.find((u) => u.id === Number(req.params.id) && u.role === 'ROLE_USER');
  if (!user) return res.status(404).json({ message: 'Customer not found' });
  if (req.body?.enabled !== undefined) user.enabled = Boolean(req.body.enabled);
  res.json({ id: user.id, email: user.email, fullName: user.fullName, enabled: user.enabled, createdAt: user.createdAt });
});

app.get('/api/admin/staff', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const list = store.users
    .filter((u) => u.role === 'ROLE_ADMIN')
    .map(({ id, email, fullName, title, enabled, createdAt }) => ({
      id,
      email,
      fullName,
      title: title || 'Admin',
      enabled,
      createdAt,
    }));
  res.json(list);
});

app.post('/api/admin/staff', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const fullName = String(req.body?.fullName || '').trim();
  const title = String(req.body?.title || 'Store Staff').trim();
  if (!email || !password || !fullName) {
    return res.status(400).json({ message: 'Full name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (store.users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const staffUser = {
    id: store.nextUserId++,
    email,
    password,
    fullName,
    role: 'ROLE_ADMIN',
    title,
    enabled: true,
    createdAt: new Date().toISOString(),
  };
  store.users.push(staffUser);
  res.json({
    id: staffUser.id,
    email: staffUser.email,
    fullName: staffUser.fullName,
    title: staffUser.title,
    enabled: staffUser.enabled,
    createdAt: staffUser.createdAt,
  });
});

app.patch('/api/admin/staff/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const user = store.users.find((u) => u.id === Number(req.params.id) && u.role === 'ROLE_ADMIN');
  if (!user) return res.status(404).json({ message: 'Staff account not found' });
  if (req.body?.title && String(req.body.title).trim()) {
    user.title = String(req.body.title).trim();
  }
  if (req.body?.enabled !== undefined) {
    const nextEnabled = Boolean(req.body.enabled);
    const enabledCount = store.users.filter((u) => u.role === 'ROLE_ADMIN' && u.enabled).length;
    if (!nextEnabled && enabledCount <= 1 && user.enabled) {
      return res.status(400).json({ message: 'Cannot disable the last active admin' });
    }
    user.enabled = nextEnabled;
  }
  res.json({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    title: user.title || 'Admin',
    enabled: user.enabled,
    createdAt: user.createdAt,
  });
});

app.get('/api/admin/inventory', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const rows = [];
  for (const p of store.products) {
    for (const v of p.variants) {
      rows.push({
        variantId: v.id,
        productId: p.id,
        productName: p.name,
        slug: p.slug,
        category: p.categoryName,
        size: v.size,
        color: v.color,
        stock: v.stock,
        lowStock: v.stock <= 8,
      });
    }
  }
  res.json(rows);
});

app.patch('/api/admin/inventory/:variantId', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const vid = Number(req.params.variantId);
  const stock = Math.max(0, Number(req.body?.stock ?? 0));
  for (const p of store.products) {
    const v = p.variants.find((vr) => vr.id === vid);
    if (v) {
      v.stock = stock;
      return res.json({
        variantId: v.id,
        productId: p.id,
        productName: p.name,
        slug: p.slug,
        category: p.categoryName,
        size: v.size,
        color: v.color,
        stock: v.stock,
        lowStock: v.stock <= 8,
      });
    }
  }
  return res.status(404).json({ message: 'Variant not found' });
});

app.get('/api/admin/promotions', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.promotions);
});

app.post('/api/admin/promotions', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const b = req.body || {};
  const promo = {
    id: store.nextPromoId++,
    code: String(b.code || 'SALE').trim().toUpperCase(),
    name: String(b.name || 'Seasonal Promo').trim(),
    percentOff: Number(b.percentOff || 10),
    minOrder: Number(b.minOrder || 0),
    startsOn: b.startsOn || null,
    endsOn: b.endsOn || null,
    active: b.active !== false,
  };
  store.promotions.push(promo);
  res.json(promo);
});

app.delete('/api/admin/promotions/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  store.promotions = store.promotions.filter((p) => p.id !== Number(req.params.id));
  res.status(204).end();
});

app.get('/api/admin/returns', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.returns);
});

app.patch('/api/admin/returns/:id', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const item = store.returns.find((r) => r.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Return not found' });
  item.status = String(req.body?.status || item.status).toUpperCase();
  res.json(item);
});

app.get('/api/admin/settings', (req, res) => {
  if (!requireAdmin(req, res)) return;
  res.json(store.settings);
});

app.put('/api/admin/settings', (req, res) => {
  if (!requireAdmin(req, res)) return;
  Object.assign(store.settings, req.body || {});
  res.json(store.settings);
});

app.get('/api/admin/analytics', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const ordersByStatus = { PENDING: 0, PAID: 0, SHIPPED: 0, DELIVERED: 0, CANCELLED: 0 };
  let revenue = 0;
  for (const o of store.orders) {
    ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
    if (o.status !== 'CANCELLED') revenue += o.totalAmount;
  }
  let lowStock = 0;
  for (const p of store.products) {
    for (const v of p.variants) {
      if (v.stock <= 8) lowStock++;
    }
  }
  res.json({
    products: store.products.length,
    categories: store.categories.length,
    orders: store.orders.length,
    customers: store.users.filter((u) => u.role === 'ROLE_USER').length,
    staff: store.users.filter((u) => u.role === 'ROLE_ADMIN').length,
    revenue: Number(revenue.toFixed(2)),
    lowStock,
    pendingReturns: store.returns.filter((r) => r.status === 'REQUESTED').length,
    activePromos: store.promotions.filter((p) => p.active).length,
    ordersByStatus,
  });
});

// Global JSON error handler so Express never leaks raw HTML 500 pages on API requests
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  if (res.headersSent) return next(err);
  if (req.path.startsWith('/api')) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
  return res.status(err.status || 500).send(err.message || 'Server error');
});

// ---------------------------------------------------------------------------
// Static & Vite Middleware Setup
// ---------------------------------------------------------------------------
async function start() {
  app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
  app.use(express.static(path.join(__dirname, 'public')));

  const distDir = path.join(__dirname, 'dist');
  const hasDist = fs.existsSync(path.join(distDir, 'index.html'));

  if (IS_PROD && hasDist) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    try {
      const { createServer } = await import('vite');
      const vite = await createServer({
        server: { middlewareMode: true, hmr: false },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (viteErr) {
      if (hasDist) {
        app.use(express.static(distDir));
        app.get('*', (_req, res) => {
          res.sendFile(path.join(distDir, 'index.html'));
        });
      } else {
        throw viteErr;
      }
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Clothes Shop running on http://0.0.0.0:${PORT}`);
  });
}

start();
