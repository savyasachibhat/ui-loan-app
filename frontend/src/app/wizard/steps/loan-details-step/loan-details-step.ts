import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { LOAN_TYPE_LABELS, LoanType } from '../../../core/models/loan-application.model';

@Component({
  selector: 'app-loan-details-step',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './loan-details-step.html',
  styleUrl: '../step.css',
})
export class LoanDetailsStep {
  readonly group = input.required<FormGroup>();
  /** Depends on the employment type chosen in the previous step - shown as a hint here. */
  readonly maxLoanAmount = input.required<number>();

  readonly loanTypeLabels = LOAN_TYPE_LABELS;
  readonly loanTypes: LoanType[] = ['personal', 'home', 'vehicle'];
}
