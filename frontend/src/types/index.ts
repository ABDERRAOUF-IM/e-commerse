export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface ProductImage {
  id?: number;
  product_id?: number;
  image_url: string;
}

export interface Product {
  id: number;
  created_at?: string;
  updated_at?: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  images?: ProductImage[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product: Product;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  created_at: string;
  updated_at: string;
  user_id?: number;
  user?: User;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  order_items: OrderItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DashboardStats {
  total_sales: number;
  total_orders: number;
  total_products: number;
  total_users: number;
  recent_orders: Order[];
  low_stock_items: Product[];
}

export interface ShippingOption {
  id: number;
  key: string;
  name: string;
  price: number;
  description: string;
}
