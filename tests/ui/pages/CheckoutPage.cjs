class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.placeOrder = page.getByTestId('checkout-place-order');
  }

  async open() {
    await this.page.goto('/checkout');
  }
}

module.exports = { CheckoutPage };
