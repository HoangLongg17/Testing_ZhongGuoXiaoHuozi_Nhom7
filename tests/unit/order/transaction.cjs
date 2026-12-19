// Stage writes until the callback succeeds. The emulator tests cover concurrent retries.
module.exports = function transaction(calls, balance) {
  async function run(_, action) {
    const staged = [];
    const result = await action({
      async get(ref) {
        if (ref !== 'Orders/O1') throw Error('Unexpected read ' + ref);
        return { data: () => ({ ...run.order }) };
      },
      update(ref, data) {
        calls.updates.push({ ref, data });
        if (ref === run.rejectRef)
          throw Error(ref.startsWith('Users/') ? 'QA_USERS_WRITE_REJECTED' : 'QA_ORDER_WRITE_REJECTED');
        if (ref === 'Orders/O1') staged.push(() => Object.assign(run.order, data));
        else if (ref === 'Users/QA_A') staged.push(() => {
          balance.drips += data.drips.increment;
          balance.totalSpent += data.totalSpent.increment;
        });
        else throw Error('Unexpected write ' + ref);
      },
    });
    staged.forEach(commit => commit());
    return result;
  }
  run.order = { userId: 'QA_A', status: 'Đang chờ', totalBeforeDiscount: 45000 };
  return run;
};
