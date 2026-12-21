# Project 3 — Forms & Validation (Loan Application Wizard)

A 5-step loan application wizard built to show the parts of Angular reactive forms that are easy to describe but take real work to get right: fields that change shape depending on earlier answers, validators that compare two fields against each other, an async check that has to show a "checking…" state, and a wizard that won't let you skip ahead past an invalid step. There's no real backend - see "Why no backend" below.

## Try it

```
cd frontend
npm install
npm start
```

Try the email **`priya.sharma@example.com`** on step 1 - it's seeded as "already applied" specifically so the async validator has something real to catch.

## What's dynamic, and why

- **Employment step**: picking Salaried/Self-employed/Not currently employed shows a different set of fields each time, with different validators - a self-employed applicant needs a PAN number and business name; a salaried one needs a company and monthly salary; someone not currently employed needs neither.
- **Loan step**: picking Personal/Home/Vehicle does the same thing - Home loans ask for a property value and down payment (with a rule that the down payment must be at least 20% of the property value, checked by comparing the two fields against each other). Vehicle loans ask for a vehicle type and on-road price instead.
- **The loan amount's maximum changes depending on the *previous* step's answer** - an applicant with no current employment is capped at a lower loan amount than a salaried one. This is deliberately a **cross-step** rule (step 3 depends on step 2), not just a cross-field one within a single step, to show that dynamic validation isn't limited to "fields on the same screen."
- **Documents step** uses a `FormArray`, not a fixed number of fields - add or remove identity documents freely, with at least one required.

## The validators, one by one

| Validator | Kind | What it checks |
|---|---|---|
| `minAgeValidator(18)` | Sync, single field | Computes age from date of birth by hand (no built-in Angular validator does this) |
| `panNumberValidator` | Sync, single field | Real Indian PAN format: 5 letters, 4 digits, 1 letter |
| `minDownPaymentValidator(20)` | Sync, **group-level** | Lives on the loan `FormGroup`, not either individual control - it has to, since it compares `propertyValue` against `downPayment` |
| `minDocumentsValidator` | Sync, **array-level** | At least one document row required in the `FormArray` |
| `emailNotAlreadyAppliedValidator` | **Async** | Simulates a server round-trip; the control sits in a `PENDING` state (shown as "Checking…" in the UI) until it resolves |
| `maxLoanAmountValidator` (built inline in the wizard) | Sync, **cross-step** | Reads the *other* step's (employment) current value through a closure, re-checked whenever either step changes |

Validation vs. navigation: clicking **Next** doesn't just check `.invalid` - it checks `!group.valid`, which also blocks on a control still `PENDING` (e.g. the email check still in flight). Checking only `.invalid` would let someone click through before the async check even finished.

## Why no backend

Same reasoning as project 2: the concept here is entirely about client-side form state (dynamic validators, cross-field rules, wizard navigation), which doesn't need a server to demonstrate. The one place a real backend usually shows up in a form like this - checking whether an email/username is already taken - is simulated with a fake delay instead, which is enough to prove the async-validator plumbing (pending state, resolving to an error) actually works, without needing real infrastructure.

## Project layout

```
frontend/
  vendor/ui-kit/                  Vendored build output from Project 1 (Button, Card, Badge)
  src/app/
    core/
      models/loan-application.model.ts   Types + labels for employment/loan/document types
      validators/                        One file per custom validator (see table above)
      services/application.service.ts    Simulated async email check + submit
    wizard/
      loan-wizard/                       The shell: builds the form, owns step state, wires up
                                           the dynamic validator logic
      steps/
        personal-details-step/
        employment-details-step/
        loan-details-step/
        documents-step/                  FormArray add/remove
        review-step/                     Read-only summary before submit
```

## A real bug this project's own tests caught

`ReviewStep` originally used Angular's `computed()` to derive each section's data from the form: `readonly personal = computed(() => this.form().get('personal')!.value)`. That's wrong - `computed()` only re-runs when a **signal** it read changes, and `FormGroup.value` isn't a signal. The very first time the review step was shown, `computed()` would read the form's value once, cache it, and never update again even as the form kept changing - so editing a field and going back to review would still show the old data. Fixed by using a plain **getter** instead (`get personal() { return this.form().get('personal')!.value; }`), which re-evaluates on every change-detection pass instead of being signal-cached. This project being zoneless (see below) is exactly why this particular mistake is easy to make and easy to miss - both `computed()` returning stale data and a getter staying fresh look identical in the first few seconds of manual testing.

## Another zoneless gotcha: `fakeAsync`/`tick()` don't work here

Following on from Project 1's discovery that new Angular workspaces have no `zone.js` by default: Angular's `fakeAsync()`/`tick()` test helpers (normally used to test anything based on `setTimeout`/`delay()` without actually waiting) depend entirely on zone.js to intercept timers - without it, `fakeAsync()` throws `zone-testing.js is needed... but could not be found` immediately. The async email validator's tests use real `async`/`await` with RxJS's `firstValueFrom()` instead, genuinely waiting out the ~600ms delay rather than virtualizing it. Slightly slower test run, but it doesn't depend on a library this app doesn't have installed - worth remembering for any future project in this portfolio that needs to test a debounce or delay.

## Tools, packages & software

**Software & runtime**

| Item | Version | Why it's used |
|---|---|---|
| Node.js / npm | Local dev | Runs the Angular CLI and dev server |
| Angular CLI | `22.3.x` | Reactive forms (`FormBuilder`, `FormGroup`, `FormArray`), standalone components |

**Packages**

| Package | Version | Why it's used |
|---|---|---|
| `@angular/forms` | `^22.3.0` | `FormBuilder`, custom `ValidatorFn`/`AsyncValidatorFn`, `ReactiveFormsModule` |
| `rxjs` | `~7.8.0` | `delay()`/`of()` to simulate the async email check and submit call, `firstValueFrom()` in tests |
| `ui-kit` | vendored from Project 1 | Button, Card, Badge - reused for layout and status, not for the form fields themselves (see below) |

**Testing**

| Package | Version | Why it's used |
|---|---|---|
| `vitest` | `^5.0.0` | Runs validator unit tests and the wizard's navigation/dynamic-validator tests |

No permission-blocked tools on this project.

## Why the form fields use plain `<input>`, not `ui-kit`'s `FormField`

Project 1's `ui-kit` library has a `FormField` component, but this wizard builds its own inputs directly instead of using it. Reasoning: `FormField` only supports a handful of input types and hides the binding between a control's error state and what's shown on screen behind its own internal template - which is exactly the mechanism this project is supposed to be demonstrating. Writing the error bindings out directly (`hasError('required')`, `getError('minAge')`, etc.) keeps the actual point of this project visible instead of abstracted away. `ui-kit` is still used for the parts that aren't about validation - buttons, the wizard's cards, status badges.

## What this project demonstrates

- Reactive forms: nested `FormGroup`s, a `FormArray` for a variable-length list, `FormBuilder`
- Dynamic forms: fields and validators that change based on another field's value, including a genuinely cross-step dependency
- Custom validators: sync (single-field, group-level, array-level) and async, with a visible pending state
- A wizard that gates navigation on real validity (not just "is this field touched"), including pending async validators
- Finding and fixing a real `computed()`-vs-plain-forms-value bug, and documenting a second zoneless-Angular testing gotcha (`fakeAsync`) on top of the one from Project 1
