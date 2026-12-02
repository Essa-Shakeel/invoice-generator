// Invoice math for Invoice Generator. Pure functions, no DOM: unit-tested in Node.
import { round2, parseDate, addDays, fmtDate } from './fin.js';

/** Combined sales tax by province, in percent. Verify for the current year before relying on it. */
export const TAX_PRESETS = [
  { code: 'ON', name: 'Ontario (HST)', rate: 13 },
  { code: 'NB', name: 'New Brunswick (HST)', rate: 15 },
  { code: 'NS', name: 'Nova Scotia (HST)', rate: 14 },
  { code: 'PE', name: 'Prince Edward Island (HST)', rate: 15 },
  { code: 'NL', name: 'Newfoundland and Labrador (HST)', rate: 15 },
  { code: 'QC', name: 'Quebec (GST + QST)', rate: 14.975 },
  { code: 'BC', name: 'British Columbia (GST + PST)', rate: 12 },
  { code: 'MB', name: 'Manitoba (GST + RST)', rate: 12 },
  { code: 'SK', name: 'Saskatchewan (GST + PST)', rate: 11 },
  { code: 'AB', name: 'Alberta (GST)', rate: 5 },
  { code: 'YT', name: 'Yukon (GST)', rate: 5 },
  { code: 'NT', name: 'Northwest Territories (GST)', rate: 5 },
  { code: 'NU', name: 'Nunavut (GST)', rate: 5 },
];

/** Tax rate in percent for a preset code, or the custom rate when code is 'custom'. */
export function taxRateFor(code, custom = 0) {
  if (code === 'custom') return Math.max(0, Number(custom) || 0);
  return TAX_PRESETS.find((p) => p.code === code)?.rate ?? 0;
}

/**
 * Totals for an invoice. Discount and tax are applied in that order, and each money step rounds to cents.
 * @param {{items:{description?:string, qty:number, rate:number}[], discountType:'percent'|'amount', discount:number, taxRate:number}} inv
 */
export function invoiceTotals({ items = [], discountType = 'percent', discount = 0, taxRate = 0 } = {}) {
  const lines = items
    .filter((l) => (l.description || '').trim() || Number(l.qty) || Number(l.rate))
    .map((l) => {
      const qty = Math.max(0, Number(l.qty) || 0);
      const rate = Math.max(0, Number(l.rate) || 0);
      return { description: (l.description || '').trim(), qty, rate, amount: round2(qty * rate) };
    });
  const subtotal = round2(lines.reduce((t, l) => t + l.amount, 0));
  const d = Math.max(0, Number(discount) || 0);
  const discountAmt = Math.min(subtotal, round2(discountType === 'percent' ? (subtotal * d) / 100 : d));
  const taxable = round2(subtotal - discountAmt);
  const tax = round2((taxable * Math.max(0, Number(taxRate) || 0)) / 100);
  return { lines, subtotal, discount: discountAmt, taxable, tax, total: round2(taxable + tax) };
}

/** Due date (YYYY-MM-DD) for an issue date and payment terms in days. */
export function dueDate(issue, termDays) {
  return fmtDate(addDays(parseDate(issue), Number(termDays) || 0));
}

/** Next number in a series: 'INV-2026-0147' -> 'INV-2026-0148'. Keeps the zero padding. */
export function nextInvoiceNumber(no) {
  const m = /^(.*\D)?(\d+)$/.exec(String(no || '').trim());
  if (!m) return 'INV-0001';
  return (m[1] || '') + String(Number(m[2]) + 1).padStart(m[2].length, '0');
}
