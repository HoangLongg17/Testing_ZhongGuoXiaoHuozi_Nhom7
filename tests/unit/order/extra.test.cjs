// Supplemental branch check only, never counted as a manual or baseline case.
const { test, expect } = require('@jest/globals');
const makePlace = require('@handlers/handlePlaceOrder');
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
