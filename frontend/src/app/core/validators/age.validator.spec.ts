import { FormControl } from '@angular/forms';
import { minAgeValidator } from './age.validator';

describe('minAgeValidator', () => {
  function isoDateYearsAgo(years: number, dayOffset = 0): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    date.setDate(date.getDate() + dayOffset);
    return date.toISOString().slice(0, 10);
  }

  it('passes when the applicant is exactly the minimum age', () => {
    const control = new FormControl(isoDateYearsAgo(18));

    expect(minAgeValidator(18)(control)).toBeNull();
  });

  it('passes when the applicant is older than the minimum age', () => {
    const control = new FormControl(isoDateYearsAgo(40));

    expect(minAgeValidator(18)(control)).toBeNull();
  });

  it('fails when the applicant has not yet had their birthday this year', () => {
    // Turned 18 "years ago" by calendar year, but the birthday is one day in the future.
    const control = new FormControl(isoDateYearsAgo(18, 1));

    expect(minAgeValidator(18)(control)).toEqual({
      minAge: { requiredAge: 18, actualAge: 17 },
    });
  });

  it('fails when the applicant is well under the minimum age', () => {
    const control = new FormControl(isoDateYearsAgo(10));

    expect(minAgeValidator(18)(control)).toEqual({
      minAge: { requiredAge: 18, actualAge: 10 },
    });
  });

  it('does not flag an empty value - that is required()\'s job', () => {
    const control = new FormControl('');

    expect(minAgeValidator(18)(control)).toBeNull();
  });
});
