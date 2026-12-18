class RegisterPage {
  constructor(page) {
    this.page = page;
    this.fullName = page.getByTestId('register-full-name');
    this.email = page.getByTestId('register-email');
    this.password = page.getByTestId('register-password');
    this.phone = page.getByTestId('register-phone');
    this.submit = page.getByTestId('register-submit');
  }

  async open() {
    await this.page.goto('/register');
  }
}

module.exports = { RegisterPage };
