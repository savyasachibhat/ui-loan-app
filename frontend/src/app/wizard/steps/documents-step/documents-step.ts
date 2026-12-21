import { Component, input, output } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Button } from 'ui-kit';
import { DOCUMENT_TYPE_LABELS, DocumentType } from '../../../core/models/loan-application.model';

@Component({
  selector: 'app-documents-step',
  standalone: true,
  imports: [ReactiveFormsModule, Button],
  templateUrl: './documents-step.html',
  styleUrl: '../step.css',
})
export class DocumentsStep {
  readonly array = input.required<FormArray>();

  /** Creating/removing a group happens in the parent wizard, which owns the FormBuilder and
   * the validators a new document group needs - this component just renders what it's given. */
  readonly addDocument = output<void>();
  readonly removeDocument = output<number>();

  readonly documentTypeLabels = DOCUMENT_TYPE_LABELS;
  readonly documentTypes: DocumentType[] = ['aadhaar', 'pan', 'passport', 'voter-id'];

  asGroup(control: unknown): FormGroup {
    return control as FormGroup;
  }
}
