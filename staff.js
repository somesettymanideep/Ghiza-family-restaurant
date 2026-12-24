// All 13 Staff Screens (Tablet & Desktop, screens 14–26)
window.STAFF_SCREENS = [
  { id: 14, title: 'Staff login' },
  { id: 15, title: 'Counter: live orders' },
  { id: 16, title: 'New order alert' },
  { id: 17, title: 'Order detail panel' },
  { id: 18, title: 'Delivery assignment' },
  { id: 19, title: 'Scheduled orders' },
  { id: 20, title: 'Kitchen display (dark)' },
  { id: 21, title: 'Menu manager' },
  { id: 22, title: 'Owner overview' },
  { id: 23, title: 'Reports' },
  { id: 24, title: 'Settings' },
  { id: 25, title: 'Staff & roles' },
  { id: 26, title: 'System health' },
];

(function () {
  const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;

  function staffShell(activeId, state, innerHtml, pageTitle) {
    if (state.viewState === 'loading') {
      innerHtml = `<div class="card"><div class="skeleton" style="height:36px;width:40%;margin-bottom:14px;"></div><div class="skeleton" style="height:220px;"></div><p style="text-align:center;color:var(--text-muted);margin-top:10px;">Loading ${pageTitle}...</p></div>`;
    } else if (state.viewState === 'error') {
      innerHtml = `<div class="state-box card"><div class="state-icon" style="background:var(--danger-bg);color:var(--danger);">⚠️</div><h3>Failed to load ${pageTitle}</h3><p style="color:var(--text-muted);">API request timed out. Please retry.</p><button class="btn btn-primary" onclick="setViewState('normal')">Retry</button></div>`;
    } else if (state.viewState === 'empty') {
      innerHtml = `<div class="state-box card"><div class="state-icon">📭</div><h3>No records found</h3><p style="color:var(--text-muted);">Try changing your date range or filters.</p><button class="btn btn-outline" onclick="setViewState('normal')">Reset view</button></div>`;
    }

    const nav = [
      { id: 15, icon: '📋', label: 'Orders', badge: '1' },
      { id: 19, icon: '🗓️', label: 'Scheduled' },
      { id: 20, icon: '👨‍🍳', label: 'Kitchen KDS' },
      { id: 21, icon: '🍽️', label: 'Menu' },
      { id: 22, icon: '📊', label: 'Overview' },
      { id: 23, icon: '📈', label: 'Reports' },
      { id: 24, icon: '⚙️', label: 'Settings' },
      { id: 25, icon: '👥', label: 'Staff & roles' },
      { id: 26, icon: '🩺', label: 'System health' },
    ];

    return `
      <div class="staff-layout">
        <aside class="staff-sidebar">
          <div class="staff-sidebar-brand">
            <img src="assets/logo.png" alt="Ghiza">
            <div>
              <div style="font-family:var(--font-serif);font-weight:700;font-size:15px;">Ghiza Staff</div>
              <div style="font-size:10.5px;color:#A9BDB6;">MG Road • Vijayawada</div>
            </div>
          </div>
          ${nav.map((n) => `
            <button class="staff-nav-btn ${Number(activeId) === n.id ? 'active' : ''}" onclick="goStaff(${n.id})">
              <span>${n.icon}</span><span>${n.label}</span>
              ${n.badge ? `<span class="nav-badge">${n.badge}</span>` : ''}
            </button>
          `).join('')}
          <div style="flex:1;"></div>
          <button class="staff-nav-btn" onclick="goStaff(14)">🚪 Log out</button>
        </aside>

        <div class="staff-main">
          <header class="staff-topbar">
            <h2 style="font-size:19px;margin-right:auto;">${pageTitle}</h2>
            <label class="toggle">
              <input type="checkbox" ${state.staffOpen ? 'checked' : ''} onchange="state.staffOpen=this.checked;showToast(this.checked?'Restaurant OPEN':'Restaurant CLOSED');render()">
              <span class="toggle-track"></span>
              <span>${state.staffOpen ? 'Open' : 'Closed'}</span>
            </label>
            <button class="btn btn-outline btn-sm" onclick="showToast('Ordering paused for 15 minutes')">⏸ Pause ordering</button>
            <span class="chip chip-open">🔊 Sound on</span>
            <span class="chip chip-neutral">11:10 AM IST</span>
          </header>
          <main class="staff-content">${innerHtml}</main>
        </div>
      </div>
    `;
  }

  // 14. Staff Login
  function screen14Login(state) {
    return `
      <div style="min-height:700px;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--bg);">
        <div class="card" style="width:100%;max-width:420px;padding:28px;">
          <div style="text-align:center;margin-bottom:20px;">
            <img src="assets/logo.png" alt="Ghiza" style="width:72px;height:72px;border-radius:50%;margin:0 auto 10px;border:2px solid var(--accent);background:#fff;object-fit:cover;">
            <h1 style="font-size:24px;">Ghiza Staff Portal</h1>
            <p style="color:var(--text-muted);font-size:13px;">${state.staffAuthStep===2 ? 'Two-step verification for Owner / Admin' : 'Sign in to manage orders & kitchen'}</p>
          </div>
          ${state.staffAuthStep === 1 ? `
            <div class="field"><label>Username or phone</label><input class="input" value="syed.irfan"></div>
            <div class="field"><label>Password</label><input class="input ${state.staffLoginErr?'input-error':''}" type="password" value="••••••••"></div>
            ${state.staffLoginErr ? `<div class="banner banner-danger">⚠️ Incorrect password. Please try again.</div>` : ''}
            <button class="btn btn-primary btn-block" onclick="state.staffAuthStep=2;state.staffLoginErr=false;render()">Log in</button>
            <div style="display:flex;justify-content:space-between;margin-top:14px;font-size:12.5px;">
              <a href="#" onclick="event.preventDefault();showToast('Password reset link sent to Owner phone')">Forgot password?</a>
              <a href="#" onclick="event.preventDefault();state.staffLoginErr=true;render()">Show error state</a>
            </div>
          ` : `
            <label style="font-weight:700;font-size:13px;display:block;text-align:center;">Enter 6-digit authenticator code</label>
            <div class="otp-row">
              ${[4,8,2,1,0,9].map((d) => `<input class="otp-box" maxlength="1" value="${d}">`).join('')}
            </div>
            <button class="btn btn-primary btn-block" onclick="state.staffAuthStep=1;goStaff(15)">Verify & open dashboard</button>
            <button class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="state.staffAuthStep=1;render()">← Back</button>
          `}
        </div>
      </div>
    `;
  }

  // 15. Counter: Live Orders Board (Kanban)
  function screen15Kanban(state) {
    const cols = [
      { key: 'new', title: 'New', action: 'Accept', next: 16 },
      { key: 'preparing', title: 'Preparing', action: 'Mark ready', next: 20 },
      { key: 'ready', title: 'Ready', action: 'Assign rider', next: 18 },
      { key: 'out', title: 'Out / Pickup', action: 'Complete', next: 17 },
      { key: 'completed', title: 'Completed', action: 'View bill', next: 17 },
    ];
    const html = `
      <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
        <button class="btn btn-accent btn-sm" onclick="goStaff(16)">🔔 Open new order alert (#GHZ-4821)</button>
        <button class="btn btn-outline btn-sm" onclick="goStaff(17)">Open detail side panel</button>
        <button class="btn btn-ghost btn-sm" onclick="goStaff(20)">Open Kitchen KDS</button>
      </div>
      <div class="kanban">
        ${cols.map((col) => {
          const orders = window.GHIZA_DATA.staffOrders.filter((o) => o.status === col.key);
          return `
            <div class="kanban-col">
              <div class="kanban-head">
                <span>${col.title}</span>
                <span class="chip chip-neutral">${orders.length}</span>
              </div>
              ${orders.map((o) => `
                <div class="order-card ${col.key==='new'?'flash-new':''}" onclick="state.selectedOrderId='${o.id}';goStaff(${col.next})">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>#${o.id}</strong>
                    <span style="font-size:11.5px;font-weight:700;color:${o.timerMin>25?'var(--danger)':o.timerMin>15?'var(--warning)':'var(--text-muted)'};">⏱ ${o.timerMin}m</span>
                  </div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <span class="chip ${o.type==='Delivery'?'chip-info':'chip-gold'}" style="font-size:10.5px;">${o.type}</span>
                    ${o.scheduled ? `<span class="chip chip-warn" style="font-size:10px;">🗓 ${o.scheduled}</span>` : ''}
                    <span class="chip ${o.paid?'chip-open':'chip-danger'}" style="font-size:10px;">${o.paid?'Paid':'COD'}</span>
                  </div>
                  <div style="font-size:12px;color:var(--text-muted);">
                    ${o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:7px;">
                    <strong>${rs(o.total)}</strong>
                    <button class="btn ${col.key==='new'?'btn-accent':'btn-primary'} btn-sm" onclick="event.stopPropagation();advanceOrder('${o.id}','${col.key}')">${col.action}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        }).join('')}
      </div>
    `;
    return staffShell(15, state, html, 'Live orders board');
  }

  // 16. New Order Alert & Accept
  function screen16Alert(state) {
    const o = window.GHIZA_DATA.staffOrders[0];
    const html = `
      <div class="card" style="border:3px solid var(--accent);padding:24px;max-width:860px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <span class="chip chip-gold" style="margin-bottom:6px;">🔔 NEW INCOMING ORDER</span>
            <h1 style="font-size:38px;">#${o.id}</h1>
            <p style="font-size:15px;color:var(--text-muted);">${o.customer} • ${o.type} • <strong style="color:var(--success);">Paid (${o.payMethod})</strong></p>
          </div>
          <div style="background:var(--danger-bg);color:var(--danger);padding:12px 18px;border-radius:12px;text-align:center;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;">Respond within</div>
            <div style="font-family:var(--font-serif);font-size:28px;font-weight:800;">04:18</div>
          </div>
        </div>

        <div class="card" style="background:var(--bg);margin-bottom:18px;">
          ${o.items.map((i) => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border);">
              <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;">
                <span>${i.qty}× ${i.name}</span><span>${rs(i.price)}</span>
              </div>
              ${i.notes ? `<div style="font-size:13px;color:var(--accent-dark);font-weight:600;margin-top:3px;">Note: ${i.notes}</div>` : ''}
            </div>
          `).join('')}
          <div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800;padding-top:12px;">
            <span>Total</span><span>${rs(o.total)}</span>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div class="card" style="background:var(--primary-soft);border-color:rgba(13,92,71,0.3);">
            <strong style="display:block;margin-bottom:8px;">Preparation time</strong>
            <div class="chip-row" style="margin-bottom:12px;">
              ${[15, 20, 30, 45].map((m) => `<button class="slot-chip ${state.prepMin===m?'active':''}" onclick="state.prepMin=${m};render()">${m} min</button>`).join('')}
            </div>
            <button class="btn btn-primary btn-block" onclick="showToast('Accepted #${o.id} (${state.prepMin} min) — sent to Kitchen');goStaff(20)">✓ Accept & send to kitchen</button>
          </div>
          <div class="card" style="background:var(--danger-bg);border-color:#F5B7B7;">
            <label style="font-weight:700;display:block;margin-bottom:8px;">Reject reason</label>
            <select class="select" style="margin-bottom:12px;">
              <option>Item unavailable</option>
              <option>Too busy</option>
              <option>Outside area</option>
            </select>
            <button class="btn btn-danger btn-block" onclick="showToast('Order #${o.id} rejected & refund triggered');goStaff(15)">✕ Reject order</button>
          </div>
        </div>
      </div>
    `;
    return staffShell(16, state, html, 'New order alert');
  }

  // 17. Order Detail Side Panel
  function screen17Detail(state) {
    const o = window.GHIZA_DATA.staffOrders.find((x) => x.id === state.selectedOrderId) || window.GHIZA_DATA.staffOrders[1];
    const html = `
      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div>
              <h2 style="font-size:22px;">Order #${o.id}</h2>
              <span class="chip ${o.type==='Delivery'?'chip-info':'chip-gold'}">${o.type}</span>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="goStaff(15)">← Board</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;background:var(--bg);border-radius:10px;margin-bottom:12px;">
            <div><strong>${o.customer}</strong><div style="font-size:12.5px;color:var(--text-muted);">${o.phone}</div></div>
            <button class="btn btn-primary btn-sm" onclick="showToast('Calling ${o.customer}...')">📞 Call</button>
          </div>
          <p style="font-size:13px;margin-bottom:12px;"><strong>Address:</strong> ${o.address} <a href="#" onclick="event.preventDefault();showToast('Opening map pin')">Map ↗</a></p>
          <h4 style="margin:10px 0 6px;">Items</h4>
          ${o.items.map((i) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);"><span><strong>${i.qty}×</strong> ${i.name}${i.notes?`<br><small style="color:var(--accent-dark);">Note: ${i.notes}</small>`:''}</span><strong>${rs(i.price)}</strong></div>`).join('')}
          <div style="margin-top:10px;">
            <div class="bill-row"><span>Subtotal</span><span>${rs(o.subtotal)}</span></div>
            <div class="bill-row"><span>Delivery fee</span><span>${rs(o.deliveryFee)}</span></div>
            <div class="bill-row"><span>GST (5%)</span><span>${rs(o.tax)}</span></div>
            ${o.discount?`<div class="bill-row discount"><span>Discount</span><span>−${rs(o.discount)}</span></div>`:''}
            <div class="bill-row total"><span>Total</span><span>${rs(o.total)}</span></div>
            <p style="font-size:11.5px;color:var(--text-subtle);margin-top:6px;">Payment: ${o.payMethod} • Ref: ${o.payRef}</p>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${o.type === 'Takeaway' ? `
            <div class="card" style="border:2px solid var(--accent);background:var(--accent-soft);">
              <h3 style="font-size:16px;margin-bottom:6px;">Verify takeaway pickup code</h3>
              <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px;">Ask the customer for their 4-digit pickup code (demo: <strong>${o.pickupCode || '4927'}</strong>).</p>
              <div style="display:flex;gap:8px;">
                <input class="input" maxlength="4" placeholder="4-digit code" value="${state.verifyCodeInput || ''}" oninput="state.verifyCodeInput=this.value">
                <button class="btn btn-primary" onclick="showToast('Code verified — handed over to ${o.customer}!')">Verify & hand over</button>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <h3 style="font-size:16px;margin-bottom:10px;">Status history</h3>
            <div class="timeline">
              ${o.history.map((h) => `<div class="tl-item done"><div class="tl-dot">✓</div><div class="tl-title">${h.label}</div><div class="tl-time">${h.time}</div></div>`).join('')}
            </div>
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button class="btn btn-outline" onclick="showToast('Printing customer bill...')">🖨️ Print bill</button>
              <button class="btn btn-outline" onclick="showToast('Printing kitchen ticket (KOT)...')">🧾 Kitchen ticket</button>
            </div>
            <button class="btn btn-danger-outline" onclick="state.showRefundModal=true;render()">Cancel & refund order</button>
          </div>
        </div>
      </div>
      ${state.showRefundModal ? `
        <div class="staff-modal-bg" onclick="if(event.target===this){state.showRefundModal=false;render();}">
          <div class="staff-modal">
            <h2 style="font-size:20px;margin-bottom:8px;">Cancel & refund #${o.id}?</h2>
            <p style="color:var(--text-muted);font-size:13px;margin-bottom:12px;">This will refund <strong>${rs(o.total)}</strong> via ${o.payMethod}.</p>
            <div class="field"><label>Reason</label><select class="select"><option>Item unavailable</option><option>Customer requested</option><option>Kitchen delay</option></select></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button class="btn btn-ghost" onclick="state.showRefundModal=false;render()">Close</button>
              <button class="btn btn-danger" onclick="state.showRefundModal=false;showToast('Refund of ${rs(o.total)} initiated');goStaff(15)">Confirm cancel & refund</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
    return staffShell(17, state, html, `Order detail • #${o.id}`);
  }

  // 18. Delivery Assignment
  function screen18Delivery(state) {
    const mode = state.delAssignState || 'assigned';
    const html = `
      <div class="card" style="max-width:780px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:20px;">Delivery Partner • #GHZ-4819</h2>
          <div class="segmented" style="grid-template-columns:repeat(4,auto);">
            ${['searching','assigned','timeout','delivered'].map((st) => `<button class="seg-btn ${mode===st?'active':''}" style="padding:0 10px;font-size:12px;" onclick="state.delAssignState='${st}';render()">${st}</button>`).join('')}
          </div>
        </div>

        ${mode === 'searching' ? `
          <div class="state-box"><div class="spinner"></div><h3>Searching for a Shadowfax rider...</h3><p style="color:var(--text-muted);">Quoted cost: <strong>Rs 48</strong> • Usually takes 1–3 min.</p></div>
        ` : mode === 'assigned' ? `
          <div class="banner banner-success">✓ Rider assigned via <strong>Shadowfax</strong> • Cost per delivery: <strong>Rs 48</strong></div>
          <div class="card" style="background:var(--bg);display:flex;justify-content:space-between;align-items:center;">
            <div><strong>Ramesh Naik</strong><div style="font-size:12.5px;color:var(--text-muted);">+91 94402 11890 • AP 16 DQ 4421 • Arriving in 6 min</div></div>
            <button class="btn btn-primary btn-sm" onclick="showToast('Calling rider...')">📞 Call</button>
          </div>
        ` : mode === 'timeout' ? `
          <div class="banner banner-danger">⚠️ No rider found after 10 minutes with Shadowfax.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="state.delAssignState='searching';render()">Retry Shadowfax</button>
            <button class="btn btn-accent" onclick="showToast('Switched to Porter Hyperlocal (Rs 52)')">Switch partner</button>
          </div>
        ` : `
          <div class="banner banner-success">✓ Delivered with photo proof at 11:44 AM by Ramesh Naik (Shadowfax)</div>
          <p style="font-size:13px;color:var(--text-muted);">Delivery cost charged: <strong>Rs 48</strong></p>
        `}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">
          <button class="btn btn-primary btn-sm" onclick="state.delAssignState='searching';render()">Book now</button>
          <button class="btn btn-outline btn-sm" onclick="showToast('Reassigning rider...')">Reassign</button>
          <button class="btn btn-ghost btn-sm" onclick="showToast('Rider booking cancelled')">Cancel rider</button>
          <button class="btn btn-accent btn-sm" onclick="showToast('Switched to Own Rider Fleet (Rs 34)')">Switch to own rider</button>
        </div>
      </div>
    `;
    return staffShell(18, state, html, 'Delivery assignment');
  }

  // 19. Scheduled Orders
  function screen19Scheduled(state) {
    const view = state.schedView || 'day';
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div class="chip-row">
          ${['Today','Tomorrow','This week'].map((f) => `<button class="slot-chip ${state.schedFilter===f?'active':''}" onclick="state.schedFilter='${f}';render()">${f}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="segmented" style="grid-template-columns:1fr 1fr;width:190px;">
            <button class="seg-btn ${view==='day'?'active':''}" onclick="state.schedView='day';render()">Day view</button>
            <button class="seg-btn ${view==='list'?'active':''}" onclick="state.schedView='list';render()">List</button>
          </div>
          <button class="btn btn-outline btn-sm" onclick="showToast('Edit capacity modal opened')">Edit capacity</button>
        </div>
      </div>

      ${view === 'day' ? `
        <div class="card">
          ${window.GHIZA_DATA.slots.map((s) => {
            const pct = Math.round((s.used / s.cap) * 100);
            const cls = pct >= 100 ? 'full' : pct >= 70 ? 'warn' : '';
            return `
              <div style="display:grid;grid-template-columns:90px 1fr 120px;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
                <strong>${s.time}</strong>
                <div>
                  <div class="cap-track"><div class="cap-fill ${cls}" style="width:${pct}%"></div></div>
                </div>
                <span style="text-align:right;font-weight:700;font-size:12.5px;color:${pct>=100?'var(--danger)':'var(--text-muted)'};">${s.used} of ${s.cap} used ${pct>=100?'• FULL':''}</span>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Slot time</th><th>Order</th><th>Type</th><th>Items</th><th>Send to kitchen</th></tr></thead>
          <tbody>
            <tr><td>8:30 PM, Sat 27 Dec</td><td><strong>#GHZ-4819</strong></td><td><span class="chip chip-info">Delivery</span></td><td>2 items</td><td>8:05 PM</td></tr>
            <tr><td>7:00 PM, Today</td><td><strong>#GHZ-4826</strong></td><td><span class="chip chip-gold">Takeaway</span></td><td>4 items</td><td>6:35 PM</td></tr>
          </tbody>
        </table></div>
      `}
    `;
    return staffShell(19, state, html, 'Scheduled orders');
  }

  // 20. Kitchen Display (FULL-SCREEN DARK MODE — NO prices, NO customer phone numbers!)
  function screen20Kds(state) {
    const activeTickets = window.GHIZA_DATA.staffOrders.filter((o) => o.status !== 'completed');
    return `
      <div class="kds-screen">
        <div class="kds-header">
          <div>
            <h1 style="color:#fff;font-size:28px;">Ghiza Kitchen Display</h1>
            <p style="color:#9EB3AC;font-size:14px;">Active tickets: ${activeTickets.length} • Prices & phone numbers hidden</p>
          </div>
          <button class="btn btn-outline" style="color:#fff;border-color:#4A6B60;background:transparent;" onclick="goStaff(15)">← Back to counter</button>
        </div>
        <div class="kds-grid">
          ${activeTickets.map((o) => {
            const urgency = o.timerMin > 25 ? 'red' : o.timerMin > 12 ? 'amber' : '';
            return `
              <div class="kds-ticket ${urgency}">
                <div class="kds-ticket-head">
                  <div>
                    <div class="kds-num">#${o.id}</div>
                    <span class="chip" style="background:rgba(255,255,255,0.16);color:#fff;">${o.type}${o.scheduled?' • SCHED':''}</span>
                  </div>
                  <div class="kds-timer">${o.timerMin}m</div>
                </div>
                <div class="kds-items">
                  ${o.items.map((i) => `
                    <div>
                      <div class="kds-item">${i.qty} × ${i.name}</div>
                      ${i.notes ? `<div class="kds-note" style="margin-top:6px;">⚠ ${i.notes}</div>` : ''}
                    </div>
                  `).join('')}
                </div>
                <button class="kds-ready-btn" onclick="showToast('#${o.id} marked READY!');goStaff(15)">✓ MARK READY</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 21. Menu Manager
  function screen21MenuManager(state) {
    const html = `
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;">
        <div class="card" style="width:220px;flex-shrink:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong>Categories</strong>
            <button class="btn btn-primary btn-sm" onclick="showToast('Add category modal')">+ Add</button>
          </div>
          ${window.GHIZA_DATA.categories.map((c) => `
            <div style="padding:9px 8px;border-bottom:1px solid var(--border);display:flex;gap:8px;align-items:center;font-weight:600;cursor:grab;">
              <span style="color:var(--text-subtle);">⋮⋮</span> ${c}
            </div>
          `).join('')}
        </div>
        <div style="flex:1;min-width:300px;">
          <div class="card" style="margin-bottom:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="margin-right:auto;">Bulk actions:</strong>
            <button class="btn btn-ghost btn-sm" onclick="showToast('Selected items marked sold out')">Mark sold out</button>
            <button class="btn btn-ghost btn-sm" onclick="showToast('Category updated')">Change category</button>
          </div>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Type</th><th>Available</th><th></th></tr></thead>
            <tbody>
              ${window.GHIZA_DATA.dishes.slice(0, 7).map((d) => `
                <tr>
                  <td><div style="display:flex;align-items:center;gap:10px;"><img src="${d.photo}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;"><strong>${d.name}</strong></div></td>
                  <td>${d.category}</td>
                  <td><strong>${rs(d.price)}</strong></td>
                  <td><span class="diet-mark ${d.isVeg?'':'nonveg'}"></span></td>
                  <td><label class="toggle"><input type="checkbox" ${d.soldOut?'':'checked'} onchange="d=window.GHIZA_DATA.dishes.find(x=>x.id==='${d.id}');d.soldOut=!this.checked;showToast('${d.name} updated')"><span class="toggle-track"></span></label></td>
                  <td><button class="btn btn-outline btn-sm" onclick="state.editDishId='${d.id}';render()">Edit</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table></div>
        </div>
      </div>
      ${state.editDishId ? (() => {
        const d = window.GHIZA_DATA.dishes.find((x) => x.id === state.editDishId);
        return `
          <div class="staff-modal-bg" onclick="if(event.target===this){state.editDishId=null;render();}">
            <div class="staff-modal">
              <h2 style="margin-bottom:12px;">Edit ${d.name}</h2>
              <div class="field"><label>Name</label><input class="input" value="${d.name}"></div>
              <div class="field"><label>Description</label><textarea class="textarea">${d.desc}</textarea></div>
              <div class="grid-2">
                <div class="field"><label>Base Price (Rs)</label><input class="input" value="${d.price}"></div>
                <div class="field"><label>Tax rate</label><select class="select"><option>GST 5%</option><option>GST 12%</option></select></div>
              </div>
              <div class="field"><label>Available days & hours</label><input class="input" value="Daily, 12:00 PM – 11:30 PM"></div>
              <div style="display:flex;gap:8px;justify-content:flex-end;">
                <button class="btn btn-ghost" onclick="state.editDishId=null;render()">Cancel</button>
                <button class="btn btn-primary" onclick="state.editDishId=null;showToast('Menu item saved');render()">Save changes</button>
              </div>
            </div>
          </div>
        `;
      })() : ''}
    `;
    return staffShell(21, state, html, 'Menu manager');
  }

  // SVG Chart Helpers
  function barChartSvg(values, labels) {
    const max = Math.max(...values);
    const bars = values.map((v, i) => {
      const h = (v / max) * 110;
      const x = i * 32 + 12;
      return `<rect x="${x}" y="${125 - h}" width="22" height="${h}" rx="5" fill="#0D5C47" opacity="${i===8?'1':'0.78'}"/><text x="${x+11}" y="140" font-size="9" text-anchor="middle" fill="#52635D">${labels[i]}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${values.length * 32 + 20} 148" style="width:100%;height:150px;">${bars}</svg>`;
  }

  function lineChartSvg(values) {
    const max = Math.max(...values);
    const pts = values.map((v, i) => `${(i / (values.length - 1)) * 380 + 10},${125 - (v / max) * 100}`).join(' ');
    return `<svg viewBox="0 0 400 140" style="width:100%;height:145px;"><polyline fill="none" stroke="#C8962E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/><line x1="10" y1="126" x2="390" y2="126" stroke="#DDD8CC"/></svg>`;
  }

  // 22. Owner Dashboard: Overview
  function screen22Overview(state) {
    const R = window.GHIZA_DATA.reportsData;
    const html = `
      <div class="banner banner-success" style="justify-content:space-between;align-items:center;">
        <span>🟢 Last backup: <strong>tonight 2:00 AM, OK</strong></span>
        <select class="select" style="width:auto;min-height:36px;"><option>Today</option><option>Last 7 days</option><option>Last 30 days</option></select>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Sales today</div><div class="kpi-val">Rs 64,280</div><div class="kpi-delta">▲ 12% vs yesterday</div></div>
        <div class="kpi-card"><div class="kpi-label">Orders</div><div class="kpi-val">118</div><div class="kpi-delta">▲ 8 orders</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg order value</div><div class="kpi-val">Rs 545</div><div class="kpi-delta">▲ 3.4%</div></div>
        <div class="kpi-card"><div class="kpi-label">Cancelled</div><div class="kpi-val">3</div><div class="kpi-delta down">Rs 1,240 refunded</div></div>
        <div class="kpi-card"><div class="kpi-label">Delivery cost</div><div class="kpi-val">Rs 3,840</div><div class="kpi-delta">Avg Rs 48/order</div></div>
      </div>

      <div class="grid-3" style="margin-bottom:16px;">
        <div class="card"><h3 style="font-size:15px;margin-bottom:6px;">Sales by hour</h3>${barChartSvg(R.hourly, ['12p','1p','2p','3p','4p','5p','6p','7p','8p','9p','10p','11p'])}</div>
        <div class="card"><h3 style="font-size:15px;margin-bottom:6px;">Last 30 days</h3>${lineChartSvg(R.daily30)}</div>
        <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
          <h3 style="font-size:15px;margin-bottom:8px;align-self:flex-start;">Order split</h3>
          <svg viewBox="0 0 120 120" style="width:120px;height:120px;">
            <circle cx="60" cy="60" r="44" fill="none" stroke="#0D5C47" stroke-width="18" stroke-dasharray="155 276" transform="rotate(-90 60 60)"/>
            <circle cx="60" cy="60" r="44" fill="none" stroke="#C8962E" stroke-width="18" stroke-dasharray="77 276" stroke-dashoffset="-155" transform="rotate(-90 60 60)"/>
            <circle cx="60" cy="60" r="44" fill="none" stroke="#1D4ED8" stroke-width="18" stroke-dasharray="44 276" stroke-dashoffset="-232" transform="rotate(-90 60 60)"/>
          </svg>
          <div style="display:flex;gap:10px;font-size:11.5px;margin-top:8px;flex-wrap:wrap;justify-content:center;">
            <span>● Delivery 56%</span><span style="color:var(--accent-dark);">● Takeaway 28%</span><span style="color:var(--info);">● Scheduled 16%</span>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="font-size:16px;margin-bottom:10px;">Top 5 dishes</h3>
          <div class="table-wrap"><table class="data-table" style="min-width:0;">
            <thead><tr><th>Dish</th><th>Qty</th><th>Revenue</th></tr></thead>
            <tbody>${R.topDishes.map((d) => `<tr><td><strong>${d.name}</strong></td><td>${d.qty}</td><td>${rs(d.rev)}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
        <div class="card">
          <h3 style="font-size:16px;margin-bottom:10px;">Payments summary</h3>
          <div class="bill-row"><span>UPI (Razorpay)</span><strong>Rs 41,200</strong></div>
          <div class="bill-row"><span>Credit / Debit Cards</span><strong>Rs 14,880</strong></div>
          <div class="bill-row"><span>Cash on Delivery</span><strong>Rs 8,200</strong></div>
          <div class="bill-row discount" style="color:var(--danger);"><span>Refunds issued</span><strong>−Rs 1,240</strong></div>
          <div class="bill-row total"><span>Net settled</span><span>Rs 63,040</span></div>
        </div>
      </div>
    `;
    return staffShell(22, state, html, 'Owner dashboard: overview');
  }

  // 23. Reports
  function screen23Reports(state) {
    const tab = state.reportTab || 'Delivery';
    const P = window.GHIZA_DATA.reportsData.partners;
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div class="chip-row">
          ${['Sales','Items','Delivery','Payments','Customers'].map((t) => `<button class="slot-chip ${tab===t?'active':''}" onclick="state.reportTab='${t}';render()">${t}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="showToast('Exporting ${tab} report as CSV...')">Export CSV</button>
          <button class="btn btn-primary btn-sm" onclick="showToast('Exporting ${tab} report as PDF...')">Export PDF</button>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px;">${lineChartSvg(window.GHIZA_DATA.reportsData.daily30)}</div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Partner</th><th>Deliveries</th><th>Avg time</th><th>Late</th><th>Cost / delivery</th></tr></thead>
        <tbody>
          ${P.map((p) => `<tr><td><strong>${p.name}</strong></td><td>${p.deliveries}</td><td>${p.avgMin} min</td><td>${p.late}</td><td>${rs(p.costPerDel)}</td></tr>`).join('')}
        </tbody>
        <tfoot><tr><td>Total / Avg</td><td>277</td><td>27 min</td><td>21</td><td>Rs 46</td></tr></tfoot>
      </table></div>
    `;
    return staffShell(23, state, html, `Reports • ${tab}`);
  }

  // 24. Settings
  function screen24Settings(state) {
    const sections = ['Restaurant details','Opening hours & holidays','Delivery','Takeaway','Scheduling','Taxes & charges','Payments','Delivery partners','Notifications','Print','Staff & roles'];
    const cur = state.settingsSec || 'Delivery';
    const html = `
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
        <div class="card" style="width:230px;padding:8px;">
          ${sections.map((s) => `<button class="rail-btn ${cur===s?'active':''}" onclick="state.settingsSec='${s}';render()">${s}</button>`).join('')}
        </div>
        <div class="card" style="flex:1;min-width:300px;">
          ${state.settingsDirty ? `<div class="banner banner-warn">⚠️ You have unsaved changes. Remember to click Save.</div>` : ''}
          <h2 style="font-size:20px;margin-bottom:14px;">${cur}</h2>
          <div class="grid-2">
            <div class="field"><label>Delivery radius (km)</label><input class="input" value="7" oninput="state.settingsDirty=true;render()"></div>
            <div class="field"><label>Minimum order (Rs)</label><input class="input" value="250" oninput="state.settingsDirty=true"></div>
            <div class="field"><label>Base delivery fee (Rs)</label><input class="input" value="40" oninput="state.settingsDirty=true"></div>
            <div class="field"><label>Send-to-kitchen lead time (min)</label><input class="input" value="25" oninput="state.settingsDirty=true"></div>
          </div>
          <div class="map-box" style="margin:10px 0 16px;"><div class="map-radius"></div><div class="map-pin">Ghiza MG Road Hub</div><div class="map-label">7 km delivery circle</div></div>
          <button class="btn btn-primary" onclick="state.settingsDirty=false;showToast('${cur} settings saved');render()">Save changes</button>
        </div>
      </div>
    `;
    return staffShell(24, state, html, 'Settings');
  }

  // 25. Staff & Roles
  function screen25Staff(state) {
    const tab = state.staffRoleTab || 'users';
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <div class="segmented" style="width:240px;">
          <button class="seg-btn ${tab==='users'?'active':''}" onclick="state.staffRoleTab='users';render()">Staff users</button>
          <button class="seg-btn ${tab==='audit'?'active':''}" onclick="state.staffRoleTab='audit';render()">Audit log</button>
        </div>
        <button class="btn btn-primary btn-sm" onclick="state.showAddStaff=true;render()">+ Add staff</button>
      </div>
      ${tab === 'users' ? `
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Role</th><th>Status</th><th>Last login</th></tr></thead>
          <tbody>
            ${window.GHIZA_DATA.staffUsers.map((u) => `<tr><td><strong>${u.name}</strong></td><td>${u.phone}</td><td><span class="chip chip-gold">${u.role}</span></td><td><span class="chip ${u.status==='Active'?'chip-open':'chip-neutral'}">${u.status}</span></td><td>${u.lastLogin}</td></tr>`).join('')}
          </tbody>
        </table></div>
      ` : `
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Old → New</th></tr></thead>
          <tbody>
            ${window.GHIZA_DATA.auditLog.map((l) => `<tr><td>${l.time}</td><td><strong>${l.user}</strong></td><td>${l.action}</td><td>${l.detail}</td></tr>`).join('')}
          </tbody>
        </table></div>
      `}
      ${state.showAddStaff ? `
        <div class="staff-modal-bg" onclick="if(event.target===this){state.showAddStaff=false;render();}">
          <div class="staff-modal">
            <h2 style="margin-bottom:12px;">Add staff member</h2>
            <div class="field"><label>Full name</label><input class="input" placeholder="e.g. Suresh Reddy"></div>
            <div class="field"><label>Phone</label><input class="input" placeholder="+91"></div>
            <div class="field"><label>Role</label><select class="select"><option>Manager</option><option>Kitchen</option><option>Owner</option></select></div>
            <div class="banner banner-info">Permissions: View orders, Accept/reject, Mark ready, Verify pickup code.</div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button class="btn btn-ghost" onclick="state.showAddStaff=false;render()">Cancel</button>
              <button class="btn btn-primary" onclick="state.showAddStaff=false;showToast('Staff member invited via SMS');render()">Save</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
    return staffShell(25, state, html, 'Staff & roles');
  }

  // 26. System Health (Developer Admin)
  function screen26Health(state) {
    const html = `
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Last full backup</div><div class="kpi-val" style="font-size:20px;">2:00 AM OK</div><div class="kpi-delta">S3 ap-south-1</div></div>
        <div class="kpi-card"><div class="kpi-label">Last log upload</div><div class="kpi-val" style="font-size:20px;">4 min ago</div><div class="kpi-delta">Healthy</div></div>
        <div class="kpi-card"><div class="kpi-label">Last restore test</div><div class="kpi-val" style="font-size:20px;">20 Dec OK</div><div class="kpi-delta">Verified</div></div>
        <div class="kpi-card"><div class="kpi-label">Errors (24h)</div><div class="kpi-val" style="font-size:20px;">4</div><div class="kpi-delta">0 critical</div></div>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <h3 style="font-size:16px;margin-bottom:10px;">Server resources</h3>
          <div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;"><span>CPU Usage</span><strong>28%</strong></div><div class="cap-track"><div class="cap-fill" style="width:28%"></div></div></div>
          <div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;"><span>Memory</span><strong>54%</strong></div><div class="cap-track"><div class="cap-fill warn" style="width:54%"></div></div></div>
          <div><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;"><span>Disk (SSD)</span><strong>39%</strong></div><div class="cap-track"><div class="cap-fill" style="width:39%"></div></div></div>
        </div>
        <div class="card">
          <h3 style="font-size:16px;margin-bottom:10px;">External API status</h3>
          <div class="bill-row"><span>Razorpay Payments</span><span class="chip chip-open">Operational</span></div>
          <div class="bill-row"><span>Shadowfax Delivery</span><span class="chip chip-open">Operational</span></div>
          <div class="bill-row"><span>Porter Hyperlocal</span><span class="chip chip-open">Operational</span></div>
          <div class="bill-row"><span>SMS / OTP Gateway</span><span class="chip chip-warn">High latency</span></div>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;margin-bottom:10px;">Failed background jobs</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Job ID</th><th>Task</th><th>Age</th><th>Error</th><th></th></tr></thead>
          <tbody>
            ${window.GHIZA_DATA.failedJobs.map((j) => `
              <tr><td><code>${j.id}</code></td><td>${j.name}</td><td>${j.age}</td><td style="color:var(--danger);">${j.error}</td><td><button class="btn btn-outline btn-sm" onclick="showToast('Retrying ${j.id}...')">Retry</button></td></tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>
    `;
    return staffShell(26, state, html, 'System health (admin)');
  }

  window.renderStaffScreen = function (screenId, state) {
    switch (Number(screenId)) {
      case 14: return screen14Login(state);
      case 15: return screen15Kanban(state);
      case 16: return screen16Alert(state);
      case 17: return screen17Detail(state);
      case 18: return screen18Delivery(state);
      case 19: return screen19Scheduled(state);
      case 20: return screen20Kds(state);
      case 21: return screen21MenuManager(state);
      case 22: return screen22Overview(state);
      case 23: return screen23Reports(state);
      case 24: return screen24Settings(state);
      case 25: return screen25Staff(state);
      case 26: return screen26Health(state);
      default: return screen15Kanban(state);
    }
  };
})();
