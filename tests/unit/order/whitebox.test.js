const { test } = require('@jest/globals');
const assert = require('node:assert/strict');
const makePlace = require('../../helpers/order.cjs')('handlePlaceOrder');
const makeConfirm = require('../../helpers/order.cjs')('handleConfirm');
function fixture(user = { uid: 'QA_A' }, reject = false) {
  const calls = { alerts: [], adds: [], updates: [], routes: [], errors: [], clears: 0 };
  let orders = [
    { id: 'O1', status: 'Đang chờ' },
    { id: 'O2', status: 'Đang chờ' },
  ];
  let balance = { drips: 10, totalSpent: 100000 };
  const cart = [{ id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: 45000 }];
  const env = {
    user,
    db: {},
    cart,
    selectedStore: { id: 'S1' },
    method: 'Tại quán',
    time: '22:24',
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
      cart.length = 0;
    },
    router: { replace: (r) => calls.routes.push(r) },
    console: { error: (e) => calls.errors.push(String(e)) },
    increment: (n) => ({ increment: n }),
    updateDoc: async (ref, data) => {
      calls.updates.push({ ref, data });
      if (ref === 'Users/QA_A') {
        balance.drips += data.drips.increment;
        balance.totalSpent += data.totalSpent.increment;
      }
    },
    setOrders: (fn) => {
      orders = fn(orders);
    },
  };
  return { env, calls, orders: () => orders, balance: () => balance };
}
test('P-P1 | guest: alert, no addDoc', async () => {
  const { env, calls } = fixture(null);
  await makePlace(env)();
  assert.deepEqual(calls.alerts, [['Thông báo', 'Bạn cần đăng nhập để đặt hàng']]);
  assert.equal(calls.adds.length, 0);
  assert.equal(calls.clears, 0);
  assert.equal(calls.routes.length, 0);
});
test('P-P2 | logged-in: write order, clear cart, navigate', async () => {
  const { env, calls } = fixture();
  await makePlace(env)();
  assert.equal(calls.adds.length, 1);
  const { ref, data } = calls.adds[0];
  assert.equal(ref, 'Orders');
  assert.equal(data.userId, 'QA_A');
  assert.equal(data.status, 'Đang chờ');
  assert.equal(data.total, 45000);
  assert.equal(data.totalBeforeDiscount, 45000);
  assert.equal(data.paymentMethod, 'Tại quầy');
  assert.deepEqual(data.items, [{ id: 'P1', name: 'Latte', size: 'L', qty: 1, price: 45000 }]);
  assert.equal(calls.clears, 1);
  assert.equal(env.cart.length, 0);
  assert.deepEqual(calls.routes, [{ pathname: '/activity', params: { orderId: 'NEW_ORDER' } }]);
  assert.equal(calls.alerts.length, 0);
});
test('P-P3 | addDoc rejected: alert, retain cart, no navigate', async () => {
  const { env, calls } = fixture({ uid: 'QA_A' }, true);
  await makePlace(env)();
  assert.equal(calls.adds.length, 1);
  assert.equal(calls.errors.length, 1);
  assert.deepEqual(calls.alerts, [['Lỗi', 'Không thể tạo đơn hàng, vui lòng thử lại']]);
  assert.equal(calls.clears, 0);
  assert.equal(env.cart.length, 1);
  assert.equal(calls.routes.length, 0);
});
test('C-P1 | user present: receive, increment before-discount total', async () => {
  const f = fixture();
  await makeConfirm(f.env)('O1', 65000);
  assert.deepEqual(f.calls.updates, [
    { ref: 'Orders/O1', data: { status: 'Đã nhận hàng' } },
    { ref: 'Users/QA_A', data: { totalSpent: { increment: 65000 }, drips: { increment: 6 } } },
  ]);
  assert.deepEqual(f.balance(), { drips: 16, totalSpent: 165000 });
  assert.deepEqual(f.orders(), [
    { id: 'O1', status: 'Đã nhận hàng' },
    { id: 'O2', status: 'Đang chờ' },
  ]);
});
test('C-P2 | user null: direct function, skip Users update (not guest UI)', async () => {
  const f = fixture(null);
  await makeConfirm(f.env)('O1', 45000);
  assert.deepEqual(f.calls.updates, [{ ref: 'Orders/O1', data: { status: 'Đã nhận hàng' } }]);
  assert.deepEqual(f.balance(), { drips: 10, totalSpent: 100000 });
  assert.deepEqual(f.orders(), [
    { id: 'O1', status: 'Đã nhận hàng' },
    { id: 'O2', status: 'Đang chờ' },
  ]);
});


test('WB-EXTRA | store and time default to null in the write payload', async () => {
  const writes = [];
  const stop = () => {
    throw Error('Simulated rejection after recording payload');
  };
  const place = makePlace({
    user: { uid: 'QA_A' },
    cart: [{ id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: 45000 }],
    selectedStore: undefined,
    time: undefined,
    method: 'Mang về',
    totalPrice: 45000,
    finalPrice: 45000,
    appliedPromotion: null,
    collection: (_, name) => name,
    serverTimestamp: () => 'mock',
    addDoc: async (ref, data) => {
      writes.push({ ref, data });
      stop();
    },
    console: { error: () => {} },
    Alert: { alert: () => {} },
  });
  await place();
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({ ref: 'Orders', data: { store: null, time: null } });
});
