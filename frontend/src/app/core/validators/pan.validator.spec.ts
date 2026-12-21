import { FormControl } from '@angular/forms';
import { panNumberValidator } from './pan.validator';

describe('panNumberValidator', () => {
  it('accepts a correctly formatted PAN', () => {
    expect(panNumberValidator(new FormControl('ABCDE1234F'))).toBeNull();
  });

  it('accepts a lowercase PAN (format check is case-insensitive)', () => {
    expect(panNumberValidator(new FormControl('abcde1234f'))).toBeNull();
  });

  it('rejects a PAN with the wrong number of letters/digits', () => {
    expect(panNumberValidator(new FormControl('ABCD1234F'))).toEqual({ panFormat: true });
  });

  it('rejects a PAN with digits where letters should be', () => {
    expect(panNumberValidator(new FormControl('12345ABCDE'))).toEqual({ panFormat: true });
  });

  it('does not flag an empty value', () => {
    expect(panNumberValidator(new FormControl(''))).toBeNull();
  });
});
