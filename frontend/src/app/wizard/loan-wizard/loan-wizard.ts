import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Badge, Button, Card } from 'ui-kit';
import { ApplicationService } from '../../core/services/application.service';
import { minAgeValidator } from '../../core/validators/age.validator';
import { panNumberValidator } from '../../core/validators/pan.validator';
import { minDownPaymentValidator } from '../../core/validators/down-payment.validator';
import { emailNotAlreadyAppliedValidator } from '../../core/validators/email-exists.validator';
import { minDocumentsValidator } from '../../core/validators/min-documents.validator';
import {
  EmploymentType,
  LoanType,
  MAX_LOAN_AMOUNT_BY_EMPLOYMENT,
} from '../../core/models/loan-application.model';
import { PersonalDetailsStep } from '../steps/personal-details-step/personal-details-step';
import { EmploymentDetailsStep } from '../steps/employment-details-step/employment-details-step';
import { LoanDetailsStep } from '../steps/loan-details-step/loan-details-step';
import { DocumentsStep } from '../steps/documents-step/documents-step';
import { ReviewStep } from '../steps/review-step/review-step';

interface WizardStep {
  key: 'personal' | 'employment' | 'loan' | 'documents' | 'review';
  label: string;
}

const STEPS: WizardStep[] = [
  { key: 'personal', label: 'Personal details' },
  { key: 'employment', label: 'Employment' },
  { key: 'loan', label: 'Loan details' },
  { key: 'documents', label: 'Documents' },
  { key: 'review', label: 'Review & submit' },
];

@Component({
  selector: 'app-loan-wizard',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    Button,
    Card,
    Badge,
    PersonalDetailsStep,
    EmploymentDetailsStep,
    LoanDetailsStep,
    DocumentsStep,
    ReviewStep,
  ],
  templateUrl: './loan-wizard.html',
  styleUrl: './loan-wizard.css',
})
export class LoanWizard {
  private readonly fb = inject(FormBuilder);
  private readonly applicationService = inject(ApplicationService);

  readonly steps = STEPS;
  readonly currentStepIndex = signal(0);
  readonly isSubmitting = signal(false);
  readonly submittedApplicationId = signal<string | null>(null);

  readonly form: FormGroup = this.fb.group({
    personal: this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      dateOfBirth: ['', [Validators.required, minAgeValidator(18)]],
      email: [
        '',
        [Validators.required, Validators.email],
        [emailNotAlreadyAppliedValidator(this.applicationService)],
      ],
      phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    }),
    employment: this.fb.group({
      employmentType: ['salaried' as EmploymentType, Validators.required],
      companyName: [''],
      monthlySalary: [null],
      businessName: [''],
      panNumber: ['', panNumberValidator],
      annualTurnover: [null],
    }),
    loan: this.fb.group(
      {
        loanType: ['personal' as LoanType, Validators.required],
        loanAmount: [null, [Validators.required]],
        purpose: [''],
        propertyValue: [null],
        downPayment: [null],
        vehicleType: [''],
        onRoadPrice: [null],
      },
      { validators: minDownPaymentValidator(20) },
    ),
    documents: this.fb.array([this.createDocumentGroup()], minDocumentsValidator),
  });

  get personalGroup(): FormGroup {
    return this.form.get('personal') as FormGroup;
  }
  get employmentGroup(): FormGroup {
    return this.form.get('employment') as FormGroup;
  }
  get loanGroup(): FormGroup {
    return this.form.get('loan') as FormGroup;
  }
  get documentsArray(): FormArray {
    return this.form.get('documents') as FormArray;
  }

  get maxLoanAmount(): number {
    const employmentType: EmploymentType = this.employmentGroup.get('employmentType')!.value;
    return MAX_LOAN_AMOUNT_BY_EMPLOYMENT[employmentType];
  }

  constructor() {
    this.employmentGroup.get('employmentType')!.valueChanges.subscribe(() => {
      this.updateEmploymentValidators();
      // The loan amount's maximum depends on employment type - a cross-step rule - so
      // re-check it every time employment type changes, even though loanAmount itself didn't.
      this.loanGroup.get('loanAmount')!.updateValueAndValidity();
    });
    this.updateEmploymentValidators();

    this.loanGroup.get('loanType')!.valueChanges.subscribe(() => this.updateLoanValidators());
    this.updateLoanValidators();

    this.loanGroup
      .get('loanAmount')!
      .setValidators([Validators.required, Validators.min(1), this.maxLoanAmountValidator()]);
  }

  private maxLoanAmountValidator() {
    return (control: { value: number }) => {
      if (!control.value) {
        return null;
      }
      const max = this.maxLoanAmount;
      return control.value > max ? { maxLoanAmount: { max } } : null;
    };
  }

  private updateEmploymentValidators(): void {
    const type: EmploymentType = this.employmentGroup.get('employmentType')!.value;
    const company = this.employmentGroup.get('companyName')!;
    const salary = this.employmentGroup.get('monthlySalary')!;
    const business = this.employmentGroup.get('businessName')!;
    const pan = this.employmentGroup.get('panNumber')!;
    const turnover = this.employmentGroup.get('annualTurnover')!;

    company.clearValidators();
    salary.clearValidators();
    business.clearValidators();
    turnover.clearValidators();
    pan.setValidators([panNumberValidator]);

    if (type === 'salaried') {
      company.setValidators([Validators.required]);
      salary.setValidators([Validators.required, Validators.min(1)]);
    } else if (type === 'self-employed') {
      business.setValidators([Validators.required]);
      pan.setValidators([Validators.required, panNumberValidator]);
      turnover.setValidators([Validators.required, Validators.min(1)]);
    }

    [company, salary, business, pan, turnover].forEach((c) => c.updateValueAndValidity());
  }

  private updateLoanValidators(): void {
    const type: LoanType = this.loanGroup.get('loanType')!.value;
    const purpose = this.loanGroup.get('purpose')!;
    const propertyValue = this.loanGroup.get('propertyValue')!;
    const downPayment = this.loanGroup.get('downPayment')!;
    const vehicleType = this.loanGroup.get('vehicleType')!;
    const onRoadPrice = this.loanGroup.get('onRoadPrice')!;

    purpose.clearValidators();
    propertyValue.clearValidators();
    downPayment.clearValidators();
    vehicleType.clearValidators();
    onRoadPrice.clearValidators();

    if (type === 'personal') {
      purpose.setValidators([Validators.required]);
    } else if (type === 'home') {
      propertyValue.setValidators([Validators.required, Validators.min(1)]);
      downPayment.setValidators([Validators.required, Validators.min(1)]);
    } else if (type === 'vehicle') {
      vehicleType.setValidators([Validators.required]);
      onRoadPrice.setValidators([Validators.required, Validators.min(1)]);
    }

    [purpose, propertyValue, downPayment, vehicleType, onRoadPrice].forEach((c) =>
      c.updateValueAndValidity(),
    );
  }

  private createDocumentGroup(): FormGroup {
    return this.fb.group({
      documentType: ['aadhaar', Validators.required],
      referenceNumber: ['', [Validators.required, Validators.minLength(4)]],
    });
  }

  addDocument(): void {
    this.documentsArray.push(this.createDocumentGroup());
  }

  removeDocument(index: number): void {
    if (this.documentsArray.length > 1) {
      this.documentsArray.removeAt(index);
    }
  }

  private currentStepGroup(): FormGroup | FormArray | null {
    const key = this.steps[this.currentStepIndex()].key;
    return key === 'review' ? null : (this.form.get(key) as FormGroup | FormArray);
  }

  goNext(): void {
    const group = this.currentStepGroup();
    if (group && !group.valid) {
      group.markAllAsTouched();
      return;
    }
    if (this.currentStepIndex() < this.steps.length - 1) {
      this.currentStepIndex.update((i) => i + 1);
    }
  }

  goBack(): void {
    if (this.currentStepIndex() > 0) {
      this.currentStepIndex.update((i) => i - 1);
    }
  }

  goToStep(index: number): void {
    if (index <= this.currentStepIndex()) {
      this.currentStepIndex.set(index);
    }
  }

  submit(): void {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.applicationService.submitApplication().subscribe(({ applicationId }) => {
      this.isSubmitting.set(false);
      this.submittedApplicationId.set(applicationId);
    });
  }

  startNewApplication(): void {
    this.submittedApplicationId.set(null);
    this.currentStepIndex.set(0);
    this.form.reset({
      personal: { fullName: '', dateOfBirth: '', email: '', phone: '' },
      employment: { employmentType: 'salaried', companyName: '', monthlySalary: null, businessName: '', panNumber: '', annualTurnover: null },
      loan: { loanType: 'personal', loanAmount: null, purpose: '', propertyValue: null, downPayment: null, vehicleType: '', onRoadPrice: null },
    });
    while (this.documentsArray.length > 1) {
      this.documentsArray.removeAt(0);
    }
    this.documentsArray.at(0).reset({ documentType: 'aadhaar', referenceNumber: '' });
  }
}
