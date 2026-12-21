import { FormControl, ValidationErrors } from '@angular/forms';
import { Observable, firstValueFrom } from 'rxjs';
import { ApplicationService } from '../services/application.service';
import { emailNotAlreadyAppliedValidator } from './email-exists.validator';

// Note: Angular's fakeAsync()/tick() need zone.js/testing, which this zoneless workspace
// doesn't have (see the README) - these tests just await the real ~600ms delay instead of
// virtualizing time, which is a little slower but doesn't depend on zone.js at all.

describe('emailNotAlreadyAppliedValidator', () => {
  let service: ApplicationService;

  beforeEach(() => {
    service = new ApplicationService();
  });

  function runValidator(email: string): Promise<ValidationErrors | null> {
    const control = new FormControl(email);
    const result$ = emailNotAlreadyAppliedValidator(service)(control) as Observable<ValidationErrors | null>;
    return firstValueFrom(result$);
  }

  it('resolves to an error for an email that already has a pending application', async () => {
    await expect(runValidator('priya.sharma@example.com')).resolves.toEqual({
      emailAlreadyApplied: true,
    });
  });

  it('resolves to null for an email with no existing application', async () => {
    await expect(runValidator('rohan.verma@example.com')).resolves.toBeNull();
  });

  it('is case-insensitive', async () => {
    await expect(runValidator('PRIYA.SHARMA@EXAMPLE.COM')).resolves.toEqual({
      emailAlreadyApplied: true,
    });
  });

  it('resolves to null for an empty value', async () => {
    await expect(runValidator('')).resolves.toBeNull();
  });
});
