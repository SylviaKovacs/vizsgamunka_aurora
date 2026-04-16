
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  private apiUrl = `${environment.apiUrl}/coupons`;

  constructor(private http: HttpClient) {}

  validate(code: string, price: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/validate`, {
      params: { code, price: String(price) }
    });
  }
}