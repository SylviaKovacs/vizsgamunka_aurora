import { Component, Inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { DOCUMENT, NgClass, NgIf } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass, NgIf],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  menuOpen = false;
  userMenuOpen = false;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private authService: AuthService,
    private router: Router
  ) {}

  get isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  get isAdmin() {
    if (this.authService.isAdmin()) return true;
    return this.authService.getStoredUser<any>()?.role === 'admin';
  }

  get userName() {
    const fromService = this.authService.currentUserValue?.name;
    if (fromService) return fromService;
    return this.authService.getStoredUser<any>()?.name || 'Felhasznalo';
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeUserMenu() {
    this.userMenuOpen = false;
  }

  logout() {
    this.authService.logout();
    this.closeUserMenu();
    this.closeMenu();
  }

  runSearch(rawQuery: string) {
    const query = rawQuery.trim();
    if (!query) return;
    this.router.navigate(['/main/search'], { queryParams: { q: query } });
    this.closeMenu();
  }

  scrollToServices(event: Event) {
    event.preventDefault();
    const scroll = () => {
      const el = this.document.getElementById('services');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    if (this.router.url === '/main') {
      scroll();
      this.closeMenu();
      return;
    }

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), take(1))
      .subscribe(() => {
        setTimeout(scroll, 0);
        this.closeMenu();
      });

    this.router.navigate(['/main']);
  }
}
