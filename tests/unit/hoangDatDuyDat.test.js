const {
  createTimeSlots,
  filterActivePromotions,
  filterBestSellers,
  filterProducts,
  filterStores,
  getCheckoutSelectionStatus,
  isBestSeller,
} = require("../../app/services/hoangDatDuyDatHandlers");

describe("Hoàng Đạo Duy Đạt - FR-03/FR-04/FR-08", () => {
  const products = [
    { id: "1", Category: "TRÀ SỮA", Name: "Trà sữa trân châu", IsBestSeller: true },
    { id: "2", Category: "TRÀ SỮA", Name: "Trà sữa matcha", IsBestSeller: false },
    { id: "3", Category: "CÀ PHÊ", Name: "Cà phê sữa đá", IsBestSeller: true },
    { id: "4", Category: "TRÀ SỮA" },
  ];
  const stores = [
    { id: "A", name: "TELIET Coffee Landmark 81" },
    { id: "B", name: "TELIET Coffee Test 02" },
  ];
  const ids = (list) => list.map((item) => item.id);

  afterEach(() => {
    jest.useRealTimers();
  });

  test("TC-PROMO-01/02 (FR-03): chỉ giữ khuyến mãi đang hoạt động và còn hạn", () => {
    jest.useFakeTimers().setSystemTime(new Date("2026-12-18T10:00:00"));
    const promotions = [
      { id: "active", IsActive: true, ExpiryDate: "2026-12-31" },
      { id: "inactive", IsActive: false, ExpiryDate: "2026-12-31" },
      { id: "expired", IsActive: true, ExpiryDate: "2026-12-01" },
    ];

    expect(ids(filterActivePromotions(promotions))).toEqual(["active"]);
  });

  test("H-B1/H-B2, TC-PROD-01 (FR-03): chỉ giữ sản phẩm IsBestSeller=true", () => {
    expect(isBestSeller(products[0])).toBe(true);
    expect(isBestSeller(products[1])).toBe(false);
    expect(ids(filterBestSellers(products))).toEqual(["1", "3"]);
  });

  test("P-B1, TC-PROD-04 (FR-04): đổi danh mục chỉ trả sản phẩm đúng danh mục", () => {
    expect(ids(filterProducts(products, "CÀ PHÊ", ""))).toEqual(["3"]);
    expect(ids(filterProducts(products, "FREEZE", ""))).toEqual([]);
  });

  test("P-B2, TC-PROD-06 (NFR-06): sản phẩm thiếu Name không gây crash và bị loại", () => {
    expect(() => filterProducts(products, "TRÀ SỮA", "sữa")).not.toThrow();
    expect(ids(filterProducts(products, "TRÀ SỮA", "sữa"))).not.toContain("4");
  });

  test("P-B3, TC-PROD-05 (FR-04): tìm kiếm phân biệt chữ hoa/thường", () => {
    expect(ids(filterProducts(products, "CÀ PHÊ", "Cà phê sữa đá"))).toEqual(["3"]);
    expect(ids(filterProducts(products, "CÀ PHÊ", "CÀ PHÊ SỮA ĐÁ"))).toEqual([]);
  });

  test("P-B4, TC-PROD-06 (FR-04): từ khóa không khớp trả danh sách rỗng", () => {
    expect(filterProducts(products, "TRÀ SỮA", "zz_tc06_no_match")).toEqual([]);
  });

  test("TC-PROD-08/10 (FR-04): tìm chuỗi con và phục hồi danh sách khi xóa từ khóa", () => {
    expect(ids(filterProducts(products, "TRÀ SỮA", "sữa"))).toEqual(["1", "2"]);
    expect(ids(filterProducts(products, "TRÀ SỮA", ""))).toEqual(
      expect.arrayContaining(["1", "2"])
    );
  });

  test("TC-PROD-09 (FR-04): từ khóa thừa khoảng trắng hai đầu không khớp", () => {
    expect(filterProducts(products, "CÀ PHÊ", "  Cà phê sữa đá  ")).toEqual([]);
  });

  test("S-B1/S-B2, TC-STORE-02/05 (FR-08): tìm cửa hàng khớp và không khớp", () => {
    expect(ids(filterStores(stores, "Landmark"))).toEqual(["A"]);
    expect(filterStores(stores, "zz_no_store_05")).toEqual([]);
    expect(ids(filterStores(stores, ""))).toEqual(["A", "B"]);
  });

  test("TC-STORE-01 (FR-08): checkout hiển thị trạng thái chưa chọn", () => {
    expect(getCheckoutSelectionStatus(null, null)).toMatchObject({
      storeStatus: "Chưa chọn cửa hàng",
      methodStatus: "Chưa chọn",
    });
  });

  test("T-B1/T-B2, TC-STORE-04 (FR-08): tạo slot 15 phút và không vượt end", () => {
    const start = new Date(2026, 11, 18, 10, 0);
    const end = new Date(2026, 11, 18, 10, 40);

    const slots = createTimeSlots(start, end);

    expect(slots.map((slot) => slot.getMinutes())).toEqual([0, 15, 30]);
    expect(slots.every((slot) => slot <= end)).toBe(true);
  });
});