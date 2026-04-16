
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  form: FormGroup;
  token = '';
  successMessage = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.errorMessage = 'Hiányzó vagy érvénytelen token.';
    }
  }

  onSubmit() {
    if (!this.token) {
      this.errorMessage = 'Hiányzó vagy érvénytelen token.';
      return;
    }
    if (this.form.invalid) {
      this.errorMessage = 'Töltsd ki helyesen a mezőket (min. 8 karakter).';
      return;
    }
    const { password, confirmPassword } = this.form.value;
    if (password !== confirmPassword) {
      this.errorMessage = 'A jelszavak nem egyeznek.';
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.resetPassword(this.token, password, confirmPassword).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Jelszó sikeresen frissítve.';
        AuroraToast.fire({ icon: 'success', title: this.successMessage });
        setTimeout(() => this.router.navigate(['/main/login']), 1200);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.error || 'Hiba történt a jelszó visszaállításakor.';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
      }
    });
  }
}