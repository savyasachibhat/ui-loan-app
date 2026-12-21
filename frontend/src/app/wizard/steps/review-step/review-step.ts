import { Component, input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Badge, Card } from 'ui-kit';
import {
  DOCUMENT_TYPE_LABELS,
  DocumentType,
  EMPLOYMENT_TYPE_LABELS,
  EmploymentType,
  LOAN_TYPE_LABELS,
  LoanType,
} from '../../../core/models/loan-application.model';

interface PersonalValue {
  fullName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
}

interface EmploymentValue {
  employmentType: EmploymentType;
  companyName: string;
  monthlySalary: number | null;
  businessName: string;
  panNumber: string;
  annualTurnover: number | null;
}

interface LoanValue {
  loanType: LoanType;
  loanAmount: number | null;
  purpose: string;
  propertyValue: number | null;
  downPayment: number | null;
  vehicleType: string;
  onRoadPrice: number | null;
}

interface DocumentValue {
  documentType: DocumentType;
  referenceNumber: string;
}

@Component({
  selector: 'app-review-step',
  standalone: true,
  imports: [Card, Badge],
  templateUrl: './review-step.html',
  styleUrl: '../step.css',
})
export class ReviewStep {
  readonly form = input.required<FormGroup>();

  readonly employmentTypeLabels = EMPLOYMENT_TYPE_LABELS;
  readonly loanTypeLabels = LOAN_TYPE_LABELS;
  readonly documentTypeLabels = DOCUMENT_TYPE_LABELS;

  // Plain getters, not computed() - a FormGroup's .value isn't a signal, so computed() would
  // read it once and cache that forever instead of reflecting further edits. A getter is
  // re-evaluated on every change-detection pass (which still happens correctly here, since
  // typing into a reactive-forms-bound input is a real DOM event that this zoneless app's
  // own event bindings do notify change detection about).
  get personal(): PersonalValue {
    return this.form().get('personal')!.value;
  }

  get employment(): EmploymentValue {
    return this.form().get('employment')!.value;
  }

  get loan(): LoanValue {
    return this.form().get('loan')!.value;
  }

  get documents(): DocumentValue[] {
    return this.form().get('documents')!.value;
  }
}
