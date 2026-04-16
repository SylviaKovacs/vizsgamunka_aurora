
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppointmentService } from '../pages/appointment/appointment.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-staff-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-appointments.component.html',
  styleUrls: ['./staff-appointments.component.css']
})
export class StaffAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  blockedSlots: any[] = [];
  staffName = '';
  loading = true;
  error = '';

  searchText = '';
  filterStatus = '';
  filterDate = '';

  blockDate = '';
  blockTime = '';
  blockDuration = 60;
  blockNote = '';

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit() {
    this.loadAppointments();
    this.loadBlockedSlots();
  }

  loadAppointments() {
    this.loading = true;
    this.error = '';

    this.appointmentService.getStaffAppointments().subscribe({
      next: (data) => {
        this.appointments = data.appointments || [];
        this.staffName = data.staff?.name || '';
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a saját időpontokat.';
        this.loading = false;
      }
    });
  }

  loadBlockedSlots() {
    this.appointmentService.getMyBlockedSlots().subscribe({
      next: (data) => {
        this.blockedSlots = data.blocks || [];
      },
      error: () => {}
    });
  }

  get filteredAppointments() {
    const search = this.searchText.toLowerCase();
    return this.appointments.filter(a => {
      const matchesSearch =
        (a.name || '').toLowerCase().includes(search) ||
        (a.email || '').toLowerCase().includes(search) ||
        (a.phone || '').toLowerCase().includes(search);

      const matchesStatus = !this.filterStatus || a.status === this.filterStatus;
      const matchesDate = !this.filterDate || a.date === this.filterDate;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }

  get totalRevenue() {
    return this.filteredAppointments.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  }

  get todayIso(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  get todayAppointments(): any[] {
    return this.appointments
      .filter(a => a.date === this.todayIso)
      .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
  }

  get nextAppointment(): any | null {
    const now = new Date();
    const upcoming = this.appointments
      .map((a) => ({ item: a, dt: this.toDateTime(a) }))
      .filter((x) => x.dt && x.dt >= now && x.item?.status !== 'cancelled')
      .sort((a, b) => (a.dt as Date).getTime() - (b.dt as Date).getTime());
    return upcoming.length ? upcoming[0].item : null;
  }

  get pendingCount(): number {
    return this.filteredAppointments.filter(a => a.status === 'pending').length;
  }

  get completedCount(): number {
    return this.filteredAppointments.filter(a => a.status === 'completed').length;
  }

  get cancelledCount(): number {
    return this.filteredAppointments.filter(a => a.status === 'cancelled').length;
  }

  private toDateTime(a: any): Date | null {
    if (!a?.date || !a?.time) return null;
    const dt = new Date(`${a.date}T${a.time}:00`);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  exportToCSV() {
    const rows = [
      ['Név','Email','Telefon','Szolgáltatás','Dátum','Idő','Ár','Státusz','Szakember'],
      ...this.filteredAppointments.map(a => [
        a.name, a.email, a.phone, a.serviceLabel, a.date, a.time, (a.price || 0) + ' Ft', a.status, a.staffName
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(';')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const today = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `sajat_idopontok_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  createBlock() {
    if (!this.blockDate || !this.blockTime || !this.blockDuration) {
      this.error = 'Dátum, időpont és időtartam kötelező.';
      return;
    }
    this.appointmentService.createBlockedSlot({
      date: this.blockDate,
      time: this.blockTime,
      durationMinutes: Number(this.blockDuration),
      note: this.blockNote || undefined
    }).subscribe({
      next: () => {
        this.blockDate = '';
        this.blockTime = '';
        this.blockDuration = 60;
        this.blockNote = '';
        this.error = '';
        this.loadBlockedSlots();
      },
      error: (err) => {
        this.error = err.error?.error || 'Zarolas letrehozasa sikertelen.';
      }
    });
  }

  deleteBlock(id: number) {
    this.appointmentService.deleteBlockedSlot(id).subscribe({
      next: () => {
        this.blockedSlots = this.blockedSlots.filter(b => b.id !== id);
      },
      error: () => {
        this.error = 'Zarolas torlese sikertelen.';
      }
    });
  }
}
