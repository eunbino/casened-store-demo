const inrFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** ₹1,299 — Indian digit grouping, no decimals. */
export function inr(value) {
  return '₹' + inrFormatter.format(Math.round(value))
}

export function reviewCount(n) {
  return inrFormatter.format(n)
}

export function clamp(qty, min, max) {
  return Math.max(min, Math.min(max, qty))
}

export function addDays(from, days) {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return d
}

/** e.g. "Tue, 30 Dec" */
export function shortDate(date) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(date)
}

export const FREE_SHIPPING_THRESHOLD = 799
export const SHIPPING_FEE = 49
export const COD_FEE = 49

export const PIN_CITIES = {
  '11': { city: 'New Delhi', state: 'Delhi' },
  '12': { city: 'Gurugram', state: 'Haryana' },
  '20': { city: 'Noida', state: 'Uttar Pradesh' },
  '30': { city: 'Jaipur', state: 'Rajasthan' },
  '38': { city: 'Ahmedabad', state: 'Gujarat' },
  '40': { city: 'Mumbai', state: 'Maharashtra' },
  '41': { city: 'Pune', state: 'Maharashtra' },
  '50': { city: 'Hyderabad', state: 'Telangana' },
  '56': { city: 'Bengaluru', state: 'Karnataka' },
  '60': { city: 'Chennai', state: 'Tamil Nadu' },
  '64': { city: 'Coimbatore', state: 'Tamil Nadu' },
  '68': { city: 'Kochi', state: 'Kerala' },
  '70': { city: 'Kolkata', state: 'West Bengal' },
  '75': { city: 'Bhubaneswar', state: 'Odisha' },
  '78': { city: 'Guwahati', state: 'Assam' },
  '80': { city: 'Patna', state: 'Bihar' },
}

export function lookupPin(pin) {
  if (!/^\d{6}$/.test(pin)) return null
  return PIN_CITIES[pin.slice(0, 2)] ?? null
}
