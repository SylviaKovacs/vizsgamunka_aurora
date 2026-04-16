
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read';
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = `${environment.apiUrl}/messages`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  sendMessage(payload: { name: string; email: string; message: string }) {
    return this.http.post(this.apiUrl, payload);
  }

  getMessages() {
    const headers = this.getAuthHeaders();
    return this.http.get<ContactMessage[]>(this.apiUrl, headers ? { headers } : undefined);
  }

  updateStatus(id: number, status: 'new' | 'read') {
    const headers = this.getAuthHeaders();
    return this.http.patch<ContactMessage>(`${this.apiUrl}/${id}/status`, { status }, headers ? { headers } : undefined);
  }

  deleteMessage(id: number) {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/${id}`, headers ? { headers } : undefined);
  }
}
