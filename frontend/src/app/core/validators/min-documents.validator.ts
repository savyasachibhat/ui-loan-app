import { AbstractControl, FormArray, ValidationErrors } from '@angular/forms';

/** Array-level validator - at least one document is required. */
export function minDocumentsValidator(control: AbstractControl): ValidationErrors | null {
  const array = control as FormArray;
  return array.length >= 1 ? null : { minDocuments: true };
}
