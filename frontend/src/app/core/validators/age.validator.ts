import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Angular has no built-in "minimum age" check - this does the date math by hand. */
export function minAgeValidator(minAge: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // let `required` handle an empty value
    }

    const dob = new Date(control.value);
    if (Number.isNaN(dob.getTime())) {
      return null; // not our job to validate the date format itself
    }

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const hasHadBirthdayThisYear =
      today.getMonth() > dob.getMonth() ||
      (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
    if (!hasHadBirthdayThisYear) {
      age--;
    }

    if (age < minAge) {
      return { minAge: { requiredAge: minAge, actualAge: age } };
    }

    return null;
  };
}
