export interface ServerToClientEvents {
  'order:new':       (data: OrderSocketData) => void;
  'order:updated':   (data: OrderSocketData) => void;
  'order:status':    (data: { orderId: number; tableId: number; status: string }) => void;
  'item:ready':      (data: { orderId: number; itemId: number; tableId: number }) => void;
  'order:cancelled': (data: { orderId: number; tableId: number; reason: string }) => void;
  'order:refused':   (data: { orderId: number; tableId: number; reason: string }) => void;
  'table:call':      (data: { tableId: number; tableNumber: number }) => void;
  'bill:request':    (data: { tableId: number; orderId: number }) => void;
}

export interface ClientToServerEvents {
  'join:room':       (room: string) => void;
  'join:table':      (tableId: string) => void;
  'order:new':       (data: OrderSocketData) => void;
  'order:updated':   (data: OrderSocketData) => void;
  'order:status':    (data: { orderId: number; tableId: number; status: string }) => void;
  'item:ready':      (data: { orderId: number; itemId: number; tableId: number }) => void;
  'order:cancelled': (data: { orderId: number; tableId: number; reason: string }) => void;
  'order:refused':   (data: { orderId: number; tableId: number; reason: string }) => void;
  'table:call':      (data: { tableId: number; tableNumber: number }) => void;
  'bill:request':    (data: { tableId: number; orderId: number }) => void;
}

export interface OrderSocketData {
  orderId: number;
  orderNo: string;
  tableId: number;
  tableNumber: number;
  items: Array<{
    productName: string;
    quantity: number;
    note?: string;
  }>;
  total: number;
}
