export type EmploymentType = 'salaried' | 'self-employed' | 'unemployed';
export type LoanType = 'personal' | 'home' | 'vehicle';
export type DocumentType = 'aadhaar' | 'pan' | 'passport' | 'voter-id';

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  salaried: 'Salaried',
  'self-employed': 'Self-employed',
  unemployed: 'Not currently employed',
};

export const LOAN_TYPE_LABELS: Record<LoanType, string> = {
  personal: 'Personal loan',
  home: 'Home loan',
  vehicle: 'Vehicle loan',
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  aadhaar: 'Aadhaar card',
  pan: 'PAN card',
  passport: 'Passport',
  'voter-id': 'Voter ID',
};

/** The maximum loan amount allowed depends on how the applicant earns a living. */
export const MAX_LOAN_AMOUNT_BY_EMPLOYMENT: Record<EmploymentType, number> = {
  salaried: 2_500_000,
  'self-employed': 2_000_000,
  unemployed: 100_000,
};
