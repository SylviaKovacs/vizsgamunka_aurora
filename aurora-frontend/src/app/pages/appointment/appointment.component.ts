
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AppointmentService } from './appointment.service';
import { StaffService, Staff } from '../../admin/staff/staff.service';
import { AuthService } from '../../auth/auth.service';
import { Subscription } from 'rxjs';
import { CouponService } from '../../services/coupon.service';
import { PaymentService } from '../../services/payment.service';
import { environment } from '../../../environments/environment';
import { AuroraToast } from '../../shared/alerts';
import { parseServices } from '../../shared/utils/parse-services';

@Component({
  selector: 'app-appointment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './appointment.component.html',
  styleUrls: ['./appointment.component.css']
})
export class AppointmentComponent implements OnInit, OnDestroy {
  selectedCategory: string | null = null;
  selectedStaff: Staff | null = null;
  selectedStaffId: number | null = null;
  showAllStaffFallback = false;

  form: FormGroup;
  success = '';
  error = '';

  staffMembers: Staff[] = [];
  filteredStaff: Staff[] = [];
  couponCode = '';
  couponMessage = '';
  couponError = '';
  discountAmount = 0;
  finalPrice: number | null = null;
  paymentOption: 'onsite' | 'online_deposit' | 'online_full' = 'onsite';
  depositRate = 0.5;
  submitting = false;

  // Hungarian month names
  hungarianMonths = [
    'január', 'február', 'március', 'április', 'május', 'június',
    'július', 'augusztus', 'szeptember', 'október', 'november', 'december'
  ];

  getHungarianMonth(date: Date): string {
    return this.hungarianMonths[date.getMonth()];
  }

  formatHungarianDate(dateString: string): string {
    const d = new Date(dateString);
    return `${d.getFullYear()}. ${this.getHungarianMonth(d)} ${d.getDate()}.`;
  }

  // Service groups
  serviceGroups = [
    {
      name: 'Fodrászat',
      description: 'Vágás, festés, szárítás, ápolás - prémium hajszolgáltatások.',
      image: 'assets/Fodraszat.png',
      services: [
        { key: 'noi_vagas', label: 'Női hajvágás', duration: 45, price: 8500 },
        { key: 'ferfi_vagas', label: 'Férfi hajvágás', duration: 30, price: 5500 },
        { key: 'gyerek_vagas', label: 'Gyerek hajvágás', duration: 30, price: 4500 },
        { key: 'mosas_szaritas', label: 'Mosás & szárítás', duration: 30, price: 4000 },
        { key: 'hajfestes', label: 'Hajfestés', duration: 90, price: 18000 },
        { key: 'melir', label: 'Melír', duration: 120, price: 22000 },
        { key: 'balayage', label: 'Balayage', duration: 180, price: 35000 },
        { key: 'keratinos', label: 'Keratinos hajkezelés', duration: 90, price: 25000 }
      ]
    },
    {
      name: 'Kozmetika',
      description: 'Arckezelések, bőrápolás, tisztítás - ragyogó, egészséges bőr.',
      image: 'assets/Kozmetika.png',
      services: [
        { key: 'arctisztitas', label: 'Arctisztítás', duration: 60, price: 12000 },
        { key: 'hidratáló_kezeles', label: 'Hidratáló kezelés', duration: 60, price: 14000 },
        { key: 'anti_aging', label: 'Anti-aging kezelés', duration: 75, price: 18000 },
        { key: 'mezoterapia', label: 'Mezoterápia', duration: 45, price: 20000 },
        { key: 'dermapen', label: 'Dermapen kezelés', duration: 60, price: 22000 }
      ]
    },
    {
      name: 'Műköröm',
      description: 'Tartós, gyönyörű körmök - építés, töltés, gél lakkozás.',
      image: 'assets/Mukorom.png',
      services: [
        { key: 'gel_lakk', label: 'Gél lakkozás', duration: 45, price: 6500 },
        { key: 'mukorom_epites', label: 'Műköröm építés', duration: 120, price: 14000 },
        { key: 'mukorom_toltes', label: 'Műköröm töltés', duration: 90, price: 10000 },
        { key: 'eltavolitas', label: 'Műköröm eltávolítás', duration: 30, price: 3500 }
      ]
    },
    {
      name: 'Műszempilla',
      description: '1D-6D pillák, töltés, új szettek - tartós és látványos.',
      image: 'assets/Muszempilla.png',
      services: [
        { key: '1d', label: '1D szempilla szett', duration: 90, price: 12000 },
        { key: '2d', label: '2D szempilla szett', duration: 120, price: 15000 },
        { key: '3d', label: '3D szempilla szett', duration: 150, price: 18000 },
        { key: 'tobbsoros', label: 'Többsoros volume szett', duration: 180, price: 22000 },
        { key: 'tolt_1d', label: '1D töltés', duration: 60, price: 7000 },
        { key: 'tolt_2d', label: '2D töltés', duration: 75, price: 8500 },
        { key: 'tolt_3d', label: '3D töltés', duration: 90, price: 10000 }
      ]
    },
    {
      name: 'Sminktetoválás',
      description: 'Tartós sminkek - szemöldök, szemhéj, ajak.',
      image: 'assets/Sminktetovalas.png',
      services: [
        { key: 'microblading', label: 'Microblading szemöldök', duration: 120, price: 55000 },
        { key: 'powder_brows', label: 'Powder brows', duration: 150, price: 65000 },
        { key: 'szemhej', label: 'Szemhéj tetoválás', duration: 120, price: 45000 },
        { key: 'ajak', label: 'Ajak tetoválás', duration: 180, price: 70000 }
      ]
    },
    {
      name: 'Masszázs',
      description: 'Relax, gyógy, sport - teljes testi-lelki feltöltődés.',
      image: 'assets/Masszazs.png',
      services: [
        { key: 'masszazs_30', label: 'Masszázs - 30 perc', duration: 30, price: 6000 },
        { key: 'masszazs_60', label: 'Masszázs - 60 perc', duration: 60, price: 10000 },
        { key: 'masszazs_90', label: 'Masszázs - 90 perc', duration: 90, price: 14000 },
        { key: 'gyogymasszazs', label: 'Gyógymasszázs', duration: 45, price: 9000 },
        { key: 'sportmasszazs', label: 'Sportmasszázs', duration: 60, price: 12000 }
      ]
    }
  ];

  steps = [
    { key: 'category', label: 'Kategória' },
    { key: 'service', label: 'Szolgáltatás' },
    { key: 'staff', label: 'Szakember' },
    { key: 'date', label: 'Dátum' },
    { key: 'time', label: 'Időpont' },
    { key: 'summary', label: 'Összegzés' }
  ];

  availableTimes: string[] = [];
  currentWeekStart: Date = new Date();
  weekDays: any[] = [];
  private userSub?: Subscription;

  openingHours = {
    mondayToFriday: { start: '09:00', end: '18:00' },
    saturday: { start: '10:00', end: '15:00' },
    sundayClosed: true
  };
  bookingBufferMinutes = 10;
  breaks = [
    { days: [1, 2, 3, 4, 5], start: '12:00', end: '12:30' }
  ];
  private staffFallbackTried = false;

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService,
    private staffService: StaffService,
    private authService: AuthService,
    private couponService: CouponService,
    private paymentService: PaymentService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      service: ['', [Validators.required]],
      date: ['', [Validators.required]],
      time: ['', [Validators.required]],
      staffName: ['']
    });

    this.form.get('service')?.valueChanges.subscribe(() => {
      this.updateAvailableTimes();
      this.generateWeek();
      this.updateFilteredStaff();
      this.resetCoupon();
    });

    this.form.get('date')?.valueChanges.subscribe(() => {
      this.updateAvailableTimes();
    });
  }

  ngOnInit() {
    this.loadStaff();
    setTimeout(() => {
      if (this.staffMembers.length === 0) {
        this.loadStaffFallback();
      }
    }, 500);
    this.generateWeek();
    this.updateGuestValidators();
    this.applyLoggedInUserData();
    this.refreshLoggedInUser();

    this.userSub = this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.applyLoggedInUserData(user);
        this.updateGuestValidators();
      }
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  get isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  get currentStepIndex() {
    if (!this.selectedCategory) return 1;
    if (!this.form.value.service) return 2;
    if (!this.selectedStaff) return 3;
    if (!this.form.value.date) return 4;
    if (!this.form.value.time) return 5;
    return 6;
  }

  get progressPercent() {
    return Math.round(((this.currentStepIndex - 1) / (this.steps.length - 1)) * 100);
  }

  private updateGuestValidators() {
    const nameCtrl = this.form.get('name');
    const emailCtrl = this.form.get('email');
    const phoneCtrl = this.form.get('phone');

    if (!nameCtrl || !emailCtrl || !phoneCtrl) return;

    if (!this.isLoggedIn) {
      nameCtrl.enable({ emitEvent: false });
      emailCtrl.enable({ emitEvent: false });
      phoneCtrl.enable({ emitEvent: false });
      nameCtrl.setValidators([Validators.required]);
      emailCtrl.setValidators([Validators.required, Validators.email]);
      phoneCtrl.setValidators([Validators.required]);
    } else {
      nameCtrl.clearValidators();
      emailCtrl.clearValidators();
      phoneCtrl.clearValidators();
      nameCtrl.setErrors(null);
      emailCtrl.setErrors(null);
      phoneCtrl.setErrors(null);
      nameCtrl.disable({ emitEvent: false });
      emailCtrl.disable({ emitEvent: false });
      phoneCtrl.disable({ emitEvent: false });
    }

    nameCtrl.updateValueAndValidity();
    emailCtrl.updateValueAndValidity();
    phoneCtrl.updateValueAndValidity();
  }

  private refreshLoggedInUser() {
    if (!this.isLoggedIn) return;
    this.authService.getMe().subscribe({
      next: (user) => {
        if (!user) return;
        this.authService.setCurrentUser(user);
        this.applyLoggedInUserData(user);
        this.updateGuestValidators();
      },
      error: () => {
        // The existing session restore flow handles expired sessions.
      }
    });
  }

  private applyLoggedInUserData(userData?: any) {
    if (!this.isLoggedIn) return;
    const user = userData || this.authService.currentUserValue || this.authService.getStoredUser();
    if (!user) return;
    this.form.patchValue({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || ''
    });
  }

  loadStaff() {
    this.loadStaffFallback();
  }

  private setStaffList(staff: Staff[]) {
    const active = staff.filter((s: Staff) => s.active);
    this.staffMembers = active.length > 0 ? active : staff;
    this.updateFilteredStaff();
  }

  private async loadStaffFallback() {
    if (this.staffFallbackTried && this.staffMembers.length > 0) return;
    try {
      const resp = await fetch(`${environment.apiUrl}/staff/public?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!resp.ok) return;
      const raw = await resp.json();
      const list = Array.isArray(raw) ? raw : (raw?.value ?? []);
      const normalized = list.map((s: any) => ({
        ...s,
        services: parseServices(s.services)
      })) as Staff[];
      if (normalized.length > 0) {
        this.setStaffList(normalized);
        this.staffFallbackTried = true;
      }
    } catch {
      // ignore fallback errors
    }
  }

  get services() {
    return this.serviceGroups.flatMap(group => group.services);
  }

  get servicesForSelectedCategory() {
    if (!this.selectedCategory) return [];
    const group = this.serviceGroups.find(g => g.name === this.selectedCategory);
    return group ? group.services : [];
  }

  get staffForSelectedService(): Staff[] {
    return this.computeFilteredStaff();
  }

  private updateFilteredStaff() {
    const serviceKey = this.form.value.service;
    const selectedService = this.getSelectedService();
    if (!serviceKey) {
      this.filteredStaff = [];
      this.selectedStaff = null;
      this.selectedStaffId = null;
      this.showAllStaffFallback = false;
      return;
    }
    if (!selectedService) {
      this.filteredStaff = [...this.staffMembers];
      this.showAllStaffFallback = this.staffMembers.length > 0;
      return;
    }
    this.filteredStaff = this.computeFilteredStaff();
    this.showAllStaffFallback = false;
    if (this.selectedStaff && !this.filteredStaff.find(s => s.id === this.selectedStaff?.id)) {
      this.selectedStaff = null;
      this.selectedStaffId = null;
      this.form.get('staffName')?.setValue('');
    }
  }

  private computeFilteredStaff(): Staff[] {
    const serviceKey = this.form.value.service;
    const selectedService = this.getSelectedService();
    if (!serviceKey || !selectedService) return [];

    const keyRaw = String(selectedService.key || '');
    const key = this.normalizeServiceKey(keyRaw);
    const label = this.normalizeServiceKey(selectedService.label || '');
    const categoryKey = this.normalizeServiceKey(this.selectedCategory || '');
    const roleMap: Record<string, string[]> = {
      fodraszat: ['fodrasz'],
      kozmetika: ['kozmetikus'],
      mukorom: ['mukormos', 'kormos'],
      muszempilla: ['szempilla', 'pilla'],
      sminktetovalas: ['sminktetovalo', 'tetovalo'],
      masszazs: ['masszor', 'masszo']
    };
    const expectedRoles = roleMap[categoryKey] || [];

    return this.staffMembers.filter((s: Staff) => {
      const list = parseServices((s as any).services).map((entry) => String(entry));
      const normalizedList = list.map((entry) => this.normalizeServiceKey(entry));
      const hasService =
        list.includes(keyRaw) ||
        normalizedList.includes(key) ||
        normalizedList.includes(label);
      if (hasService) return true;
      if (expectedRoles.length > 0) {
        const roleKey = this.normalizeServiceKey(s.role || '');
        return expectedRoles.some((r) => roleKey.includes(r));
      }
      return categoryKey ? this.normalizeServiceKey(s.role || '').includes(categoryKey) : false;
    });
  }

  private normalizeServiceKey(value: string) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, '_')
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9_]/g, '');
  }

  selectService(key: string) {
    this.form.get('service')?.setValue(key);
    this.form.get('service')?.markAsTouched();
    this.updateAvailableTimes();
    this.generateWeek();
  }

  selectStaff(staff: Staff) {
    this.selectedStaff = staff;
    this.selectedStaffId = staff.id ?? null;
    this.form.get('staffName')?.setValue(staff.name);
    this.updateAvailableTimes();
    this.generateWeek();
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

  private getSlotStep(durationMinutes: number): number {
    const duration = Number(durationMinutes) || 0;
    return duration > 0 ? duration : 15;
  }

  private isPastDateTime(dateStr: string, timeStr: string): boolean {
    const dt = new Date(`${dateStr}T${timeStr}:00`);
    if (Number.isNaN(dt.getTime())) return false;
    return dt.getTime() <= Date.now();
  }

  private isToday(dateStr: string): boolean {
    return this.isSameDate(new Date(dateStr), new Date());
  }

  private isStartInFuture(dateStr: string, startMinutes: number): boolean {
    if (!this.isToday(dateStr)) return true;
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return startMinutes > nowMinutes;
  }

  private isRangeFree(startMinutes: number, durationMinutes: number, bookedSet: Set<string>) {
    const duration = Number(durationMinutes) || 0;
    if (duration <= 0) return false;
    for (let t = startMinutes; t < startMinutes + duration; t += 15) {
      if (bookedSet.has(this.minutesToTimeString(t))) {
        return false;
      }
    }
    return true;
  }

  private getBreakIntervals(dateStr: string) {
    const date = new Date(dateStr);
    const day = date.getDay();
    return this.breaks
      .filter((b) => b.days.includes(day))
      .map((b) => ({
        start: this.timeStringToMinutes(b.start),
        end: this.timeStringToMinutes(b.end)
      }));
  }

  private overlapsBreak(dateStr: string, startMinutes: number, durationMinutes: number) {
    const endMinutes = startMinutes + durationMinutes;
    const breaks = this.getBreakIntervals(dateStr);
    return breaks.some((b) => startMinutes < b.end && endMinutes > b.start);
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

  getSelectedService() {
    return this.services.find(s => s.key === this.form.value.service);
  }

  get displayPrice() {
    const service = this.getSelectedService();
    return service ? service.price : 0;
  }

  get computedFinalPrice() {
    return this.finalPrice ?? this.displayPrice;
  }

  get depositAmount() {
    if (this.paymentOption !== 'online_deposit') return null;
    const base = this.computedFinalPrice;
    return Math.round(base * this.depositRate);
  }

  resetCoupon() {
    this.couponCode = '';
    this.couponMessage = '';
    this.couponError = '';
    this.discountAmount = 0;
    this.finalPrice = null;
  }

  applyCoupon() {
    const code = (this.couponCode || '').trim();
    if (!code) {
      this.couponError = 'Add meg a kuponkódot.';
      this.couponMessage = '';
      return;
    }
    const price = this.displayPrice;
    this.couponError = '';
    this.couponMessage = '';
    this.couponService.validate(code, price).subscribe({
      next: (data: any) => {
        this.discountAmount = Math.round(Number(data.discount) || 0);
        this.finalPrice = Math.max(0, Math.round(Number(data.finalPrice) || price));
        this.couponMessage = 'Kupon alkalmazva.';
        this.couponError = '';
      },
      error: (err: any) => {
        this.couponError = err.error?.error || 'Kupon nem alkalmazható.';
        this.couponMessage = '';
        this.discountAmount = 0;
        this.finalPrice = null;
      }
    });
  }

  generateWeek() {
    this.weekDays = [];

    const start = new Date(this.currentWeekStart);
    start.setHours(0, 0, 0, 0);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);

      const yyyy = d.getFullYear();
      const mm = (d.getMonth() + 1).toString().padStart(2, '0');
      const dd = d.getDate().toString().padStart(2, '0');

      const value = `${yyyy}-${mm}-${dd}`;

      const dayObj = {
        label: `${dd}.${mm}.`,
        value,
        isToday: this.isSameDate(d, new Date()),
        isFullyBooked: false
      };

      this.weekDays.push(dayObj);

      if (d < todayStart) {
        dayObj.isFullyBooked = true;
        continue;
      }

      const jsDay = d.getDay();
      if (jsDay === 0) {
        dayObj.isFullyBooked = true;
        continue;
      }

      if (!this.selectedStaff || !this.getSelectedService()) continue;

      const selectedService = this.getSelectedService();
      if (!selectedService) continue;

      const duration = selectedService.duration;
      const effectiveDuration = duration + this.bookingBufferMinutes;
      const interval = this.getOpeningInterval(value);
      if (!interval) {
        dayObj.isFullyBooked = true;
        continue;
      }

      const step = this.getSlotStep(duration);
      const latestStart = interval.end - effectiveDuration;

      const allTimes: string[] = [];
      for (let startMin = interval.start; startMin <= latestStart; startMin += step) {
        if (this.isStartInFuture(value, startMin) && !this.overlapsBreak(value, startMin, effectiveDuration)) {
          allTimes.push(this.minutesToTimeString(startMin));
        }
      }

      if (!this.selectedStaff?.id) continue;

    this.getBookedAppointments(value, this.selectedStaff.id)
        .subscribe((bookings: any[]) => {
          const bookedSet = new Set(bookings.map(b => b.time));
          const freeSlots = allTimes.filter((t) => {
            const startMin = this.timeStringToMinutes(t);
            return this.isRangeFree(startMin, effectiveDuration, bookedSet);
          });
          dayObj.isFullyBooked = freeSlots.length === 0;
        });
    }
  }

  isSameDate(a: Date, b: Date) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  nextWeek() {
    const newDate = new Date(this.currentWeekStart);
    newDate.setDate(newDate.getDate() + 7);
    this.currentWeekStart = newDate;
    this.generateWeek();
  }

  prevWeek() {
    const newDate = new Date(this.currentWeekStart);
    newDate.setDate(newDate.getDate() - 7);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (newDate < todayStart) {
      return;
    }
    this.currentWeekStart = newDate;
    this.generateWeek();
  }

  updateAvailableTimes() {
    this.availableTimes = [];

    const value = this.form.value;
    const selectedService = this.getSelectedService();

    if (!selectedService || !value.date || !this.selectedStaff) return;

    const duration = selectedService.duration;
    const effectiveDuration = duration + this.bookingBufferMinutes;
    const interval = this.getOpeningInterval(value.date);

    if (!interval) return;

    const step = this.getSlotStep(duration);
    const latestStart = interval.end - effectiveDuration;

    const allTimes: string[] = [];
    for (let start = interval.start; start <= latestStart; start += step) {
      if (this.isStartInFuture(value.date, start) && !this.overlapsBreak(value.date, start, effectiveDuration)) {
        allTimes.push(this.minutesToTimeString(start));
      }
    }

    if (!this.selectedStaff?.id) return;

    this.getBookedAppointments(value.date, this.selectedStaff.id)
      .subscribe((bookings: any[]) => {
        const bookedSet = new Set(bookings.map(b => b.time));
        this.availableTimes = allTimes.filter((t) => {
          const startMin = this.timeStringToMinutes(t);
          return this.isRangeFree(startMin, effectiveDuration, bookedSet);
        });

        if (this.availableTimes.length === 0) {
          this.form.get('time')?.setValue('');
        }
      });

    this.form.get('time')?.setValue('');
  }

  onSubmit() {
    if (this.submitting) return;

    if (!this.isLoggedIn && this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'Kérlek, tölts ki minden mezőt helyesen!';
      this.success = '';
      return;
    }

    const value = this.form.getRawValue();
    const selectedService = this.getSelectedService();

    if (!selectedService || !value.date || !value.time || !this.selectedStaff) {
      this.error = 'Válassz szolgáltatást, szakembert, dátumot és időpontot.';
      this.success = '';
      return;
    }
    if (this.isPastDateTime(value.date, value.time)) {
      this.error = 'Múltbeli időpontra nem lehet foglalni.';
      this.success = '';
      return;
    }

    const user = this.authService.currentUserValue || this.authService.getStoredUser();
    const resolvedName = (this.isLoggedIn ? user?.name : value.name) || '';
    const resolvedEmail = (this.isLoggedIn ? user?.email : value.email) || '';
    const resolvedPhone = (this.isLoggedIn ? user?.phone : value.phone) || '';

    if (!resolvedName || !resolvedEmail || !resolvedPhone) {
      this.error = this.isLoggedIn
        ? 'A foglaláshoz szükséges név, email vagy telefonszám hiányzik. Töltsd ki az Adataim oldalon, majd próbáld újra.'
        : 'Kérlek, tölts ki minden mezőt helyesen!';
      AuroraToast.fire({ icon: 'error', title: this.error });
      this.success = '';
      return;
    }

    const payload = {
      name: resolvedName,
      email: resolvedEmail,
      phone: resolvedPhone,
      serviceKey: selectedService.key,
      serviceLabel: selectedService.label,
      durationMinutes: selectedService.duration,
      price: selectedService.price,
      date: value.date,
      time: value.time,
      staffId: this.selectedStaff?.id,
      staffName: this.selectedStaff?.name,
      couponCode: this.couponCode || null,
      paymentMethod: this.paymentOption,
      depositAmount: this.depositAmount
    };

    this.submitting = true;
    this.appointmentService.createAppointment(payload).subscribe({
      next: (created: any) => {
        const appointmentId = created?.id;
        const paymentToken = created?.paymentToken;
        if (this.paymentOption !== 'onsite' && appointmentId) {
          this.paymentService.startBarion(appointmentId, paymentToken).subscribe({
            next: (resp: any) => {
              if (resp?.redirectUrl) {
                window.location.href = resp.redirectUrl;
                return;
              }
              this.error = 'Fizetési átirányítás nem sikerült.';
              this.success = '';
              this.submitting = false;
            },
            error: (err: any) => {
              this.error = err.error?.error || 'Fizetés indítása sikertelen.';
              AuroraToast.fire({ icon: 'error', title: this.error });
              this.success = '';
              this.submitting = false;
            }
          });
          return;
        }

        this.success = 'Sikeres időpontfoglalás!';
        AuroraToast.fire({ icon: 'success', title: 'Sikeres időpontfoglalás!' });
        this.error = '';
        this.form.reset();
        this.updateGuestValidators();
        this.applyLoggedInUserData();
        this.availableTimes = [];
        this.selectedCategory = null;
        this.selectedStaff = null;
        this.selectedStaffId = null;
        this.resetCoupon();
        this.submitting = false;
      },
      error: (err: any) => {
        this.error = err.error?.error || 'Hiba történt a foglalás során.';
        AuroraToast.fire({ icon: 'error', title: this.error });
        this.success = '';
        this.submitting = false;
      }
    });
  }

  getBookedAppointments(date: string, staffId: string | number) {
    return this.appointmentService.getAppointments(date, String(staffId));
  }}
