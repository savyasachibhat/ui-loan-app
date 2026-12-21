import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoanWizard } from './loan-wizard';

describe('LoanWizard', () => {
  let fixture: ComponentFixture<LoanWizard>;
  let component: LoanWizard;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LoanWizard] }).compileComponents();
    fixture = TestBed.createComponent(LoanWizard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fillValidPersonalStep(): void {
    component.personalGroup.setValue({
      fullName: 'Rohan Verma',
      dateOfBirth: '1995-05-20',
      email: 'rohan.new@example.com', // not in the "already applied" demo list
      phone: '9876543210',
    });
  }

  it('starts on the first step', () => {
    expect(component.currentStepIndex()).toBe(0);
  });

  it('refuses to advance past an invalid step and marks it touched instead', () => {
    component.goNext();

    expect(component.currentStepIndex()).toBe(0);
    expect(component.personalGroup.get('fullName')!.touched).toBe(true);
  });

  it('advances once the current step becomes valid', async () => {
    fillValidPersonalStep();
    await new Promise((resolve) => setTimeout(resolve, 650)); // let the async email check resolve

    component.goNext();

    expect(component.currentStepIndex()).toBe(1);
  });

  it('switches which employment fields are required when the employment type changes', () => {
    component.employmentGroup.get('employmentType')!.setValue('self-employed');

    expect(component.employmentGroup.get('companyName')!.valid).toBe(true); // no longer required
    expect(component.employmentGroup.get('businessName')!.hasError('required')).toBe(true);
    expect(component.employmentGroup.get('panNumber')!.hasError('required')).toBe(true);

    component.employmentGroup.get('employmentType')!.setValue('unemployed');

    expect(component.employmentGroup.get('businessName')!.hasError('required')).toBe(false);
    expect(component.employmentGroup.get('companyName')!.hasError('required')).toBe(false);
  });

  it("caps the loan amount validator based on the applicant's employment type", () => {
    component.employmentGroup.get('employmentType')!.setValue('unemployed');
    component.loanGroup.get('loanAmount')!.setValue(500_000);

    expect(component.loanGroup.get('loanAmount')!.hasError('maxLoanAmount')).toBe(true);

    component.employmentGroup.get('employmentType')!.setValue('salaried');

    expect(component.loanGroup.get('loanAmount')!.hasError('maxLoanAmount')).toBe(false);
  });

  it('enforces the minimum down payment only once loan type is "home"', () => {
    component.loanGroup.get('loanType')!.setValue('home');
    component.loanGroup.patchValue({ propertyValue: 1_000_000, downPayment: 50_000 });

    expect(component.loanGroup.hasError('minDownPayment')).toBe(true);

    component.loanGroup.patchValue({ downPayment: 250_000 });

    expect(component.loanGroup.hasError('minDownPayment')).toBe(false);
  });

  it('starts with exactly one document row, and can add/remove more', () => {
    expect(component.documentsArray.length).toBe(1);

    component.addDocument();
    expect(component.documentsArray.length).toBe(2);

    component.removeDocument(0);
    expect(component.documentsArray.length).toBe(1);
  });

  it('refuses to remove the last remaining document', () => {
    component.removeDocument(0);

    expect(component.documentsArray.length).toBe(1);
  });

  it('goToStep only allows jumping to an already-reached step, not ahead', () => {
    component.goToStep(3);
    expect(component.currentStepIndex()).toBe(0); // blocked - step 3 hasn't been reached yet
  });
});
