import { FormControl, FormGroup } from '@angular/forms';
import { minDownPaymentValidator } from './down-payment.validator';

describe('minDownPaymentValidator', () => {
  function buildGroup(propertyValue: number | null, downPayment: number | null): FormGroup {
    return new FormGroup({
      propertyValue: new FormControl(propertyValue),
      downPayment: new FormControl(downPayment),
    });
  }

  it('passes when the down payment is exactly the minimum percent', () => {
    const group = buildGroup(1_000_000, 200_000); // exactly 20%

    expect(minDownPaymentValidator(20)(group)).toBeNull();
  });

  it('passes when the down payment is more than the minimum percent', () => {
    const group = buildGroup(1_000_000, 500_000);

    expect(minDownPaymentValidator(20)(group)).toBeNull();
  });

  it('fails with the exact shortfall when the down payment is too small', () => {
    const group = buildGroup(1_000_000, 100_000); // only 10%

    expect(minDownPaymentValidator(20)(group)).toEqual({
      minDownPayment: { requiredDownPayment: 200_000, minPercent: 20 },
    });
  });

  it('does not flag anything while either field is still empty', () => {
    expect(minDownPaymentValidator(20)(buildGroup(null, null))).toBeNull();
    expect(minDownPaymentValidator(20)(buildGroup(1_000_000, null))).toBeNull();
  });
});
