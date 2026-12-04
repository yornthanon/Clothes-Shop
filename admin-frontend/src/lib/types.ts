export type AuthResponse = {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export type Variant = {
  id?: number;
  size: string;
  color: string;
  stock: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  gender: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  featured: boolean;
  active: boolean;
  variants: Variant[];
};

export type Order = {
  id: number;
  status: string;
  totalAmount: number;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  createdAt: string;
  customerEmail: string;
  items: {
    id: number;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
  }[];
};

export type Customer = {
  id: number;
  email: string;
  fullName: string;
  enabled: boolean;
  createdAt: string;
};

export type Staff = {
  id: number;
  email: string;
  fullName: string;
  title: string;
  enabled: boolean;
  createdAt: string;
};

export type InventoryItem = {
  variantId: number;
  productId: number;
  productName: string;
  slug: string;
  category: string;
  size: string;
  color: string;
  stock: number;
  lowStock: boolean;
};

export type Promotion = {
  id: number;
  code: string;
  name: string;
  percentOff: number;
  minOrder: number;
  startsOn: string | null;
  endsOn: string | null;
  active: boolean;
};

export type ContentBlock = {
  id: number;
  slot: string;
  title: string;
  body: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  active: boolean;
};

export type ReturnRequest = {
  id: number;
  orderId: number;
  customerEmail: string;
  reason: string;
  status: string;
  createdAt: string;
};

export type MediaItem = {
  imageUrl: string;
  productName: string;
  slug: string;
};

export type Analytics = {
  products: number;
  categories: number;
  orders: number;
  customers: number;
  staff: number;
  revenue: number;
  lowStock: number;
  pendingReturns: number;
  activePromos: number;
  ordersByStatus: Record<string, number>;
};

