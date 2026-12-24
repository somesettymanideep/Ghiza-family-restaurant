import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MOCK_ORDERS, playOrderAlertBeep } from "../api";
import type { StaffOrder, StaffRole } from "../types";

type Tab = "live" | "scheduled" | "kds" | "menu" | "overview" | "reports" | "settings" | "staff" | "health";
const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-IN")}`;

export function StaffDashboard() {
  const [role, setRole] = useState<StaffRole>("OWNER");
  const [tab, setTab] = useState<Tab>("live");
  const [orders, setOrders] = useState<StaffOrder[]>(MOCK_ORDERS);
  const [isOpen, setIsOpen] = useState(true);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<StaffOrder | null>(null);
  const [pickupCodeInput, setPickupCodeInput] = useState("");
  const [adapter, setAdapter] = useState<"mock" | "aggregator" | "own_rider">("mock");
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  // Repeating alert sound for unaccepted PLACED orders
  useEffect(() => {
    const hasNew = orders.some((o) => o.status === "PLACED");
    if (!soundOn || !hasNew) return;
    const t = setInterval(() => playOrderAlertBeep(), 12000);
    return () => clearInterval(t);
  }, [orders, soundOn]);

  // Kitchen Display Mode — STRICT: NO prices, NO customer phone numbers!
  if (tab === "kds" || role === "KITCHEN") {
    const tickets = orders.filter((o) => o.status === "PLACED" || o.status === "ACCEPTED");
    return (
      <div className="min-h-screen bg-[#0C1613] text-[#F4F7F5] p-5">
        <header className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-[#243C34] mb-5">
          <div>
            <h1 className="font-serif text-3xl font-bold text-white">Ghiza Kitchen Display</h1>
            <p className="text-sm text-[#9EB3AC]">Active tickets: {tickets.length} • Prices & customer phone numbers hidden</p>
          </div>
          <div className="flex gap-2">
            {role !== "KITCHEN" && (
              <button onClick={() => setTab("live")} className="tap-min px-4 rounded-card border border-[#4A6B60] text-white font-bold">
                ← Back to counter
              </button>
            )}
            <Link to="/" className="tap-min px-4 rounded-card bg-ghiza-gold text-ghiza-ink font-bold flex items-center">Customer Site</Link>
          </div>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map((o) => (
            <div key={o.id} className={`rounded-2xl border-2 overflow-hidden bg-[#14241F] flex flex-col ${o.timerMin > 20 ? "border-red-500" : o.timerMin > 10 ? "border-amber-400" : "border-[#2A453C]"}`}>
              <div className="p-4 bg-[#1C312A] flex justify-between items-center">
                <div>
                  <div className="font-serif text-3xl font-extrabold">#{o.orderNumber}</div>
                  <span className="text-xs font-bold uppercase tracking-wider opacity-85">{o.type}</span>
                </div>
                <div className="text-2xl font-extrabold">{o.timerMin}m</div>
              </div>
              <div className="p-4 flex-1 space-y-3">
                {o.items.map((it, idx) => (
                  <div key={idx}>
                    <div className="text-xl font-bold">{it.qty} × {it.name}</div>
                    {it.notes && <div className="mt-1 px-3 py-1.5 rounded-lg bg-[#3D2E0A] border border-ghiza-gold text-[#FCE3A1] text-sm font-bold">⚠ {it.notes}</div>}
                  </div>
                ))}
              </div>
              <button
                onClick={() => { setOrders((p) => p.map((x) => x.id === o.id ? { ...x, status: "READY" } : x)); notify(`#${o.orderNumber} marked READY`); }}
                className="w-full min-h-[60px] bg-ghiza-green text-white text-xl font-extrabold hover:bg-emerald-700"
              >
                ✓ MARK READY
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const navItems: { id: Tab; label: string; ownerOnly?: boolean }[] = [
    { id: "live", label: "Live Orders" },
    { id: "scheduled", label: "Scheduled" },
    { id: "kds", label: "Kitchen KDS" },
    { id: "menu", label: "Menu Manager" },
    { id: "overview", label: "Overview", ownerOnly: true },
    { id: "reports", label: "Reports", ownerOnly: true },
    { id: "settings", label: "Settings", ownerOnly: true },
    { id: "staff", label: "Staff & Audit", ownerOnly: true },
    { id: "health", label: "System Health", ownerOnly: true },
  ];

  const cols: { key: StaffOrder["status"]; label: string }[] = [
    { key: "PLACED", label: "New (5m timer)" },
    { key: "ACCEPTED", label: "Preparing" },
    { key: "READY", label: "Ready" },
    { key: "OUT_FOR_DELIVERY", label: "Out / Pickup" },
    { key: "COMPLETED", label: "Completed" },
  ];

  return (
    <div className="min-h-screen flex bg-ghiza-bg">
      {/* Sidebar */}
      <aside className="w-56 bg-ghiza-ink text-[#E5ECE9] p-3 flex flex-col gap-1 shrink-0 hidden md:flex">
        <div className="flex items-center gap-2.5 pb-3 mb-2 border-b border-white/10">
          <img src="/assets/logo.png" alt="Ghiza" className="w-9 h-9 rounded-full bg-white border border-ghiza-gold object-cover" />
          <div>
            <div className="font-serif font-bold text-sm">Ghiza Staff</div>
            <div className="text-[10px] text-[#A9BDB6]">Role: {role}</div>
          </div>
        </div>
        {navItems
          .filter((n) => !n.ownerOnly || role === "OWNER")
          .map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`min-h-[42px] px-3 rounded-lg text-left text-sm font-semibold ${tab === n.id ? "bg-ghiza-green text-white" : "hover:bg-white/10"}`}
            >
              {n.label}
            </button>
          ))}
        <div className="flex-1" />
        <Link to="/" className="min-h-[42px] px-3 rounded-lg text-sm font-semibold flex items-center text-[#F7D88B] hover:bg-white/10">← Customer Site</Link>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-ghiza-border px-4 py-2.5 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-xl font-bold mr-auto capitalize">{tab}</h1>
          <select value={role} onChange={(e) => setRole(e.target.value as StaffRole)} className="min-h-[38px] px-2.5 rounded-lg border border-ghiza-border text-xs font-bold">
            <option value="OWNER">Role: Owner</option>
            <option value="MANAGER">Role: Manager</option>
            <option value="KITCHEN">Role: Kitchen</option>
          </select>
          <button onClick={() => setIsOpen(!isOpen)} className={`px-3 py-2 rounded-lg text-xs font-bold ${isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {isOpen ? "● Open" : "● Closed"}
          </button>
          <button onClick={() => setPaused(!paused)} className="px-3 py-2 rounded-lg border border-ghiza-border text-xs font-bold">
            {paused ? "Resume ordering" : "Pause ordering"}
          </button>
          <button onClick={() => setSoundOn(!soundOn)} className="px-3 py-2 rounded-lg bg-ghiza-gold-soft text-xs font-bold">
            {soundOn ? "🔊 Sound on" : "🔇 Muted"}
          </button>
        </header>

        <main className="p-4 flex-1 overflow-auto">
          {tab === "live" && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {cols.map((col) => (
                <div key={col.key} className="bg-[#EFECE4] border border-ghiza-border rounded-card p-2.5 min-h-[420px] space-y-2.5">
                  <div className="flex justify-between font-bold text-xs px-1">
                    <span>{col.label}</span>
                    <span>{orders.filter((o) => o.status === col.key).length}</span>
                  </div>
                  {orders.filter((o) => o.status === col.key).map((o) => (
                    <div
                      key={o.id}
                      onClick={() => setSelectedOrder(o)}
                      className={`bg-white border-2 rounded-card p-3 space-y-2 cursor-pointer ${o.status === "PLACED" ? "border-ghiza-gold flash-new" : "border-ghiza-border"}`}
                    >
                      <div className="flex justify-between text-sm font-extrabold">
                        <span>#{o.orderNumber}</span>
                        <span className="text-xs text-ghiza-muted">{o.timerMin}m</span>
                      </div>
                      <div className="flex gap-1.5 flex-wrap text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{o.type}</span>
                        {o.deliveryState === "NO_RIDER_ALERT" && <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700">10m: No rider!</span>}
                      </div>
                      <div className="text-xs text-ghiza-muted">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</div>
                      <div className="flex justify-between items-center pt-1.5 border-t border-ghiza-border">
                        <strong className="text-sm">{rs(o.total)}</strong>
                        {o.status === "PLACED" && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setOrders((p) => p.map((x) => x.id === o.id ? { ...x, status: "ACCEPTED" } : x)); notify(`Accepted #${o.orderNumber}`); }}
                            className="px-2.5 py-1.5 rounded-lg bg-ghiza-gold text-ghiza-ink text-xs font-bold"
                          >
                            Accept
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {tab === "reports" && (
            <div className="bg-white rounded-card border border-ghiza-border p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-xl font-bold">Sales & Delivery Reports</h2>
                <a href="/api/v1/reports/sales/export.csv" className="tap-min px-4 rounded-card bg-ghiza-green text-white font-bold flex items-center text-sm">
                  Export CSV
                </a>
              </div>
              <p className="text-sm text-ghiza-muted">Covers Sales, Items, Delivery Partners (avg time, late count, cost/delivery), and Payments.</p>
            </div>
          )}

          {tab === "settings" && (
            <div className="bg-white rounded-card border border-ghiza-border p-5 max-w-2xl space-y-4">
              <h2 className="font-serif text-xl font-bold">Delivery Partner Adapter & Settings</h2>
              <div className="space-y-2">
                <label className="text-sm font-bold block">Active Delivery Adapter</label>
                <select value={adapter} onChange={(e) => setAdapter(e.target.value as typeof adapter)} className="w-full min-h-[44px] rounded-card border border-ghiza-border px-3">
                  <option value="mock">Mock Adapter (Local Testing)</option>
                  <option value="aggregator">Aggregator API (Shadowfax / Porter)</option>
                  <option value="own_rider">Own Rider Fleet (Manual)</option>
                </select>
              </div>
              <button onClick={() => notify(`Saved adapter: ${adapter}`)} className="tap-min px-5 rounded-card bg-ghiza-green text-white font-bold">Save settings</button>
            </div>
          )}

          {tab !== "live" && tab !== "reports" && tab !== "settings" && (
            <div className="bg-white rounded-card border border-ghiza-border p-6">
              <h2 className="font-serif text-xl font-bold capitalize mb-2">{tab}</h2>
              <p className="text-sm text-ghiza-muted">Connected to Django REST API endpoints under <code>/api/v1/</code> with server-side RBAC enforcement for <strong>{role}</strong>.</p>
            </div>
          )}
        </main>
      </div>

      {/* Order Detail Drawer / Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-ghiza-ink/55 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-2xl font-bold">#{selectedOrder.orderNumber}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-lg font-bold">✕</button>
            </div>
            <p className="text-sm">{selectedOrder.customerName} • {selectedOrder.customerPhone}</p>
            {selectedOrder.deliveryState === "NO_RIDER_ALERT" && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-bold flex justify-between items-center gap-2">
                <span>No rider assigned after 10 minutes!</span>
                <button onClick={() => { notify("Retrying rider booking..."); setSelectedOrder(null); }} className="px-3 py-1.5 rounded-lg bg-red-700 text-white">Retry</button>
              </div>
            )}
            {selectedOrder.type === "TAKEAWAY" && (
              <div className="p-3 rounded-xl bg-ghiza-gold-soft border border-ghiza-gold space-y-2">
                <div className="text-xs font-bold">Verify 4-digit pickup code (demo: {selectedOrder.pickupCode})</div>
                <div className="flex gap-2">
                  <input value={pickupCodeInput} onChange={(e) => setPickupCodeInput(e.target.value)} maxLength={4} className="flex-1 min-h-[42px] rounded-lg border border-ghiza-border px-3" />
                  <button
                    onClick={() => {
                      if (pickupCodeInput === selectedOrder.pickupCode) {
                        setOrders((p) => p.map((x) => x.id === selectedOrder.id ? { ...x, status: "COMPLETED" } : x));
                        notify("Pickup code verified!");
                        setSelectedOrder(null);
                      } else notify("Invalid pickup code");
                    }}
                    className="px-4 rounded-lg bg-ghiza-green text-white font-bold text-xs"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setOrders((p) => p.map((x) => x.id === selectedOrder.id ? { ...x, status: "REJECTED" } : x));
                  notify(`Rejected #${selectedOrder.orderNumber} — refund initiated`);
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 rounded-xl border border-red-600 text-red-700 font-bold text-xs"
              >
                Reject & Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-ghiza-ink text-white px-4 py-3 rounded-xl border-l-4 border-ghiza-gold text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
