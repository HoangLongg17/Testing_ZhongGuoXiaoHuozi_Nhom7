// phamNgocDuyLogic.js

// 1. Hàm lấy đơn giá theo size (FR-05)
function resolveUnitPrice(sizes, selectedSize) {
  if (!sizes) return 0;
  return sizes[selectedSize] || 0;
}

// 2. Logic giỏ hàng (FR-06)
function addToCartLogic(prev, newItem) {
  const existingIndex = prev.findIndex(
    (i) => i.id === newItem.id && i.size === newItem.size
  );
  if (existingIndex > -1) {
    const updated = [...prev];
    updated[existingIndex] = {
      ...updated[existingIndex],
      qty: updated[existingIndex].qty + newItem.qty,
    };
    return updated;
  }
  return [...prev, newItem];
}

function updateQuantityLogic(prev, id, size, delta) {
  return prev
    .map((item) => {
      if (item.id === id && item.size === size) {
        const newQty = item.qty + delta;
        return newQty <= 0 ? null : { ...item, qty: newQty };
      }
      return item;
    })
    .filter(Boolean);
}

// 3. Công thức tính điểm DRIPS (FR-11)
function calculateDrips(totalBeforeDiscount) {
  return Math.floor((totalBeforeDiscount || 0) / 10000);
}

module.exports = {
  resolveUnitPrice,
  addToCartLogic,
  updateQuantityLogic,
  calculateDrips,
};