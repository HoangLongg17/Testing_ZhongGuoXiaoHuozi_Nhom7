const fs = require('node:fs');
const path = require('node:path');
const [header, row, ...others] = fs
  .readFileSync(path.join(__dirname, '../../data/order/rewards.csv'), 'utf8')
  .trim()
  .split(/\r?\n/);
const vals = row.split(',').map(Number);
if (
  header !== 'order,beforeDrips,beforeSpent,expectedDrips,expectedSpent' ||
  others.length ||
  vals.length !== 5 ||
  !vals.every(Number.isSafeInteger)
)
  throw Error('Invalid rewards.csv');
const data = Object.fromEntries(
  header.split(',').map((name, i) => [name, vals[i]]),
);

const fromApp = require('node:module').createRequire(path.resolve(__dirname, '../../../app/package.json'));
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { initializeApp, deleteApp } = fromApp('firebase/app');
const {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signOut,
  signInWithEmailAndPassword,
} = fromApp('firebase/auth');
const {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  collection,
  addDoc,
  setDoc,
  getDoc,
  getDocsFromServer,
  query,
  where,
  updateDoc,
  runTransaction,
  serverTimestamp,
  increment,
  terminate,
} = fromApp('firebase/firestore');
const handler = require('../../helpers/order.cjs');
const makePlace = handler('handlePlaceOrder');
const makeConfirm = handler('handleConfirm');
const makeCancel = handler('handleCancel');
const projectId = 'demo-teliet-huy-auto';
if (
  process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:18080' ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:19099'
)
  throw Error(
    'Run via node tests/order.cjs api only. Refusing any other Firebase environment.',
  );
async function fixture(t, { discount = 0, total = 45000 } = {}) {
  const tag = randomUUID();
  const app = initializeApp(
    { projectId, apiKey: 'fake-api-key', appId: '1:123:web:test' },
    tag,
  );
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:19099', {
    disableWarnings: true,
  });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 18080);
  t.after(async () => {
    try {
      await terminate(db);
    } finally {
      await deleteApp(app);
    }
  });
  const email = `${tag}@example.test`,
    password = randomUUID();
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  const profile = doc(db, 'Users', user.uid);
  await setDoc(profile, { drips: 10, totalSpent: 100000, name: 'QA fixture' });
  const cart = [
    { id: 'P1', name: 'Latte', size: 'L', quantity: 1, unitPrice: total },
  ];
  let orderId,
    clears = 0,
    orders = [];
  const alerts = [];
  const errors = [];
  const env = {
    db,
    user,
    doc,
    collection,
    addDoc,
    runTransaction,
    serverTimestamp,
    increment,
    cart,
    selectedStore: { id: 'S1', name: 'QA store' },
    method: 'Mang về',
    time: '2026-12-13T13:05:00.000Z',
    appliedPromotion: discount
      ? { id: 'KM01', DiscountType: 'fixed', DiscountAmount: discount }
      : null,
    totalPrice: total,
    finalPrice: total - discount,
    Alert: { alert: (...a) => alerts.push(a) },
    console: { error: (e) => errors.push(e.message) },
    clearCart: () => {
      clears++;
      cart.length = 0;
    },
    router: {
      replace: (r) => {
        orderId = r.params.orderId;
      },
    },
    setOrders: (fn) => {
      orders = fn(orders);
    },
  };
  return {
    env,
    profile,
    auth,
    email,
    password,
    alerts,
    errors,
    get orderId() {
      return orderId;
    },
    async place() {
      await makePlace(env)();
      assert.deepEqual(errors, []);
      assert.deepEqual(alerts, []);
      assert.ok(orderId);
      orders = [{ id: orderId, status: 'Đang chờ' }];
      return doc(db, 'Orders', orderId);
    },
    get clears() {
      return clears;
    },
    get orders() {
      return orders;
    },
  };
}
test('API-ORDER-01 | FR-09/11 | create real Firestore order without crediting reward', async (t) => {
  const f = await fixture(t);
  const ref = await f.place();
  const o = (await getDoc(ref)).data();
  assert.equal(o.userId, f.env.user.uid);
  assert.deepEqual(o.items, [
    { id: 'P1', name: 'Latte', size: 'L', qty: 1, price: 45000 },
  ]);
  assert.deepEqual(o.store, { id: 'S1', name: 'QA store' });
  assert.equal(o.method, 'Mang về');
  assert.equal(o.time, '2026-12-13T13:05:00.000Z');
  assert.equal(o.promotion, null);
  assert.equal(o.totalBeforeDiscount, 45000);
  assert.equal(o.total, 45000);
  assert.equal(o.status, 'Đang chờ');
  assert.equal(o.paymentMethod, 'Tại quầy');
  assert.ok(o.createdAt?.toMillis() > 0);
  assert.equal(f.clears, 1);
  assert.equal(f.env.cart.length, 0);
  const p = (await getDoc(f.profile)).data();
  assert.equal(p.drips, 10);
  assert.equal(p.totalSpent, 100000);
});
test('API-REWARD-01 | FR-10/11 | receive discounted order and credit pre-discount total', async (t) => {
  const f = await fixture(t, { discount: 10000, total: 65000 });
  const ref = await f.place();
  const initial = (await getDoc(ref)).data();
  assert.equal(initial.total, 55000);
  assert.equal(initial.totalBeforeDiscount, 65000);
  await makeConfirm(f.env)(ref.id, initial.totalBeforeDiscount);
  assert.equal((await getDoc(ref)).data().status, 'Đã nhận hàng');
  const p = (await getDoc(f.profile)).data();
  assert.equal(p.drips, 16);
  assert.equal(p.totalSpent, 165000);
  assert.equal(f.orders[0].status, 'Đã nhận hàng');
});
test('API-ACTIVITY-01 | FR-10/11 | cancel order without changing balance', async (t) => {
  const f = await fixture(t);
  const ref = await f.place();
  await makeCancel(f.env)(ref.id);
  assert.equal((await getDoc(ref)).data().status, 'Đã hủy');
  const p = (await getDoc(f.profile)).data();
  assert.equal(p.drips, 10);
  assert.equal(p.totalSpent, 100000);
  assert.equal(f.orders[0].status, 'Đã hủy');
});

test('API-ORDER-02 | FR-09 | emulator denies write, retains cart and does not navigate', async (t) => {
  const f = await fixture(t);
  const ownOrders = query(
    collection(f.env.db, 'Orders'),
    where('userId', '==', f.env.user.uid),
  );
  const before = (await getDocsFromServer(ownOrders)).size;
  // Keep handler's captured user (stale session), but invalidate the actual SDK auth session.
  // The isolated harness rules reject unauthenticated writes before commit.
  await signOut(f.auth);
  assert.equal(f.auth.currentUser, null);
  await makePlace(f.env)();
  t.diagnostic(
    JSON.stringify({
      alerts: f.alerts,
      errors: f.errors,
      cart: f.env.cart,
      clears: f.clears,
      orderId: f.orderId ?? null,
    }),
  );
  assert.equal(f.errors.length, 1);
  assert.match(f.errors[0], /permission|PERMISSION_DENIED/i);
  assert.deepEqual(f.alerts, [
    ['Lỗi', 'Không thể tạo đơn hàng, vui lòng thử lại'],
  ]);
  assert.equal(f.clears, 0);
  assert.equal(f.env.cart.length, 1);
  assert.equal(f.env.cart[0].unitPrice, 45000);
  assert.equal(f.orderId, undefined);
  await signInWithEmailAndPassword(f.auth, f.email, f.password);
  assert.equal((await getDocsFromServer(ownOrders)).size, before);
  const p = (await getDoc(f.profile)).data();
  assert.equal(p.drips, 10);
  assert.equal(p.totalSpent, 100000);
});

test('API-REWARD-02 | FR-11 risk | concurrent confirmation of same order credits once', async (t) => {
  const f = await fixture(t, { total: data.order });
  const ref = await f.place();
  const before = (await getDoc(f.profile)).data();
  assert.equal(before.drips, data.beforeDrips);
  assert.equal(before.totalSpent, data.beforeSpent);
  const confirm = makeConfirm(f.env);
  // Two direct handler calls without awaiting the first; real Firestore SDK and test emulator.
  // Not a double-tap UI test. Either call may reject if duplicate handling exists.
  const attempts = await Promise.allSettled([
    confirm(ref.id, data.order),
    confirm(ref.id, data.order),
  ]);
  const actual = (await getDoc(f.profile)).data();
  const order = (await getDoc(ref)).data();
  t.diagnostic(
    JSON.stringify({
      attempts: attempts.map((a) =>
        a.status === 'fulfilled'
          ? { status: a.status }
          : { status: a.status, error: String(a.reason) },
      ),
      orderId: ref.id,
      status: order.status,
      before: { drips: before.drips, totalSpent: before.totalSpent },
      after: { drips: actual.drips, totalSpent: actual.totalSpent },
    }),
  );
  assert.ok(
    attempts.some((a) => a.status === 'fulfilled'),
    'At least one confirmation must complete',
  );
  assert.equal(order.status, 'Đã nhận hàng');
  assert.deepEqual(
    { drips: actual.drips, totalSpent: actual.totalSpent },
    { drips: data.expectedDrips, totalSpent: data.expectedSpent },
    'Concurrent confirmations must credit the same order only once',
  );
});

test('API-ORDER-03 | BUG-05 | two rapid submissions create exactly one Firestore order', async t => {
  const f = await fixture(t);
  const place = makePlace(f.env);
  await Promise.all([place(), place()]);
  const orders = await getDocsFromServer(query(collection(f.env.db, 'Orders'), where('userId', '==', f.env.user.uid)));
  t.diagnostic(JSON.stringify({count: orders.size, ids: orders.docs.map(d => d.id)}));
  assert.deepEqual(f.errors, []);
  assert.equal(orders.size, 1);
  assert.equal(orders.docs[0].id, f.orderId);
  assert.equal(orders.docs[0].data().total, 45000);
  assert.equal(orders.docs[0].data().status, 'Đang chờ');
  assert.equal(f.clears, 1);
});

test('API-REWARD-03 | rejected profile write leaves both documents unchanged', async t => {
  const f = await fixture(t);
  const ref = await f.place();
  await updateDoc(f.profile, {qaBlockCredit: true});
  await assert.rejects(makeConfirm(f.env)(ref.id, 45000), e => e.code === 'permission-denied');
  const order = (await getDoc(ref)).data();
  const profile = (await getDoc(f.profile)).data();
  t.diagnostic(JSON.stringify({status: order.status, drips: profile.drips, totalSpent: profile.totalSpent}));
  assert.equal(order.status, 'Đang chờ');
  assert.equal(profile.drips, 10);
  assert.equal(profile.totalSpent, 100000);
});
