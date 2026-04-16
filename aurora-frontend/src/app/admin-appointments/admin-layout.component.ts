
import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, Router, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth/auth.service';
import { MessageService } from '../services/message.service';

@Component({
  standalone: true,
  selector: 'app-admin-layout',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-layout">
      <aside class="sidebar">
        <h2>Aurora Admin</h2>
        <nav>
          <a routerLink="/admin/appointments" routerLinkActive="active">Időpontok</a>
          <a routerLink="/admin/reports" routerLinkActive="active">Bevételek</a>
          <a routerLink="/admin/users" routerLinkActive="active">Felhasználók</a>
          <a routerLink="/admin/staff" routerLinkActive="active">Szakemberek</a>
          <a routerLink="/admin/coupons" routerLinkActive="active">Kuponok</a>
          <a routerLink="/admin/reviews" routerLinkActive="active">Értékelések</a>
          <a routerLink="/admin/newsletters" routerLinkActive="active">Hírlevél</a>
          <a routerLink="/admin/messages" routerLinkActive="active">
            Üzenetek
            <span *ngIf="unreadCount > 0" class="badge">{{ unreadCount }}</span>
          </a>
        </nav>

        <button class="logout-link" type="button" (click)="logout()">Kijelentkezem</button>
      </aside>

      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent implements OnInit {
  unreadCount = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.messageService.getMessages().subscribe({
      next: (messages) => {
        this.unreadCount = messages.filter(m => m.status === 'new').length;
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}