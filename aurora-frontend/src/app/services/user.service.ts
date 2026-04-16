
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  getUsers() {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(this.apiUrl, headers ? { headers } : undefined);
  }

  updateUser(id: number, payload: {
    role?: string;
    active?: boolean;
    name?: string;
    email?: string;
    phone?: string;
    addressZip?: string;
    addressCity?: string;
    addressStreet?: string;
    addressHouseNumber?: string;
    newsletter?: boolean;
    blacklisted?: boolean;
    blacklistReason?: string | null;
  }) {
    const headers = this.getAuthHeaders();
    return this.http.put<any>(`${this.apiUrl}/${id}`, payload, headers ? { headers } : undefined);
  }

  deleteUser(id: number) {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/${id}`, headers ? { headers } : undefined);
  }

  getUserAppointments(id: number) {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(`${this.apiUrl}/${id}/appointments`, headers ? { headers } : undefined);
  }
}
