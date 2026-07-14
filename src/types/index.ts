// ══════════════════════════════════════
// TchopiResto — Types globaux
// ══════════════════════════════════════

export interface User {
  id: number;
  name: string;
  username: string;
  role: Role;
  isActive: boolean;
}

export interface Role {
  id: number;
  name: string;
  label: string;
}

export interface TableInfo {
  id: number;
  number: number;
  label?: string;
  seats: number;
  qrToken: string;
  status: 'free' | 'occupied' | 'billing';
  posX?: number;
  posY?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  sortOrder: number;
  products?: Product[];
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  image?: string;
  tags?: string[];
  allergens?: string[];
  prepTime?: number;
  isAvailable: boolean;
  category: Category;
  options?: ProductOption[];
}

export interface ProductOption {
  id: number;
  name: string;
  choices: OptionChoice[];
  required: boolean;
}

export interface OptionChoice {
  label: string;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  note?: string;
  selectedOptions?: SelectedOption[];
}

export interface SelectedOption {
  name: string;
  choice: string;
  price: number;
}

export interface Order {
  id: number;
  orderNo: string;
  tableId: number;
  table: TableInfo;
  waiterId?: number;
  waiter?: User;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  product: Product;
  quantity: number;
  unitPrice: number;
  note?: string;
  status: ItemStatus;
  options?: SelectedOption[];
}

export type OrderStatus =
  | 'draft' | 'pending' | 'confirmed'
  | 'preparing' | 'ready' | 'served'
  | 'paid' | 'completed'
  | 'cancelled' | 'refused' | 'refunded';

export type ItemStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

export interface Payment {
  id: number;
  orderId: number;
  amount: number;
  method: string;
  status: 'paid' | 'refunded' | 'partial';
  cashierId: number;
  createdAt: string;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  orderId?: number;
  isRead: boolean;
  createdAt: string;
}
