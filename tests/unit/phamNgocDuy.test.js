// phamNgocDuy.test.js
const {
  resolveUnitPrice,
  addToCartLogic,
  updateQuantityLogic,
  calculateDrips,
} = require('./phamNgocDuyLogic');

describe('Kiểm thử hộp trắng - Phạm Ngọc Duy (FR-05, FR-06, FR-11)', () => {
  test('FR-05: resolveUnitPrice xử lý đủ size và thiếu size M', () => {
    const fullSizes = { S: 20000, M: 25000, L: 30000 };
    const noM = { S: 20000, L: 30000 };

    expect(resolveUnitPrice(fullSizes, 'M')).toBe(25000);
    expect(resolveUnitPrice(fullSizes, 'S')).toBe(20000);
    expect(resolveUnitPrice(fullSizes, 'L')).toBe(30000);
    expect(resolveUnitPrice(noM, 'M')).toBe(0); // Tái hiện BUG-01
    expect(resolveUnitPrice(undefined, 'M')).toBe(0);
  });

  test('FR-06: addToCartLogic cộng dồn khi trùng id+size và tách dòng khi khác size', () => {
    const itemL = { id: 'sp1', name: 'Trà sữa trân châu', size: 'L', price: 30000, qty: 2 };
    let cart = addToCartLogic([], itemL);
    expect(cart).toHaveLength(1);
    expect(cart[0].qty).toBe(2);

    cart = addToCartLogic(cart, { ...itemL, qty: 1 });
    expect(cart).toHaveLength(1);
    expect(cart[0].qty).toBe(3);

    cart = addToCartLogic(cart, { ...itemL, size: 'M', price: 25000, qty: 1 });
    expect(cart).toHaveLength(2);
  });

  test('FR-06: updateQuantityLogic tăng, giảm và tự xóa khi qty <= 0', () => {
    const initial = [
      { id: 'sp1', name: 'Trà sữa trân châu', size: 'M', price: 25000, qty: 1 },
      { id: 'sp1', name: 'Trà sữa trân châu', size: 'L', price: 30000, qty: 2 },
    ];

    let cart = updateQuantityLogic(initial, 'sp1', 'M', 1);
    expect(cart.find((i) => i.size === 'M')?.qty).toBe(2);

    cart = updateQuantityLogic(cart, 'sp1', 'M', -1);
    expect(cart.find((i) => i.size === 'M')?.qty).toBe(1);

    cart = updateQuantityLogic(cart, 'sp1', 'M', -1);
    expect(cart.find((i) => i.size === 'M')).toBeUndefined();
    expect(cart).toHaveLength(1);
  });

  test('FR-11: calculateDrips kiểm tra các giá trị biên', () => {
    expect(calculateDrips(9999)).toBe(0);
    expect(calculateDrips(10000)).toBe(1);
    expect(calculateDrips(10001)).toBe(1);
    expect(calculateDrips(19999)).toBe(1);
    expect(calculateDrips(135000)).toBe(13);
    expect(calculateDrips(undefined)).toBe(0);
  });
});