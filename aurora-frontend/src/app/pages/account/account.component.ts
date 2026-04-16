
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule
  ],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent implements OnInit {
  accountForm: FormGroup;
  errorMessage = '';
  isLoading = true;
  private userId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.accountForm = this.fb.group({
      name: ['', Validators.required],
      email: [{ value: '', disabled: true }],
      phone: [''],
      addressZip: [''],
      addressCity: [''],
      addressStreet: [''],
      addressHouseNumber: [''],
      newsletter: [false]
    });
  }

  ngOnInit() {
    this.authService.getMe().subscribe({
      next: (user) => {
        this.userId = user?.id ?? null;
        this.accountForm.patchValue({
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          addressZip: user?.addressZip || '',
          addressCity: user?.addressCity || '',
          addressStreet: user?.addressStreet || '',
          addressHouseNumber: user?.addressHouseNumber || '',
          newsletter: !!user?.newsletter
        });
        this.isLoading = false;
      },
      error: (err) => {
        if (err?.status === 401) {
          this.authService.logout();
          this.router.navigate(['/main/login']);
          return;
        }
        this.errorMessage = 'A profil betöltése sikertelen.';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
        this.isLoading = false;
      }
    });
  }

  onSubmit() {
    if (this.accountForm.invalid || !this.userId) {
      return;
    }

    const payload = {
      name: this.accountForm.get('name')?.value,
      phone: this.accountForm.get('phone')?.value,
      addressZip: this.accountForm.get('addressZip')?.value,
      addressCity: this.accountForm.get('addressCity')?.value,
      addressStreet: this.accountForm.get('addressStreet')?.value,
      addressHouseNumber: this.accountForm.get('addressHouseNumber')?.value,
      newsletter: this.accountForm.get('newsletter')?.value
    };

    this.authService.updateProfile(this.userId, payload).subscribe({
      next: (user) => {
        this.authService.setCurrentUser(user);
        AuroraToast.fire({ icon: 'success', title: 'Adataid frissítve!' });
      },
      error: () => {
        this.errorMessage = 'A mentés nem sikerült.';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
      }
    });
  }
}

