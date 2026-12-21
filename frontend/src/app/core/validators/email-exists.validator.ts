import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, map } from 'rxjs';
import { ApplicationService } from '../services/application.service';

/**
 * An async validator - the control is marked PENDING the instant the value changes, and stays
 * that way until this observable emits. That's what lets the template show a "checking..."
 * message, and is exactly how a real "is this email/username already taken" check against a
 * server would behave.
 */
export function emailNotAlreadyAppliedValidator(service: ApplicationService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) {
      return new Observable((subscriber) => {
        subscriber.next(null);
        subscriber.complete();
      });
    }

    return service
      .checkEmailAlreadyApplied(control.value)
      .pipe(map((alreadyApplied) => (alreadyApplied ? { emailAlreadyApplied: true } : null)));
  };
}
