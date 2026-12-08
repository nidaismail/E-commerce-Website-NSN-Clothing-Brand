export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: "customer" | "admin" | string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postal_code: string | null;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  product_count: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_override: string | number | null;
  stock_qty: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  variant_id: string | null;
  url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductSummary {
  id: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  base_price: string | number;
  compare_at_price: string | number | null;
  is_handmade: boolean;
  is_featured: boolean;
  is_active: boolean;
  primary_image: string | null;
  hover_image: string | null;
  available_colors: { name: string; hex: string }[];
  available_sizes: string[];
  total_stock: number;
  avg_rating: number;
  review_count: number;
  created_at: string;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  material: string | null;
  care_instructions: string | null;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface PaginatedProducts {
  items: ProductSummary[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface CartItem {
  id: string;
  variant_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  product_image: string | null;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  unit_price: string | number;
  quantity: number;
  line_total: string | number;
  stock_qty: number;
}

export interface Cart {
  id: string;
  session_token: string | null;
  items: CartItem[];
  item_count: number;
  subtotal: string | number;
  shipping_fee: string | number;
  free_shipping_threshold: string | number;
  total: string | number;
  currency: string;
}

export interface PromoPreview {
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: string | number;
  discount_amount: string | number;
  subtotal: string | number;
  shipping_fee: string | number;
  total: string | number;
}

export interface OrderItem {
  id: string;
  variant_id: string | null;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  product_image: string | null;
  sku: string;
  size: string;
  color_name: string;
  unit_price: string | number;
  quantity: number;
  line_total: string | number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  guest_email: string | null;
  status: "pending" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled" | string;
  payment_method: string;
  payment_status: string;
  currency: string;
  shipping_address: {
    recipient_name: string;
    phone: string;
    line1: string;
    line2?: string | null;
    city: string;
    state?: string | null;
    postal_code?: string | null;
    country?: string;
  };
  promo_code_text: string | null;
  subtotal: string | number;
  discount_amount: string | number;
  shipping_fee: string | number;
  total: string | number;
  tracking_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface Review {
  id: string;
  user_id: string;
  user_name: string;
  product_id: string;
  rating: number;
  title: string | null;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  created_at: string;
  product: ProductSummary;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percent" | "fixed" | string;
  discount_value: string | number;
  min_order_amount: string | number;
  max_discount_amount: string | number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AdminStats {
  total_revenue: number;
  total_orders: number;
  pending_orders: number;
  total_customers: number;
  total_products: number;
  orders_by_status: Record<string, number>;
  low_stock_variants: {
    variant_id: string;
    product_id: string;
    product_name: string;
    sku: string;
    size: string;
    color_name: string;
    stock_qty: number;
  }[];
}
