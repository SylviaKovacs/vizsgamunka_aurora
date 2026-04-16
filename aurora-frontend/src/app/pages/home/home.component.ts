
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsletterComponent } from '../../shared/newsletter/newsletter.component';
import { RouterLink } from '@angular/router';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    NewsletterComponent,
    RouterLink
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  menuOpen = false;
  dropdownOpen = false;
  newsletterSuccess = false;
  publicReviews: any[] = [];
  fallbackReviews = [
    { quote: 'Végre egy hely, ahol figyelnek a részletekre. Minden alkalom után feltöltődök.', name: 'Zsófi' },
    { quote: 'A foglalás gyors, a hangulat barátságos, az eredmény pedig tökéletes.', name: 'Dóra' },
    { quote: 'Nagyon profi csapat, mindig időre végeznek, és mindig kapok plusz törődést.', name: 'Kata' },
    { quote: 'Tiszta, igényes szalon, kedves fogadtatás és szép végeredmény.', name: 'Nóra' },
    { quote: 'Mindig segítenek dönteni, mi áll jól. Jó érzéssel jövök el.', name: 'Eszter' }
  ];

  constructor(private reviewService: ReviewService) {}

  ngOnInit() {
    this.reviewService.listPublic().subscribe({
      next: (data) => {
        this.publicReviews = (data || []).slice(0, 3).map((r: any) => ({
          quote: r.comment || 'Köszönjük az értékelést!',
          name: r.customerName || 'Vendég'
        }));
      }
    });
  }

  get displayReviews() {
    if (this.publicReviews.length >= 3) {
      return this.publicReviews.slice(0, 3);
    }
    if (this.publicReviews.length === 0) {
      return this.fallbackReviews.slice(0, 3);
    }
    const missing = 3 - this.publicReviews.length;
    return [...this.publicReviews, ...this.fallbackReviews.slice(0, missing)];
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
}