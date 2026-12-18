const { loginWithEmail, registerWithEmail } = require('../../app/services/authHandlers');

function failure(code, message) {
  return Object.assign(new Error(message), { code });
}

function createHarness(state = {}, behavior = {}) {
  const events = [];
  const scope = {
    email: 'qa.long@example.test',
    password: 'ValidTestPass!',
    fullName: 'Long QA',
    phone: '0900000000',
    auth: { mock: 'auth' },
    db: { mock: 'db' },
    Alert: {
      alert: jest.fn((...args) => events.push({ type: 'alert', args })),
    },
    router: {
      push: jest.fn(path => events.push({ type: 'push', path })),
    },
    signInWithEmailAndPassword: jest.fn(async (...args) => {
      events.push({ type: 'signIn', args });
      if (behavior.signInError) throw behavior.signInError;
      return { user: { email: scope.email } };
    }),
    createUserWithEmailAndPassword: jest.fn(async (...args) => {
      events.push({ type: 'createUser', args });
      if (behavior.createError) throw behavior.createError;
      return { user: { uid: 'mock-uid', email: scope.email } };
    }),
    doc: jest.fn((...args) => {
      events.push({ type: 'doc', args });
      return { mockRef: true, args };
    }),
    setDoc: jest.fn(async (...args) => {
      events.push({ type: 'setDoc', args });
      if (behavior.setDocError) throw behavior.setDocError;
    }),
    ...state,
  };

  return {
    events,
    scope,
    login: () => loginWithEmail(scope),
    register: () => registerWithEmail(scope),
  };
}

function alertCalls(harness) {
  return harness.scope.Alert.alert.mock.calls;
}

function record(set, decision, outcome) {
  set.add(`${decision}=${outcome}`);
}

describe('Long White Box: loginWithEmail', () => {
  const outcomes = new Set();

  test('L-P1: returns when required fields are empty', async () => {
    const h = createHarness({ email: '', password: '' });
    await h.login();

    expect(h.scope.signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][0]).toBe('Lỗi');
    expect(alertCalls(h)[0][1]).toBe('Vui lòng nhập email và mật khẩu');
    record(outcomes, 'login.required', 'true');
  });

  test('L-P2: shows the Auth error and stays on the login screen', async () => {
    const h = createHarness({}, { signInError: failure('auth/wrong-password', 'wrong password') });
    await h.login();

    expect(h.scope.signInWithEmailAndPassword).toHaveBeenCalledTimes(1);
    expect(alertCalls(h).at(-1)[1]).toBe('wrong password');
    expect(h.scope.router.push).not.toHaveBeenCalled();
    record(outcomes, 'login.required', 'false');
    record(outcomes, 'login.auth', 'error');
  });

  test('uses the fallback when the login Auth error has no message', async () => {
    const h = createHarness({}, { signInError: failure('auth/unknown', '') });
    await h.login();

    expect(alertCalls(h).at(-1)[1]).toBe('Đăng nhập thất bại');
  });

  test('L-P3: shows success and the OK action navigates to Home', async () => {
    const h = createHarness();
    await h.login();

    const success = alertCalls(h).find(([title]) => title === 'Chúc mừng');
    expect(success).toBeDefined();
    success[2][0].onPress();
    expect(h.scope.router.push).toHaveBeenCalledWith('/home');
    record(outcomes, 'login.required', 'false');
    record(outcomes, 'login.auth', 'success');
  });

  test('covers both outcomes of the documented login decisions', () => {
    expect(outcomes).toEqual(new Set([
      'login.required=true',
      'login.required=false',
      'login.auth=error',
      'login.auth=success',
    ]));
  });
});

describe('Long White Box: registerWithEmail', () => {
  const outcomes = new Set();

  test.each(['fullName', 'email', 'password', 'phone'])('R-P1: returns when %s is empty', async field => {
    const h = createHarness({ [field]: '' });
    await h.register();

    expect(h.scope.createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(h.scope.setDoc).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][1]).toBe('Vui lòng nhập đầy đủ thông tin');
    record(outcomes, 'register.required', 'true');
  });

  test('R-P2: maps an existing email to the duplicate-email message', async () => {
    const h = createHarness({}, { createError: failure('auth/email-already-in-use', 'duplicate') });
    await h.register();

    expect(h.scope.setDoc).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][1]).toBe('Email này đã được sử dụng. Vui lòng chọn email khác.');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'error');
    record(outcomes, 'register.emailAlreadyInUse', 'true');
  });

  test('R-P3: maps an invalid email to the invalid-email message', async () => {
    const h = createHarness({}, { createError: failure('auth/invalid-email', 'invalid') });
    await h.register();

    expect(h.scope.setDoc).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][1]).toBe('Địa chỉ email không hợp lệ.');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'error');
    record(outcomes, 'register.emailAlreadyInUse', 'false');
    record(outcomes, 'register.invalidEmail', 'true');
  });

  test('R-P4: shows the generic Auth error for an unclassified failure', async () => {
    const h = createHarness({}, { createError: failure('auth/network-request-failed', 'network unavailable') });
    await h.register();

    expect(h.scope.doc).not.toHaveBeenCalled();
    expect(h.scope.setDoc).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][1]).toBe('network unavailable');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'error');
    record(outcomes, 'register.emailAlreadyInUse', 'false');
    record(outcomes, 'register.invalidEmail', 'false');
  });

  test('uses the fallback when a generic registration error has no message', async () => {
    const h = createHarness({}, { createError: failure('auth/network-request-failed', '') });
    await h.register();

    expect(alertCalls(h)[0][1]).toBe('Đăng ký thất bại');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'error');
    record(outcomes, 'register.emailAlreadyInUse', 'false');
    record(outcomes, 'register.invalidEmail', 'false');
  });

  test('R-P5: writes the Firestore profile and the OK action opens Login', async () => {
    const h = createHarness();
    await h.register();

    expect(h.scope.createUserWithEmailAndPassword).toHaveBeenCalledTimes(1);
    expect(h.scope.setDoc).toHaveBeenCalledTimes(1);
    const success = alertCalls(h).find(([title]) => title === 'Chúc mừng');
    expect(success).toBeDefined();
    success[2][0].onPress();
    expect(h.scope.router.push).toHaveBeenCalledWith('/login');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'success');
    record(outcomes, 'register.setDoc', 'success');
  });

  test('R-P6: reports a Firestore write failure and does not navigate', async () => {
    const h = createHarness({}, { setDocError: failure('permission-denied', 'Missing or insufficient permissions.') });
    await h.register();

    expect(h.scope.createUserWithEmailAndPassword).toHaveBeenCalledTimes(1);
    expect(h.scope.setDoc).toHaveBeenCalledTimes(1);
    expect(alertCalls(h)).toHaveLength(1);
    expect(alertCalls(h)[0][1]).toBe('Missing or insufficient permissions.');
    expect(h.scope.router.push).not.toHaveBeenCalled();
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'success');
    record(outcomes, 'register.setDoc', 'error');
  });

  test('regression: rejects a whitespace-only full name before creating an Auth user', async () => {
    const h = createHarness({ fullName: '   ' });
    await h.register();

    expect(h.scope.createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(h.scope.setDoc).not.toHaveBeenCalled();
    expect(alertCalls(h)[0][1]).toBe('Vui lòng nhập đầy đủ thông tin');
    record(outcomes, 'register.required', 'true');
  });

  test('regression: trims a valid full name before writing the profile', async () => {
    const h = createHarness({ fullName: '  Long QA  ' });
    await h.register();

    expect(h.scope.createUserWithEmailAndPassword).toHaveBeenCalledTimes(1);
    expect(h.scope.setDoc.mock.calls[0][1].fullName).toBe('Long QA');
    record(outcomes, 'register.required', 'false');
    record(outcomes, 'register.createUser', 'success');
    record(outcomes, 'register.setDoc', 'success');
  });

  test('covers every outcome in the documented register CFG', () => {
    expect(outcomes).toEqual(new Set([
      'register.required=true', 'register.required=false',
      'register.createUser=success', 'register.createUser=error',
      'register.setDoc=success', 'register.setDoc=error',
      'register.emailAlreadyInUse=true', 'register.emailAlreadyInUse=false',
      'register.invalidEmail=true', 'register.invalidEmail=false',
    ]));
  });
});
