export interface PortionOption {
  id: number | string;
  label: string;
  price: number;
  is_default?: boolean;
}

export interface AddOnOption {
  id: number | string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: number | string;
  category_name: string;
  name: string;
  description: string;
  base_price: number;
  is_veg: boolean;
  is_available: boolean;
  image_url: string;
  portions: PortionOption[];
  addons: AddOnOption[];
}

export interface CartItem {
  key: string;
  item: MenuItem;
  portionLabel: string;
  spice: "Mild" | "Medium" | "Hot";
  addons: string[];
  notes: string;
  unitPrice: number;
  quantity: number;
}

export type StaffRole = "OWNER" | "MANAGER" | "KITCHEN";

export interface StaffOrder {
  id: string;
  orderNumber: string;
  type: "DELIVERY" | "TAKEAWAY";
  status: "SCHEDULED" | "PLACED" | "ACCEPTED" | "READY" | "OUT_FOR_DELIVERY" | "COMPLETED" | "REJECTED";
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: { name: string; qty: number; notes?: string; price: number }[];
  total: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  paid: boolean;
  paymentMethod: string;
  timerMin: number;
  pickupCode?: string;
  scheduledFor?: string;
  riderName?: string;
  deliveryState?: "SEARCHING" | "ASSIGNED" | "NO_RIDER_ALERT" | "DELIVERED";
}
