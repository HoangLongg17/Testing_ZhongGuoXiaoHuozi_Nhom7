export type ProductLike = {
  id?: string;
  Category?: string;
  Name?: string;
  IsBestSeller?: boolean;
};

export type PromotionLike = {
  IsActive?: boolean;
  ExpiryDate?: string;
  expiryDate?: string;
};

export type StoreLike = {
  name?: string;
};

export function filterProducts<T extends ProductLike>(
  products: T[],
  selectedCategory: string,
  search: string,
): T[] {
  return products.filter(
    (product) =>
      product.Category === selectedCategory &&
      (product.Name?.includes(search) ?? false),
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

export function filterActivePromotions<T extends PromotionLike>(
  promotions: T[],
  now = new Date(),
) {
  return promotions.filter((promotion) => {
    if (promotion.IsActive !== true) return false;

    const expiryValue = promotion.ExpiryDate ?? promotion.expiryDate;
    if (!expiryValue) return true;

    let expiry: Date;
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiryValue);
    if (dateOnly) {
      expiry = new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
        23,
        59,
        59,
        999,
      );
    } else {
      expiry = new Date(expiryValue);
    }

    return !Number.isNaN(expiry.getTime()) && expiry.getTime() >= now.getTime();
  });
}

export function filterBestSellers<T extends ProductLike>(products: T[]) {
  return products.filter(isBestSeller);
}
