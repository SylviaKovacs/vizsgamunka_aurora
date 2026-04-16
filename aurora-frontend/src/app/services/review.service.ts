
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  getByAppointment(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/appointment/${id}`, headers ? { headers } : undefined);
  }

  create(payload: { appointmentId: number; rating: number; comment?: string; email?: string }): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post<any>(this.apiUrl, payload, headers ? { headers } : undefined);
  }

  listAdmin(): Observable<any[]> {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(this.apiUrl, headers ? { headers } : undefined);
  }

  listPublic(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/public`);
  }

  updateStatus(id: number, status: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put<any>(`${this.apiUrl}/${id}/status`, { status }, headers ? { headers } : undefined);
  }

  delete(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete<any>(`${this.apiUrl}/${id}`, headers ? { headers } : undefined);
  }
}
