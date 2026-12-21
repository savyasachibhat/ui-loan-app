import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * A "cross-field" validator - it has to live on the parent FormGroup (not either individual
 * control) because it needs to compare two sibling fields against each other. Home loans here
 * require at least `minPercent`% of the property value as a down payment.
 */
export function minDownPaymentValidator(minPercent: number): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const propertyValue = group.get('propertyValue')?.value;
    const downPayment = group.get('downPayment')?.value;

    if (!propertyValue || !downPayment) {
      return null; // let the individual `required` validators handle missing values
    }

    const requiredDownPayment = Math.ceil(propertyValue * (minPercent / 100));
    if (downPayment < requiredDownPayment) {
      return { minDownPayment: { requiredDownPayment, minPercent } };
    }

    return null;
  };
}
