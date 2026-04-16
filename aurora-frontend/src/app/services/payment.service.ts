
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  startBarion(appointmentId: number, paymentToken: string): Observable<any> {
    const headers = paymentToken ? new HttpHeaders({ 'X-Payment-Token': paymentToken }) : undefined;
    return this.http.post<any>(`${this.apiUrl}/barion/start`, { appointmentId, paymentToken }, headers ? { headers } : undefined);
  }

  getBarionStatus(appointmentId: number, paymentToken: string): Observable<any> {
    const headers = paymentToken ? new HttpHeaders({ 'X-Payment-Token': paymentToken }) : undefined;
    return this.http.get<any>(`${this.apiUrl}/barion/status/${appointmentId}`, headers ? { headers } : undefined);
  }
}
