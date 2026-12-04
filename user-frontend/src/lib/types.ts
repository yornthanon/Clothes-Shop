export type Gender = "MEN" | "WOMEN" | "KIDS" | "UNISEX";

export type Variant = {
  id: number;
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
  gender: Gender;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  featured: boolean;
  active: boolean;
  variants: Variant[];
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export type AuthResponse = {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: string;
};

export type CartItem = {
  id: number;
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  imageUrl: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Cart = {
  id: number | null;
  items: CartItem[];
  totalAmount: number;
};

export type Order = {
  id: number;
  status: string;
  paymentMethod?: string | null;
  totalAmount: number;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  createdAt: string;
  items: {
    id: number;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
  }[];
};
