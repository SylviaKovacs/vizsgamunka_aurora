import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payment-result.component.html',
  styleUrls: ['./payment-result.component.css']
})
export class PaymentResultComponent implements OnInit {
  status: 'pending' | 'paid' | 'failed' = 'pending';
  loading = true;
  error = '';

  constructor(private route: ActivatedRoute, private paymentService: PaymentService) {}

  ngOnInit() {
    const appointmentId = Number(this.route.snapshot.queryParamMap.get('appointmentId'));
    const paymentToken = this.route.snapshot.queryParamMap.get('token') || '';
    if (!appointmentId) {
      this.error = 'Nem található azonosító.';
      this.loading = false;
      return;
    }

    this.paymentService.getBarionStatus(appointmentId, paymentToken).subscribe({
      next: (data) => {
        const result = data?.status || 'pending';
        if (result === 'paid') this.status = 'paid';
        else if (result === 'failed') this.status = 'failed';
        else this.status = 'pending';
        this.loading = false;
      },
      error: () => {
        this.error = 'Státusz ellenőrzése sikertelen.';
        this.loading = false;
      }
    });
  }
}
