// UI wiring for Invoice Generator. Drafts are saved in this browser only.
import { $, h, money, num, readForm, writeForm, onInput, kpis, table, rowEditor, store, ready } from './ui.js';
import { TAX_PRESETS, taxRateFor, invoiceTotals, dueDate, nextInvoiceNumber } from './calc.js';

const form = $('#inputs');
const saved = store('invoice-generator');
const draft = saved.get(null);

$('#tax').append(
  ...TAX_PRESETS.map((p) => h('option', { value: p.code, text: `${p.name}, ${p.rate}%` })),
  h('option', { value: 'custom', text: 'Custom rate' }),
);
if (draft?.form) writeForm(form, draft.form);

const editor = rowEditor($('#items'), {
  columns: [
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Service or item' },
    { key: 'qty', label: 'Qty', type: 'number', min: 0 },
    { key: 'rate', label: 'Rate ($)', type: 'number', min: 0 },
  ],
  rows: draft?.items || [
    { description: 'Drywall repair, 2nd floor', qty: 6, rate: 85 },
    { description: 'Joint compound and tape', qty: 1, rate: 64.35 },
    { description: 'Patch and paint, reception area', qty: 4, rate: 70 },
  ],
  blank: { description: '', qty: 1, rate: 0 },
  addLabel: '+ Add line',
  onChange: () => render(),
});

/** Plain-text blocks inside the invoice. Empty values are skipped. */
function block(el, lines) {
  el.replaceChildren(...lines.filter((t) => t && t.trim()).map((t) => h('p', { text: t })));
}

function render() {
  const f = readForm(form);
  const items = editor.get();
  const taxRate = taxRateFor(f.tax, f.customTax);
  const r = invoiceTotals({ items, discountType: f.discountType, discount: f.discount, taxRate });
  const due = f.issue ? dueDate(f.issue, f.terms) : '';
  saved.set({ form: f, items });

  kpis($('#kpis'), [
    { label: 'Total due', value: money(r.total), tone: 'main' },
    { label: 'Tax', value: money(r.tax) },
    { label: 'Subtotal after discount', value: money(r.taxable) },
    { label: 'Due date', value: due || 'Not set' },
  ]);
  $('#verdict').textContent = r.lines.length
    ? `${money(r.total)} is due from ${f.client.trim() || 'the client'}${due ? ` by ${due}` : ''}.`
    : 'Add a line item to see the totals.';

  block($('#from'), [f.fromName, f.fromAddr, f.fromTax && `HST number ${f.fromTax}`]);
  block($('#to'), [f.client, f.clientAddr]);
  $('#meta').replaceChildren(...[['Invoice no.', f.number], ['Issue date', f.issue], ['Due date', due]]
    .flatMap(([k, v]) => [h('span', { text: k }), h('b', { text: v || 'n/a' })]));

  table($('#lines'), ['Description', 'Qty', 'Rate', 'Amount'],
    r.lines.map((l) => [l.description || 'Untitled line', num(l.qty, l.qty % 1 ? 2 : 0), money(l.rate), money(l.amount)]),
    { num: [1, 2, 3] });

  const rows = [['Subtotal', money(r.subtotal)]];
  if (r.discount > 0) rows.push([`Discount${f.discountType === 'percent' ? ` ${f.discount}%` : ''}`, `-${money(r.discount)}`]);
  rows.push([`Tax at ${taxRate}%`, money(r.tax)]);
  rows.push(['Total due', money(r.total), 'due']);
  $('#totals').replaceChildren(...rows.map(([k, v, c]) => h('div', { class: c || '' }, h('span', { text: k }), h('span', { text: v }))));

  $('#notes').replaceChildren(...[['Notes', f.notes], ['Payment', f.payment]]
    .filter(([, v]) => v && v.trim())
    .flatMap(([k, v]) => [h('h4', { text: k }), h('div', { text: v })]));
}

onInput(form, render);
$('#print').addEventListener('click', () => window.print());
$('#next').addEventListener('click', () => {
  writeForm(form, { number: nextInvoiceNumber(readForm(form).number) });
  editor.set([]);
});
$('#reset').addEventListener('click', () => { saved.clear(); location.reload(); });

render();
ready();
