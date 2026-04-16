
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviews.component.html',
  styleUrls: ['./reviews.component.css']
})
export class ReviewsComponent implements OnInit {
  reviews: any[] = [];
  error = '';

  constructor(private reviewService: ReviewService) {}

  ngOnInit() {
    this.loadReviews();
  }

  loadReviews() {
    this.reviewService.listAdmin().subscribe({
      next: (data) => {
        this.reviews = data || [];
      },
      error: (err) => {
        this.error = err.error?.error || 'Értékelések betöltése sikertelen.';
      }
    });
  }

  setStatus(review: any, status: string) {
    this.reviewService.updateStatus(review.id, status).subscribe({
      next: (updated) => {
        this.reviews = this.reviews.map(r => r.id === updated.id ? updated : r);
      }
    });
  }

  removeReview(review: any) {
    if (!confirm('Biztosan törlöd?')) return;
    this.reviewService.delete(review.id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(r => r.id !== review.id);
      }
    });
  }
}