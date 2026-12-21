import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

/**
 * There's no real backend for this wizard (see the README) - this service simulates the two
 * things a real API would be asked to do: check if an email already has a pending
 * application, and accept the final submission. Both come back after a short delay, the same
 * way a real HTTP call would, so the UI has to handle a genuine "pending" state either way.
 */
@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private readonly alreadyAppliedEmails = new Set(['priya.sharma@example.com']);

  checkEmailAlreadyApplied(email: string): Observable<boolean> {
    const alreadyApplied = this.alreadyAppliedEmails.has(email.toLowerCase());
    return of(alreadyApplied).pipe(delay(600));
  }

  submitApplication(): Observable<{ applicationId: string }> {
    const applicationId = `LN-${Math.floor(100000 + Math.random() * 900000)}`;
    return of({ applicationId }).pipe(delay(800));
  }
}
