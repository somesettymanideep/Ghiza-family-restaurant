import type { MenuItem, StaffOrder } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export const MOCK_MENU: MenuItem[] = [
  {
    id: 1,
    category_name: "Mandi",
    name: "Chicken Mandi",
    description: "Smoky Arabian-spiced roasted chicken over fragrant saffron basmati rice with fried onions, raisins & cashews.",
    base_price: 280,
    is_veg: false,
    is_available: true,
    image_url: "/assets/dishes/chicken-mandi.png",
    portions: [
      { id: "1p", label: "1 person", price: 280, is_default: true },
      { id: "2p", label: "2 persons", price: 520 },
      { id: "4p", label: "4 persons (Family)", price: 980 },
    ],
    addons: [
      { id: "rice", label: "Extra mandi rice", price: 80 },
      { id: "raita", label: "Onion raita", price: 30 },
      { id: "salan", label: "Mirchi ka salan", price: 40 },
    ],
  },
  {
    id: 2,
    category_name: "Mandi",
    name: "Mutton Mandi",
    description: "Slow-cooked tender mutton shank on aromatic long-grain mandi rice with toasted almonds & tomato chutney.",
    base_price: 390,
    is_veg: false,
    is_available: true,
    image_url: "/assets/dishes/mutton-mandi.png",
    portions: [
      { id: "1p", label: "1 person", price: 390, is_default: true },
      { id: "2p", label: "2 persons", price: 740 },
      { id: "4p", label: "4 persons (Family)", price: 1420 },
    ],
    addons: [
      { id: "rice", label: "Extra mandi rice", price: 80 },
      { id: "raita", label: "Onion raita", price: 30 },
    ],
  },
  {
    id: 3,
    category_name: "Mandi",
    name: "Al Faham Mandi",
    description: "Charcoal-grilled Arabian chicken served on spiced basmati mandi rice.",
    base_price: 330,
    is_veg: false,
    is_available: false,
    image_url: "/assets/dishes/chicken-mandi.png",
    portions: [{ id: "1p", label: "1 person", price: 330 }],
    addons: [],
  },
  {
    id: 4,
    category_name: "Biryani",
    name: "Dum Biryani",
    description: "Authentic Hyderabadi kachchi chicken dum biryani layered with saffron, mint & fried onions.",
    base_price: 260,
    is_veg: false,
    is_available: true,
    image_url: "/assets/dishes/dum-biryani.png",
    portions: [
      { id: "s", label: "Single", price: 260, is_default: true },
      { id: "f", label: "Full (Serves 2)", price: 420 },
      { id: "fam", label: "Family Pack", price: 790 },
    ],
    addons: [{ id: "raita", label: "Onion raita", price: 30 }, { id: "salan", label: "Mirchi ka salan", price: 40 }],
  },
  {
    id: 5,
    category_name: "Starters",
    name: "Chicken 65",
    description: "Crispy Andhra-style tossed chicken tempered with curry leaves, garlic and green chillies.",
    base_price: 240,
    is_veg: false,
    is_available: true,
    image_url: "/assets/dishes/chicken-65.png",
    portions: [{ id: "reg", label: "Regular (10 pcs)", price: 240, is_default: true }, { id: "lg", label: "Large (18 pcs)", price: 410 }],
    addons: [{ id: "mayo", label: "Garlic mayo", price: 25 }],
  },
  {
    id: 6,
    category_name: "Breads",
    name: "Butter Naan",
    description: "Soft blistered clay-oven flatbread brushed generously with melted butter and fresh coriander.",
    base_price: 55,
    is_veg: true,
    is_available: true,
    image_url: "/assets/dishes/butter-naan.png",
    portions: [{ id: "1", label: "1 piece", price: 55, is_default: true }, { id: "2", label: "2 pieces", price: 100 }],
    addons: [{ id: "garlic", label: "Garlic topping", price: 15 }],
  },
  {
    id: 7,
    category_name: "Drinks",
    name: "Mint Lime",
    description: "Chilled crushed fresh mint and kagzi lime cooler alongside smoky Mandi.",
    base_price: 70,
    is_veg: true,
    is_available: true,
    image_url: "/assets/dishes/mint-lime.png",
    portions: [{ id: "reg", label: "350 ml glass", price: 70, is_default: true }],
    addons: [{ id: "soda", label: "Sparkling soda", price: 20 }],
  },
];

export const MOCK_ORDERS: StaffOrder[] = [
  {
    id: "1",
    orderNumber: "GHZ-4821",
    type: "DELIVERY",
    status: "PLACED",
    customerName: "Karthik Reddy",
    customerPhone: "+91 98481 44520",
    deliveryAddress: "Flat 302, Sri Sai Residency, Patamata Lanka, Vijayawada",
    items: [
      { name: "Chicken Mandi (2 persons)", qty: 1, notes: "Medium spice, extra garlic mayo", price: 520 },
      { name: "Chicken 65", qty: 1, notes: "Less oil", price: 240 },
      { name: "Mint Lime", qty: 2, price: 140 },
    ],
    subtotal: 900,
    deliveryFee: 40,
    tax: 45,
    total: 912,
    paid: true,
    paymentMethod: "UPI",
    timerMin: 2,
    riderName: "Ramesh Naik",
    deliveryState: "ASSIGNED",
  },
  {
    id: "2",
    orderNumber: "GHZ-4820",
    type: "TAKEAWAY",
    status: "ACCEPTED",
    customerName: "Priya Chowdary",
    customerPhone: "+91 99490 33112",
    deliveryAddress: "Counter Pickup (MG Road)",
    items: [
      { name: "Mutton Mandi (1 person)", qty: 1, notes: "Hot spice", price: 390 },
      { name: "Butter Naan", qty: 2, price: 100 },
    ],
    subtotal: 490,
    deliveryFee: 0,
    tax: 25,
    total: 515,
    paid: true,
    paymentMethod: "Card",
    timerMin: 14,
    pickupCode: "4927",
  },
  {
    id: "3",
    orderNumber: "GHZ-4819",
    type: "DELIVERY",
    status: "READY",
    customerName: "Arjun Varma",
    customerPhone: "+91 97011 88904",
    deliveryAddress: "Plot 14, Gayatri Nagar, Vijayawada",
    items: [{ name: "Dum Biryani (Full)", qty: 2, notes: "No onions in raita", price: 840 }],
    subtotal: 840,
    deliveryFee: 40,
    tax: 42,
    total: 922,
    paid: true,
    paymentMethod: "UPI",
    timerMin: 26,
    scheduledFor: "8:30 PM, Sat 27 Dec",
    deliveryState: "NO_RIDER_ALERT",
  },
];

export async function fetchMenu(): Promise<MenuItem[]> {
  try {
    const res = await fetch(`${API_BASE}/menu/items/`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return Array.isArray(data) && data.length ? data : MOCK_MENU;
  } catch {
    return MOCK_MENU;
  }
}

export function playOrderAlertBeep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Browser autoplay policy may block before user gesture
  }
}
