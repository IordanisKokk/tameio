// Formats money in the currency the platforms report (Wolt abroad: HUF, CZK, PLN…). Amounts are integers in minor units.

let currency = 'EUR';
const digits = (c) => new Intl.NumberFormat('en', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits;

/** A valid ISO 4217 code, or null. */
export function currencyCode(v) {
  if (typeof v !== 'string' || !/^[A-Z]{3}$/.test(v)) return null;
  try { digits(v); return v; } catch { return null; }
}

/** The most common currency among the orders; EUR when none say. */
export function mainCurrency(orders) {
  const n = {};
  for (const o of orders) n[o.currency ?? 'EUR'] = (n[o.currency ?? 'EUR'] ?? 0) + 1;
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0] ?? 'EUR';
}

export const setCurrency = (c) => { currency = currencyCode(c) ?? 'EUR'; };
// Platforms send ISO 4217 minor units, which differ from how Intl displays a few currencies (HUF: 2 in ISO, 0 shown).
const ISO0 = /^(BIF|CLP|DJF|GNF|ISK|JPY|KMF|KRW|PYG|RWF|UGX|VND|VUV|XAF|XOF|XPF)$/;
const ISO3 = /^(BHD|IQD|JOD|KWD|LYD|OMR|TND)$/;
/** Minor units to major (1250 → 12.5 for EUR, 1250 → 1250 for JPY). */
export const major = (c) => c / 10 ** (ISO0.test(currency) ? 0 : ISO3.test(currency) ? 3 : 2);
export const eur = (c) => major(c).toLocaleString('el-GR', { style: 'currency', currency });
// Whole units, except under 10 where rounding would turn 0,50 € into 1 €.
export const eur0 = (c) => major(c).toLocaleString('el-GR', { style: 'currency', currency, maximumFractionDigits: Math.abs(major(c)) < 10 ? digits(currency) : 0 });
/** The currency's symbol as el-GR writes it (€, HUF, Kč…). */
export const symbol = () => new Intl.NumberFormat('el-GR', { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency').value;
