export interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

export interface SizeOption {
  id?: string;
  label: string;
  sublabel?: string | null;
  price: number;
}

export interface Addon {
  id?: string;
  name: string;
  price: number;
}

export interface StopListEntry {
  id: string;
  pointId: string;
  point: Point;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl?: string | null;
  isActive: boolean;
  sizes: SizeOption[];
  addons: Addon[];
  stopLists?: StopListEntry[];
}

export interface Point {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  workingHoursFrom: string;
  workingHoursTo: string;
  deliveryRadiusKm: number;
  isActive: boolean;
}

export type OrderStatus = 'ACCEPTED' | 'PREPARING' | 'READY' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type FulfillmentMode = 'PICKUP' | 'DELIVERY';

export interface OrderLine {
  id: string;
  menuItemId: string;
  sizeLabel: string;
  addonsSnapshot: { name: string; price: number }[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  mode: FulfillmentMode;
  pointId?: string | null;
  point?: Point | null;
  deliveryAddress?: string | null;
  contactName: string;
  contactPhone: string;
  status: OrderStatus;
  paymentMethod: 'CARD' | 'APPLE_PAY' | 'CASH';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'NOT_REQUIRED';
  subtotal: number;
  deliveryFee: number;
  total: number;
  lines: OrderLine[];
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ACCEPTED: 'Прийнято',
  PREPARING: 'Готується',
  READY: 'Готово',
  IN_PROGRESS: 'В дорозі / чекає',
  COMPLETED: 'Виконано',
  CANCELLED: 'Скасовано',
};

export const ORDER_STATUS_ORDER: OrderStatus[] = [
  'ACCEPTED',
  'PREPARING',
  'READY',
  'IN_PROGRESS',
  'COMPLETED',
];
