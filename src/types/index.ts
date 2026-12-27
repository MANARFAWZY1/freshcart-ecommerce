export interface Metadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface ApiList<T> {
  results: number;
  metadata?: Metadata;
  data: T[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string | Category;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  ratingsAverage: number;
  ratingsQuantity: number;
  sold?: number;
  category: Category;
  brand: Brand;
  subcategory?: Subcategory[];
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: { _id: string; name: string };
  createdAt: string;
  updatedAt?: string;
}

export interface CartLine {
  _id: string;
  count: number;
  price: number;
  product: Product | string;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartLine[];
  totalCartPrice: number;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: Cart;
}

export interface WishlistResponse {
  status: string;
  count?: number;
  data: Product[] | string[];
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderLine {
  _id: string;
  count: number;
  price: number;
  product: Product | string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface Order {
  _id: string;
  id?: number;
  user: string | User;
  cartItems: OrderLine[];
  shippingAddress: ShippingAddress;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
}

export interface CheckoutSession {
  status: string;
  message?: string;
  session: { url: string; success_url: string; cancel_url: string; id?: string };
}
