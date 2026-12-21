// hoangDatDuyDatLogic.js

// FR-04
function filterProducts(products, selectedCategory, search) {
  const normalizedSearch = search.toLowerCase();

  return products.filter(
    (product) =>
      product.Category === selectedCategory &&
      (product.Name?.toLowerCase().includes(normalizedSearch) ?? false)
  );
}

// FR-08
function filterStores(stores, searchText) {
  const normalizedSearch = searchText.toLowerCase();

  return stores.filter((store) =>
    (store.name?.toLowerCase().includes(normalizedSearch) ?? false)
  );
}

function createTimeSlots(start, end, intervalMinutes = 15) {
  const slots = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    slots.push(new Date(cursor));
    cursor.setMinutes(cursor.getMinutes() + intervalMinutes);
  }

  return slots;
}

function getCheckoutSelectionStatus(selectedStore, method) {
  return {
    storeStatus: selectedStore ? "Đã chọn cửa hàng" : "Chưa chọn cửa hàng",
    methodStatus: method ?? "Chưa chọn",
  };
}

// FR-03
function isBestSeller(product) {
  return product.IsBestSeller === true;
}

function filterActivePromotions(promotions) {
  return promotions.filter((promotion) => promotion.IsActive === true);
}

function filterBestSellers(products) {
  return products.filter(isBestSeller);
}

module.exports = {
  createTimeSlots,
  filterActivePromotions,
  filterBestSellers,
  filterProducts,
  filterStores,
  getCheckoutSelectionStatus,
  isBestSeller,
};
