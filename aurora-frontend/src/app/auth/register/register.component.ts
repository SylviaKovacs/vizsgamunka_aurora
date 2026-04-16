
﻿import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { environment } from '../../../environments/environment';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    RouterModule,
    MatCheckboxModule

  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  isCapsLockOn = false;

  registerForm!: FormGroup;
  errorMessage = '';

  hidePassword = true;
  hideConfirm = true;

  eyeOpen!: SafeHtml;
  eyeClosed!: SafeHtml;

  passwordStrength = 0;
  private authBaseUrl = `${environment.apiUrl}/auth`;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private sanitizer: DomSanitizer

  ) {}
  onPasswordKey(event: KeyboardEvent) {
  this.isCapsLockOn = event.getModifierState && event.getModifierState('CapsLock');
  }
  ngOnInit() {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      newsletter: [false] 
    });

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

    this.registerForm.get('password')?.valueChanges.subscribe((value: string) => {
      this.passwordStrength = this.getPasswordStrength(value);
    });
  }

  getPasswordStrength(password: string): number {
    let strength = 0;

    if (!password) return 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return strength;
  }

  onSubmit() {
  if (this.registerForm.invalid) {
    this.errorMessage = 'Minden mező kötelező!';
    AuroraToast.fire({ icon: 'error', title: this.errorMessage });
    return;
  }

  const { password, confirmPassword } = this.registerForm.value;

  if (password !== confirmPassword) {
    this.errorMessage = 'A jelszavak nem egyeznek!';
    AuroraToast.fire({ icon: 'error', title: this.errorMessage });
    return;
  }

  this.authService.register(this.registerForm.value).subscribe({
    next: () => {
      this.errorMessage = '';

      AuroraToast.fire({ icon: 'success', title: 'Sikeres regisztráció!' });

      this.router.navigate(['/main/login']);
    },
    error: (err) => {
      this.errorMessage = err.error?.error || 'Regisztráció sikertelen!';
      AuroraToast.fire({ icon: 'error', title: this.errorMessage });
    }
  });
}

  registerWithProvider(provider: 'google' | 'facebook') {
    window.location.href = `${this.authBaseUrl}/${provider}`;
  }
}
