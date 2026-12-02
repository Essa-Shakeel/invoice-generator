import { test } from 'node:test';
import assert from 'node:assert/strict';
import { invoiceTotals, taxRateFor, dueDate, nextInvoiceNumber } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('2 x 50 plus 1 x 100, 10% discount, 13% tax is 203.40', () => {
  // subtotal 100 + 100 = 200; discount 20; taxable 180; tax 180 x 0.13 = 23.40; total 203.40
  const r = invoiceTotals({ items: [{ description: 'Design', qty: 2, rate: 50 }, { description: 'Hosting', qty: 1, rate: 100 }], discountType: 'percent', discount: 10, taxRate: 13 });
  near(r.subtotal, 200);
  near(r.discount, 20);
  near(r.tax, 23.4);
  near(r.total, 203.4);
});

test('Riverside example: 510.00 + 64.35 + 280.00 with 13% HST is 965.42', () => {
  // 6 x 85 = 510; 64.35; 4 x 70 = 280; subtotal 854.35; tax 854.35 x 0.13 = 111.0655 -> 111.07; total 965.42
  const r = invoiceTotals({
    items: [
      { description: 'Drywall repair, 2nd floor', qty: 6, rate: 85 },
      { description: 'Joint compound and tape', qty: 1, rate: 64.35 },
      { description: 'Patch and paint, reception area', qty: 4, rate: 70 },
    ],
    taxRate: 13,
  });
  near(r.lines[0].amount, 510);
  near(r.subtotal, 854.35);
  near(r.tax, 111.07);
  near(r.total, 965.42);
});

test('fixed $25 discount on $100 with 5% tax is $78.75', () => {
  // taxable 100 - 25 = 75; tax 75 x 0.05 = 3.75; total 78.75
  const r = invoiceTotals({ items: [{ description: 'Consult', qty: 1, rate: 100 }], discountType: 'amount', discount: 25, taxRate: 5 });
  near(r.taxable, 75);
  near(r.tax, 3.75);
  near(r.total, 78.75);
});

test('empty invoice and text rates give zeros, never NaN', () => {
  const r = invoiceTotals({ items: [{ description: '', qty: 0, rate: 0 }, { description: 'Bad', qty: 2, rate: 'abc' }], taxRate: 13 });
  assert.equal(r.lines.length, 1);
  assert.equal(r.subtotal, 0);
  assert.equal(r.total, 0);
  assert.equal(invoiceTotals().total, 0);
});

test('a discount larger than the subtotal is capped at the subtotal', () => {
  const r = invoiceTotals({ items: [{ description: 'Job', qty: 1, rate: 100 }], discountType: 'percent', discount: 150, taxRate: 13 });
  near(r.discount, 100);
  near(r.total, 0);
});

test('net 30 from 2026-11-27 is due 2026-12-27; from 2026-12-01 is due 2026-12-31', () => {
  assert.equal(dueDate('2026-11-27', 30), '2026-12-27');
  assert.equal(dueDate('2026-12-01', 30), '2026-12-31');
  assert.equal(dueDate('2026-12-01', 0), '2026-12-01');
});

test('invoice numbers increment and keep their padding', () => {
  assert.equal(nextInvoiceNumber('INV-2026-0147'), 'INV-2026-0148');
  assert.equal(nextInvoiceNumber('INV-2026-0999'), 'INV-2026-1000');
  assert.equal(nextInvoiceNumber(''), 'INV-0001');
});

test('tax presets and custom rate', () => {
  assert.equal(taxRateFor('ON'), 13);
  assert.equal(taxRateFor('QC'), 14.975);
  assert.equal(taxRateFor('custom', 8.5), 8.5);
  assert.equal(taxRateFor('XX'), 0);
});
