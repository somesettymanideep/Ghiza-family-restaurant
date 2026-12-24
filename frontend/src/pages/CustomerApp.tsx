import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchMenu } from "../api";
import type { CartItem, MenuItem } from "../types";

type View =
  | "menu" | "cart" | "otp" | "checkout-delivery" | "checkout-takeaway"
  | "payment-result" | "track-delivery" | "track-takeaway"
  | "orders" | "account" | "about" | "closed";

const CATEGORIES = ["All", "Mandi", "Biryani", "Starters", "Breads", "Drinks"];
const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-IN")}`;

export function CustomerApp() {
  const { data: menu = [], isLoading } = useQuery({ queryKey: ["menu"], queryFn: fetchMenu });
  const [view, setView] = useState<View>("menu");
  const [mode, setMode] = useState<"DELIVERY" | "TAKEAWAY">("DELIVERY");
  const [cat, setCat] = useState("Mandi");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sheetItem, setSheetItem] = useState<MenuItem | null>(null);
  const [portionIdx, setPortionIdx] = useState(0);
  const [spice, setSpice] = useState<"Mild" | "Medium" | "Hot">("Medium");
  const [addons, setAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [qty, setQty] = useState(1);
  const [when, setWhen] = useState<"asap" | "schedule">("asap");
  const [slot, setSlot] = useState("8:30 PM");
  const [distanceKm, setDistanceKm] = useState(2.8);
  const [payState, setPayState] = useState<"success" | "pending" | "failed">("success");
  const [otpStep, setOtpStep] = useState<1 | 2>(1);
  const [otpPhone, setOtpPhone] = useState("9848144520");
  const [otpCode, setOtpCode] = useState("");
  const [otpErr, setOtpErr] = useState(false);

  const filtered = useMemo(
    () =>
      menu.filter(
        (d) =>
          (cat === "All" || d.category_name === cat) &&
          (!search || d.name.toLowerCase().includes(search.toLowerCase()))
      ),
    [menu, cat, search]
  );

  const itemTotal = cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const deliveryFee = mode === "DELIVERY" ? (distanceKm > 3 ? 40 + Math.round((distanceKm - 3) * 8) : 40) : 0;
  const tax = Math.round(itemTotal * 0.05);
  const grandTotal = itemTotal + deliveryFee + tax;
  const outOfRange = mode === "DELIVERY" && distanceKm > 7;

  const openSheet = (item: MenuItem) => {
    setSheetItem(item);
    setPortionIdx(item.portions.length > 1 ? 1 : 0);
    setSpice("Medium");
    setAddons([]);
    setNotes("");
    setQty(1);
  };

  const addToCartFromSheet = () => {
    if (!sheetItem) return;
    const p = sheetItem.portions[portionIdx] || sheetItem.portions[0];
    const addonCost = sheetItem.addons
      .filter((a) => addons.includes(a.label))
      .reduce((s, a) => s + a.price, 0);
    const unitPrice = (p ? p.price : sheetItem.base_price) + addonCost;
    setCart((prev) => [
      ...prev,
      {
        key: `${sheetItem.id}-${Date.now()}`,
        item: sheetItem,
        portionLabel: p?.label || "Standard",
        spice,
        addons,
        notes,
        unitPrice,
        quantity: qty,
      },
    ]);
    setSheetItem(null);
  };

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  return (
    <div className="min-h-screen bg-ghiza-bg flex flex-col">
      {/* Full-width responsive web application shell */}
      <div className="w-full min-h-screen bg-ghiza-bg relative flex flex-col">
        {/* Shared Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-ghiza-border px-4 md:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-3">
          {view !== "menu" ? (
            <button onClick={() => setView("menu")} className="tap-min rounded-card border border-ghiza-border font-bold" aria-label="Back">←</button>
          ) : (
            <img src="/assets/logo.png" alt="Ghiza" className="w-10 h-10 rounded-full border-2 border-ghiza-gold bg-white object-cover" />
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-serif text-lg md:text-xl font-bold truncate">Ghiza Family Restaurant & Arabian Mandi</h1>
            <div className="flex items-center gap-2 text-xs font-semibold text-green-700">
              <span className="inline-block w-2 h-2 rounded-full bg-green-600" />
              Open till 11:30 PM • MG Road, Vijayawada
            </div>
          </div>
          <Link to="/staff" className="text-xs font-bold px-3.5 py-2.5 rounded-lg bg-ghiza-gold-soft text-ghiza-ink hover:bg-ghiza-gold/30">
            Staff Portal
          </Link>
          <button onClick={() => setView("account")} className="tap-min rounded-card border border-ghiza-border" aria-label="Account">👤</button>
          <button onClick={() => setView("cart")} className="tap-min rounded-card border border-ghiza-border relative" aria-label="Cart">
            🛒
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-ghiza-gold text-ghiza-ink text-[11px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          </div>
        </header>

        {/* Main responsive web content */}
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 pb-24">
          {view === "menu" && (
            <>
              <div className="grid grid-cols-2 gap-1 bg-[#EFECE4] p-1 rounded-card border border-ghiza-border mb-3">
                {(["DELIVERY", "TAKEAWAY"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`min-h-[40px] rounded-lg text-sm font-bold transition ${
                      mode === m ? "bg-ghiza-green text-white shadow-sm" : "text-ghiza-muted"
                    }`}
                  >
                    {m === "DELIVERY" ? "🛵 Delivery" : "🛍️ Takeaway"}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-xs text-ghiza-muted mb-2.5">
                <span>⏱️ Est. {mode === "DELIVERY" ? "35–45 min" : "18–22 min"}</span>
                <button onClick={() => setView("about")} className="font-bold text-ghiza-green">MG Road • Info</button>
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search mandi, biryani, chicken 65..."
                className="w-full min-h-[44px] rounded-card border border-ghiza-border bg-white px-3 text-sm mb-3 focus:border-ghiza-green focus:outline-none"
              />
              <nav className="sticky top-[61px] z-10 bg-ghiza-bg py-2 flex gap-2 overflow-x-auto -mx-3.5 px-3.5 border-b border-ghiza-border mb-3">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={`min-h-[38px] px-4 rounded-full text-xs font-bold whitespace-nowrap border ${
                      cat === c ? "bg-ghiza-green text-white border-ghiza-green" : "bg-white text-ghiza-ink border-ghiza-border"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </nav>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-card bg-[#EAE6DC] animate-pulse" />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((item) => (
                    <article
                      key={item.id}
                      className={`bg-white border border-ghiza-border rounded-card p-3 flex gap-3 shadow-sm ${
                        !item.is_available ? "opacity-60" : ""
                      }`}
                    >
                      <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0 cursor-pointer" onClick={() => item.is_available && openSheet(item)}>
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        {!item.is_available && (
                          <span className="absolute inset-x-0 bottom-0 bg-ghiza-ink/85 text-white text-[10px] font-bold text-center py-1 uppercase">
                            Sold out
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`diet-mark ${item.is_veg ? "" : "nonveg"}`} />
                          <h2 className="font-serif font-bold text-[15.5px] truncate">{item.name}</h2>
                        </div>
                        <p className="text-xs text-ghiza-muted line-clamp-2 mb-2">{item.description}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <span className="font-extrabold text-sm">{rs(item.base_price)}</span>
                          {item.is_available ? (
                            <button
                              onClick={() => openSheet(item)}
                              className="min-h-[44px] px-4 rounded-card border-2 border-ghiza-green text-ghiza-green font-bold text-sm hover:bg-ghiza-green hover:text-white transition"
                            >
                              Add
                            </button>
                          ) : (
                            <span className="text-[11px] font-bold text-ghiza-muted">Unavailable</span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-2 justify-center text-xs">
                <button onClick={() => setView("orders")} className="px-3 py-2 rounded-lg bg-white border border-ghiza-border font-semibold">My Orders</button>
                <button onClick={() => setView("otp")} className="px-3 py-2 rounded-lg bg-white border border-ghiza-border font-semibold">OTP Login</button>
                <button onClick={() => setView("closed")} className="px-3 py-2 rounded-lg bg-white border border-ghiza-border font-semibold">Closed Notice</button>
              </div>
            </>
          )}

          {view === "cart" && (
            <div className="space-y-3">
              <h2 className="font-serif text-xl font-bold">Your Cart</h2>
              {cart.length === 0 ? (
                <div className="bg-white rounded-card border border-ghiza-border p-8 text-center">
                  <div className="text-4xl mb-2">🛒</div>
                  <p className="font-serif text-lg font-bold mb-1">Your cart is empty</p>
                  <p className="text-xs text-ghiza-muted mb-4">Add Chicken Mandi, Dum Biryani, or Mint Lime to continue.</p>
                  <button onClick={() => setView("menu")} className="tap-min px-5 rounded-card bg-ghiza-green text-white font-bold">Browse menu</button>
                </div>
              ) : (
                <>
                  {mode === "DELIVERY" && itemTotal < 250 && (
                    <div className="p-3 rounded-card bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold">
                      Minimum delivery order is Rs 250. Add {rs(250 - itemTotal)} more.
                    </div>
                  )}
                  <div className="bg-white rounded-card border border-ghiza-border p-3 divide-y divide-ghiza-border">
                    {cart.map((c) => (
                      <div key={c.key} className="py-2.5 flex justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{c.item.name}</div>
                          <div className="text-[11px] text-ghiza-muted">{c.portionLabel}, {c.spice} spice {c.addons.length ? `• ${c.addons.join(", ")}` : ""}</div>
                          <div className="flex items-center gap-2 mt-2">
                            <button onClick={() => setCart((p) => p.map((x) => x.key === c.key ? { ...x, quantity: x.quantity - 1 } : x).filter((x) => x.quantity > 0))} className="w-8 h-8 rounded-lg border border-ghiza-green text-ghiza-green font-bold">−</button>
                            <span className="font-bold text-sm">{c.quantity}</span>
                            <button onClick={() => setCart((p) => p.map((x) => x.key === c.key ? { ...x, quantity: x.quantity + 1 } : x))} className="w-8 h-8 rounded-lg border border-ghiza-green text-ghiza-green font-bold">+</button>
                          </div>
                        </div>
                        <div className="font-extrabold text-sm">{rs(c.unitPrice * c.quantity)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white rounded-card border border-ghiza-border p-3.5 text-sm space-y-1.5">
                    <div className="flex justify-between text-ghiza-muted"><span>Item total</span><span>{rs(itemTotal)}</span></div>
                    <div className="flex justify-between text-ghiza-muted"><span>Delivery fee</span><span>{mode === "DELIVERY" ? rs(deliveryFee) : "Rs 0"}</span></div>
                    <div className="flex justify-between text-ghiza-muted"><span>Taxes (GST 5%)</span><span>{rs(tax)}</span></div>
                    <div className="flex justify-between font-extrabold text-base border-t border-dashed border-ghiza-border pt-2"><span>Grand total</span><span>{rs(grandTotal)}</span></div>
                  </div>
                  <button
                    onClick={() => setView(mode === "DELIVERY" ? "checkout-delivery" : "checkout-takeaway")}
                    className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold"
                  >
                    Continue to checkout
                  </button>
                </>
              )}
            </div>
          )}

          {view === "otp" && (
            <div className="bg-white rounded-card border border-ghiza-border p-5 space-y-4">
              <h2 className="font-serif text-xl font-bold text-center">{otpStep === 1 ? "Enter your mobile number" : "Enter the 6-digit code"}</h2>
              {otpStep === 1 ? (
                <>
                  <div className="flex gap-2">
                    <div className="px-3 rounded-card bg-[#EFECE4] border border-ghiza-border flex items-center font-bold">+91</div>
                    <input value={otpPhone} onChange={(e) => setOtpPhone(e.target.value)} className="flex-1 min-h-[44px] rounded-card border border-ghiza-border px-3" />
                  </div>
                  <button onClick={() => { setOtpStep(2); setOtpErr(false); }} className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold">Continue</button>
                </>
              ) : (
                <>
                  <input value={otpCode} onChange={(e) => { setOtpCode(e.target.value); setOtpErr(false); }} maxLength={6} placeholder="123456" className="w-full min-h-[48px] text-center tracking-[0.5em] font-extrabold text-xl rounded-card border border-ghiza-border" />
                  {otpErr && <p className="text-xs text-red-700 font-bold">Invalid verification code. Try 123456.</p>}
                  <button onClick={() => otpCode === "123456" ? setView("checkout-delivery") : setOtpErr(true)} className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold">Verify</button>
                </>
              )}
            </div>
          )}

          {(view === "checkout-delivery" || view === "checkout-takeaway") && (
            <div className="space-y-3">
              <h2 className="font-serif text-xl font-bold">{view === "checkout-delivery" ? "Checkout: Delivery" : "Checkout: Takeaway"}</h2>
              {view === "checkout-delivery" ? (
                <div className="bg-white rounded-card border border-ghiza-border p-3.5 space-y-2">
                  <label className="font-bold text-sm block">Pin distance from MG Road Hub: {distanceKm.toFixed(1)} km (Radius: 7 km)</label>
                  <input type="range" min={1} max={10} step={0.5} value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value))} className="w-full accent-ghiza-green" />
                  {outOfRange && <div className="p-2.5 rounded-lg bg-red-50 border border-red-300 text-red-700 text-xs font-bold">Outside 7 km delivery radius. Switch to Takeaway or move pin closer.</div>}
                </div>
              ) : (
                <div className="bg-ghiza-gold-soft rounded-card border border-ghiza-gold p-3.5 text-xs font-bold">
                  🔐 You will get a 4-digit pickup code after payment. Pickup at MG Road, Benz Circle.
                </div>
              )}

              <div className="bg-white rounded-card border border-ghiza-border p-3.5 space-y-2">
                <div className="font-bold text-sm">When</div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setWhen("asap")} className={`min-h-[44px] rounded-card border font-bold text-xs ${when === "asap" ? "bg-ghiza-green text-white border-ghiza-green" : "border-ghiza-border"}`}>
                    ASAP (~{view === "checkout-delivery" ? "40" : "20"} min)
                  </button>
                  <button onClick={() => setWhen("schedule")} className={`min-h-[44px] rounded-card border font-bold text-xs ${when === "schedule" ? "bg-ghiza-green text-white border-ghiza-green" : "border-ghiza-border"}`}>
                    Schedule later
                  </button>
                </div>
                {when === "schedule" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {["7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM"].map((s) => (
                      <button key={s} disabled={s === "7:30 PM"} onClick={() => setSlot(s)} className={`px-3 py-2 rounded-lg border text-xs font-bold ${slot === s ? "bg-ghiza-gold text-ghiza-ink border-ghiza-gold" : "border-ghiza-border"} disabled:opacity-40 disabled:line-through`}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                disabled={outOfRange}
                onClick={() => { setPayState("success"); setView("payment-result"); }}
                className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold disabled:opacity-50"
              >
                Pay {rs(grandTotal)}
              </button>
            </div>
          )}

          {view === "payment-result" && (
            <div className="bg-white rounded-card border border-ghiza-border p-6 text-center space-y-3">
              <div className="flex justify-center gap-2 text-xs mb-2">
                {(["success", "pending", "failed"] as const).map((s) => (
                  <button key={s} onClick={() => setPayState(s)} className={`px-3 py-1.5 rounded-lg font-bold capitalize ${payState === s ? "bg-ghiza-green text-white" : "bg-[#EFECE4]"}`}>{s}</button>
                ))}
              </div>
              {payState === "success" ? (
                <>
                  <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-700 text-3xl flex items-center justify-center">✓</div>
                  <h2 className="font-serif text-2xl font-bold">Order confirmed!</h2>
                  <p className="text-sm text-ghiza-muted">Order #GHZ-4821 {when === "schedule" ? `• Scheduled for ${slot}` : ""}</p>
                  <button onClick={() => setView(mode === "DELIVERY" ? "track-delivery" : "track-takeaway")} className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold">Track order</button>
                </>
              ) : payState === "pending" ? (
                <p className="text-sm font-semibold py-6">Confirming your payment, please do not close this page...</p>
              ) : (
                <>
                  <p className="text-sm text-red-700 font-bold">Payment failed — no order was placed.</p>
                  <button onClick={() => setPayState("success")} className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold">Try again</button>
                </>
              )}
            </div>
          )}

          {view === "track-takeaway" && (
            <div className="space-y-3">
              <div className="rounded-card bg-ghiza-green text-white p-6 text-center border-2 border-ghiza-gold">
                <div className="text-xs uppercase tracking-widest opacity-85">Pickup code</div>
                <div className="font-serif text-5xl font-extrabold tracking-[0.25em] text-[#F7D88B] my-2">4927</div>
                <div className="text-sm font-semibold">Show this code at the counter</div>
              </div>
              <button onClick={() => setView("menu")} className="w-full tap-min rounded-card border border-ghiza-green text-ghiza-green font-bold">Back to menu</button>
            </div>
          )}

          {view === "track-delivery" && (
            <div className="bg-white rounded-card border border-ghiza-border p-4 space-y-3">
              <h2 className="font-serif text-xl font-bold">Order #GHZ-4821</h2>
              <div className="p-3 rounded-lg bg-ghiza-gold-soft text-xs font-bold">🛵 Ramesh Naik (AP 16 DQ 4421) • ETA 12 min</div>
              <p className="text-xs text-ghiza-muted">Placed → Accepted → Preparing → <strong>Out for delivery</strong> → Delivered</p>
            </div>
          )}

          {view === "orders" && (
            <div className="bg-white rounded-card border border-ghiza-border p-4 space-y-2">
              <h2 className="font-serif text-xl font-bold">My Orders</h2>
              <div className="flex justify-between items-center py-2 border-b border-ghiza-border">
                <div><div className="font-bold text-sm">#GHZ-4792 • Delivery</div><div className="text-xs text-ghiza-muted">1× Chicken Mandi (2p), 2× Mint Lime</div></div>
                <button onClick={() => setView("cart")} className="px-3 py-2 rounded-lg border border-ghiza-green text-ghiza-green text-xs font-bold">Reorder</button>
              </div>
            </div>
          )}

          {view === "account" && (
            <div className="bg-white rounded-card border border-ghiza-border p-4 space-y-2">
              <h2 className="font-serif text-xl font-bold">Karthik Reddy</h2>
              <p className="text-xs text-ghiza-muted">+91 98481 44520</p>
              <button onClick={() => setView("orders")} className="w-full text-left py-2.5 border-t border-ghiza-border font-semibold text-sm">My orders</button>
              <button onClick={() => setView("about")} className="w-full text-left py-2.5 border-t border-ghiza-border font-semibold text-sm">Help, Contact & Policies</button>
              <button onClick={() => setView("otp")} className="w-full text-left py-2.5 border-t border-ghiza-border font-semibold text-sm text-red-700">Log out</button>
            </div>
          )}

          {view === "about" && (
            <div className="bg-white rounded-card border border-ghiza-border overflow-hidden">
              <img src="/assets/dishes/restaurant-cover.png" alt="Ghiza Interior" className="w-full h-40 object-cover" />
              <div className="p-4 space-y-2">
                <h2 className="font-serif text-xl font-bold">Ghiza Family Restaurant & Arabian Mandi</h2>
                <p className="text-xs text-ghiza-muted">40-1-128, MG Road, Near Benz Circle, Labbipet, Vijayawada 520010</p>
                <p className="text-xs font-bold">FSSAI Licence: 10124006000842</p>
                <p className="text-[11px] text-ghiza-muted pt-2">Terms • Privacy Policy • Refund Policy</p>
              </div>
            </div>
          )}
        </main>

        {/* Sticky Cart Bar */}
        {view === "menu" && cartCount > 0 && (
          <button
            onClick={() => setView("cart")}
            className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[416px] min-h-[54px] rounded-card bg-ghiza-green text-white px-4 flex items-center justify-between font-bold shadow-xl z-30"
          >
            <span>View cart • {cartCount} item{cartCount > 1 ? "s" : ""}</span>
            <span>{rs(itemTotal)} →</span>
          </button>
        )}

        {/* Dish Options Centered Modal on Desktop / Sheet on Mobile */}
        {sheetItem && (
          <div className="fixed inset-0 z-50 bg-ghiza-ink/60 flex items-end md:items-center justify-center md:p-6" onClick={() => setSheetItem(null)}>
            <div className="w-full max-w-[540px] max-h-[88vh] bg-white rounded-t-3xl md:rounded-2xl flex flex-col overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="overflow-y-auto p-4 space-y-4">
                <img src={sheetItem.image_url} alt={sheetItem.name} className="w-full h-44 object-cover rounded-xl" />
                <div>
                  <h2 className="font-serif text-xl font-bold">{sheetItem.name}</h2>
                  <p className="text-xs text-ghiza-muted mt-1">{sheetItem.description}</p>
                </div>
                <div className="space-y-2">
                  <div className="font-bold text-sm">Portion (Required)</div>
                  {sheetItem.portions.map((p, idx) => (
                    <label key={p.id} className={`flex justify-between items-center p-3 rounded-xl border-2 cursor-pointer ${portionIdx === idx ? "border-ghiza-green bg-emerald-50" : "border-ghiza-border"}`}>
                      <span className="flex items-center gap-2 font-semibold text-sm">
                        <input type="radio" checked={portionIdx === idx} onChange={() => setPortionIdx(idx)} /> {p.label}
                      </span>
                      <strong>{rs(p.price)}</strong>
                    </label>
                  ))}
                </div>
                {sheetItem.addons.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-bold text-sm">Add-ons (Optional)</div>
                    {sheetItem.addons.map((a) => (
                      <label key={a.id} className="flex justify-between items-center p-3 rounded-xl border border-ghiza-border cursor-pointer">
                        <span className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={addons.includes(a.label)} onChange={() => setAddons((p) => p.includes(a.label) ? p.filter((x) => x !== a.label) : [...p, a.label])} />
                          {a.label}
                        </span>
                        <strong>+{rs(a.price)}</strong>
                      </label>
                    ))}
                  </div>
                )}
                <div>
                  <div className="font-bold text-sm mb-2">Spice level</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Mild", "Medium", "Hot"] as const).map((lv) => (
                      <button key={lv} onClick={() => setSpice(lv)} className={`min-h-[44px] rounded-xl border font-bold text-xs ${spice === lv ? "border-ghiza-gold bg-ghiza-gold-soft" : "border-ghiza-border"}`}>
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes for the kitchen..." className="w-full min-h-[68px] rounded-xl border border-ghiza-border p-3 text-sm" />
              </div>
              <div className="p-3 border-t border-ghiza-border bg-white flex gap-3 items-center">
                <div className="flex items-center border-2 border-ghiza-green rounded-xl">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-11 font-bold text-ghiza-green">−</button>
                  <span className="w-6 text-center font-bold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="w-10 h-11 font-bold text-ghiza-green">+</button>
                </div>
                <button onClick={addToCartFromSheet} className="flex-1 tap-min rounded-card bg-ghiza-green text-white font-bold">
                  Add to cart, {rs(((sheetItem.portions[portionIdx]?.price ?? sheetItem.base_price) + sheetItem.addons.filter((a) => addons.includes(a.label)).reduce((s, a) => s + a.price, 0)) * qty)}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Restaurant Closed Overlay */}
        {view === "closed" && (
          <div className="fixed inset-0 z-50 bg-ghiza-ink/75 flex items-center justify-center p-5">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
              <div className="text-4xl">🌙</div>
              <h2 className="font-serif text-xl font-bold">We are closed now</h2>
              <p className="text-xs text-ghiza-muted">Next opening: today 12:00 PM. You can schedule an order for later.</p>
              <button onClick={() => { setWhen("schedule"); setView("checkout-delivery"); }} className="w-full tap-min rounded-card bg-ghiza-green text-white font-bold">Schedule an order for later</button>
              <button onClick={() => setView("menu")} className="w-full tap-min rounded-card border border-ghiza-border font-bold">Back to menu</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
