
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentService } from '../../app/pages/appointment/appointment.service';
import { AuroraSwal, AuroraToast } from '../shared/alerts';

export interface AdminAppointment {
  id: number;
  name: string;
  email: string;
  phone: string;
  serviceLabel: string;
  date: string;
  time: string;
  staffName: string;
  price?: number;
}

@Component({
  standalone: true,
  selector: 'app-admin-appointment-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-appointment-list.component.html',
  styleUrls: ['./admin-appointment-list.component.css']
})
export class AdminAppointmentListComponent implements OnInit {
  appointments: AdminAppointment[] = [];
  filteredAppointments: AdminAppointment[] = [];

  loading = true;
  error = '';
  success = '';

  searchText = '';

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    this.error = '';

    this.appointmentService.getAllAppointments({ all: true }).subscribe({
      next: (res: any) => {
        const items = res.items || [];
        this.appointments = items as AdminAppointment[];
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni az időpontokat.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    const search = this.searchText.toLowerCase();

    this.filteredAppointments = this.appointments.filter(a => {
      const combined = `
        ${a.name}
        ${a.email}
        ${a.phone}
        ${a.serviceLabel}
        ${a.staffName}
        ${a.date}
        ${a.time}
      `.toLowerCase();

      return combined.includes(search);
    });
  }

  delete(appointment: AdminAppointment) {
    if (!appointment.id) return;
    AuroraSwal.fire({
      title: 'Biztosan törlöd?',
      text: `${appointment.name} - ${appointment.date} ${appointment.time}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Igen, törlöm',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.appointmentService.deleteAppointment(appointment.id).subscribe({
        next: () => {
          this.appointments = this.appointments.filter(a => a.id !== appointment.id);
          this.applyFilters();
          AuroraToast.fire({ icon: 'success', title: 'Az időpont törölve lett.' });
        },
        error: () => {
          this.error = 'Nem sikerült törölni az időpontot.';
        }
      });
    });
  }
}
