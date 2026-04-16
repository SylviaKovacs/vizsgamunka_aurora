
﻿import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './oauth-callback.component.html',
  styleUrl: './oauth-callback.component.css'
})
export class OauthCallbackComponent implements OnInit {
  statusMessage = 'Bejelentkezés folyamatban...';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      const token = params.get('token');
      const error = params.get('error');
      const refreshToken = params.get('refreshToken') || undefined;

      if (error) {
        this.statusMessage = 'Sikertelen social bejelentkezés.';
        AuroraToast.fire({ icon: 'error', title: 'Sikertelen social bejelentkezés.' });
        this.router.navigate(['/main/login']);
        return;
      }

      if (!token) {
        this.statusMessage = 'Hiányzó token.';
        this.router.navigate(['/main/login']);
        return;
      }

      this.authService.completeOAuth(token, refreshToken).subscribe({
        next: (user) => {
          AuroraToast.fire({ icon: 'success', title: 'Sikeres bejelentkezés!' });
          if (user?.role === 'admin') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/']);
          }
        },
        error: () => {
          this.statusMessage = 'Sikertelen social bejelentkezés.';
          this.router.navigate(['/main/login']);
        }
      });
    });
  }
}
