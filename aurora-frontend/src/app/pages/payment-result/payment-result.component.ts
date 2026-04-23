import { Component, OnDestroy, OnInit } from '@angular/core';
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
export class PaymentResultComponent implements OnInit, OnDestroy {
  status: 'pending' | 'paid' | 'failed' = 'pending';
  loading = true;
  error = '';
  statusCheckMessage = '';

  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly maxAttempts = 6;
  private readonly retryDelayMs = 5500;

  constructor(private route: ActivatedRoute, private paymentService: PaymentService) {}

  ngOnInit() {
    const appointmentId = Number(this.route.snapshot.queryParamMap.get('appointmentId'));
    const paymentToken = this.route.snapshot.queryParamMap.get('token') || '';
    if (!appointmentId) {
      this.error = 'Nem található azonosító.';
      this.loading = false;
      return;
    }

    this.checkPaymentStatus(appointmentId, paymentToken, 1);
  }

  ngOnDestroy() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
  }

  private checkPaymentStatus(appointmentId: number, paymentToken: string, attempt: number) {
    this.loading = attempt === 1;
    this.error = '';
    this.statusCheckMessage = attempt > 1 ? 'A fizetési státusz újraellenőrzése folyamatban...' : '';

    this.paymentService.getBarionStatus(appointmentId, paymentToken).subscribe({
      next: (data) => {
        const result = data?.status || 'pending';
        if (result === 'paid') this.status = 'paid';
        else if (result === 'failed') this.status = 'failed';
        else this.status = 'pending';

        this.loading = false;

        if (this.status === 'pending' && attempt < this.maxAttempts) {
          this.statusCheckMessage = 'A fizetés feldolgozás alatt van, pár másodperc múlva újra ellenőrizzük.';
          this.retryTimer = setTimeout(
            () => this.checkPaymentStatus(appointmentId, paymentToken, attempt + 1),
            this.retryDelayMs
          );
          return;
        }

        this.statusCheckMessage = '';
      },
      error: (err) => {
        if (this.shouldRetryStatusCheck(err, attempt)) {
          this.status = 'pending';
          this.loading = false;
          this.statusCheckMessage = 'A státusz ellenőrzése nem sikerült, pár másodperc múlva újrapróbáljuk.';
          this.retryTimer = setTimeout(
            () => this.checkPaymentStatus(appointmentId, paymentToken, attempt + 1),
            this.retryDelayMs
          );
          return;
        }

        this.error = 'Státusz ellenőrzése sikertelen.';
        this.loading = false;
        this.statusCheckMessage = '';
      }
    });
  }

  private shouldRetryStatusCheck(error: any, attempt: number) {
    if (attempt >= this.maxAttempts) return false;
    const statusCode = Number(error?.status);
    return statusCode === 0 || statusCode === 429 || statusCode >= 500;
  }
}
