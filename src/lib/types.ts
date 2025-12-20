
export type FoodType = 'veg' | 'non-veg';
export type TableStatus = 'Vacant' | 'Occupied' | 'Billed';
export type OrderStatus = 'open' | 'billed' | 'paid' | 'cancelled';

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  foodType: FoodType;
}

export interface Table {
  id: number;
  name: string;
  status: TableStatus;
  x_pos: number;
  y_pos: number;
  occupied_at: string | null;
  orderTotal?: number;
}

export interface Order {
  id: number;
  table_id: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  duration_seconds: number | null;
  discount: number | null;
  payment_method: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  price: number; // Price at the time of order
  name: string; // From joined menu_item
}

export interface OrderHistoryItem extends Order {
    tableName: string;
}
