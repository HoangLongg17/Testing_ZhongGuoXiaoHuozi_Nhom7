class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByTestId('login-email');
    this.password = page.getByTestId('login-password');
    this.submit = page.getByTestId('login-submit');
    this.registerLink = page.getByTestId('login-register');
  }

  async open() {
    await this.page.goto('/login');
  }
}

module.exports = { LoginPage };
