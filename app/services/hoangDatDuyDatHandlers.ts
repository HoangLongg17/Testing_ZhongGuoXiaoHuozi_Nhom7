export type ProductLike = {
  id?: string;
  Category?: string;
  Name?: string;
  IsBestSeller?: boolean;
};

export type PromotionLike = {
  IsActive?: boolean;
};

export type StoreLike = {
  name?: string;
};

export function filterProducts<T extends ProductLike>(
  products: T[],
  selectedCategory: string,
  search: string,
): T[] {
  const normalizedSearch = search.toLowerCase();
  return products.filter(
    (product) =>
      product.Category === selectedCategory &&
      (product.Name?.toLowerCase().includes(normalizedSearch) ?? false),
  );
}

export function filterStores<T extends StoreLike>(stores: T[], searchText: string): T[] {
  const normalizedSearch = searchText.toLowerCase();
  return stores.filter((store) =>
    store.name?.toLowerCase().includes(normalizedSearch) ?? false,
  );
}

export function createTimeSlots(
  start: Date,
  end: Date,
  intervalMinutes = 15,
) {
  const slots: Date[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    slots.push(new Date(cursor));
    cursor.setMinutes(cursor.getMinutes() + intervalMinutes);
  }

  return slots;
}

export function getCheckoutSelectionStatus(
  selectedStore: unknown,
  method: string | null,
) {
  return {
    storeStatus: selectedStore ? "Đã chọn cửa hàng" : "Chưa chọn cửa hàng",
    methodStatus: method ?? "Chưa chọn",
  };
}

export function isBestSeller(product: ProductLike) {
  return product.IsBestSeller === true;
}

export function filterActivePromotions<T extends PromotionLike>(promotions: T[]) {
  return promotions.filter((promotion) => promotion.IsActive === true);
}

export function filterBestSellers<T extends ProductLike>(products: T[]) {
  return products.filter(isBestSeller);
}
