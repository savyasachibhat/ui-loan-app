import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// A real Indian PAN card number: 5 letters, 4 digits, 1 letter - e.g. ABCDE1234F.
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function panNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value: string | null = control.value;
  if (!value) {
    return null;
  }

  return PAN_PATTERN.test(value.toUpperCase()) ? null : { panFormat: true };
}
