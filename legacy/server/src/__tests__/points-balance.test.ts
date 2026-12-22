describe('points balance', () => {
  const hasEnoughBalance = (creditBalance: number, cost: number) =>
    creditBalance >= cost;

  const applyDebit = (creditBalance: number, cost: number) => {
    if (!hasEnoughBalance(creditBalance, cost)) {
      throw new Error('Insufficient points');
    }
    return creditBalance - cost;
  };

  it('reports insufficient balance when credits are below reward cost', () => {
    expect(hasEnoughBalance(100, 250)).toBe(false);
  });

  it('allows redemption when credits cover the reward cost', () => {
    expect(hasEnoughBalance(1000, 250)).toBe(true);
  });

  it('debits the redeeming user balance by the reward cost', () => {
    expect(applyDebit(1000, 250)).toBe(750);
  });

  it('rejects debit when balance is too low', () => {
    expect(() => applyDebit(50, 100)).toThrow('Insufficient points');
  });

  it('treats exact balance as redeemable', () => {
    expect(hasEnoughBalance(200, 200)).toBe(true);
    expect(applyDebit(200, 200)).toBe(0);
  });
});
