
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}/reports`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  getRevenueReport(month?: string) {
    const headers = this.getAuthHeaders();
    const options: { headers?: HttpHeaders; params?: { month: string } } = {};
    if (headers) options.headers = headers;
    if (month) options.params = { month };
    return this.http.get<any>(`${this.apiUrl}/revenue`, options);
  }
}
