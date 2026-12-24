// All 13 Customer Mobile Screens (390 px / 360 px)
window.CUSTOMER_SCREENS = [
  { id: 1, title: 'Home & menu' },
  { id: 2, title: 'Dish options pop-up' },
  { id: 3, title: 'Login with OTP' },
  { id: 4, title: 'Cart' },
  { id: 5, title: 'Checkout: delivery' },
  { id: 6, title: 'Checkout: takeaway' },
  { id: 7, title: 'Payment result' },
  { id: 8, title: 'Tracking: delivery' },
  { id: 9, title: 'Tracking: takeaway' },
  { id: 10, title: 'My orders' },
  { id: 11, title: 'Account & addresses' },
  { id: 12, title: 'About & contact' },
  { id: 13, title: 'Restaurant closed' },
];

(function () {
  const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;
  const dietMark = (isVeg) => `<span class="diet-mark ${isVeg ? '' : 'nonveg'}" title="${isVeg ? 'Vegetarian' : 'Non-vegetarian'}"></span>`;

  function customerHeader(state, title, showBack = false) {
    const count = state.cart.reduce((a, b) => a + b.qty, 0);
    const R = window.GHIZA_DATA.restaurant;
    return `
      <header class="app-header">
        ${showBack
          ? `<button class="icon-btn" onclick="goCustomer(1)" aria-label="Back to menu">←</button>`
          : `<img class="app-logo" src="assets/logo.png" alt="Ghiza logo" onclick="goCustomer(1)" style="cursor:pointer">`
        }
        <div class="app-logo-wrap" style="flex-direction:column;align-items:flex-start;gap:2px;">
          <div class="app-title">${title || R.shortName}</div>
          <div class="app-subtitle">
            ${showBack ? `<span>Ghiza Family Restaurant</span>` : `
              <span class="chip ${R.openNow ? 'chip-open' : 'chip-closed'}" style="padding:2px 7px;font-size:10px;">
                <span class="dot"></span>${R.openNow ? `Open till ${R.closesAt}` : 'Closed'}
              </span>
            `}
          </div>
        </div>
        <button class="icon-btn" onclick="goCustomer(11)" aria-label="Account" style="font-size:16px">👤</button>
        <button class="icon-btn" onclick="goCustomer(4)" aria-label="View cart">
          🛒
          ${count > 0 ? `<span class="badge-count">${count}</span>` : ''}
        </button>
      </header>
    `;
  }

  function renderGenericState(viewState, screenTitle, retryFn = 'setViewState("normal")') {
    if (viewState === 'loading') {
      return `
        <div class="section">
          <div class="skeleton" style="height:44px;margin-bottom:14px;"></div>
          <div class="skeleton" style="height:110px;margin-bottom:12px;"></div>
          <div class="skeleton" style="height:110px;margin-bottom:12px;"></div>
          <div class="skeleton" style="height:80px;margin-bottom:12px;"></div>
          <p style="text-align:center;color:var(--text-muted);font-size:12.5px;margin-top:10px;">Loading ${screenTitle}...</p>
        </div>
      `;
    }
    if (viewState === 'error') {
      return `
        <div class="state-box">
          <div class="state-icon" style="background:var(--danger-bg);color:var(--danger);">⚠️</div>
          <h3>Couldn't load ${screenTitle.toLowerCase()}</h3>
          <p style="color:var(--text-muted);font-size:13px;max-width:260px;">We had trouble connecting to Ghiza's server. Please check your internet and try again.</p>
          <button class="btn btn-primary" onclick='${retryFn}'>Try again</button>
        </div>
      `;
    }
    if (viewState === 'empty') {
      return `
        <div class="state-box">
          <div class="state-icon">🍽️</div>
          <h3>Nothing here yet</h3>
          <p style="color:var(--text-muted);font-size:13px;max-width:260px;">No items match right now. Explore our fresh Arabian Mandi & biryani menu.</p>
          <button class="btn btn-primary" onclick="setViewState('normal'); goCustomer(1)">Browse menu</button>
        </div>
      `;
    }
    return null;
  }

  function stickyCartBar(state) {
    const count = state.cart.reduce((a, b) => a + b.qty, 0);
    if (!count) return '';
    const sub = state.cart.reduce((a, b) => a + b.unitPrice * b.qty, 0);
    return `
      <button class="sticky-cart-bar" onclick="goCustomer(4)">
        <span class="bar-meta">
          <span>View cart</span>
          <small>${count} item${count > 1 ? 's' : ''}</small>
        </span>
        <span>${rs(sub)} →</span>
      </button>
    `;
  }

  // 1. Home & Menu — Bento Web App Dashboard Layout (Reference-inspired)
  function screen1Home(state, showSheet = false, showClosed = false) {
    const R = window.GHIZA_DATA.restaurant;
    const alt = !showSheet && !showClosed && renderGenericState(state.viewState, 'Menu');
    const dietFilter = state.dietFilter || 'all';
    const inStockOnly = Boolean(state.inStockOnly);
    const count = state.cart.reduce((a, b) => a + b.qty, 0);

    const catThumbs = {
      Mandi: 'assets/dishes/chicken-mandi.png',
      Biryani: 'assets/dishes/dum-biryani.png',
      Starters: 'assets/dishes/chicken-65.png',
      Curries: 'assets/dishes/dum-biryani.png',
      Breads: 'assets/dishes/butter-naan.png',
      Drinks: 'assets/dishes/mint-lime.png',
      All: 'assets/dishes/mutton-mandi.png',
    };

    const filtered = window.GHIZA_DATA.dishes.filter((d) => {
      const catMatch = state.activeCategory === 'All' || d.category === state.activeCategory;
      const q = (state.searchQuery || '').toLowerCase();
      const qMatch = !q || d.name.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q);
      const dMatch = dietFilter === 'all' || (dietFilter === 'veg' ? d.isVeg : !d.isVeg);
      const sMatch = !inStockOnly || !d.soldOut;
      return catMatch && qMatch && dMatch && sMatch;
    });

    const renderCard = (d) => {
      const inCart = state.cart.find((c) => c.dishId === d.id);
      const oldPrice = Math.round(d.price * 1.11);
      return `
        <article class="bento-dish-card ${d.soldOut ? 'sold-out' : ''}">
          <div class="bento-dish-img" onclick="${d.soldOut ? '' : `openDishSheet('${d.id}')`}">
            <img src="${d.photo}" alt="${d.name}" loading="lazy" />
            ${d.soldOut ? `<span class="sold-out-tag">Sold out</span>` : ''}
          </div>
          <div class="bento-dish-body">
            <div class="bento-dish-title" onclick="${d.soldOut ? '' : `openDishSheet('${d.id}')`}">
              ${dietMark(d.isVeg)}
              <span>${d.name}</span>
            </div>
            <div class="bento-dish-foot">
              <div style="display:flex;align-items:center;flex-wrap:wrap;">
                <strong style="font-size:15px;">${rs(d.price)}</strong>
                <span class="price-old">Rs ${oldPrice}</span>
                <span class="off-tag">10% OFF</span>
              </div>
              ${d.soldOut
                ? `<span class="chip chip-neutral" style="font-size:11px;">Out</span>`
                : inCart
                  ? `<div class="stepper stepper-sm">
                      <button onclick="updateCartQty('${inCart.key}', -1)">−</button>
                      <span>${inCart.qty}</span>
                      <button onclick="updateCartQty('${inCart.key}', 1)">+</button>
                    </div>`
                  : `<button class="bento-add-btn" onclick="quickAdd('${d.id}')">🛒 Add</button>`
              }
            </div>
          </div>
        </article>
      `;
    };

    const primaryDishes = filtered.slice(0, 4);
    const drinkDishes = window.GHIZA_DATA.dishes.filter((d) => d.category === 'Drinks' || d.category === 'Breads');

    const content = alt || `
      <div class="ghiza-bento-shell">
        <aside class="bento-sidebar" aria-label="Main navigation">
          <div class="bento-brand">
            <img src="assets/logo.png" alt="Ghiza logo">
            <strong>Ghiza Mandi</strong>
            <span>Vijayawada</span>
          </div>
          <button class="bento-nav-btn active" onclick="goCustomer(1)">🏠 <span>Home & Menu</span></button>
          <button class="bento-nav-btn" onclick="goCustomer(4)">🛒 <span>Cart</span>${count > 0 ? `<span class="bento-nav-badge">${count}</span>` : ''}</button>
          <button class="bento-nav-btn" onclick="goCustomer(10)">🧾 <span>My Orders</span></button>
          <button class="bento-nav-btn" onclick="goCustomer(8)">🛵 <span>Track Order</span></button>
          <button class="bento-nav-btn" onclick="goCustomer(11)">👤 <span>Account</span></button>
          <button class="bento-nav-btn" onclick="goCustomer(12)">ℹ️ <span>About & Policies</span></button>
          <button class="bento-nav-btn" onclick="goCustomer(3)">🔐 <span>OTP Login</span></button>
          <div class="bento-sidebar-cta">
            <strong>Schedule a Feast</strong>
            <p>Pre-book family Mandi slots for dinner</p>
            <button class="btn btn-accent btn-sm btn-block" onclick="state.whenMode='schedule';goCustomer(5)">Schedule Now →</button>
          </div>
        </aside>

        <div class="bento-main">
          <div class="bento-topbar">
            <div>
              <h1>Welcome back, Karthik!</h1>
              <p>Authentic Arabian Mandi & Hyderabadi Dum Biryani • MG Road, Vijayawada.</p>
            </div>
            <div class="bento-top-actions">
              <div class="segmented" style="width:210px;">
                <button class="seg-btn ${state.orderMode === 'delivery' ? 'active' : ''}" onclick="setOrderMode('delivery')" style="min-height:36px;font-size:12px;">🛵 Delivery</button>
                <button class="seg-btn ${state.orderMode === 'takeaway' ? 'active' : ''}" onclick="setOrderMode('takeaway')" style="min-height:36px;font-size:12px;">🛍️ Takeaway</button>
              </div>
              <span class="chip ${R.openNow ? 'chip-open' : 'chip-closed'}"><span class="dot"></span>Open till ${R.closesAt}</span>
              <button class="icon-btn" onclick="goCustomer(4)" aria-label="View cart">
                🛒${count > 0 ? `<span class="badge-count">${count}</span>` : ''}
              </button>
              <button class="icon-btn" onclick="goCustomer(11)" aria-label="Account">👤</button>
            </div>
          </div>

          <div class="bento-perks">
            <div class="perk-card">
              <div class="perk-icon" style="background:#FDEEE7;">🚚</div>
              <div><strong>Free Delivery on Rs 999+</strong><span>Auto-applied at checkout</span></div>
            </div>
            <div class="perk-card">
              <div class="perk-icon" style="background:#E6F6EC;">🛡️</div>
              <div><strong>No Hidden Charges</strong><span>Clear GST & delivery fees</span></div>
            </div>
            <div class="perk-card">
              <div class="perk-icon" style="background:#F0EAFC;">%</div>
              <div><strong>10% Off on Combos</strong><span>Use coupon GHIZA50</span></div>
            </div>
            <div class="perk-card">
              <div class="perk-icon" style="background:#E8F1FD;">⏱️</div>
              <div><strong>On Time Delivery</strong><span>Est. ${state.orderMode === 'delivery' ? R.deliveryEta : R.takeawayEta}</span></div>
            </div>
          </div>

          <div class="bento-body">
            <aside class="bento-cat-panel">
              <div class="bento-cat-head">
                <strong style="font-size:16px;font-family:var(--font-serif);">🍴 Menu</strong>
                <button class="btn btn-ghost btn-sm" style="min-height:30px;padding:0 8px;font-size:11px;" onclick="setCategory('All')">View All</button>
              </div>
              ${[...window.GHIZA_DATA.categories, 'All'].map((cat) => {
                const cnt = cat === 'All'
                  ? window.GHIZA_DATA.dishes.length
                  : window.GHIZA_DATA.dishes.filter((d) => d.category === cat).length;
                return `
                  <button class="bento-cat-row ${state.activeCategory === cat ? 'active' : ''}" onclick="setCategory('${cat}')">
                    <img src="${catThumbs[cat] || 'assets/dishes/chicken-mandi.png'}" alt="${cat}">
                    <strong>${cat} (${cnt})</strong>
                    <span class="chev">›</span>
                  </button>
                `;
              }).join('')}
            </aside>

            <section class="bento-center">
              <div class="bento-filter-bar">
                <input class="input" type="search" placeholder="Search menu..." value="${state.searchQuery || ''}" oninput="setSearch(this.value)" />
                <button class="filter-pill ${dietFilter==='veg'?'active':''}" onclick="state.dietFilter=state.dietFilter==='veg'?'all':'veg';render()">
                  <span class="diet-mark"></span> Veg
                </button>
                <button class="filter-pill ${dietFilter==='nonveg'?'active':''}" onclick="state.dietFilter=state.dietFilter==='nonveg'?'all':'nonveg';render()">
                  <span class="diet-mark nonveg"></span> Non Veg
                </button>
                <button class="filter-pill ${inStockOnly?'active':''}" onclick="state.inStockOnly=!state.inStockOnly;render()">
                  In Stock Only
                </button>
              </div>

              <div class="bento-section-card">
                <div class="bento-section-head">
                  <h2>${state.activeCategory === 'All' ? 'Popular Dishes' : state.activeCategory}</h2>
                  <a href="#" style="font-size:12.5px;font-weight:700;color:var(--accent-dark);" onclick="event.preventDefault();setCategory('All')">View All →</a>
                </div>
                ${primaryDishes.length === 0
                  ? `<div class="state-box" style="padding:24px;"><p>No matching dishes found.</p><button class="btn btn-outline btn-sm" onclick="state.dietFilter='all';state.inStockOnly=false;setSearch('');setCategory('All')">Reset filters</button></div>`
                  : `<div class="bento-dish-grid">${primaryDishes.map(renderCard).join('')}</div>`
                }
              </div>

              <div class="bento-section-card">
                <div class="bento-section-head">
                  <h2>Breads & Beverages</h2>
                  <a href="#" style="font-size:12.5px;font-weight:700;color:var(--accent-dark);" onclick="event.preventDefault();setCategory('Drinks')">View All →</a>
                </div>
                <div class="bento-dish-grid">${drinkDishes.slice(0, 2).map(renderCard).join('')}</div>
              </div>
            </section>

            <aside class="bento-right">
              <div class="bento-hero">
                <div>
                  <h2>Delicious Mandi, Delivered Fresh!</h2>
                  <p>Enjoy the finest Arabian flavors from Ghiza, Vijayawada.</p>
                </div>
                <button class="btn btn-accent btn-sm" style="align-self:flex-start;z-index:2;" onclick="openDishSheet('chicken-mandi')">Order Now →</button>
                <img class="bento-hero-img" src="assets/dishes/chicken-mandi.png" alt="Chicken Mandi platter">
              </div>

              <div class="bento-section-card">
                <div class="bento-section-head" style="margin-bottom:6px;">
                  <h2 style="font-size:16px;">Peak Order Hours</h2>
                  <span class="chip chip-neutral" style="font-size:10.5px;">Today</span>
                </div>
                <svg viewBox="0 0 260 120" style="width:100%;height:125px;">
                  <defs>
                    <linearGradient id="ghizaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="#C8962E" stop-opacity="0.38"/>
                      <stop offset="100%" stop-color="#C8962E" stop-opacity="0.02"/>
                    </linearGradient>
                  </defs>
                  <path d="M10,95 L70,52 L145,70 L245,22 L245,102 L10,102 Z" fill="url(#ghizaFill)"/>
                  <polyline fill="none" stroke="#C8962E" stroke-width="3" stroke-linecap="round" points="10,95 70,52 145,70 245,22"/>
                  <circle cx="70" cy="52" r="4.5" fill="#C8962E"/>
                  <circle cx="145" cy="70" r="4.5" fill="#C8962E"/>
                  <circle cx="245" cy="22" r="4.5" fill="#0D5C47"/>
                  <text x="12" y="116" font-size="9" fill="#52635D">12 PM</text>
                  <text x="64" y="116" font-size="9" fill="#52635D">2 PM</text>
                  <text x="136" y="116" font-size="9" fill="#52635D">7 PM</text>
                  <text x="220" y="116" font-size="9" fill="#52635D">9 PM</text>
                </svg>
                <p style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">Tip: Schedule your 8:30 PM family Mandi early before slots fill up.</p>
              </div>
            </aside>
          </div>

          <div class="bento-trust-bar">
            <div class="trust-item"><span style="font-size:22px;">🥘</span><div><strong>Quality Food</strong><span>Fresh & Tasty</span></div></div>
            <div class="trust-item"><span style="font-size:22px;">🔒</span><div><strong>Secure Payments</strong><span>UPI, Card & COD</span></div></div>
            <div class="trust-item"><span style="font-size:22px;">🎧</span><div><strong>Fast Support</strong><span>We're here till 11:30 PM</span></div></div>
            <button class="btn btn-accent" onclick="goCustomer(4)">View Cart (${count}) →</button>
          </div>
        </div>
      </div>
    `;

    return {
      body: content,
      afterScroll: showSheet
        ? renderDishSheet(state)
        : showClosed
          ? renderClosedOverlay(state)
          : '',
    };
  }

  // 2. Dish options bottom sheet (Chicken mandi)
  function renderDishSheet(state) {
    const dish = window.GHIZA_DATA.dishes.find((d) => d.id === (state.sheetDishId || 'chicken-mandi')) || window.GHIZA_DATA.dishes[0];
    const selPortion = dish.portions.find((p) => p.id === state.sheetPortion) || dish.portions[1] || dish.portions[0];
    const addonTotal = (dish.addons || []).filter((a) => state.sheetAddons.includes(a.id)).reduce((s, a) => s + a.price, 0);
    const unit = selPortion.price + addonTotal;
    const total = unit * state.sheetQty;

    return `
      <div class="sheet-backdrop" onclick="if(event.target===this) goCustomer(1)">
        <div class="sheet-panel" role="dialog" aria-label="${dish.name} options">
          <div class="sheet-grab"></div>
          <div class="sheet-body">
            <div style="position:relative;border-radius:14px;overflow:hidden;margin-bottom:12px;height:175px;">
              <img src="${dish.photo}" alt="${dish.name}" style="width:100%;height:100%;object-fit:cover;">
              <button class="icon-btn" onclick="goCustomer(1)" aria-label="Close" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.92);">✕</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              ${dietMark(dish.isVeg)}
              <h2 style="font-size:21px;">${dish.name}</h2>
            </div>
            <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:16px;">${dish.desc}</p>

            <div style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong style="font-size:13.5px;">Choose portion</strong>
                <span class="chip chip-gold">Required</span>
              </div>
              ${dish.portions.map((p) => `
                <label class="opt-row ${selPortion.id === p.id ? 'selected' : ''}" onclick="setSheetPortion('${p.id}')">
                  <span style="display:flex;align-items:center;gap:10px;">
                    <input type="radio" name="portion" ${selPortion.id === p.id ? 'checked' : ''} />
                    <span style="font-weight:600;">${p.label}</span>
                  </span>
                  <strong style="font-size:13.5px;">${rs(p.price)}</strong>
                </label>
              `).join('')}
            </div>

            ${dish.addons && dish.addons.length ? `
              <div style="margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:13.5px;">Add-ons</strong>
                  <span class="chip chip-neutral">Optional</span>
                </div>
                ${dish.addons.map((a) => {
                  const checked = state.sheetAddons.includes(a.id);
                  return `
                    <label class="opt-row ${checked ? 'selected' : ''}" onclick="toggleSheetAddon('${a.id}')">
                      <span style="display:flex;align-items:center;gap:10px;">
                        <input type="checkbox" ${checked ? 'checked' : ''} />
                        <span>${a.label}</span>
                      </span>
                      <strong>+${rs(a.price)}</strong>
                    </label>
                  `;
                }).join('')}
              </div>
            ` : ''}

            <div style="margin-bottom:16px;">
              <strong style="font-size:13.5px;display:block;margin-bottom:8px;">Spice level</strong>
              <div class="spice-group">
                ${['Mild', 'Medium', 'Hot'].map((lv) => `
                  <button class="spice-btn ${state.sheetSpice === lv ? 'active' : ''}" onclick="setSheetSpice('${lv}')">${lv === 'Hot' ? '🌶️ ' : ''}${lv}</button>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <label for="kitchen-notes">Notes for the kitchen</label>
              <textarea id="kitchen-notes" class="textarea" placeholder="E.g. Extra crispy onions, less oil, no cashews..." oninput="state.sheetNotes=this.value">${state.sheetNotes || ''}</textarea>
            </div>
          </div>

          <div class="sheet-footer">
            <div class="stepper">
              <button onclick="setSheetQty(-1)" aria-label="Decrease">−</button>
              <span>${state.sheetQty}</span>
              <button onclick="setSheetQty(1)" aria-label="Increase">+</button>
            </div>
            <button class="btn btn-primary" style="flex:1;" onclick="addSheetToCart()">
              Add to cart, ${rs(total)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 3. Login with OTP
  function screen3Otp(state) {
    const alt = renderGenericState(state.viewState, 'Login');
    if (alt) return { body: customerHeader(state, 'Login', true) + alt };

    const isErr = state.otpError;
    return {
      body: `
        ${customerHeader(state, 'Sign in', true)}
        <div class="section" style="padding:26px 20px;">
          <div style="text-align:center;margin-bottom:22px;">
            <img src="assets/logo.png" alt="Ghiza logo" style="width:74px;height:74px;border-radius:50%;margin:0 auto 12px;border:2px solid var(--accent);background:#fff;object-fit:cover;">
            <h1 style="font-size:24px;margin-bottom:6px;">${state.otpStep === 1 ? 'Enter your mobile number' : 'Enter the 6-digit code'}</h1>
            <p style="font-size:13px;color:var(--text-muted);">
              ${state.otpStep === 1
                ? 'We will send a one-time code to verify your account.'
                : `Sent to +91 ${state.otpPhone || '98481 44520'}`}
            </p>
          </div>

          ${state.otpStep === 1 ? `
            <div class="field">
              <label for="mobile-inp">Mobile number</label>
              <div style="display:flex;gap:8px;">
                <div style="min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid var(--border-strong);background:var(--surface-muted);display:flex;align-items:center;font-weight:700;">+91</div>
                <input id="mobile-inp" class="input" type="tel" maxlength="10" placeholder="98481 44520" value="${state.otpPhone}" oninput="state.otpPhone=this.value">
              </div>
            </div>
            <button class="btn btn-primary btn-block" onclick="sendOtp()">Continue</button>
            <div style="margin-top:16px;text-align:center;">
              <button class="btn btn-ghost btn-sm" onclick="state.otpStep=2;state.otpError=true;render()">Preview Step 2 (error state)</button>
            </div>
            <p style="font-size:11.5px;color:var(--text-subtle);text-align:center;margin-top:18px;">
              By continuing, you agree to Ghiza's <a href="#" onclick="event.preventDefault();goCustomer(12)">Terms</a> and <a href="#" onclick="event.preventDefault();goCustomer(12)">Privacy Policy</a>.
            </p>
          ` : `
            <div class="otp-row">
              ${[0,1,2,3,4,5].map((i) => `<input class="otp-box ${isErr ? 'err' : ''}" maxlength="1" inputmode="numeric" value="${state.otpDigits[i] || ''}" oninput="setOtpDigit(${i}, this.value)">`).join('')}
            </div>
            ${isErr ? `<div class="banner banner-danger">⚠️ Invalid verification code. Please check the SMS and try again (hint: use 123456).</div>` : ''}
            <button class="btn btn-primary btn-block" onclick="verifyOtp()">Verify</button>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:13px;">
              <span style="color:var(--text-muted);">Resend code in <strong>30 s</strong></span>
              <a href="#" style="font-weight:700;" onclick="event.preventDefault();state.otpStep=1;state.otpError=false;render()">Change number</a>
            </div>
          `}
        </div>
      `,
    };
  }

  // 4. Cart
  function screen4Cart(state) {
    if (state.viewState === 'empty' || state.cart.length === 0) {
      return {
        body: `
          ${customerHeader(state, 'Your cart', true)}
          <div class="state-box" style="margin-top:30px;">
            <div class="state-icon" style="background:var(--accent-soft);font-size:38px;">🛒</div>
            <h2>Your cart is empty</h2>
            <p style="color:var(--text-muted);font-size:13.5px;max-width:260px;">Add smoky Chicken Mandi, Hyderabadi Dum Biryani or chilled Mint Lime to get started.</p>
            <button class="btn btn-primary" onclick="setViewState('normal');goCustomer(1)">Browse menu</button>
          </div>
        `,
      };
    }
    const alt = renderGenericState(state.viewState, 'Cart');
    if (alt) return { body: customerHeader(state, 'Your cart', true) + alt };

    const bill = calcBill(state, state.orderMode);
    const needMore = window.GHIZA_DATA.restaurant.deliveryMinOrder - bill.itemTotal;

    return {
      body: `
        ${customerHeader(state, 'Your cart', true)}
        <div class="section">
          ${state.orderMode === 'delivery' && needMore > 0 ? `
            <div class="banner banner-warn">
              <span>ℹ️</span>
              <span>Minimum order for delivery is <strong>${rs(window.GHIZA_DATA.restaurant.deliveryMinOrder)}</strong>. Add <strong>${rs(needMore)}</strong> more to continue.</span>
            </div>
          ` : ''}

          <div class="card">
            ${state.cart.map((c) => `
              <div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);align-items:flex-start;">
                <div style="margin-top:3px;">${dietMark(c.isVeg)}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:700;font-size:14px;">${c.name}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);">${c.optionsText || 'Standard portion'}</div>
                  <div style="margin-top:8px;display:flex;align-items:center;gap:10px;">
                    <div class="stepper stepper-sm">
                      <button onclick="updateCartQty('${c.key}', -1)">−</button>
                      <span>${c.qty}</span>
                      <button onclick="updateCartQty('${c.key}', 1)">+</button>
                    </div>
                    <button class="btn btn-ghost btn-sm" style="color:var(--danger);border-color:transparent;" onclick="removeCartItem('${c.key}')">🗑 Remove</button>
                  </div>
                </div>
                <div style="font-weight:800;white-space:nowrap;">${rs(c.unitPrice * c.qty)}</div>
              </div>
            `).join('')}
          </div>

          <div class="card">
            <label style="font-weight:700;font-size:13px;display:block;margin-bottom:6px;">Notes for the restaurant</label>
            <input class="input" placeholder="Cutlery, extra chutney, bell instructions..." value="${state.cartNote || ''}" oninput="state.cartNote=this.value">
          </div>

          <div class="card">
            <label style="font-weight:700;font-size:13px;display:block;margin-bottom:6px;">Coupon code</label>
            <div style="display:flex;gap:8px;">
              <input class="input" placeholder="Try GHIZA50" value="${state.couponCode}" oninput="state.couponCode=this.value.toUpperCase()">
              <button class="btn btn-outline" onclick="applyCoupon()">Apply</button>
            </div>
            ${state.couponApplied ? `<p style="color:var(--success);font-size:12px;font-weight:700;margin-top:6px;">✓ Coupon ${state.couponApplied} applied (−${rs(bill.discount)})</p>` : ''}
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">Bill summary</h3>
            <div class="bill-row"><span>Item total</span><span>${rs(bill.itemTotal)}</span></div>
            <div class="bill-row"><span>Delivery fee</span><span>${state.orderMode === 'delivery' ? rs(bill.deliveryFee) : 'Free (Takeaway)'}</span></div>
            <div class="bill-row"><span>Taxes (GST 5%)</span><span>${rs(bill.taxes)}</span></div>
            ${bill.discount > 0 ? `<div class="bill-row discount"><span>Discount</span><span>−${rs(bill.discount)}</span></div>` : ''}
            <div class="bill-row total"><span>Grand total</span><span>${rs(bill.total)}</span></div>
          </div>

          <button class="btn btn-primary btn-block" style="margin-top:14px;" onclick="goCustomer(state.orderMode==='delivery'?5:6)">
            Continue to checkout
          </button>
        </div>
      `,
    };
  }

  // 5. Checkout: delivery
  function screen5CheckoutDelivery(state) {
    const alt = renderGenericState(state.viewState, 'Checkout');
    if (alt) return { body: customerHeader(state, 'Delivery checkout', true) + alt };

    const bill = calcBill(state, 'delivery');
    const outOfRange = state.outOfRangeDemo;
    return {
      body: `
        ${customerHeader(state, 'Checkout: Delivery', true)}
        <div class="section">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h3 style="font-size:16px;">1. Delivery address</h3>
              <button class="btn btn-ghost btn-sm" onclick="state.showAddAddress=!state.showAddAddress;render()">+ Add new</button>
            </div>
            ${window.GHIZA_DATA.addresses.map((a) => `
              <label class="opt-row ${state.selectedAddressId === a.id ? 'selected' : ''}" onclick="state.selectedAddressId='${a.id}';state.outOfRangeDemo=false;render()">
                <div style="display:flex;gap:10px;align-items:flex-start;">
                  <input type="radio" name="addr" ${state.selectedAddressId === a.id ? 'checked' : ''} style="margin-top:3px;">
                  <div>
                    <strong>${a.label}</strong> <span style="font-size:11px;color:var(--text-subtle);">(${a.distanceKm} km)</span>
                    <div style="font-size:12px;color:var(--text-muted);">${a.line}, ${a.landmark}</div>
                  </div>
                </div>
              </label>
            `).join('')}

            ${state.showAddAddress ? `
              <div style="border-top:1px solid var(--border);margin-top:10px;padding-top:12px;">
                <div class="map-box" style="margin-bottom:10px;">
                  <div class="map-radius"></div>
                  <div class="map-pin ${outOfRange ? 'error' : ''}" style="${outOfRange ? 'left:84%;top:28%;' : ''}">
                    ${outOfRange ? 'Outside 7 km radius' : 'Pin: Vijayawada'}
                  </div>
                  <div class="map-label">MG Road Hub • 7 km delivery zone</div>
                </div>
                <label class="toggle" style="margin-bottom:10px;font-size:12px;">
                  <input type="checkbox" ${outOfRange ? 'checked' : ''} onchange="state.outOfRangeDemo=this.checked;render()">
                  <span class="toggle-track"></span> Simulate out-of-range pin
                </label>
                ${outOfRange ? `<div class="banner banner-danger">⚠️ This location is 9.4 km away — outside our 7 km delivery radius. Switch to Takeaway or pick a closer address.</div>` : ''}
                <div class="field"><label>Address line</label><input class="input" placeholder="Flat / house no, street"></div>
                <div class="field"><label>Landmark</label><input class="input" placeholder="Near temple / circle"></div>
                <div class="chip-row">${['Home','Work','Other'].map((l) => `<button class="slot-chip ${state.newAddrLabel===l?'active':''}" onclick="state.newAddrLabel='${l}';render()">${l}</button>`).join('')}</div>
              </div>
            ` : ''}
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:10px;">2. When</h3>
            <label class="opt-row ${state.whenMode === 'asap' ? 'selected' : ''}" onclick="state.whenMode='asap';render()">
              <span><input type="radio" name="when" ${state.whenMode==='asap'?'checked':''}> &nbsp;<strong>As soon as possible</strong>, about 40 min</span>
            </label>
            <label class="opt-row ${state.whenMode === 'schedule' ? 'selected' : ''}" onclick="state.whenMode='schedule';render()">
              <span><input type="radio" name="when" ${state.whenMode==='schedule'?'checked':''}> &nbsp;<strong>Schedule for later</strong></span>
            </label>
            ${state.whenMode === 'schedule' ? `
              <div style="margin-top:8px;">
                <div class="chip-row" style="margin-bottom:8px;">
                  ${['Today', 'Tomorrow', 'Sat 27 Dec'].map((d) => `<button class="slot-chip ${state.schedDate===d?'active':''}" onclick="state.schedDate='${d}';render()">${d}</button>`).join('')}
                </div>
                <div class="chip-row">
                  ${window.GHIZA_DATA.slots.slice(4, 10).map((s) => `
                    <button class="slot-chip ${state.schedSlot===s.time?'active':''}" ${s.available ? '' : 'disabled'} onclick="state.schedSlot='${s.time}';render()">${s.time}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:10px;">3. Contact details</h3>
            <div class="field"><label>Name</label><input class="input" value="${window.GHIZA_DATA.user.name}"></div>
            <div class="field" style="margin-bottom:0;"><label>Phone</label><input class="input" value="${window.GHIZA_DATA.user.phone}"></div>
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:10px;">4. Payment method</h3>
            ${['UPI (GPay / PhonePe / Paytm)', 'Credit / Debit Card', 'Cash on delivery'].map((pm) => `
              <label class="opt-row ${state.payMethod===pm?'selected':''}" onclick="state.payMethod='${pm}';render()">
                <span style="display:flex;align-items:center;gap:10px;"><input type="radio" name="pm" ${state.payMethod===pm?'checked':''}> <strong>${pm}</strong></span>
              </label>
            `).join('')}
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">5. Bill summary</h3>
            <div class="bill-row"><span>Item total</span><span>${rs(bill.itemTotal)}</span></div>
            <div class="bill-row"><span>Delivery fee</span><span>${rs(bill.deliveryFee)}</span></div>
            <div class="bill-row"><span>Taxes (GST 5%)</span><span>${rs(bill.taxes)}</span></div>
            ${bill.discount ? `<div class="bill-row discount"><span>Discount</span><span>−${rs(bill.discount)}</span></div>` : ''}
            <div class="bill-row total"><span>Total to pay</span><span>${rs(bill.total)}</span></div>
          </div>

          <button class="btn btn-primary btn-block" style="margin-top:14px;" ${outOfRange ? 'disabled' : ''} onclick="completePayment('delivery', ${bill.total})">
            Pay ${rs(bill.total)}
          </button>
        </div>
      `,
    };
  }

  // 6. Checkout: takeaway
  function screen6CheckoutTakeaway(state) {
    const alt = renderGenericState(state.viewState, 'Takeaway checkout');
    if (alt) return { body: customerHeader(state, 'Takeaway checkout', true) + alt };

    const bill = calcBill(state, 'takeaway');
    const R = window.GHIZA_DATA.restaurant;
    return {
      body: `
        ${customerHeader(state, 'Checkout: Takeaway', true)}
        <div class="section">
          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">Pickup location</h3>
            <div class="map-box" style="height:120px;margin-bottom:10px;">
              <div class="map-pin">📍 Ghiza Mandi</div>
              <div class="map-label">MG Road, Benz Circle</div>
            </div>
            <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">${R.address}</p>
            <a href="#" class="btn btn-outline btn-sm" onclick="event.preventDefault();showToast('Opening Google Maps directions to MG Road, Vijayawada')">Get directions ↗</a>
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:10px;">Pickup time</h3>
            <label class="opt-row ${state.whenMode === 'asap' ? 'selected' : ''}" onclick="state.whenMode='asap';render()">
              <span><input type="radio" name="twhen" ${state.whenMode==='asap'?'checked':''}> &nbsp;<strong>As soon as ready</strong>, about 20 min</span>
            </label>
            <label class="opt-row ${state.whenMode === 'schedule' ? 'selected' : ''}" onclick="state.whenMode='schedule';render()">
              <span><input type="radio" name="twhen" ${state.whenMode==='schedule'?'checked':''}> &nbsp;<strong>Schedule for later</strong></span>
            </label>
            ${state.whenMode === 'schedule' ? `
              <div class="chip-row" style="margin-top:8px;">
                ${['Today', 'Tomorrow', 'Sat 27 Dec'].map((d) => `<button class="slot-chip ${state.schedDate===d?'active':''}" onclick="state.schedDate='${d}';render()">${d}</button>`).join('')}
              </div>
              <div class="chip-row" style="margin-top:8px;">
                ${window.GHIZA_DATA.slots.slice(4, 10).map((s) => `
                  <button class="slot-chip ${state.schedSlot===s.time?'active':''}" ${s.available ? '' : 'disabled'} onclick="state.schedSlot='${s.time}';render()">${s.time}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">Contact & payment</h3>
            <div class="field"><label>Name</label><input class="input" value="${window.GHIZA_DATA.user.name}"></div>
            <div class="field"><label>Phone</label><input class="input" value="${window.GHIZA_DATA.user.phone}"></div>
            ${['UPI (GPay / PhonePe)', 'Credit / Debit Card'].map((pm) => `
              <label class="opt-row ${state.payMethod===pm?'selected':''}" onclick="state.payMethod='${pm}';render()">
                <span><input type="radio" name="tpm" ${state.payMethod===pm?'checked':''}> &nbsp;<strong>${pm}</strong></span>
              </label>
            `).join('')}
          </div>

          <div class="banner banner-gold">
            <span>🔐</span>
            <span>You will get a <strong>4-digit pickup code</strong> after payment.</span>
          </div>

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">Bill summary</h3>
            <div class="bill-row"><span>Item total</span><span>${rs(bill.itemTotal)}</span></div>
            <div class="bill-row"><span>Delivery fee</span><span style="color:var(--success);font-weight:700;">Rs 0 (Takeaway)</span></div>
            <div class="bill-row"><span>Taxes (GST 5%)</span><span>${rs(bill.taxes)}</span></div>
            ${bill.discount ? `<div class="bill-row discount"><span>Discount</span><span>−${rs(bill.discount)}</span></div>` : ''}
            <div class="bill-row total"><span>Total to pay</span><span>${rs(bill.total)}</span></div>
          </div>

          <button class="btn btn-primary btn-block" style="margin-top:14px;" onclick="completePayment('takeaway', ${bill.total})">
            Pay ${rs(bill.total)}
          </button>
        </div>
      `,
    };
  }

  // 7. Payment Result (success / pending / failed)
  function screen7PaymentResult(state) {
    const mode = state.payResultState || 'success';
    return {
      body: `
        ${customerHeader(state, 'Payment status', true)}
        <div class="section">
          <div class="segmented" style="grid-template-columns:repeat(3,1fr);margin-bottom:18px;">
            <button class="seg-btn ${mode==='success'?'active':''}" onclick="state.payResultState='success';render()">Success</button>
            <button class="seg-btn ${mode==='pending'?'active':''}" onclick="state.payResultState='pending';render()">Pending</button>
            <button class="seg-btn ${mode==='failed'?'active':''}" onclick="state.payResultState='failed';render()">Failed</button>
          </div>

          ${mode === 'success' ? `
            <div class="state-box card">
              <div class="state-icon" style="background:var(--success-bg);color:var(--success);font-size:34px;">✓</div>
              <h2 style="font-size:23px;">Order confirmed!</h2>
              <p style="font-weight:700;color:var(--primary);font-size:15px;">Order #GHZ-4821</p>
              <p style="color:var(--text-muted);font-size:13px;">
                ${state.whenMode === 'schedule'
                  ? `Scheduled for <strong>${state.schedSlot || '8:30 PM'}, ${state.schedDate || 'Sat 27 Dec'}</strong>`
                  : `Estimated time: <strong>${state.orderMode === 'delivery' ? '35–45 min' : '18–22 min'}</strong>`}
              </p>
              <button class="btn btn-primary btn-block" onclick="goCustomer(${state.orderMode === 'delivery' ? 8 : 9})">Track order</button>
              <button class="btn btn-ghost btn-block" onclick="goCustomer(1)">Back to menu</button>
            </div>
          ` : mode === 'pending' ? `
            <div class="state-box card">
              <div class="spinner" style="width:48px;height:48px;margin-bottom:6px;"></div>
              <h2 style="font-size:21px;">Confirming your payment</h2>
              <p style="color:var(--text-muted);font-size:13.5px;max-width:260px;">Confirming your payment, please do not close this page. This usually takes a few seconds.</p>
              <span class="chip chip-warn">Waiting for UPI bank response</span>
            </div>
          ` : `
            <div class="state-box card">
              <div class="state-icon" style="background:var(--danger-bg);color:var(--danger);font-size:34px;">✕</div>
              <h2 style="font-size:22px;">Payment failed</h2>
              <p style="color:var(--text-muted);font-size:13px;">Reason: UPI request timed out before bank approval.</p>
              <div class="banner banner-info" style="text-align:left;width:100%;">No order was placed. If any amount was debited, your bank will refund it within 3–5 working days.</div>
              <button class="btn btn-primary btn-block" onclick="state.payResultState='success';render()">Try again</button>
              <button class="btn btn-outline btn-block" onclick="goCustomer(5)">Change payment method</button>
            </div>
          `}
        </div>
      `,
    };
  }

  // 8. Order Tracking: Delivery
  function screen8TrackDelivery(state) {
    const alt = renderGenericState(state.viewState, 'Order tracking');
    if (alt) return { body: customerHeader(state, 'Track order', true) + alt };

    const cancelled = state.trackDelVariant === 'cancelled';
    const steps = cancelled
      ? [
          { t: 'Placed', time: '11:08 AM', s: 'done' },
          { t: 'Cancelled by restaurant', time: '11:10 AM', s: 'cancelled' },
          { t: 'Refund initiated (Rs 912)', time: 'Expected in 3–5 days', s: 'active' },
        ]
      : [
          { t: 'Placed', time: '11:08 AM', s: 'done' },
          { t: 'Accepted', time: '11:09 AM', s: 'done' },
          { t: 'Preparing', time: '11:12 AM', s: 'done' },
          { t: 'Out for delivery', time: '11:32 AM • ETA 12 min', s: 'active' },
          { t: 'Delivered', time: 'Est. 11:44 AM', s: '' },
        ];

    return {
      body: `
        ${customerHeader(state, 'Order #GHZ-4821', true)}
        <div class="section">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="chip ${cancelled ? 'chip-danger' : 'chip-gold'}">${cancelled ? 'Cancelled • Refunding' : 'Out for delivery'}</span>
            <button class="btn btn-ghost btn-sm" onclick="state.trackDelVariant=state.trackDelVariant==='cancelled'?'live':'cancelled';render()">
              ${cancelled ? 'Show live rider' : 'Preview cancelled'}
            </button>
          </div>

          ${!cancelled ? `
            <div class="map-box" style="height:165px;margin-bottom:12px;">
              <div class="map-pin rider" style="left:58%;top:50%;">🛵 Ramesh • 12 min</div>
              <div class="map-pin" style="left:22%;top:66%;">🏠 You</div>
              <div class="map-label">Shadowfax Live Tracking • Vijayawada</div>
            </div>
            <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div>
                <strong style="font-size:14.5px;">Ramesh Naik</strong>
                <div style="font-size:12px;color:var(--text-muted);">AP 16 DQ 4421 • Arriving ~11:44 AM</div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="showToast('Calling rider Ramesh Naik...')">📞 Call</button>
            </div>
          ` : `
            <div class="banner banner-danger">
              <span>⚠️</span>
              <span>Sorry, Al Faham Mandi ran out of stock. Full refund of <strong>Rs 912</strong> has been initiated to your UPI account.</span>
            </div>
          `}

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:12px;">Order status</h3>
            <div class="timeline">
              ${steps.map((st) => `
                <div class="tl-item ${st.s}">
                  <div class="tl-dot">${st.s==='done'?'✓':st.s==='cancelled'?'✕':''}</div>
                  <div class="tl-title">${st.t}</div>
                  <div class="tl-time">${st.time}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <h3 style="font-size:15px;margin-bottom:6px;">Items & bill</h3>
            <div class="bill-row"><span>1× Chicken Mandi (2 persons)</span><span>Rs 520</span></div>
            <div class="bill-row"><span>1× Chicken 65</span><span>Rs 240</span></div>
            <div class="bill-row"><span>2× Mint Lime</span><span>Rs 140</span></div>
            <div class="bill-row total"><span>Total paid (UPI)</span><span>Rs 912</span></div>
            <p style="font-size:12px;color:var(--text-muted);margin-top:8px;">📍 Flat 302, Sri Sai Residency, Patamata Lanka, Vijayawada</p>
          </div>
          <button class="btn btn-outline btn-block" style="margin-top:12px;" onclick="showToast('Opening support chat for #GHZ-4821')">Need help?</button>
        </div>
      `,
    };
  }

  // 9. Order Tracking: Takeaway
  function screen9TrackTakeaway(state) {
    const alt = renderGenericState(state.viewState, 'Takeaway tracking');
    if (alt) return { body: customerHeader(state, 'Takeaway order', true) + alt };

    const sched = state.trackTakeVariant === 'scheduled';
    const steps = [
      { t: 'Placed', time: '10:56 AM', s: 'done' },
      { t: 'Accepted', time: '10:57 AM', s: 'done' },
      { t: 'Preparing', time: '10:58 AM', s: sched ? '' : 'done' },
      { t: 'Ready for pickup', time: sched ? 'Sat 27 Dec, 8:30 PM' : '11:16 AM', s: sched ? '' : 'active' },
      { t: 'Picked up', time: '—', s: '' },
    ];

    return {
      body: `
        ${customerHeader(state, 'Order #GHZ-4820', true)}
        <div class="section">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="chip ${sched ? 'chip-info' : 'chip-open'}">${sched ? 'Scheduled takeaway' : 'Ready for pickup'}</span>
            <button class="btn btn-ghost btn-sm" onclick="state.trackTakeVariant=state.trackTakeVariant==='scheduled'?'ready':'scheduled';render()">
              ${sched ? 'Show ready code' : 'Preview scheduled'}
            </button>
          </div>

          ${sched ? `
            <div class="banner banner-info">
              <span>🗓️</span>
              <span><strong>Scheduled for 8:30 PM, Sat 27 Dec.</strong> We'll start cooking 25 min before your slot.</span>
            </div>
          ` : `
            <div class="pickup-code-card" style="margin-bottom:12px;">
              <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;opacity:0.9;">Pickup code</div>
              <div class="pickup-digits">4927</div>
              <div style="font-size:13px;font-weight:600;">Show this code at the counter</div>
            </div>
          `}

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:12px;">Pickup timeline</h3>
            <div class="timeline">
              ${steps.map((st) => `
                <div class="tl-item ${st.s}">
                  <div class="tl-dot">${st.s==='done'?'✓':''}</div>
                  <div class="tl-title">${st.t}</div>
                  <div class="tl-time">${st.time}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <strong style="font-size:14px;">Ghiza Family Restaurant</strong>
            <p style="font-size:12.5px;color:var(--text-muted);margin:4px 0 10px;">${window.GHIZA_DATA.restaurant.address}</p>
            <button class="btn btn-outline btn-block" onclick="showToast('Opening Directions to MG Road, Vijayawada')">Get directions ↗</button>
          </div>

          ${sched ? `<button class="btn btn-danger-outline btn-block" style="margin-top:12px;" onclick="showToast('Order #GHZ-4820 cancelled — refund initiated')">Cancel order</button>` : ''}
        </div>
      `,
    };
  }

  // 10. My Orders
  function screen10Orders(state) {
    if (state.viewState === 'empty') {
      return {
        body: `
          ${customerHeader(state, 'My orders', true)}
          <div class="state-box" style="margin-top:30px;">
            <div class="state-icon">🧾</div>
            <h2>No orders yet</h2>
            <p style="color:var(--text-muted);font-size:13px;">Your past and active orders from Ghiza will appear here.</p>
            <button class="btn btn-primary" onclick="setViewState('normal');goCustomer(1)">Order now</button>
          </div>
        `,
      };
    }
    const alt = renderGenericState(state.viewState, 'Orders');
    if (alt) return { body: customerHeader(state, 'My orders', true) + alt };

    const tab = state.ordersTab || 'active';
    return {
      body: `
        ${customerHeader(state, 'My orders', true)}
        <div class="section">
          <div class="segmented" style="margin-bottom:14px;">
            <button class="seg-btn ${tab==='active'?'active':''}" onclick="state.ordersTab='active';render()">Active (1)</button>
            <button class="seg-btn ${tab==='past'?'active':''}" onclick="state.ordersTab='past';render()">Past (2)</button>
          </div>

          ${tab === 'active' ? `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong>#GHZ-4821</strong>
                <span class="chip chip-gold">Delivery</span>
              </div>
              <p style="font-size:12px;color:var(--text-subtle);">Today, 11:08 AM</p>
              <p style="font-size:13px;margin:8px 0;">1× Chicken Mandi (2p), 1× Chicken 65, 2× Mint Lime</p>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>Rs 912 • Out for delivery</strong>
                <button class="btn btn-primary btn-sm" onclick="goCustomer(8)">Track</button>
              </div>
            </div>
          ` : window.GHIZA_DATA.pastOrders.map((o) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong>#${o.id}</strong>
                <span class="chip chip-neutral">${o.type}</span>
              </div>
              <p style="font-size:12px;color:var(--text-subtle);">${o.date}</p>
              <p style="font-size:13px;margin:8px 0;">${o.itemsSummary}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong>${rs(o.total)} • ${o.status}</strong>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-ghost btn-sm" onclick="showToast('Full bill & GST receipt shown for #${o.id}')">Bill</button>
                  <button class="btn btn-outline btn-sm" onclick="goCustomer(4)">Reorder</button>
                </div>
              </div>
            </div>
          `).join('')}

          <div class="card" style="background:var(--accent-soft);border-color:#E6CF96;">
            <strong style="font-size:13px;">Need help with a past order?</strong>
            <p style="font-size:12px;color:var(--text-muted);margin:4px 0 8px;">Our counter team replies within 5 minutes during open hours.</p>
            <a href="#" style="font-weight:700;font-size:13px;" onclick="event.preventDefault();goCustomer(12)">Contact Ghiza Support →</a>
          </div>
        </div>
      `,
    };
  }

  // 11. Account & Addresses
  function screen11Account(state) {
    const alt = renderGenericState(state.viewState, 'Account');
    if (alt) return { body: customerHeader(state, 'Account', true) + alt };

    const u = window.GHIZA_DATA.user;
    return {
      body: `
        ${customerHeader(state, 'Account', true)}
        <div class="section">
          <div class="card" style="display:flex;align-items:center;gap:12px;">
            <div style="width:52px;height:52px;border-radius:50%;background:var(--primary);color:#fff;font-family:var(--font-serif);font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center;">K</div>
            <div>
              <h2 style="font-size:18px;">${u.name}</h2>
              <p style="font-size:12.5px;color:var(--text-muted);">${u.phone}</p>
            </div>
          </div>

          <div class="card">
            <h3 style="font-size:15.5px;margin-bottom:10px;">Saved addresses</h3>
            ${window.GHIZA_DATA.addresses.map((a) => `
              <div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                <div>
                  <strong>${a.label}</strong>
                  <p style="font-size:12px;color:var(--text-muted);">${a.line}, ${a.landmark}</p>
                </div>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-ghost btn-sm" onclick="showToast('Edit ${a.label} address')">Edit</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" onclick="showToast('Address removed')">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="card" style="padding:6px;">
            <button class="rail-btn" style="min-height:48px;" onclick="goCustomer(10)">🧾 &nbsp;My orders</button>
            <button class="rail-btn" style="min-height:48px;" onclick="goCustomer(12)">📞 &nbsp;Help & Contact</button>
            <button class="rail-btn" style="min-height:48px;color:var(--danger);" onclick="showToast('Data deletion request submitted. We will confirm via SMS within 48 hrs.')">🔒 &nbsp;Privacy settings • Request data deletion</button>
            <button class="rail-btn" style="min-height:48px;" onclick="goCustomer(3)">🚪 &nbsp;Log out</button>
          </div>
        </div>
      `,
    };
  }

  // 12. About & Contact
  function screen12About(state) {
    const alt = renderGenericState(state.viewState, 'Restaurant info');
    if (alt) return { body: customerHeader(state, 'About Ghiza', true) + alt };

    const R = window.GHIZA_DATA.restaurant;
    return {
      body: `
        ${customerHeader(state, 'About & contact', true)}
        <div>
          <img src="assets/dishes/restaurant-cover.png" alt="Ghiza restaurant interior" style="width:100%;height:170px;object-fit:cover;">
          <div class="section">
            <h1 style="font-size:21px;margin-bottom:4px;">${R.name}</h1>
            <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px;">${R.cuisine}</p>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
              <button class="btn btn-primary" onclick="showToast('Dialing ${R.phone}')">📞 Call</button>
              <button class="btn btn-outline" onclick="showToast('Opening map directions')">🗺️ Directions</button>
            </div>

            <div class="card">
              <h3 style="font-size:15.5px;margin-bottom:8px;">Address</h3>
              <div class="map-box" style="height:120px;margin-bottom:8px;">
                <div class="map-pin">Ghiza Mandi</div>
                <div class="map-label">MG Road, Vijayawada</div>
              </div>
              <p style="font-size:12.5px;color:var(--text-muted);">${R.address}</p>
            </div>

            <div class="card">
              <h3 style="font-size:15.5px;margin-bottom:8px;">Opening hours</h3>
              ${R.hours.map((h) => `
                <div style="display:flex;justify-content:space-between;font-size:12.5px;padding:4px 0;border-bottom:1px solid var(--border);">
                  <span style="font-weight:600;">${h.day}</span>
                  <span style="color:var(--text-muted);">${h.time}</span>
                </div>
              `).join('')}
            </div>

            <div style="text-align:center;font-size:11.5px;color:var(--text-subtle);margin-top:16px;padding-bottom:12px;">
              <p style="font-weight:700;margin-bottom:6px;">FSSAI Licence No: ${R.fssai}</p>
              <div style="display:flex;justify-content:center;gap:14px;">
                <a href="#" onclick="event.preventDefault()">Terms</a>
                <a href="#" onclick="event.preventDefault()">Privacy</a>
                <a href="#" onclick="event.preventDefault()">Refund policy</a>
              </div>
            </div>
          </div>
        </div>
      `,
    };
  }

  // 13. Closed / Ordering Paused overlay
  function renderClosedOverlay(state) {
    return `
      <div class="closed-overlay">
        <div class="closed-card">
          <div style="font-size:48px;margin-bottom:8px;">🌙</div>
          <h2 style="font-size:21px;margin-bottom:8px;">We are closed now</h2>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:18px;">
            Next opening: <strong>${window.GHIZA_DATA.restaurant.nextOpening}</strong>.<br>
            You can browse the menu behind this notice or pre-order for later.
          </p>
          <button class="btn btn-primary btn-block" onclick="state.whenMode='schedule';goCustomer(5)">Schedule an order for later</button>
          <button class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="goCustomer(1)">Browse menu</button>
        </div>
      </div>
    `;
  }

  window.renderCustomerScreen = function (screenId, state) {
    switch (Number(screenId)) {
      case 1: return screen1Home(state, false, false);
      case 2: return screen1Home(state, true, false);
      case 3: return screen3Otp(state);
      case 4: return screen4Cart(state);
      case 5: return screen5CheckoutDelivery(state);
      case 6: return screen6CheckoutTakeaway(state);
      case 7: return screen7PaymentResult(state);
      case 8: return screen8TrackDelivery(state);
      case 9: return screen9TrackTakeaway(state);
      case 10: return screen10Orders(state);
      case 11: return screen11Account(state);
      case 12: return screen12About(state);
      case 13: return screen1Home(state, false, true);
      default: return screen1Home(state);
    }
  };
})();
