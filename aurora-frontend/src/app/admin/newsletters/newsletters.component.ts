import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsletterService } from '../../shared/newsletter/newletter.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-newsletters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './newsletters.component.html',
  styleUrl: './newsletters.component.css'
})
export class NewslettersComponent implements OnInit {
  subscribers: any[] = [];
  campaigns: any[] = [];
  loading = true;
  error = '';
  success = '';
  sending = false;

  subject = '';
  content = '';
  sendMode: 'all' | 'selected' = 'all';
  selectedEmails: Record<string, boolean> = {};
  importEmails = '';

  constructor(private newsletterService: NewsletterService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.error = '';
    this.newsletterService.getSubscribers().subscribe({
      next: (subs) => {
        this.subscribers = subs || [];
        this.newsletterService.getCampaigns().subscribe({
          next: (campaigns) => {
            this.campaigns = campaigns || [];
            this.loading = false;
          },
          error: () => {
            this.error = 'Kampanyok betoltese sikertelen.';
            this.loading = false;
          }
        });
      },
      error: () => {
        this.error = 'Feliratkozok betoltese sikertelen.';
        this.loading = false;
      }
    });
  }

  toggleEmail(email: string) {
    this.selectedEmails[email] = !this.selectedEmails[email];
  }

  selectAll(flag: boolean) {
    this.subscribers.forEach(s => {
      this.selectedEmails[s.email] = flag;
    });
    if (flag) {
      this.sendMode = 'selected';
    }
  }

  applyImport() {
    this.error = '';
    this.success = '';
    const emails = this.importEmails
      .split(/[\s,;]+/)
      .map(e => e.trim())
      .filter(Boolean);

    if (emails.length === 0) {
      const selected = Object.keys(this.selectedEmails).filter(email => this.selectedEmails[email]);
      if (selected.length > 0) {
        this.sendMode = 'selected';
        this.importEmails = selected.join('; ');
        this.success = 'Kijelolt cimzettek beallitva.';
        return;
      }
      this.error = 'Nincs importalhato email.';
      return;
    }

    this.newsletterService.importSubscribers({ emails, emailsText: this.importEmails }).subscribe({
      next: (resp: any) => {
        this.success = `Importalas kesz. Uj: ${resp?.added ?? 0}, kihagyva: ${resp?.skipped ?? 0}.`;
        this.importEmails = '';
        this.loadData();
      },
      error: (err) => {
        this.error = err.error?.error || err.error?.message || 'Importalas sikertelen.';
      }
    });
  }

  send() {
    this.error = '';
    this.success = '';

    if (!this.subject || !this.content) {
      this.error = 'Tárgy és tartalom kötelező.';
      return;
    }

    const recipients = this.sendMode === 'all'
      ? []
      : Object.keys(this.selectedEmails).filter(email => this.selectedEmails[email]);

    this.sending = true;
    this.newsletterService.sendNewsletter({
      subject: this.subject,
      content: this.content,
      recipients,
      recipientsText: this.importEmails
    }).subscribe({
      next: (resp: any) => {
        this.sending = false;
        this.success = resp?.message || 'Hírlevél elküldve.';
        AuroraToast.fire({ icon: 'success', title: this.success });
        this.subject = '';
        this.content = '';
        this.importEmails = '';
        this.selectedEmails = {};
        this.sendMode = 'all';
        this.loadData();
      },
      error: (err) => {
        this.sending = false;
        this.error = err.error?.error || err.error?.message || 'Nem sikerült elküldeni a hírlevelet.';
        AuroraToast.fire({ icon: 'error', title: this.error });
      }
    });
  }
}
