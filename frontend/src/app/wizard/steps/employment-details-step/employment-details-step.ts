import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { EMPLOYMENT_TYPE_LABELS, EmploymentType } from '../../../core/models/loan-application.model';

@Component({
  selector: 'app-employment-details-step',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './employment-details-step.html',
  styleUrl: '../step.css',
})
export class EmploymentDetailsStep {
  readonly group = input.required<FormGroup>();
  readonly employmentTypeLabels = EMPLOYMENT_TYPE_LABELS;
  readonly employmentTypes: EmploymentType[] = ['salaried', 'self-employed', 'unemployed'];
}
