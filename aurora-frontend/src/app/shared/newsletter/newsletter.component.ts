import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { NewsletterService } from './newletter.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './newsletter.component.html',
  styleUrls: ['./newsletter.component.css']
})
export class NewsletterComponent {
  form: FormGroup;
  sending = false;
  success = '';
  error = '';

  constructor(
    private fb: FormBuilder,
    private newsletterService: NewsletterService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const emailControl = this.form.get('email');
    const normalizedEmail = String(emailControl?.value ?? '').trim().toLowerCase();
    emailControl?.setValue(normalizedEmail);

    this.sending = true;
    this.success = '';
    this.error = '';

    this.newsletterService.subscribe(normalizedEmail).pipe(
      finalize(() => {
        this.sending = false;
      })
    ).subscribe({
      next: (response) => {
        this.success = response?.message || 'Sikeres feliratkozas!';
        AuroraToast.fire({ icon: 'success', title: this.success });
        this.form.reset();
      },
      error: (err: unknown) => {
        this.error = this.resolveErrorMessage(err);
        AuroraToast.fire({ icon: 'error', title: this.error });
      }
    });
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const apiMessage = error.error?.message || error.error?.error;
      if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
        return apiMessage;
      }
      if (typeof error.error === 'string' && error.error.trim().length > 0) {
        return error.error;
      }
      if (error.status === 0) {
        return 'A backend API (http://localhost:5000) nem erheto el. Inditsd el a backendet, majd probald ujra.';
      }
      if (error.status === 404) {
        return 'A hirlevel vegpont nem talalhato. Ellenorizd, hogy a backend fut-e.';
      }
      if (error.status >= 500) {
        return 'Szerver hiba tortent. Probald ujra kesobb.';
      }
    }
    return 'Hiba tortent. Probald ujra.';
  }
}
