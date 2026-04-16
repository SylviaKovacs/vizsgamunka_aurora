
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  form: FormGroup;
  successMessage = '';
  errorMessage = '';
  isLoading = false;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.errorMessage = 'Érvényes email címet adj meg.';
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const email = this.form.value.email;
    this.authService.requestPasswordReset(email).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Ha létezik a fiók, elküldtük a reset linket.';
        AuroraToast.fire({ icon: 'success', title: this.successMessage });
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.error || 'Hiba történt. Próbáld újra.';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
      }
    });
  }
}