export const lsGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};

/** JSON-stringify & write a value to localStorage */
export const lsSet = (key, value) => localStorage.setItem(key, JSON.stringify(value));

/* ─── Validators ────────────────────────────────────────────────── */

/** Returns true if the string is a structurally valid email */
export const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Returns true if the string is a valid Indian 10-digit mobile number */
export const okPhone = v => /^[6-9]\d{9}$/.test(v.replace(/\s/g, ''));

/* ─── Discount calculator ───────────────────────────────────────── */

/**
 * Calculate the rupee discount for a given offer at a given subtotal.
 * Returns 0 if the subtotal doesn't meet the minimum, or if offer is null.
 *
 * @param {object|null} offer  — one of CHECKOUT_OFFERS entries
 * @param {number}      subtotal — ticket subtotal in ₹ (before fees)
 * @returns {number}   discount amount in ₹
 */
export const calcDiscount = (offer, subtotal) => {
  if (!offer || subtotal < offer.minAmount) return 0;
  if (offer.type === 'flat') return offer.discount;
  if (offer.type === 'percent' || offer.type === 'cashback') {
    const raw = Math.round(subtotal * offer.discount / 100);
    return offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
  }
  return 0;
};