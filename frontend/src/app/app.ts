import { Component } from '@angular/core';
import { LoanWizard } from './wizard/loan-wizard/loan-wizard';

@Component({
  selector: 'app-root',
  imports: [LoanWizard],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
