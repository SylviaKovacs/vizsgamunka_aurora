
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  standalone: true,
  selector: 'app-staff-layout',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="staff-layout">
      <aside class="sidebar">
        <h2>Munkatársi felület</h2>
        <nav>
          <a routerLink="/staff/appointments" routerLinkActive="active">Saját időpontok</a>
        </nav>
        <button class="logout-link" type="button" (click)="logout()">Kijelentkezem</button>
      </aside>
      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./staff-layout.component.css']
})
export class StaffLayoutComponent {
  constructor(private authService: AuthService, private router: Router) {}

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}