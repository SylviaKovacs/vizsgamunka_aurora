
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppointmentService } from '../pages/appointment/appointment.service';
import { StaffService, Staff } from '../admin/staff/staff.service';
import { FormsModule } from '@angular/forms';
import { AuroraSwal, AuroraToast } from '../shared/alerts';

const normalizeAmount = (value: any) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const cleaned = value
    .toString()
    .replace(/[^\d,.-]/g, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
};

const calcRevenueFor = (a: any) => {
  const status = String(a?.status || 'pending').toLowerCase();
  if (status === 'cancelled') return 0;
  const price = normalizeAmount(a?.finalPrice) ?? normalizeAmount(a?.price) ?? 0;
  const paid = normalizeAmount(a?.paidAmount);
  const deposit = normalizeAmount(a?.depositAmount);
  if (Number.isFinite(paid) && (paid as number) > 0) return paid as number;
  if (Number.isFinite(deposit) && (deposit as number) > 0) return deposit as number;
  const method = String(a?.paymentMethod || 'onsite').toLowerCase();
  if (method === 'onsite' && (status === 'confirmed' || status === 'completed')) {
    return price as number;
  }
  return 0;
};

@Component({
  selector: 'app-admin-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-appointments.component.html',
  styleUrls: ['./admin-appointments.component.css']
})
export class AdminAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  allAppointments: any[] = [];
  totalItems = 0;
  totalRevenueAll = 0;

  loading = true;
  error = '';
  successMessage = '';
  calendarStaffFilter: string = '';

  searchText = '';
  filterStatus = '';
  filterService = '';
  filterStaff = '';
  filterDate = '';

  uniqueServices: string[] = [];
  uniqueStaff: string[] = [];
  staffMembers: Staff[] = [];

  currentPage = 1;
  itemsPerPage = 10;

  viewMode: 'list' | 'calendar' | 'staff' = 'list';
  filterEditableOnly = false;

  currentWeekStart: Date | null = null;
  calendarDays: {
    date: string;
    label: string;
    weekday: string;
    appointments: any[];
  }[] = [];

  selectedAppointment: any = null;
  editingId: number | null = null;
  editDate = '';
  editTime = '';
  editAvailableTimes: string[] = [];
  editStaffId: number | null = null;
  editDepositAmount: number | null = null;
  editPaidAmount: number | null = null;
  editPaymentMethod = '';

  openingHours = {
    mondayToFriday: { start: '09:00', end: '18:00' },
    saturday: { start: '10:00', end: '15:00' },
    sundayClosed: true
  };

  minEditDate = '';

  constructor(
    private appointmentService: AppointmentService,
    private staffService: StaffService
  ) {}

  ngOnInit() {
    this.loadListAppointments();
    this.loadStaff();
    this.minEditDate = this.getTodayIso();
  }

  loadStaff() {
    this.staffService.getAll().subscribe({
      next: (staff) => {
        this.staffMembers = (staff || []).filter(s => s.active);
      },
      error: () => {}
    });
  }

  openDetails(appointment: any) {
    this.selectedAppointment = appointment;
  }

  closeDetails() {
    this.selectedAppointment = null;
    this.cancelEdit();
  }

  startEdit(appointment: any) {
    this.editingId = appointment.id;
    this.editDate = this.normalizeDateInput(appointment.date);
    this.editTime = this.normalizeTimeInput(appointment.time);
    this.editStaffId = appointment.staffId ?? null;
    this.editDepositAmount = appointment.depositAmount ?? null;
    this.editPaidAmount = appointment.paidAmount ?? null;
    this.editPaymentMethod = appointment.paymentMethod || '';
    this.editAvailableTimes = [];
    this.updateAvailableTimesForEdit(appointment);
    this.error = '';
    this.successMessage = '';
  }

  startInlineEdit(appointment: any) {
    this.selectedAppointment = null;
    this.startEdit(appointment);
  }

  cancelEdit() {
    this.editingId = null;
    this.editDate = '';
    this.editTime = '';
    this.editStaffId = null;
    this.editDepositAmount = null;
    this.editPaidAmount = null;
    this.editPaymentMethod = '';
    this.editAvailableTimes = [];
  }

  saveEdit(appointment: any) {
    if (!this.editDate || !this.editTime) {
      this.error = 'Add meg a dátumot és az időpontot.';
      return;
    }
    if (this.editAvailableTimes.length > 0 && !this.editAvailableTimes.includes(this.editTime)) {
      this.error = 'Csak a szabad időpontok közül választhatsz.';
      return;
    }
    this.appointmentService.updateAppointmentAdmin(appointment.id, {
      date: this.editDate,
      time: this.editTime,
      staffId: this.editStaffId,
      depositAmount: this.editDepositAmount,
      paidAmount: this.editPaidAmount,
      paymentMethod: this.editPaymentMethod || null
    }).subscribe({
      next: () => {
        this.loadListAppointments();
        if (this.viewMode !== 'list') this.loadAllAppointments();
        this.successMessage = 'Időpont frissítve.';
        this.cancelEdit();
      },
      error: (err) => {
        this.error = err.error?.error || 'Módosítás nem sikerült.';
      }
    });
  }

  getEligibleStaff(appointment: any) {
    if (!appointment?.serviceKey) return this.staffMembers;
    const eligible = this.staffMembers.filter(s => Array.isArray(s.services) && s.services.includes(appointment.serviceKey));
    if (!appointment?.staffId) return eligible;
    const hasCurrent = eligible.some(s => s.id === appointment.staffId);
    if (hasCurrent) return eligible;
    const current = this.staffMembers.find(s => s.id === appointment.staffId);
    return current ? [current, ...eligible] : eligible;
  }

  loadListAppointments() {
    this.loading = true;
    this.error = '';

    this.appointmentService.getAllAppointments({
      page: this.currentPage,
      limit: this.itemsPerPage,
      search: this.searchText || undefined,
      status: this.filterStatus || undefined,
      service: this.filterService || undefined,
      staff: this.filterStaff || undefined,
      date: this.filterDate || undefined
    }).subscribe({
      next: (data: any) => {
        const rawItems = (data && Array.isArray(data.items)) ? data.items : [];
        let items: any[] = rawItems;
        if (this.filterEditableOnly) {
          items = items.filter((a: any) => this.canEdit(a));
        }
        this.totalItems = this.filterEditableOnly ? items.length : (data.total || 0);
        this.totalRevenueAll = this.filterEditableOnly
          ? items.reduce((sum: number, a: any) => sum + calcRevenueFor(a), 0)
          : (data.totalRevenue || 0);
        this.appointments = items;

        this.uniqueServices = [...new Set(items.map((a: any) => a.serviceLabel))];
        this.uniqueStaff = [...new Set(
          items.map((a: any) => this.getStaffLabel(a))
        )];

        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a foglalásokat.';
        this.loading = false;
      }
    });
  }

  loadAllAppointmentsForList() {
    this.loading = true;
    this.error = '';

    this.appointmentService.getAllAppointments({
      all: true,
      search: this.searchText || undefined,
      status: this.filterStatus || undefined,
      service: this.filterService || undefined,
      staff: this.filterStaff || undefined,
      date: this.filterDate || undefined
    }).subscribe({
      next: (data: any) => {
        const items: any[] = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
        const filtered = items.filter((a: any) => this.canEdit(a));
        this.totalItems = filtered.length;
        const start = (this.currentPage - 1) * this.itemsPerPage;
        this.appointments = filtered.slice(start, start + this.itemsPerPage);
        this.allAppointments = filtered;
        this.uniqueServices = [...new Set(filtered.map((a: any) => a.serviceLabel))];
        this.uniqueStaff = [...new Set(
          filtered.map((a: any) => this.getStaffLabel(a))
        )];
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a foglalásokat.';
        this.loading = false;
      }
    });
  }

  loadAllAppointments() {
    this.appointmentService.getAllAppointments({
      all: true,
      search: this.searchText || undefined,
      status: this.filterStatus || undefined,
      service: this.filterService || undefined,
      staff: this.filterStaff || undefined,
      date: this.filterDate || undefined
    }).subscribe({
      next: (data: any) => {
        const items: any[] = Array.isArray(data?.items) ? data.items : [];
        const filtered = this.filterEditableOnly ? items.filter((a: any) => this.canEdit(a)) : items;
        this.allAppointments = filtered;
        this.appointments = filtered;
        this.totalRevenueAll = filtered.reduce((sum: number, a: any) => sum + calcRevenueFor(a), 0);
        this.uniqueServices = [...new Set(filtered.map((a: any) => a.serviceLabel))];
        this.uniqueStaff = [...new Set(
          filtered.map((a: any) => this.getStaffLabel(a))
        )];
        this.generateCalendarWeek();
      },
      error: () => {}
    });
  }

  applyFilters() {
    this.currentPage = 1;
    if (this.viewMode === 'list' && this.filterEditableOnly) {
      this.loadAllAppointmentsForList();
    } else {
      this.loadListAppointments();
    }
    if (this.viewMode !== 'list') {
      this.loadAllAppointments();
    }
  }

  get totalPages() {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get paginatedAppointments() {
    return this.appointments;
  }

  changeItemsPerPage(value: number) {
    this.itemsPerPage = value;
    this.currentPage = 1;
    if (this.viewMode === 'list' && this.filterEditableOnly) {
      this.loadAllAppointmentsForList();
    } else {
      this.loadListAppointments();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      if (this.viewMode === 'list' && this.filterEditableOnly) {
        this.loadAllAppointmentsForList();
      } else {
        this.loadListAppointments();
      }
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      if (this.viewMode === 'list' && this.filterEditableOnly) {
        this.loadAllAppointmentsForList();
      } else {
        this.loadListAppointments();
      }
    }
  }

  goToPage(page: number) {
    this.currentPage = page;
    if (this.viewMode === 'list' && this.filterEditableOnly) {
      this.loadAllAppointmentsForList();
    } else {
      this.loadListAppointments();
    }
  }

  setViewMode(mode: 'list' | 'calendar' | 'staff') {
    this.viewMode = mode;
    if (mode === 'list') {
      if (this.filterEditableOnly) {
        this.loadAllAppointmentsForList();
      } else {
        this.loadListAppointments();
      }
      return;
    }
    this.loadAllAppointments();
  }

  exportToCSV() {
    const rows = [
      ['Név','Email','Telefon','Szolgáltatás','Dátum','Idő','Ár','Státusz','Szakember'],
      ...this.allAppointments.map((a: any) => [
        a.name, a.email, a.phone, a.serviceLabel, a.date, a.time, a.price + ' Ft', a.status, a.staffName
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(';')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);

    const today = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `foglalasok_${today}.csv`);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  generateCalendarWeek() {
    if (this.currentWeekStart === null) {
      const today = new Date();
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1);
      this.currentWeekStart = new Date(today.setDate(diff));
    }

    const weekStart = new Date(this.currentWeekStart);
    this.calendarDays = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);

      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');

      const dateValue = `${yyyy}-${mm}-${dd}`;
      const label = `${mm}.${dd}.`;

      const appointmentsForDay = this.appointments.filter((a: any) => {
        const sameDate = a.date === dateValue;
        const sameStaff = !this.calendarStaffFilter || a.staffName === this.calendarStaffFilter;
        return sameDate && sameStaff;
      });

      this.calendarDays.push({
        date: dateValue,
        label: label,
        weekday: d.toLocaleDateString('hu-HU', { weekday: 'short' }),
        appointments: appointmentsForDay
      });
    }
  }

  nextCalendarWeek() {
    if (this.currentWeekStart) {
      const newDate = new Date(this.currentWeekStart);
      newDate.setDate(newDate.getDate() + 7);
      this.currentWeekStart = newDate;
      this.generateCalendarWeek();
    }
  }

  prevCalendarWeek() {
    if (this.currentWeekStart) {
      const newDate = new Date(this.currentWeekStart);
      newDate.setDate(newDate.getDate() - 7);
      this.currentWeekStart = newDate;
      this.generateCalendarWeek();
    }
  }

  printCalendarWeek() {
    window.print();
  }

  get appointmentsByStaff() {
    const map = new Map<string, any[]>();

    this.appointments.forEach((a: any) => {
      const key = this.getStaffLabel(a);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    });

    return Array.from(map.entries()).map(([staffName, apps]) => ({
      staffName,
      appointments: apps
    }));
  }

  get totalRevenue() {
    return this.totalRevenueAll || this.appointments.reduce((sum: number, a: any) => sum + calcRevenueFor(a), 0);
  }

  delete(id: number) {
    AuroraSwal.fire({
      title: 'Biztosan törlöd?',
      text: 'Az időpont végleg törlődik.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Igen, törlöm',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.appointmentService.deleteAppointment(id).subscribe({
        next: () => {
          this.allAppointments = this.allAppointments.filter((a: any) => a.id !== id);
          this.loadListAppointments();
          if (this.viewMode !== 'list') this.loadAllAppointments();
          AuroraToast.fire({ icon: 'success', title: 'Az időpont törölve lett.' });
        },
        error: () => {
          this.error = 'Nem sikerült törölni az időpontot.';
        }
      });
    });
  }

  updateStatus(id: number, status: string) {
    const current = this.allAppointments.find(a => a.id === id) || this.appointments.find(a => a.id === id);
    if (current?.status === status) {
      return;
    }
    this.appointmentService.updateStatus(id, status).subscribe({
      next: () => {
        const item = this.allAppointments.find(a => a.id === id);
        if (item) item.status = status;
        this.loadListAppointments();
        if (this.viewMode !== 'list') this.loadAllAppointments();

        this.error = '';
        AuroraToast.fire({ icon: 'success', title: 'Státusz frissítve.' });
      },
      error: () => {
        this.error = 'Nem sikerült frissíteni a státuszt.';
      }
    });
  }

  onEditDateChange(appointment: any) {
    this.updateAvailableTimesForEdit(appointment);
  }

  onEditStaffChange(appointment: any) {
    this.updateAvailableTimesForEdit(appointment);
  }

  selectNextAvailableTime() {
    if (this.editAvailableTimes.length === 0) return;
    this.editTime = this.editAvailableTimes[0];
  }

  private updateAvailableTimesForEdit(appointment: any) {
    this.editAvailableTimes = [];

    if (!this.editDate) return;
    if (!appointment?.durationMinutes) return;

    const interval = this.getOpeningInterval(this.editDate);
    if (!interval) return;

    const duration = appointment.durationMinutes;
    const step = 15;
    const latestStart = interval.end - duration;

    const allTimes: string[] = [];
    for (let start = interval.start; start <= latestStart; start += step) {
      allTimes.push(this.minutesToTimeString(start));
    }

    if (!this.editStaffId) {
      this.editAvailableTimes = allTimes;
      if (this.editAvailableTimes.length === 0) {
        this.editTime = '';
        return;
      }
      if (!this.editAvailableTimes.includes(this.editTime)) {
        this.editTime = this.editAvailableTimes[0];
      }
      return;
    }

    this.appointmentService.getAppointments(this.editDate, String(this.editStaffId))
      .subscribe((bookings: any[]) => {
        const bookedTimes = (bookings || [])
          .filter((b: any) => b.id !== appointment.id)
          .map((b: any) => b.time);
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

  private normalizeDateInput(value: unknown): string {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const asDate = new Date(raw);
    if (Number.isNaN(asDate.getTime())) return '';
    const y = asDate.getFullYear();
    const m = String(asDate.getMonth() + 1).padStart(2, '0');
    const d = String(asDate.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private normalizeTimeInput(value: unknown): string {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const match = raw.match(/^(\d{2}:\d{2})/);
    return match ? match[1] : raw;
  }

  private getTodayIso() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private getStaffLabel(appointment: any): string {
    return appointment?.staffName || appointment?.staff || appointment?.employee || appointment?.worker || 'Ismeretlen';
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

  canEdit(appointment: any) {
    if (!appointment?.date || !appointment?.time) return false;
    const cutoff = this.getEditCutoff(appointment.date, appointment.time);
    return cutoff ? new Date() <= cutoff : false;
  }

  private getEditCutoff(dateStr: string, timeStr: string) {
    const dt = new Date(`${dateStr}T${timeStr}:00`);
    if (Number.isNaN(dt.getTime())) return null;
    return new Date(dt.getTime() - 48 * 60 * 60 * 1000);
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'pending':
        return 'Függőben';
      case 'confirmed':
        return 'Megerősítve';
      case 'completed':
        return 'Elvégezve';
      case 'cancelled':
        return 'Lemondva';
      default:
        return status;
    }
  }
}
