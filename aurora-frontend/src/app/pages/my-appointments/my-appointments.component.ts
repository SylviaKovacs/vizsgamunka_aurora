
﻿import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentService } from '../appointment/appointment.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { ReviewService } from '../../services/review.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-appointments.component.html',
  styleUrl: './my-appointments.component.css'
})
export class MyAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  loading = true;
  error = '';
  success = '';

  editingId: number | null = null;
  editDate = '';
  editTime = '';
  editAvailableTimes: string[] = [];
  reviewOpenId: number | null = null;
  reviewRating = 5;
  reviewComment = '';
  reviewSubmitting = false;
  reviewError = '';
  reviewSuccess = '';

  openingHours = {
    mondayToFriday: { start: '09:00', end: '18:00' },
    saturday: { start: '10:00', end: '15:00' },
    sundayClosed: true
  };

  constructor(
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private router: Router,
    private reviewService: ReviewService
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    this.error = '';
    this.appointmentService.getMyAppointments().subscribe({
      next: (data) => {
        this.appointments = data || [];
        this.loading = false;
        this.reviewOpenId = null;
      },
      error: (err) => {
        if (err?.status === 401) {
          this.authService.logout();
          this.router.navigate(['/main/login']);
          return;
        }
        this.error = err.error?.error || 'Időpontok betöltése sikertelen.';
        AuroraToast.fire({ icon: 'error', title: this.error });
        this.loading = false;
      }
    });
  }

  canReview(appointment: any) {
    if (!appointment?.date) return false;
    const date = new Date(`${appointment.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date <= today;
  }

  openReview(appointment: any) {
    this.reviewOpenId = appointment.id;
    this.reviewRating = 5;
    this.reviewComment = '';
    this.reviewError = '';
    this.reviewSuccess = '';
  }

  closeReview() {
    this.reviewOpenId = null;
  }

  submitReview(appointment: any) {
    if (!this.reviewRating) return;
    this.reviewSubmitting = true;
    this.reviewError = '';
    this.reviewSuccess = '';
    this.reviewService.create({
      appointmentId: appointment.id,
      rating: this.reviewRating,
      comment: this.reviewComment || undefined
    }).subscribe({
      next: () => {
        this.reviewSuccess = 'Köszönjük az értékelést!';
        AuroraToast.fire({ icon: 'success', title: this.reviewSuccess });
        this.reviewSubmitting = false;
        this.reviewOpenId = null;
      },
      error: (err) => {
        this.reviewError = err.error?.error || 'Értékelés beküldése sikertelen.';
        AuroraToast.fire({ icon: 'error', title: this.reviewError });
        this.reviewSubmitting = false;
      }
    });
  }

  startEdit(appointment: any) {
    this.editingId = appointment.id;
    this.editDate = appointment.date;
    this.editTime = appointment.time;
    this.editAvailableTimes = [];
    this.updateAvailableTimesForEdit(appointment);
    this.error = '';
    this.success = '';
  }

  cancelEdit() {
    this.editingId = null;
    this.editDate = '';
    this.editTime = '';
    this.editAvailableTimes = [];
  }

  saveEdit(appointment: any) {
    if (!this.editDate || !this.editTime) {
      this.error = 'Add meg a dátumot és az időpontot.';
      AuroraToast.fire({ icon: 'error', title: this.error });
      return;
    }
    this.appointmentService.updateMyAppointment(appointment.id, {
      date: this.editDate,
      time: this.editTime
    }).subscribe({
      next: (updated) => {
        this.appointments = this.appointments.map(a =>
          a.id === updated.id ? updated : a
        );
        this.success = 'Időpont frissítve.';
        AuroraToast.fire({ icon: 'success', title: this.success });
        this.cancelEdit();
      },
      error: (err) => {
        this.error = err.error?.error || 'Módosítás nem sikerült.';
        AuroraToast.fire({ icon: 'error', title: this.error });
      }
    });
  }

  formatDate(value: string | Date) {
    const d = value instanceof Date ? value : new Date(value);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}.`;
  }

  canEdit(appointment: any) {
    if (!appointment?.date || !appointment?.time) return false;
    const cutoff = this.getEditCutoff(appointment.date, appointment.time);
    return cutoff ? new Date() <= cutoff : false;
  }

  getEditHint(appointment: any) {
    if (!appointment?.date || !appointment?.time) return '';
    const cutoff = this.getEditCutoff(appointment.date, appointment.time);
    if (!cutoff) return '';
    const date = this.formatDate(cutoff);
    const time = `${String(cutoff.getHours()).padStart(2, '0')}:${String(cutoff.getMinutes()).padStart(2, '0')}`;
    return `Módosítható eddig: ${date} ${time}`;
  }

  private getEditCutoff(dateStr: string, timeStr: string) {
    const dt = new Date(`${dateStr}T${timeStr}:00`);
    if (Number.isNaN(dt.getTime())) return null;
    return new Date(dt.getTime() - 48 * 60 * 60 * 1000);
  }

  onEditDateChange(appointment: any) {
    this.updateAvailableTimesForEdit(appointment);
  }

  private updateAvailableTimesForEdit(appointment: any) {
    this.editAvailableTimes = [];

    if (!this.editDate) return;
    if (!appointment?.durationMinutes) return;
    if (!appointment?.staffId) return;

    const interval = this.getOpeningInterval(this.editDate);
    if (!interval) return;

    const duration = appointment.durationMinutes;
    const step = 15;
    const latestStart = interval.end - duration;

    const allTimes: string[] = [];
    for (let start = interval.start; start <= latestStart; start += step) {
      allTimes.push(this.minutesToTimeString(start));
    }

    this.appointmentService.getAppointments(this.editDate, String(appointment.staffId))
      .subscribe((bookings: any[]) => {
        const bookedTimes = (bookings || [])
          .filter(b => b.id !== appointment.id)
          .map(b => b.time);
        this.editAvailableTimes = allTimes.filter(t => !bookedTimes.includes(t));

        if (this.editAvailableTimes.length === 0) {
          this.editTime = '';
          return;
        }

        if (!this.editAvailableTimes.includes(this.editTime)) {
          this.editTime = this.editAvailableTimes[0];
        }
      });
  }

  private timeStringToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private minutesToTimeString(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  private getOpeningInterval(dateStr: string) {
    const date = new Date(dateStr);
    const day = date.getDay();

    if (day === 0) return null;
    if (day >= 1 && day <= 5)
      return {
        start: this.timeStringToMinutes(this.openingHours.mondayToFriday.start),
        end: this.timeStringToMinutes(this.openingHours.mondayToFriday.end)
      };
    if (day === 6)
      return {
        start: this.timeStringToMinutes(this.openingHours.saturday.start),
        end: this.timeStringToMinutes(this.openingHours.saturday.end)
      };

    return null;
  }
}