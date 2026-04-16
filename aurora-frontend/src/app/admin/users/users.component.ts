
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuroraSwal, AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  loading = true;
  error = '';
  success = '';
  searchText = '';
  editingUserId: number | null = null;
  editModel: any = {};
  showArchived = false;
  showBlacklistedOnly = false;
  showFutureOnly = true;
  appointmentsByUserId: Record<number, any[]> = {};
  appointmentsLoading: Record<number, boolean> = {};

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.error = '';
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a felhasználókat.';
        this.loading = false;
      }
    });
  }

  get filteredUsers() {
    const search = this.searchText.toLowerCase();
    return this.users.filter(u => {
      if (u.role === 'staff') return false;
      if (this.showArchived && u.active !== false) return false;
      if (!this.showArchived && u.active === false) return false;
      if (this.showBlacklistedOnly && !u.blacklisted) return false;
      return (
        (u.name || '').toLowerCase().includes(search) ||
        (u.email || '').toLowerCase().includes(search) ||
        (u.phone || '').toLowerCase().includes(search) ||
        (u.role || '').toLowerCase().includes(search)
      );
    });
  }

  deleteUser(user: any) {
    if (!user?.id) return;
    AuroraSwal.fire({
      title: 'Archiválás',
      text: `Biztosan archiválod: ${user.name || user.email}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Igen, archiválom',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          user.active = false;
          AuroraToast.fire({ icon: 'success', title: 'A felhasználó archiválva lett.' });
        },
        error: () => {
          this.error = 'Nem sikerült törölni a felhasználót.';
        }
      });
    });
  }

  toggleActive(user: any) {
    if (!user?.id) return;
    const nextState = !user.active;
    const label = nextState ? 'Visszaállítás' : 'Archiválás';
    AuroraSwal.fire({
      title: label,
      text: `Biztosan ${label.toLowerCase()}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: label,
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.userService.updateUser(user.id, { active: nextState }).subscribe({
        next: (updated) => {
          user.active = updated.active;
          AuroraToast.fire({ icon: 'success', title: `Felhasználó ${nextState ? 'aktív' : 'archivált'}.` });
        },
        error: () => {
          this.error = 'Nem sikerült módosítani az állapotot.';
        }
      });
    });
  }

  toggleBlacklist(user: any) {
    if (!user?.id) return;
    const nextState = !user.blacklisted;
    if (nextState) {
      AuroraSwal.fire({
        title: 'Feketelistázás',
        input: 'text',
        inputLabel: 'Indok (pl. nem jelent meg)',
        inputPlaceholder: 'Rövid indok...',
        inputAttributes: {
          maxlength: '160'
        },
        showCancelButton: true,
        confirmButtonText: 'Feketelistázás',
        cancelButtonText: 'Mégse'
      }).then(result => {
        if (!result.isConfirmed) return;
        const reason = (result.value || '').trim();
        this.userService.updateUser(user.id, { blacklisted: true, blacklistReason: reason || null }).subscribe({
          next: (updated) => {
            user.blacklisted = updated.blacklisted;
            user.blacklistReason = updated.blacklistReason;
            user.blacklistedAt = updated.blacklistedAt;
            AuroraToast.fire({ icon: 'success', title: 'Feketelistára került.' });
          },
          error: () => {
            this.error = 'Nem sikerült frissíteni a feketelistát.';
          }
        });
      });
      return;
    }

    AuroraSwal.fire({
      title: 'Feketelista',
      text: 'Biztosan leveszed a feketelistáról?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Levesz',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.userService.updateUser(user.id, { blacklisted: false }).subscribe({
        next: (updated) => {
          user.blacklisted = updated.blacklisted;
          user.blacklistReason = updated.blacklistReason;
          user.blacklistedAt = updated.blacklistedAt;
          AuroraToast.fire({ icon: 'success', title: 'Levettük a feketelistáról.' });
        },
        error: () => {
          this.error = 'Nem sikerült frissíteni a feketelistát.';
        }
      });
    });
  }

  startEdit(user: any) {
    this.editingUserId = user.id;
    this.editModel = {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      addressZip: user.addressZip || '',
      addressCity: user.addressCity || '',
      addressStreet: user.addressStreet || '',
      addressHouseNumber: user.addressHouseNumber || '',
      newsletter: !!user.newsletter
    };
    this.loadAppointments(user);
  }

  cancelEdit() {
    this.editingUserId = null;
    this.editModel = {};
  }

  loadAppointments(user: any) {
    if (!user?.id) return;
    if (this.appointmentsLoading[user.id]) return;
    this.appointmentsLoading[user.id] = true;
    this.userService.getUserAppointments(user.id).subscribe({
      next: (items) => {
        this.appointmentsByUserId[user.id] = items || [];
        this.appointmentsLoading[user.id] = false;
      },
      error: () => {
        this.appointmentsByUserId[user.id] = [];
        this.appointmentsLoading[user.id] = false;
      }
    });
  }

  getVisibleAppointments(user: any) {
    const list = this.appointmentsByUserId[user?.id] || [];
    if (!this.showFutureOnly) return list;
    return list.filter(a => this.isFutureOrToday(a.date, a.time));
  }

  isFutureOrToday(dateStr: string, timeStr?: string) {
    if (!dateStr) return false;
    const time = timeStr || '00:00';
    const dt = new Date(`${dateStr}T${time}`);
    const now = new Date();
    return dt.getTime() >= now.setSeconds(0, 0);
  }

  getNextUpcomingId(user: any) {
    const list = this.appointmentsByUserId[user?.id] || [];
    const upcoming = list
      .filter(a => this.isFutureOrToday(a.date, a.time))
      .sort((a, b) => {
        const aDt = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
        const bDt = new Date(`${b.date}T${b.time || '00:00'}`).getTime();
        return aDt - bDt;
      });
    return upcoming[0]?.id ?? null;
  }

  statusClass(status: string) {
    const key = (status || '').toLowerCase();
    if (key === 'confirmed') return 'chip chip-ok';
    if (key === 'completed') return 'chip chip-muted';
    if (key === 'cancelled') return 'chip chip-danger';
    if (key === 'pending') return 'chip';
    return 'chip';
  }

  saveEdit(user: any) {
    if (!user?.id) return;
    this.userService.updateUser(user.id, this.editModel).subscribe({
      next: (updated) => {
        Object.assign(user, updated);
        this.cancelEdit();
        AuroraToast.fire({ icon: 'success', title: 'Felhasználó frissítve.' });
      },
      error: () => {
        this.error = 'Nem sikerült frissíteni a felhasználót.';
      }
    });
  }

  exportToCSV() {
    const rows = [
      ['Név','Email','Telefon','Szerep','Van foglalás','Foglalások (db)','Hírlevél','Feketelista','Regisztráció'],
      ...this.filteredUsers.map(u => [
        u.name,
        u.email,
        u.phone || '',
        u.role,
        u.hasAppointments ? 'Igen' : 'Nem',
        u.appointmentCount ?? 0,
        u.newsletter ? 'Igen' : 'Nem',
        u.blacklisted ? 'Igen' : 'Nem',
        u.createdAt || ''
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(';')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const today = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `felhasznalok_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
