
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService, ContactMessage } from '../../services/message.service';
import { AuroraSwal, AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css'
})
export class MessagesComponent implements OnInit {
  messages: ContactMessage[] = [];
  loading = false;
  error = '';
  filter: 'all' | 'new' | 'read' = 'all';

  constructor(private messageService: MessageService) {}

  ngOnInit() {
    this.loadMessages();
  }

  loadMessages() {
    this.loading = true;
    this.error = '';
    this.messageService.getMessages().subscribe({
      next: (data) => {
        this.messages = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Üzenetek betöltése sikertelen.';
        this.loading = false;
      }
    });
  }

  markRead(message: ContactMessage) {
    if (message.status === 'read') return;
    this.messageService.updateStatus(message.id, 'read').subscribe({
      next: (updated) => {
        message.status = updated.status;
      }
    });
  }

  deleteMessage(message: ContactMessage) {
    AuroraSwal.fire({
      title: 'Biztosan törlöd?',
      text: 'Az üzenet végleg törlődik.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Igen, törlöm',
      cancelButtonText: 'Mégse'
    }).then(result => {
      if (!result.isConfirmed) return;
      this.messageService.deleteMessage(message.id).subscribe({
        next: () => {
          this.messages = this.messages.filter(m => m.id !== message.id);
          AuroraToast.fire({ icon: 'success', title: 'Az üzenet törölve lett.' });
        }
      });
    });
  }

  get filteredMessages() {
    if (this.filter === 'all') return this.messages;
    return this.messages.filter(m => m.status === this.filter);
  }

  formatDate(value: string) {
    const date = new Date(value);
    return isNaN(date.getTime()) ? value : date.toLocaleString('hu-HU');
  }
}

