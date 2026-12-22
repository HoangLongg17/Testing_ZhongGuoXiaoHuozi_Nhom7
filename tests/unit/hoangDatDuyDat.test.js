const {
  createTimeSlots,
  filterActivePromotions,
  filterBestSellers,
  filterProducts,
  filterStores,
  getCheckoutSelectionStatus,
  isBestSeller,
} = require("./hoangDatDuyDatLogic");

describe("Hoàng Đạo Duy Đạt - FR-03/FR-04/FR-08", () => {
  const products = [
    { id: "1", Category: "TRÀ SỮA", Name: "Trà sữa trân châu", IsBestSeller: true },
    { id: "2", Category: "TRÀ SỮA", Name: "Trà sữa matcha", IsBestSeller: false },
    { id: "3", Category: "CÀ PHÊ", Name: "Cà phê sữa đá", IsBestSeller: true },
    { id: "4", Category: "TRÀ SỮA" },
  ];

  describe("FR-03 Xem màn hình chính", () => {
    test("chỉ giữ promotion đang hoạt động", () => {
      const promotions = [
        { id: "p1", IsActive: true },
        { id: "p2", IsActive: false },
        { id: "p3" },
      ];

      expect(filterActivePromotions(promotions)).toEqual([{ id: "p1", IsActive: true }]);
    });

    test("chỉ giữ sản phẩm bán chạy có IsBestSeller=true", () => {
      expect(filterBestSellers(products).map((product) => product.id)).toEqual(["1", "3"]);
      expect(isBestSeller({ IsBestSeller: true })).toBe(true);
      expect(isBestSeller({ IsBestSeller: false })).toBe(false);
    });
  });

  describe("FR-04 Tìm kiếm và lọc sản phẩm", () => {
    test("lọc đúng category và tên không phân biệt chữ hoa/thường", () => {
      expect(filterProducts(products, "CÀ PHÊ", "CÀ PHÊ SỮA ĐÁ")).toEqual([products[2]]);
    });

    test("query không khớp trả danh sách rỗng", () => {
      expect(filterProducts(products, "TRÀ SỮA", "zz_no_match")).toEqual([]);
    });

    test("product thiếu Name không crash và không được giữ", () => {
      expect(filterProducts(products, "TRÀ SỮA", "")).not.toContain(products[3]);
    });

    test("tìm chuỗi con trong nhiều sản phẩm", () => {
      expect(filterProducts(products, "TRÀ SỮA", "sữa").map((product) => product.id))
        .toEqual(["1", "2"]);
    });

    test("query có khoảng trắng hai đầu", () => {
      expect(filterProducts(products, "CÀ PHÊ", "  Cà phê sữa đá  ")).toEqual([]);
    });
  });

  describe("FR-08 Chọn cửa hàng và phương thức nhận hàng", () => {
    test("lọc cửa hàng theo tên", () => {
      const stores = [
        { id: "1", name: "TELIET Coffee Landmark 81" },
        { id: "2", name: "TELIET Coffee Test 02" },
      ];

      expect(filterStores(stores, "Landmark")).toEqual([stores[0]]);
      expect(filterStores([{ id: "missing-name" }, { name: "TELIET Landmark" }], "Landmark"))
        .toEqual([{ name: "TELIET Landmark" }]);
    });

    test("checkout hiển thị trạng thái khi chưa chọn cửa hàng/phương thức", () => {
      expect(getCheckoutSelectionStatus(null, null)).toEqual({
        storeStatus: "Chưa chọn cửa hàng",
        methodStatus: "Chưa chọn",
      });
    });

    test("checkout giữ trạng thái đã chọn", () => {
      expect(getCheckoutSelectionStatus({ id: "1", name: "TELIET" }, "Mang về")).toEqual({
        storeStatus: "Đã chọn cửa hàng",
        methodStatus: "Mang về",
      });
    });

    test("tạo slot thời gian 15 phút và dừng tại end", () => {
      const start = new Date(2026, 11, 18, 10, 0);
      const end = new Date(2026, 11, 18, 10, 30);

      expect(createTimeSlots(start, end).map((slot) => slot.getMinutes())).toEqual([0, 15, 30]);
    });
  });
});
