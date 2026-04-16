
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminCouponService } from '../../services/admin-coupon.service';

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './coupons.component.html',
  styleUrls: ['./coupons.component.css']
})
export class CouponsComponent implements OnInit {
  coupons: any[] = [];
  error = '';
  success = '';

  form = {
    code: '',
    type: 'percent',
    amount: 10,
    active: true,
    startDate: '',
    endDate: '',
    usageLimit: '',
    minSpend: '',
    maxDiscount: ''
  };

  constructor(private couponService: AdminCouponService) {}

  ngOnInit() {
    this.loadCoupons();
  }

  loadCoupons() {
    this.couponService.list().subscribe({
      next: (data) => {
        this.coupons = data || [];
      },
      error: (err) => {
        this.error = err.error?.error || 'Kuponok betoltese sikertelen.';
      }
    });
  }

  createCoupon() {
    this.error = '';
    this.success = '';
    const payload = {
      code: (this.form.code || '').trim(),
      type: this.form.type,
      amount: Number(this.form.amount),
      active: this.form.active,
      startDate: this.form.startDate || null,
      endDate: this.form.endDate || null,
      usageLimit: this.form.usageLimit === '' ? null : Number(this.form.usageLimit),
      minSpend: this.form.minSpend === '' ? null : Number(this.form.minSpend),
      maxDiscount: this.form.maxDiscount === '' ? null : Number(this.form.maxDiscount)
    };

    this.couponService.create(payload).subscribe({
      next: () => {
        this.success = 'Kupon létrehozva.';
        this.form.code = '';
        this.loadCoupons();
      },
      error: (err) => {
        this.error = err.error?.error || 'Kupon letrehozasa sikertelen.';
      }
    });
  }

  toggleActive(coupon: any) {
    this.couponService.update(coupon.id, { active: !coupon.active }).subscribe({
      next: (updated) => {
        this.coupons = this.coupons.map(c => c.id === updated.id ? updated : c);
      }
    });
  }

  removeCoupon(coupon: any) {
    if (!confirm('Biztosan törlöd?')) return;
    this.couponService.delete(coupon.id).subscribe({
      next: () => {
        this.coupons = this.coupons.filter(c => c.id !== coupon.id);
      }
    });
  }
}
