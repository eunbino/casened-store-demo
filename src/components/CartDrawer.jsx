import { useMemo, useState } from 'react'
import { modelLabel } from '../data/catalog'
import { asset } from '../lib/assets'
import { COD_FEE, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, addDays, inr, lookupPin, shortDate } from '../lib/format'
import { Icon } from './icons'

const PAYMENT_METHODS = [
  {
    id: 'upi',
    title: 'UPI',
    tag: 'Recommended',
    desc: 'GPay, PhonePe, Paytm or any UPI app — UPI intent on mobile, QR code on desktop.',
  },
  {
    id: 'card',
    title: 'Cards & netbanking',
    desc: 'Visa, Mastercard, RuPay and netbanking through the payment gateway.',
  },
  {
    id: 'cod',
    title: 'Cash on delivery',
    desc: `Pay at your door · ${inr(COD_FEE)} COD fee · OTP confirmation before dispatch.`,
  },
]

/**
 * Cart drawer and guest-checkout preview. Nothing here takes a payment:
 * the checkout view is labelled "Concept Demo · No payment processed".
 */
export default function CartDrawer({
  stage,
  setStage,
  items,
  subtotal,
  discount,
  shipping,
  total,
  effectiveSubtotal,
  coupon,
  couponError,
  onApplyCoupon,
  onRemoveCoupon,
  onQty,
  onRemove,
  addonProduct,
  onAddAddon,
  onClose,
  onFindCase,
}) {
  const [couponOpen, setCouponOpen] = useState(false)
  const [couponInput, setCouponInput] = useState('')

  // Guest-checkout preview fields (local to the drawer, never sent anywhere)
  const [contact, setContact] = useState('')
  const [fullName, setFullName] = useState('')
  const [address, setAddress] = useState('')
  const [pin, setPin] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [payment, setPayment] = useState('upi')
  const [demoNotice, setDemoNotice] = useState(false)

  const cartCount = items.reduce((sum, item) => sum + item.qty, 0)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - effectiveSubtotal)
  const progress = Math.min(100, Math.round((effectiveSubtotal / FREE_SHIPPING_THRESHOLD) * 100))
  const codFee = payment === 'cod' ? COD_FEE : 0
  const grandTotal = total + codFee

  const deliveryWindow = useMemo(() => {
    const today = new Date()
    return `${shortDate(addDays(today, 4))} – ${shortDate(addDays(today, 6))}`
  }, [])

  const pinLookup = lookupPin(pin)

  function handlePinChange(value) {
    const digits = value.replace(/\D/g, '').slice(0, 6)
    setPin(digits)
    if (digits.length === 6) {
      const hit = lookupPin(digits)
      if (hit) {
        setCity(hit.city)
        setState(hit.state)
      }
    }
  }

  function handleCouponSubmit(event) {
    event.preventDefault()
    if (!couponInput.trim()) return
    const result = onApplyCoupon(couponInput)
    if (result.ok) {
      setCouponInput('')
      setCouponOpen(false)
    }
  }

  function handlePlaceOrder() {
    setDemoNotice(true)
  }

  return (
    <div id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby={stage === 'checkout' ? 'checkout-title' : 'cart-title'} className="fixed inset-0 z-[80]">
      <div className="anim-fade absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <aside className="anim-left absolute right-0 top-0 flex h-[100dvh] w-full max-w-[440px] flex-col bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-2">
          {stage === 'checkout' ? (
            <div className="flex items-center gap-1">
              <button
                id="checkout-back"
                type="button"
                className="icon-btn -ml-2"
                onClick={() => setStage('bag')}
                aria-label="Back to bag"
              >
                <Icon name="arrowLeft" size={22} />
              </button>
              <h2 id="checkout-title" className="text-[22px] font-bold text-ink">
                Guest checkout
              </h2>
            </div>
          ) : (
            <h2 id="cart-title" className="pl-1 text-[22px] font-bold text-ink">
              Your bag{' '}
              <span className="text-base font-medium text-ink-soft">
                ({cartCount} {cartCount === 1 ? 'item' : 'items'})
              </span>
            </h2>
          )}
          <button type="button" className="icon-btn -mr-1 shrink-0" onClick={onClose} aria-label="Close bag">
            <Icon name="close" size={22} />
          </button>
        </div>

        {/* ───────── Bag stage ───────── */}
        {stage === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 py-16 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-tint text-brand">
                    <Icon name="bag" size={28} />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">Your bag is empty</h3>
                  <p className="mt-1 text-base text-ink-soft">Pick your phone and we’ll show cases that fit it.</p>
                  <button type="button" className="btn btn-primary mt-5 w-full sm:w-auto sm:px-8" onClick={onFindCase}>
                    Find your case
                  </button>
                </div>
              ) : (
                <>
                  {/* Free shipping progress */}
                  <div className="pt-3">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      <Icon name={remaining > 0 ? 'truck' : 'check'} size={16} className={remaining > 0 ? 'text-ink-soft' : 'text-ok'} />
                      {remaining > 0 ? (
                        <>
                          Add <strong className="font-semibold">{inr(remaining)}</strong> more for free shipping
                        </>
                      ) : (
                        <span className="text-ok">You’ve unlocked free shipping</span>
                      )}
                    </p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
                      <div className="h-full rounded-full bg-brand transition-[width] duration-200" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <ul id="cart-lines" className="mt-2 divide-y divide-line">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-3 py-3.5">
                        <img
                          src={asset(item.product.image)}
                          alt=""
                          width="72"
                          height="90"
                          className="h-[90px] w-[72px] shrink-0 rounded-lg bg-photo object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1">
                            <p className="clamp-2 text-base font-medium leading-snug text-ink">{item.product.title}</p>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              className="icon-btn -mr-2 -mt-2 shrink-0"
                              aria-label={`Remove ${item.product.title}`}
                            >
                              <Icon name="trash" size={20} />
                            </button>
                          </div>
                          <p className="mt-0.5 text-sm text-ink-soft">
                            Model: <span className="font-semibold text-ink">{modelLabel(item.modelId)}</span>
                            {item.colorName ? ` · ${item.colorName}` : ''}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="flex h-11 items-center rounded-lg border border-line-strong">
                              <button
                                type="button"
                                className="flex h-11 w-11 items-center justify-center rounded-lg"
                                onClick={() => onQty(item.key, item.qty - 1)}
                                aria-label="Decrease quantity"
                              >
                                <Icon name="minus" size={16} />
                              </button>
                              <span className="w-6 text-center text-base font-semibold" aria-live="polite">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                className="flex h-11 w-11 items-center justify-center rounded-lg"
                                onClick={() => onQty(item.key, item.qty + 1)}
                                aria-label="Increase quantity"
                              >
                                <Icon name="plus" size={16} />
                              </button>
                            </div>
                            <p className="text-base font-bold text-ink">{inr(item.product.price * item.qty)}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* One add-on suggestion, not a carousel */}
                  {addonProduct && (
                    <div id="cart-addon" className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
                      <img
                        src={asset(addonProduct.image)}
                        alt=""
                        width="48"
                        height="60"
                        className="h-[60px] w-12 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">Add-on: {addonProduct.title}</p>
                        <p className="text-sm text-ink-soft">{inr(addonProduct.price)} · fits every phone</p>
                      </div>
                      <button
                        id="addon-btn"
                        type="button"
                        className="btn btn-secondary h-11 shrink-0 px-3 text-sm"
                        onClick={() => onAddAddon(addonProduct)}
                      >
                        Add
                      </button>
                    </div>
                  )}

                  {/* Collapsed coupon field */}
                  <div className="mt-3">
                    <button
                      type="button"
                      className="flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand"
                      onClick={() => setCouponOpen((open) => !open)}
                      aria-expanded={couponOpen}
                      aria-controls="coupon-form"
                    >
                      Have a coupon code?
                      <Icon name="chevronDown" size={16} className={`transition-transform duration-150 ${couponOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {couponOpen && (
                      <form id="coupon-form" onSubmit={handleCouponSubmit} className="mt-1 flex gap-2">
                        <label htmlFor="coupon-input" className="sr-only">
                          Coupon code
                        </label>
                        <input
                          id="coupon-input"
                          className="field h-11 min-w-0 flex-1"
                          placeholder="Coupon code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          autoComplete="off"
                        />
                        <button type="submit" className="btn btn-secondary h-11 shrink-0 px-4 text-sm">
                          Apply
                        </button>
                      </form>
                    )}
                    {couponError && (
                      <p role="alert" className="mt-1 text-sm font-medium text-err">
                        {couponError}
                      </p>
                    )}
                    {coupon && (
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-ok-tint px-3 py-2 text-sm text-ok">
                        <span className="font-semibold">{coupon.code} applied · −{inr(discount)}</span>
                        <button type="button" className="underline" onClick={onRemoveCoupon}>
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Totals */}
                  <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-base">
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">Subtotal</dt>
                      <dd className="font-medium text-ink">{inr(subtotal)}</dd>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-ok">
                        <dt>Coupon ({coupon.code})</dt>
                        <dd className="font-medium">−{inr(discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">Shipping</dt>
                      <dd className="font-medium text-ink">{shipping === 0 ? <span className="text-ok">Free</span> : inr(shipping)}</dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-line pt-2">
                      <dt className="text-base font-semibold text-ink">Order total</dt>
                      <dd className="text-[20px] font-bold text-ink">{inr(total)}</dd>
                    </div>
                    <p className="text-right text-sm text-ink-soft">Inclusive of all taxes</p>
                  </dl>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="shrink-0 border-t border-line bg-surface px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3">
                <button id="proceed-checkout" type="button" className="btn btn-primary w-full" onClick={() => setStage('checkout')}>
                  Proceed to checkout
                  <Icon name="arrowRight" size={18} />
                </button>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
                  <Icon name="lock" size={14} /> Secure payments · 7-day returns · Support 9am–6pm IST
                </p>
              </div>
            )}
          </>
        )}

        {/* ───────── Guest checkout preview ───────── */}
        {stage === 'checkout' && (
          <>
            <div className="flex-1 overflow-y-auto px-4 pb-6 pt-3">
              <div id="demo-banner" className="flex items-start gap-2 rounded-xl border border-brand bg-brand-tint p-3 text-sm font-semibold text-brand-dark">
                <Icon name="lock" size={18} className="mt-0.5 shrink-0" />
                <span>
                  Concept Demo · No payment processed
                  <span className="mt-0.5 block text-sm font-normal">
                    This is a preview of guest checkout. Nothing is charged and no order is placed.
                  </span>
                </span>
              </div>

              <h3 className="mt-4 text-base font-semibold text-ink">1 · Contact</h3>
              <label htmlFor="co-contact" className="mt-1.5 block text-sm text-ink-soft">
                Mobile number or email
              </label>
              <input
                id="co-contact"
                type="text"
                className="field mt-1"
                placeholder="e.g. 98765 43210 or you@example.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />

              <h3 className="mt-4 text-base font-semibold text-ink">2 · Delivery address</h3>
              <label htmlFor="co-name" className="mt-1.5 block text-sm text-ink-soft">
                Full name
              </label>
              <input id="co-name" type="text" className="field mt-1" placeholder="Your name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <label htmlFor="co-address" className="mt-2 block text-sm text-ink-soft">
                Flat, street and landmark
              </label>
              <input id="co-address" type="text" className="field mt-1" placeholder="House no., street, area" value={address} onChange={(e) => setAddress(e.target.value)} />
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-pin" className="block text-sm text-ink-soft">
                    PIN code
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="field mt-1"
                    placeholder="6 digits"
                    value={pin}
                    onChange={(e) => handlePinChange(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-sm text-ink-soft">
                    City
                  </label>
                  <input id="co-city" type="text" className="field mt-1" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
              </div>
              <div className="mt-2">
                <label htmlFor="co-state" className="block text-sm text-ink-soft">
                  State
                </label>
                <input id="co-state" type="text" className="field mt-1" placeholder="State" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <p className="mt-1.5 text-sm text-ink-soft">
                {pinLookup ? `PIN code fills city and state — ${pinLookup.city}, ${pinLookup.state}.` : 'Your PIN code fills city and state automatically.'}
              </p>

              <div id="delivery-estimate" className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-paper px-3 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
                  <Icon name="truck" size={20} />
                </span>
                <div>
                  <p className="text-base font-semibold text-ink">Free delivery · Arrives {deliveryWindow}</p>
                  <p className="text-sm text-ink-soft">Dispatch in 24 hours · Blue Dart / Delhivery</p>
                </div>
              </div>

              <h3 className="mt-5 text-base font-semibold text-ink">3 · Payment method</h3>
              <fieldset className="mt-1.5 space-y-2">
                <legend className="sr-only">Payment method</legend>
                {PAYMENT_METHODS.map((method) => {
                  const active = payment === method.id
                  return (
                    <label
                      key={method.id}
                      id={`pay-${method.id}`}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors duration-150 ${
                        active ? 'border-brand bg-brand-tint' : 'border-line bg-surface hover:border-line-strong'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={active}
                        onChange={() => setPayment(method.id)}
                        className="mt-1 h-5 w-5 shrink-0 accent-[#1e46c4]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-ink">{method.title}</span>
                          {method.tag && <span className="badge bg-brand text-white">{method.tag}</span>}
                          {method.id === 'cod' && <span className="text-sm font-semibold text-ink">+{inr(COD_FEE)}</span>}
                        </span>
                        <span className="mt-0.5 block text-sm text-ink-soft">{method.desc}</span>
                      </span>
                    </label>
                  )
                })}
              </fieldset>
              {effectiveSubtotal >= 3000 && (
                <p id="emi-line" className="mt-2 text-sm font-medium text-ink">
                  EMI from {inr(Math.ceil(grandTotal / 3))} a month for 3 months
                </p>
              )}
              {payment === 'upi' && (
                <p className="mt-2 text-sm text-ink-soft">
                  UPI opens first because most shoppers expect it. On desktop the gateway shows a QR code; on mobile it
                  opens your UPI app.
                </p>
              )}

              <h3 className="mt-5 text-base font-semibold text-ink">Order summary</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {items.map((item) => (
                  <li key={item.key} className="flex justify-between gap-3">
                    <span className="min-w-0 text-ink-soft">
                      {item.qty} × {item.product.title}
                      <span className="block text-ink">Model: {modelLabel(item.modelId)}</span>
                    </span>
                    <span className="shrink-0 font-medium text-ink">{inr(item.product.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-base">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink">{inr(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-ok">
                    <dt>Coupon ({coupon.code})</dt>
                    <dd className="font-medium">−{inr(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Shipping</dt>
                  <dd className="font-medium text-ink">{shipping === 0 ? <span className="text-ok">Free</span> : inr(shipping)}</dd>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">COD fee</dt>
                    <dd className="font-medium text-ink">{inr(codFee)}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-line pt-2">
                  <dt className="text-base font-semibold text-ink">Total payable</dt>
                  <dd className="text-[20px] font-bold text-ink">{inr(grandTotal)}</dd>
                </div>
                <p className="text-right text-sm text-ink-soft">Inclusive of all taxes</p>
              </dl>

              {demoNotice && (
                <div id="demo-notice" role="status" className="mt-3 rounded-xl border border-ok bg-ok-tint p-3 text-sm font-medium text-ok">
                  Concept Demo · No payment processed — this preview stops before payment. No order was placed.
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-line bg-surface px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3">
              <button id="place-order-demo" type="button" className="btn btn-primary w-full" onClick={handlePlaceOrder}>
                Place order · demo only
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
                <Icon name="lock" size={14} /> Concept Demo · No payment processed
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
