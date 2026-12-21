import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-personal-details-step',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './personal-details-step.html',
  styleUrl: '../step.css',
})
export class PersonalDetailsStep {
  readonly group = input.required<FormGroup>();
}
