// Main Prototype Controller — State, Routing, Flows & Interactive Gallery
window.state = {
  mode: 'customer', // 'customer' | 'staff' | 'gallery'
  phoneWidth: 390,
  viewState: 'normal', // 'normal' | 'loading' | 'empty' | 'error'
  customerScreen: 1,
  staffScreen: 15,
  activeFlow: null,
  flowStepIdx: 0,

  // Customer app state
  orderMode: 'delivery',
  activeCategory: 'Mandi',
  searchQuery: '',
  cart: [
    { key: 'chicken-mandi-2p', dishId: 'chicken-mandi', name: 'Chicken Mandi', isVeg: false, optionsText: '2 persons, Medium spice, Extra mandi rice', unitPrice: 520, qty: 1 },
    { key: 'chicken-65-reg', dishId: 'chicken-65', name: 'Chicken 65', isVeg: false, optionsText: 'Regular (10 pcs)', unitPrice: 240, qty: 1 },
    { key: 'mint-lime-reg', dishId: 'mint-lime', name: 'Mint Lime', isVeg: true, optionsText: '350 ml glass', unitPrice: 90, qty: 1 },
  ],
  sheetDishId: 'chicken-mandi',
  sheetPortion: '2p',
  sheetAddons: [],
  sheetSpice: 'Medium',
  sheetNotes: '',
  sheetQty: 1,
  otpStep: 1,
  otpPhone: '9848144520',
  otpDigits: ['', '', '', '', '', ''],
  otpError: false,
  couponCode: '',
  couponApplied: null,
  selectedAddressId: 'addr-1',
  showAddAddress: false,
  outOfRangeDemo: false,
  newAddrLabel: 'Home',
  whenMode: 'asap',
  schedDate: 'Sat 27 Dec',
  schedSlot: '8:30 PM',
  payMethod: 'UPI (GPay / PhonePe / Paytm)',
  payResultState: 'success',
  trackDelVariant: 'live',
  trackTakeVariant: 'ready',
  ordersTab: 'active',

  // Staff dashboard state
  staffOpen: true,
  staffAuthStep: 1,
  staffLoginErr: false,
  selectedOrderId: 'GHZ-4821',
  prepMin: 20,
  showRefundModal: false,
  delAssignState: 'assigned',
  schedView: 'day',
  schedFilter: 'Today',
  editDishId: null,
  reportTab: 'Delivery',
  settingsSec: 'Delivery',
  settingsDirty: false,
  staffRoleTab: 'users',
  showAddStaff: false,
};

window.PROTOTYPE_FLOWS = [
  {
    id: 1,
    name: '1. Delivery order',
    steps: [
      { label: 'Home & menu', mode: 'customer', screen: 1 },
      { label: 'Dish options', mode: 'customer', screen: 2 },
      { label: 'Cart', mode: 'customer', screen: 4 },
      { label: 'Login OTP', mode: 'customer', screen: 3 },
      { label: 'Checkout delivery', mode: 'customer', screen: 5 },
      { label: 'Payment result', mode: 'customer', screen: 7 },
      { label: 'Tracking', mode: 'customer', screen: 8 },
    ],
  },
  {
    id: 2,
    name: '2. Takeaway order',
    steps: [
      { label: 'Home & menu', mode: 'customer', screen: 1 },
      { label: 'Cart', mode: 'customer', screen: 4 },
      { label: 'Checkout takeaway', mode: 'customer', screen: 6 },
      { label: 'Payment result', mode: 'customer', screen: 7 },
      { label: 'Pickup code', mode: 'customer', screen: 9 },
    ],
  },
  {
    id: 3,
    name: '3. Scheduled order',
    steps: [
      { label: 'Checkout (pick slot)', mode: 'customer', screen: 5, prep: () => { state.whenMode = 'schedule'; state.orderMode = 'delivery'; } },
      { label: 'Payment result', mode: 'customer', screen: 7 },
      { label: 'Scheduled tracking', mode: 'customer', screen: 9, prep: () => { state.trackTakeVariant = 'scheduled'; } },
    ],
  },
  {
    id: 4,
    name: '4. Staff order handling',
    steps: [
      { label: 'New order alert', mode: 'staff', screen: 16 },
      { label: 'Live board', mode: 'staff', screen: 15 },
      { label: 'Kitchen display', mode: 'staff', screen: 20 },
      { label: 'Delivery assignment', mode: 'staff', screen: 18 },
      { label: 'Order detail', mode: 'staff', screen: 17 },
    ],
  },
  {
    id: 5,
    name: '5. Owner check',
    steps: [
      { label: 'Staff login', mode: 'staff', screen: 14, prep: () => { state.staffAuthStep = 1; } },
      { label: 'Overview', mode: 'staff', screen: 22 },
      { label: 'Reports', mode: 'staff', screen: 23 },
      { label: 'Settings', mode: 'staff', screen: 24 },
    ],
  },
];

window.calcBill = function (st, mode) {
  const itemTotal = st.cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const deliveryFee = mode === 'delivery' ? window.GHIZA_DATA.restaurant.deliveryFee : 0;
  const taxes = Math.round(itemTotal * window.GHIZA_DATA.restaurant.taxRate);
  const discount = st.couponApplied === 'GHIZA50' ? Math.min(50, itemTotal) : 0;
  const total = Math.max(0, itemTotal + deliveryFee + taxes - discount);
  return { itemTotal, deliveryFee, taxes, discount, total };
};

window.showToast = function (msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => el.classList.remove('show'), 2600);
};

window.setMode = function (m) { state.mode = m; render(); };
window.setViewState = function (vs) { state.viewState = vs; render(); };
window.setPhoneWidth = function (w) { state.phoneWidth = w; render(); };
window.goCustomer = function (id) { state.mode = 'customer'; state.customerScreen = Number(id); state.viewState = 'normal'; render(); };
window.goStaff = function (id) { state.mode = 'staff'; state.staffScreen = Number(id); state.viewState = 'normal'; render(); };

window.setOrderMode = function (m) { state.orderMode = m; render(); };
window.setCategory = function (c) { state.activeCategory = c; render(); };
window.setSearch = function (q) { state.searchQuery = q; render(); };

window.openDishSheet = function (dishId) {
  const d = window.GHIZA_DATA.dishes.find((x) => x.id === dishId);
  state.sheetDishId = dishId;
  state.sheetPortion = (d && d.portions && d.portions[1] ? d.portions[1].id : d.portions[0].id);
  state.sheetAddons = [];
  state.sheetSpice = 'Medium';
  state.sheetNotes = '';
  state.sheetQty = 1;
  goCustomer(2);
};
window.setSheetPortion = function (id) { state.sheetPortion = id; render(); };
window.toggleSheetAddon = function (id) {
  const idx = state.sheetAddons.indexOf(id);
  if (idx >= 0) state.sheetAddons.splice(idx, 1); else state.sheetAddons.push(id);
  render();
};
window.setSheetSpice = function (lv) { state.sheetSpice = lv; render(); };
window.setSheetQty = function (delta) { state.sheetQty = Math.max(1, state.sheetQty + delta); render(); };

window.quickAdd = function (dishId) {
  const d = window.GHIZA_DATA.dishes.find((x) => x.id === dishId);
  if (!d) return;
  const key = `${d.id}-quick`;
  const existing = state.cart.find((c) => c.key === key);
  if (existing) existing.qty += 1;
  else state.cart.push({ key, dishId: d.id, name: d.name, isVeg: d.isVeg, optionsText: d.portions[0].label, unitPrice: d.price, qty: 1 });
  showToast(`Added ${d.name} to cart`);
  render();
};

window.addSheetToCart = function () {
  const d = window.GHIZA_DATA.dishes.find((x) => x.id === state.sheetDishId) || window.GHIZA_DATA.dishes[0];
  const p = d.portions.find((x) => x.id === state.sheetPortion) || d.portions[0];
  const addons = (d.addons || []).filter((a) => state.sheetAddons.includes(a.id));
  const unitPrice = p.price + addons.reduce((s, a) => s + a.price, 0);
  const optionsText = [p.label, `${state.sheetSpice} spice`, ...addons.map((a) => a.label)].join(', ');
  state.cart.push({ key: `${d.id}-${Date.now()}`, dishId: d.id, name: d.name, isVeg: d.isVeg, optionsText, unitPrice, qty: state.sheetQty });
  showToast(`Added ${state.sheetQty}× ${d.name} to cart`);
  goCustomer(4);
};

window.updateCartQty = function (key, delta) {
  const idx = state.cart.findIndex((c) => c.key === key);
  if (idx < 0) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  render();
};
window.removeCartItem = function (key) {
  state.cart = state.cart.filter((c) => c.key !== key);
  render();
};
window.applyCoupon = function () {
  if (state.couponCode.trim().toUpperCase() === 'GHIZA50') {
    state.couponApplied = 'GHIZA50';
    showToast('Coupon GHIZA50 applied! Saved Rs 50');
  } else {
    state.couponApplied = null;
    showToast('Try code GHIZA50 for Rs 50 off');
  }
  render();
};

window.sendOtp = function () {
  state.otpStep = 2;
  state.otpError = false;
  state.otpDigits = ['', '', '', '', '', ''];
  showToast('Demo OTP sent: 123456');
  render();
};
window.setOtpDigit = function (idx, val) {
  state.otpDigits[idx] = val.replace(/\D/g, '').slice(0, 1);
  state.otpError = false;
};
window.verifyOtp = function () {
  const code = state.otpDigits.join('');
  if (code.length < 6 || code === '000000') {
    state.otpError = true;
    render();
    return;
  }
  showToast('Verified! Signed in as Karthik Reddy');
  goCustomer(5);
};

window.completePayment = function (mode, total) {
  state.orderMode = mode;
  state.payResultState = 'success';
  showToast(`Payment of Rs ${Math.round(total)} confirmed`);
  goCustomer(7);
};

window.advanceOrder = function (id, curStatus) {
  const order = window.GHIZA_DATA.staffOrders.find((o) => o.id === id);
  if (!order) return;
  const map = { new: 'preparing', preparing: 'ready', ready: 'out', out: 'completed' };
  if (map[curStatus]) {
    order.status = map[curStatus];
    showToast(`Order #${id} moved to ${order.status}`);
    render();
  }
};

window.startFlow = function (flowId) {
  if (!flowId) { state.activeFlow = null; render(); return; }
  const f = window.PROTOTYPE_FLOWS.find((x) => x.id === Number(flowId));
  if (!f) return;
  state.activeFlow = f.id;
  goFlowStep(0);
};
window.goFlowStep = function (idx) {
  const f = window.PROTOTYPE_FLOWS.find((x) => x.id === state.activeFlow);
  if (!f || !f.steps[idx]) return;
  state.flowStepIdx = idx;
  const s = f.steps[idx];
  if (s.prep) s.prep();
  state.mode = s.mode;
  state.viewState = 'normal';
  if (s.mode === 'customer') state.customerScreen = s.screen;
  else state.staffScreen = s.screen;
  render();
};

function renderGallery() {
  return `
    <div class="gallery-wrap">
      <div class="card" style="margin-bottom:18px;display:flex;flex-wrap:wrap;gap:18px;align-items:center;">
        <img src="assets/logo.png" alt="Ghiza logo" style="width:76px;height:76px;border-radius:50%;border:2px solid var(--accent);background:#fff;object-fit:cover;">
        <div style="flex:1;min-width:240px;">
          <h1 style="font-size:28px;margin-bottom:4px;">Ghiza Family Restaurant & Arabian Mandi</h1>
          <p style="color:var(--text-muted);font-size:14px;">Interactive Product Prototype • 26 Screens • 5 Linked Flows • Vijayawada, India</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="chip" style="background:#0D5C47;color:#fff;">#0D5C47 Primary</span>
          <span class="chip" style="background:#C8962E;color:#14231E;">#C8962E Accent</span>
          <span class="chip" style="background:#F7F5F0;color:#14231E;border:1px solid var(--border);">#F7F5F0 BG</span>
          <span class="chip" style="background:#14231E;color:#fff;">#14231E Text</span>
        </div>
      </div>

      <h2 class="section-title">Customer Ordering Site (Mobile 390 px / 360 px)</h2>
      <div class="gallery-grid" style="margin-bottom:24px;">
        ${window.CUSTOMER_SCREENS.map((s) => `
          <div class="gallery-card" onclick="goCustomer(${s.id})">
            <span class="chip chip-green" style="align-self:flex-start;">Screen ${s.id}</span>
            <strong style="font-family:var(--font-serif);font-size:16px;">${s.title}</strong>
            <span style="font-size:12px;color:var(--text-muted);">Tap to open mobile preview →</span>
          </div>
        `).join('')}
      </div>

      <h2 class="section-title">Staff Dashboard (Tablet & Desktop)</h2>
      <div class="gallery-grid" style="margin-bottom:24px;">
        ${window.STAFF_SCREENS.map((s) => `
          <div class="gallery-card" onclick="goStaff(${s.id})">
            <span class="chip chip-gold" style="align-self:flex-start;">Screen ${s.id}</span>
            <strong style="font-family:var(--font-serif);font-size:16px;">${s.title}</strong>
            <span style="font-size:12px;color:var(--text-muted);">Tap to open dashboard view →</span>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h3 style="font-size:18px;margin-bottom:10px;">Review Checklist</h3>
        <div class="grid-2" style="font-size:13.5px;gap:8px;">
          <div>✅ Readable on 360 px wide phones (width toggle in top bar)</div>
          <div>✅ High contrast text & 44 px+ minimum tap targets</div>
          <div>✅ Loading, empty & error states toggleable on every screen</div>
          <div>✅ Prices, taxes & delivery fee always shown before payment</div>
          <div>✅ Kitchen Display (Screen 20) hides money & phone numbers</div>
          <div>✅ Unified tokens, buttons, cards & Rs pricing across all 26 screens</div>
        </div>
      </div>
    </div>
  `;
}

window.render = function () {
  const root = document.getElementById('app');
  if (!root) return;

  const flow = window.PROTOTYPE_FLOWS.find((f) => f.id === state.activeFlow);

  const flowStrip = flow ? `
    <div class="flow-strip">
      <strong>Flow:</strong>
      ${flow.steps.map((st, idx) => `
        <button class="flow-step-btn ${idx === state.flowStepIdx ? 'current' : idx < state.flowStepIdx ? 'done' : ''}" onclick="goFlowStep(${idx})">${idx + 1}. ${st.label}</button>
        ${idx < flow.steps.length - 1 ? '<span style="opacity:0.5">→</span>' : ''}
      `).join('')}
      <button class="flow-exit" onclick="startFlow(null)">Exit flow</button>
    </div>
  ` : '';

  let stageHtml = '';
  if (state.mode === 'gallery') {
    stageHtml = renderGallery();
  } else if (state.mode === 'customer') {
    const res = window.renderCustomerScreen(state.customerScreen, state);
    stageHtml = `
      <div class="phone-shell ${state.phoneWidth === 360 ? 'w360' : ''}">
        <div class="phone-scroll ${res.afterScroll ? 'has-sticky-bar' : ''}">
          ${res.body}
        </div>
        ${res.afterScroll || ''}
      </div>
    `;
  } else {
    const staffHtml = window.renderStaffScreen(state.staffScreen, state);
    stageHtml = `
      <div class="staff-frame ${state.staffScreen === 20 ? 'kds-dark' : ''}">
        ${staffHtml}
      </div>
    `;
  }

  root.innerHTML = `
    <div class="studio-bar">
      <div class="studio-brand">
        <img src="assets/logo.png" alt="Ghiza">
        <div>
          <strong>Ghiza Design Studio</strong>
          <span>Vijayawada • 26 Screens</span>
        </div>
      </div>

      <div class="studio-group">
        <button class="studio-tab ${state.mode==='customer'?'active':''}" onclick="setMode('customer')">Customer (1–13)</button>
        <button class="studio-tab ${state.mode==='staff'?'active':''}" onclick="setMode('staff')">Staff (14–26)</button>
        <button class="studio-tab ${state.mode==='gallery'?'active':''}" onclick="setMode('gallery')">All 26 & Checklist</button>
      </div>

      ${state.mode === 'customer' ? `
        <div class="studio-group">
          <button class="studio-tab ${state.phoneWidth!==360?'active':''}" onclick="setPhoneWidth(1220)">Desktop Web</button>
          <button class="studio-tab ${state.phoneWidth===360?'active':''}" onclick="setPhoneWidth(360)">Compact</button>
        </div>
      ` : ''}

      <select class="studio-select" aria-label="Prototype flow" onchange="startFlow(this.value)">
        <option value="">▶ Click-through flows...</option>
        ${window.PROTOTYPE_FLOWS.map((f) => `<option value="${f.id}" ${state.activeFlow===f.id?'selected':''}>${f.name}</option>`).join('')}
      </select>

      <div class="studio-spacer"></div>

      <div class="studio-group" aria-label="Screen state preview">
        ${['normal','loading','empty','error'].map((vs) => `
          <button class="studio-tab ${state.viewState===vs?'active':''}" onclick="setViewState('${vs}')" style="text-transform:capitalize;">${vs}</button>
        `).join('')}
      </div>
    </div>
    ${flowStrip}
    <div class="studio-stage">${stageHtml}</div>
  `;
};

document.addEventListener('DOMContentLoaded', () => render());
