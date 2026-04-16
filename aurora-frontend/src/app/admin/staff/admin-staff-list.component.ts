import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Staff, StaffService } from './staff.service';
import { AuroraSwal, AuroraToast } from '../../shared/alerts';

@Component({
  standalone: true,
  selector: 'app-admin-staff-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-staff-list.component.html',
  styleUrls: ['./admin-staff-list.component.css']
})
export class AdminStaffListComponent implements OnInit {
  staffList: Staff[] = [];
  filteredStaff: Staff[] = [];
  uniqueRoles: string[] = [];

  loading = true;
  error = '';
  success = '';

  searchText = '';
  filterRole = '';

  editMode: 'create' | 'edit' | null = null;
  selectedStaff: Staff | null = null;

  formName = '';
  formRole = '';
  formServicesText = '';
  formImage = '';
  formActive = true;
  formUserEmail = '';
  formUserRole = 'staff';

  constructor(private staffService: StaffService) {}

  ngOnInit() {
    this.loadStaff();
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  private normalizeRole(role: unknown): string {
    if (typeof role !== 'string') return '';
    return role
      .trim()
      .replace(/fodr\uFFFDsz/gi, 'fodr\u00e1sz')
      .replace(/fodr\u00c3\u00a1sz/gi, 'fodr\u00e1sz')
      .replace(/fodr\u0102\u02c7sz/gi, 'fodr\u00e1sz');
  }

  loadStaff() {
    this.loading = true;
    this.error = '';

    this.staffService.getAll().subscribe({
      next: staff => {
        this.staffList = staff.map((s) => ({ ...s, role: this.normalizeRole(s.role) }));
        this.uniqueRoles = [...new Set(this.staffList.map(s => s.role).filter(Boolean))];
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a szakembereket.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    const search = this.searchText.toLowerCase();

    this.filteredStaff = this.staffList.filter(s => {
      const role = this.normalizeRole(s.role);
      const matchesSearch =
        s.name.toLowerCase().includes(search) ||
        role.toLowerCase().includes(search);

      const matchesRole =
        !this.filterRole || role === this.filterRole;

      return matchesSearch && matchesRole;
    });
  }

  startCreate() {
    this.editMode = 'create';
    this.selectedStaff = null;
    this.formName = '';
    this.formRole = '';
    this.formServicesText = '';
    this.formImage = '';
    this.formActive = true;
    this.formUserEmail = '';
    this.formUserRole = 'staff';
  }

  startEdit(staff: Staff) {
    this.editMode = 'edit';
    this.selectedStaff = staff;
    this.formName = staff.name;
    this.formRole = this.normalizeRole(staff.role);
    this.formServicesText = (staff.services || []).join(', ');
    this.formImage = staff.image || '';
    this.formActive = staff.active;
    this.formUserEmail = staff.user?.email || staff.userEmail || '';
    this.formUserRole = staff.user?.role || 'staff';
  }

  cancelEdit() {
    this.editMode = null;
    this.selectedStaff = null;
  }

  save() {
    this.error = '';
    this.success = '';

    if (!this.formName.trim() || !this.formRole.trim()) {
      this.error = 'Név és szerep kötelező.';
      return;
    }

    const services = this.formServicesText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const payload: Staff = {
      name: this.formName.trim(),
      role: this.normalizeRole(this.formRole),
      services,
      image: this.formImage.trim(),
      userEmail: this.formUserEmail.trim(),
      userRole: this.formUserRole,
      active: this.formActive
    };

    if (this.editMode === 'create') {
      this.staffService.create(payload).subscribe({
        next: () => {
          this.loadStaff();
          this.success = 'Szakember létrehozva!';
          this.editMode = null;
          setTimeout(() => (this.success = ''), 2000);
        },
        error: (err) => {
          this.error = err.error?.error || 'Nem sikerült létrehozni a szakembert.';
        }
      });
    }

    if (this.editMode === 'edit' && this.selectedStaff?.id) {
      this.staffService.update(this.selectedStaff.id, payload).subscribe({
        next: () => {
          this.loadStaff();
          this.success = 'Szakember frissítve!';
          this.editMode = null;
          setTimeout(() => (this.success = ''), 2000);
        },
        error: (err) => {
          this.error = err.error?.error || 'Nem sikerült frissíteni a szakembert.';
        }
      });
    }
  }

  delete(staff: Staff) {
    const staffId = staff.id;
    if (!staffId) return;

    AuroraSwal.fire({
      title: 'Biztosan törlöd?',
      text: `${staff.name} adatai végleg törlődnek.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Igen, törlöm',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.staffService.delete(staffId).subscribe({
        next: () => {
          this.staffList = this.staffList.filter(s => s.id !== staffId);
          this.uniqueRoles = [...new Set(this.staffList.map(s => s.role))];
          this.applyFilters();
          AuroraToast.fire({ icon: 'success', title: 'A szakember törölve lett.' });
        },
        error: () => {
          this.error = 'Nem sikerült törölni a szakembert.';
        }
      });
    });
  }
}
