
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

  private apiUrl = `${environment.apiUrl}/appointments`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  // ✅ Foglalás létrehozása
  createAppointment(data: any): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post(this.apiUrl, data, headers ? { headers } : undefined);
  }

  // ✅ Foglalások lekérése adott napra + szakemberre
  getAppointments(date: string, staffId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?date=${date}&staffId=${staffId}`);
  }

  // ✅ Összes foglalás adminnak
  getAllAppointments(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    service?: string;
    staff?: string;
    date?: string;
    all?: boolean;
  }): Observable<any> {
    const headers = this.getAuthHeaders();
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', String(params.page));
      if (params.limit) httpParams = httpParams.set('limit', String(params.limit));
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.service) httpParams = httpParams.set('service', params.service);
      if (params.staff) httpParams = httpParams.set('staff', params.staff);
      if (params.date) httpParams = httpParams.set('date', params.date);
      if (params.all) httpParams = httpParams.set('all', 'true');
    }
    const options: any = { params: httpParams };
    if (headers) options.headers = headers;
    return this.http.get<any>(`${this.apiUrl}/all`, options);
  }

  // ✅ Saját időpontok
  getMyAppointments(): Observable<any[]> {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(`${this.apiUrl}/mine`, headers ? { headers } : undefined);
  }

  // ✅ Szakember saját időpontjai
  getStaffAppointments(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/staff/mine`, headers ? { headers } : undefined);
  }

  // ✅ Saját időpont módosítása
  updateMyAppointment(id: number, payload: { date: string; time: string }): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/${id}/user`, payload, headers ? { headers } : undefined);
  }

  // ✅ Foglalás törlése adminból
  deleteAppointment(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/${id}`, headers ? { headers } : undefined);
  }

  // ✅ Státusz frissítése
  updateStatus(id: number, status: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.patch(`${this.apiUrl}/${id}/status`, { status }, headers ? { headers } : undefined);
  }

  // ✅ Admin időpont módosítása (dátum + idő)
  updateAppointmentAdmin(id: number, payload: { date: string; time: string; staffId?: number | null; depositAmount?: number | null; paidAmount?: number | null; paymentMethod?: string | null }): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/${id}`, payload, headers ? { headers } : undefined);
  }

  getMyBlockedSlots(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/blocks/mine`, headers ? { headers } : undefined);
  }

  createBlockedSlot(payload: { date: string; time: string; durationMinutes: number; note?: string; staffId?: number | null }): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.post<any>(`${this.apiUrl}/blocks`, payload, headers ? { headers } : undefined);
  }

  deleteBlockedSlot(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete<any>(`${this.apiUrl}/blocks/${id}`, headers ? { headers } : undefined);
  }
}
