var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function totals(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  };
}

test('#1001 invoice uses the 5% and 12% checkout HSN rates', function () {
  var order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: undefined },
      { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: undefined }
    ]
  };

  var printed = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return { hsn: row.hsn, gstPercent: row.gstPercent, tax: row.lineTax };
  }), [
    { hsn: '1006', gstPercent: 5, tax: 10 },
    { hsn: '0405', gstPercent: 12, tax: 36 }
  ]);
  assert.deepEqual(totals(checkout), {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546
  });
  assert.deepEqual(checkout.lines.map(function (line) {
    return line.gstPercent;
  }), [5, 12]);
});

test('#1002 invoice applies SAVE10 before GST', function () {
  var order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 300, qty: 2, hsn: '0902', gstRate: 18 }]
  };

  var printed = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2
  });
  assert.equal(printed.rows[0].gstPercent, 18);
  assert.equal(printed.rows[0].lineTax, 97.2);
  assert.deepEqual(totals(checkout), {
    subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2
  });
});

test('#1004 invoice uses the SAVE10 cap on a 2240 subtotal', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Coffee', price: 560, qty: 4, hsn: '0901', gstRate: 18 }]
  };

  var printed = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2
  });
  assert.equal(printed.rows[0].gstPercent, 18);
  assert.equal(printed.rows[0].lineTax, 376.2);
  assert.deepEqual(totals(checkout), {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2
  });
});

test('CURRENT BEHAVIOUR: #1008 invoice matches checkout for 18% items without a coupon', function () {
  var order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 100.5, qty: 1, hsn: '0902', gstRate: undefined },
      { name: 'Coffee', price: 200, qty: 2, hsn: '0901', gstRate: 18 }
    ]
  };

  var printed = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 500.5, discount: 0, tax: 90.09, cgst: 45.05, sgst: 45.04, total: 590.59
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return { gstPercent: row.gstPercent, tax: row.lineTax };
  }), [
    { gstPercent: 18, tax: 18.09 },
    { gstPercent: 18, tax: 72 }
  ]);
  assert.deepEqual(totals(checkout), totals(printed));
});

test('invoice matches checkout for the capped SAVE10 order with a 5% HSN line', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508' }]
  };

  var checkout = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  assert.deepEqual(totals(printed), totals(checkout));
  assert.equal(printed.discount, 150);
  assert.equal(printed.rows[0].gstPercent, 5);
  assert.equal(printed.rows[0].lineTax, 104.5);
  assert.equal(printed.total, 2194.5);
});
