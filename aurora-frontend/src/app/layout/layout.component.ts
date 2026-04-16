
import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { FooterComponent } from '../shared/footer/footer.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {
  constructor(private router: Router) {}

  get isAuthRoute() {
    const url = this.router.url || '';
    return (
      url.startsWith('/main/login') ||
      url.startsWith('/main/register')
    );
  }

  get isHomeRoute() {
    const url = this.router.url || '';
    return url === '/main' || url === '/main/';
  }
}