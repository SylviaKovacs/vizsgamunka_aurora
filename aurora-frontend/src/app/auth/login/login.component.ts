import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    RouterModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  errorMessage = '';
  submitting = false;
  hidePassword = true;
  eyeOpen!: SafeHtml;
  eyeClosed!: SafeHtml;
  private authBaseUrl = `${environment.apiUrl}/auth`;
  private returnUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      rememberMe: [true]
    });
  }

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

    this.eyeOpen = this.sanitizer.bypassSecurityTrustHtml(`
      <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" fill="#915d5d">
        <path d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7zm0 12a5 5 0 110-10 5 5 0 010 10z"/>
      </svg>
    `);

    this.eyeClosed = this.sanitizer.bypassSecurityTrustHtml(`
      <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" fill="#915d5d">
        <path d="M1 4l2-2 18 18-2 2-3.2-3.2C14.7 19.3 13.4 19.5 12 19.5c-7 0-11-7-11-7 1.1-1.9 2.6-3.7 4.4-5.1L1 4zm11 3a5 5 0 014.9 4.1l-1.7-1.7A3 3 0 0012 9a3 3 0 00-3 3c0 .4.1.8.2 1.1L7.5 11A5 5 0 0112 7z"/>
      </svg>
    `);
  }

  onSubmit() {
    if (this.submitting) return;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.authService.setRememberMe(!!this.loginForm.value.rememberMe);

    this.authService.login({
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    }).pipe(
      finalize(() => {
        this.submitting = false;
      })
    ).subscribe({
      next: (res: any) => {
        AuroraToast.fire({ icon: 'success', title: 'Sikeres bejelentkezés!' });

        if (this.returnUrl && this.returnUrl.startsWith('/')) {
          this.router.navigateByUrl(this.returnUrl);
          return;
        }

        if (res.user?.role === 'admin') {
          this.router.navigate(['/admin']);
        } else if (res.user?.role === 'staff') {
          this.router.navigate(['/staff']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Hibás bejelentkezési adatok!';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
      }
    });
  }

  loginWithProvider(provider: 'google' | 'facebook') {
    window.location.href = `${this.authBaseUrl}/${provider}`;
  }
}
