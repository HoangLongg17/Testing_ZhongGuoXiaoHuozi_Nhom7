const { test } = require('@jest/globals');
const assert = require('node:assert/strict');
const makePlace = require('../../helpers/order.cjs')('handlePlaceOrder');
const makeConfirm = require('../../helpers/order.cjs')('handleConfirm');
const makeCancel = require('../../helpers/order.cjs')('handleCancel');
function fixture({ user = { uid: 'QA_A' }, reject = false, overrides = {} } = {}) {
  const calls = { alerts: [], adds: [], updates: [], routes: [], errors: [], clears: 0 };
  let orders = [
    { id: 'O1', status: 'Đang chờ' },
    { id: 'O2', status: 'Đang chờ' },
  ];
  const balance = { drips: 10, totalSpent: 100000 };
  const cart = [{ id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: 45000 }];
  const env = {
    user,
    db: {},
    runTransaction: require('./transaction.cjs')(calls, balance),
    cart,
    selectedStore: { id: 'S1' },
    method: 'Tại quán',
    time: '2026-12-13T13:05:00.000Z',
    appliedPromotion: null,
    totalPrice: 45000,
    finalPrice: 45000,
    Alert: { alert: (...a) => calls.alerts.push(a) },
    collection: (_, name) => name,
    doc: (_, name, id) => name + '/' + id,
    serverTimestamp: () => 'mock-timestamp',
    addDoc: async (ref, data) => {
      calls.adds.push({ ref, data });
      if (reject) throw Error('PERMISSION_DENIED (mock)');
      return { id: 'NEW_ORDER' };
    },
    clearCart: () => {
      calls.clears++;
    },
    router: { replace: (r) => calls.routes.push(r) },
    console: { error: (e) => calls.errors.push(String(e)) },
    increment: (n) => ({ increment: n }),
    setOrders: (fn) => {
      orders = fn(orders);
    },
    ...overrides,
  };
  return { env, calls, balance, orders: () => orders };
}
test('UT-ORDER-01 | FR-09 | P-P1 guest is blocked', async () => {
  const f = fixture({ user: null });
  await makePlace(f.env)();
  assert.deepEqual(f.calls.alerts, [['Thông báo', 'Bạn cần đăng nhập để đặt hàng']]);
  assert.equal(f.calls.adds.length, 0);
  assert.equal(f.calls.clears, 0);
  assert.equal(f.calls.routes.length, 0);
});

// FR-09: both supported methods must survive the write to Orders (TC-ORDER-02/04).
test.each(['Tại quán', 'Mang về'])('UT-ORDER-02 | FR-09 | P-P2 required fields: %s', async (method) => {
  const f = fixture({ overrides: { method } });
  await makePlace(f.env)();
  assert.equal(f.calls.adds.length, 1);
  assert.deepEqual(f.calls.adds[0], {
    ref: 'Orders',
    data: {
      userId: 'QA_A',
      items: [{ id: 'P1', name: 'Latte', size: 'L', qty: 1, price: 45000 }],
      store: { id: 'S1' },
      method,
      time: '2026-12-13T13:05:00.000Z',
      promotion: null,
      totalBeforeDiscount: 45000,
      total: 45000,
      status: 'Đang chờ',
      paymentMethod: 'Tại quầy',
      createdAt: 'mock-timestamp',
    },
  });
  assert.equal(f.calls.clears, 1);
  assert.deepEqual(f.calls.routes, [{ pathname: '/activity', params: { orderId: 'NEW_ORDER' } }]);
  assert.equal(f.calls.alerts.length, 0);
});
test('UT-ORDER-03 | FR-09 | P-P3 rejected write retains cart and route', async () => {
  const f = fixture({ reject: true });
  await makePlace(f.env)();
  assert.equal(f.calls.adds.length, 1);
  assert.equal(f.calls.errors.length, 1);
  assert.deepEqual(f.calls.alerts, [['Lỗi', 'Không thể tạo đơn hàng, vui lòng thử lại']]);
  assert.equal(f.calls.clears, 0);
  assert.equal(f.env.cart.length, 1);
  assert.equal(f.calls.routes.length, 0);
});
test('UT-ORDER-04 | FR-09 | different sizes remain two items', async () => {
  const cart = [
    { id: 'P1', name: 'Latte', size: 'M', quantity: 2, unitPrice: 40000 },
    { id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: 45000 },
  ];
  const f = fixture({
    overrides: { cart, totalPrice: 125000, finalPrice: 125000, method: 'Mang về' },
  });
  await makePlace(f.env)();
  const o = f.calls.adds[0].data;
  assert.deepEqual(o.items, [
    { id: 'P1', name: 'Latte', size: 'M', qty: 2, price: 40000 },
    { id: 'P1', name: 'Latte', size: 'L', qty: 1, price: 45000 },
  ]);
  assert.equal(o.totalBeforeDiscount, 125000);
  assert.equal(o.method, 'Mang về');
});
test('UT-ORDER-05 | FR-09 | before/after discount stored separately', async () => {
  const promo = { id: 'KM01', DiscountType: 'fixed', DiscountAmount: 10000 };
  const f = fixture({
    overrides: {
      cart: [{ id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: 65000 }],
      appliedPromotion: promo,
      totalPrice: 65000,
      finalPrice: 55000,
    },
  });
  await makePlace(f.env)();
  const o = f.calls.adds[0].data;
  assert.deepEqual(o.promotion, promo);
  assert.equal(o.totalBeforeDiscount, 65000);
  assert.equal(o.total, 55000);
});

// FR-11, SRS 8.3. BVA step = 1 VND. The 65000/55000 row matches TC-REWARD-03.
// Zero, malformed and missing amounts check handler behavior beyond the SRS.
// Expected DRIPS are literal examples, not calculated with the production formula.
test.each([
  { label: 'EP 65000 before / 55000 paid', before: 65000, paid: 55000, points: 6 },
  { label: 'EP 5000', before: 5000, paid: 5000, points: 0 },
  { label: 'EP 45000', before: 45000, paid: 45000, points: 4 },
  { label: 'BVA -1', before: -1, paid: 0, invalid: true },
  { label: 'BVA 0', before: 0, paid: 0, points: 0 },
  { label: 'BVA 1', before: 1, paid: 1, points: 0 },
  { label: 'BVA below 10000', before: 9999, paid: 9999, points: 0 },
  { label: 'BVA at 10000', before: 10000, paid: 9000, points: 1 },
  { label: 'BVA above 10000', before: 10001, paid: 9001, points: 1 },
  { label: 'BVA below 20000', before: 19999, paid: 19999, points: 1 },
  { label: 'BVA at 20000', before: 20000, paid: 19000, points: 2 },
  { label: 'BVA above 20000', before: 20001, paid: 19001, points: 2 },
  { label: 'EP fractional VND', before: 10000.5, paid: 10000, invalid: true },
  { label: 'fallback without pre-discount total', paid: 10000, points: 1 },
])('UT-REWARD-01 | FR-10/11 | $label', async ({ before, paid, points, invalid }) => {
  const f = fixture();
  const order = f.env.runTransaction.order;
  order.total = paid;
  if (before === undefined) delete order.totalBeforeDiscount;
  else order.totalBeforeDiscount = before;

  const confirmation = makeConfirm(f.env)('O1');
  if (invalid) {
    await assert.rejects(confirmation, /Invalid order total/);
    assert.deepEqual(f.calls.updates, []);
    assert.equal(order.status, 'Đang chờ');
    assert.equal(f.orders()[0].status, 'Đang chờ');
    assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
    return;
  }

  // C-P1: receive the order and credit its pre-discount total.
  await confirmation;
  const amount = before ?? paid;
  assert.equal(order.status, 'Đã nhận hàng');
  assert.deepEqual(f.calls.updates, [
    { ref: 'Orders/O1', data: { status: 'Đã nhận hàng' } },
    { ref: 'Users/QA_A', data: { totalSpent: { increment: amount }, drips: { increment: points } } },
  ]);
  assert.deepEqual(f.balance, { drips: 10 + points, totalSpent: 100000 + amount });
  assert.deepEqual(f.orders(), [
    { id: 'O1', status: 'Đã nhận hàng' },
    { id: 'O2', status: 'Đang chờ' },
  ]);
});

test('UT-ACTIVITY-01 | white-box C-P2 direct handler without user skips Users write', async () => {
  const f = fixture({ user: null });
  await makeConfirm(f.env)('O1', 45000);
  assert.deepEqual(f.calls.updates, []);
  assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
  assert.equal(f.orders()[0].status, 'Đang chờ');
});
test('UT-ACTIVITY-02 | FR-10/11 | cancel updates target status only, no reward', async () => {
  const f = fixture();
  await makeCancel(f.env)('O1');
  assert.deepEqual(f.calls.updates, [{ ref: 'Orders/O1', data: { status: 'Đã hủy' } }]);
  assert.deepEqual(f.orders(), [
    { id: 'O1', status: 'Đã hủy' },
    { id: 'O2', status: 'Đang chờ' },
  ]);
  assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
});

test('UT-ORDER-06 | FR-09 | absent promotion is saved as null', async () => {
  const f = fixture({
    overrides: {
      appliedPromotion: undefined,
      totalPrice: 30000,
      finalPrice: 30000,
      cart: [{ id: 'P2', name: 'Tea', size: 'M', quantity: 1, unitPrice: 30000 }],
    },
  });
  await makePlace(f.env)();
  assert.equal(f.calls.adds.length, 1);
  const o = f.calls.adds[0].data;
  assert.equal(o.promotion, null);
  assert.equal(o.totalBeforeDiscount, 30000);
  assert.equal(o.total, 30000);
  assert.equal(f.calls.clears, 1);
  assert.equal(f.calls.routes.length, 1);
});

test('UT-ACTIVITY-03 | FR-10/11 | failed Orders update must not credit user', async () => {
  const f = fixture();
  f.env.runTransaction.rejectRef = 'Orders/O1';
  await assert.rejects(() => makeConfirm(f.env)('O1', 45000), /QA_ORDER_WRITE_REJECTED/);
  assert.deepEqual(f.calls.updates, [{ ref: 'Orders/O1', data: { status: 'Đã nhận hàng' } }]);
  assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
  assert.equal(f.orders()[0].status, 'Đang chờ');
});

test('UT-REWARD-02 | FR-10/11 risk | failed Users write must not leave received order uncredited', async () => {
  const f = fixture();
  // Model persisted Orders independently of UI state; simulate a definite rejection before Users commit.
  const persisted = f.env.runTransaction.order;
  f.env.runTransaction.rejectRef = 'Users/QA_A';
  let rejection;
  try {
    await makeConfirm(f.env)('O1', 45000);
  } catch (e) {
    rejection = e;
  }
  assert.match(rejection?.message ?? '', /QA_USERS_WRITE_REJECTED/);
  console.info(
    JSON.stringify({
      persisted,
      profile: f.balance,
      ui: f.orders()[0],
      error: rejection?.message ?? null,
      writes: f.calls.updates,
    }),
  );
  // Proposed consistency invariant (risk test; SRS rollback policy needs confirmation).
  // A committed received order must be accompanied by its credit. An aborted operation
  // must leave the previous state and balance intact. No claim about UI accessibility.
  assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
  assert.equal(
    persisted.status,
    'Đang chờ',
    'Order already persisted as received despite rejected Users write',
  );
  assert.equal(f.orders()[0].status, 'Đang chờ');
});

test('UT-REWARD-03 | FR-11 risk | repeating same handler must not double-credit', async () => {
  const f = fixture();
  const confirm = makeConfirm(f.env);
  await confirm('O1', 45000);
  assert.deepEqual(f.balance, { drips: 14, totalSpent: 145000 });
  let repeatError;
  try {
    await confirm('O1', 45000);
  } catch (e) {
    repeatError = e;
  }
  console.info(
    JSON.stringify({
      balance: f.balance,
      orders: f.orders(),
      repeatError: repeatError?.message ?? null,
      writes: f.calls.updates,
    }),
  );
  assert.equal(f.orders()[0].status, 'Đã nhận hàng');
  assert.deepEqual(
    f.balance,
    { drips: 14, totalSpent: 145000 },
    'Same order must not be credited twice',
  );
});

test('UT-ORDER-07 | BUG-05 | two rapid taps submit one checkout only', async () => {
  const f = fixture();
  const place = makePlace(f.env);
  await Promise.all([place(), place()]);
  assert.equal(f.calls.adds.length, 1);
  assert.equal(f.calls.clears, 1);
  assert.equal(f.calls.routes.length, 1);
});

test('UT-ORDER-08 | FR-09 | allow another attempt after a rejected write', async () => {
  const f = fixture();
  const write = f.env.addDoc;
  let attempts = 0;
  f.env.addDoc = async (...args) => {
    if (++attempts === 1) throw Error('QA_REJECT_ONCE');
    return write(...args);
  };
  const place = makePlace(f.env);
  await place();
  assert.equal(f.calls.clears, 0);
  await place();
  assert.equal(attempts, 2);
  assert.equal(f.calls.clears, 1);
  assert.equal(f.calls.routes.length, 1);
});

// FR-10/11: stale UI still shows pending. Neither action may change a terminal order.
test.each([
  ['Đã nhận hàng', 'cancel', makeCancel],
  ['Đã nhận hàng', 'confirm', makeConfirm],
  ['Đã hủy', 'cancel', makeCancel],
  ['Đã hủy', 'confirm', makeConfirm],
])('UT-ACTIVITY-04 | FR-10/11 | %s blocks stale %s', async (status, _, makeAction) => {
  const f = fixture();
  const order = f.env.runTransaction.order;
  order.status = status;
  await makeAction(f.env)('O1');
  assert.deepEqual(f.calls.updates, []);
  assert.equal(order.status, status);
  assert.equal(f.orders()[0].status, status);
  assert.deepEqual(f.balance, { drips: 10, totalSpent: 100000 });
});

test('UT-ACTIVITY-05 | reject actions on another user’s order', async () => {
  const f = fixture();
  f.env.runTransaction.order.userId = 'QA_B';
  await assert.rejects(makeCancel(f.env)('O1'), /Order unavailable/);
  await assert.rejects(makeConfirm(f.env)('O1'), /Order unavailable/);
  assert.deepEqual(f.calls.updates, []);
});
