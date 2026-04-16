
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { parseServices } from '../../shared/utils/parse-services';
import { AuthService } from '../../auth/auth.service';

export interface Staff {
  id?: number;
  name: string;
  role: string;
  services: string[];
  image?: string;
  userId?: number | null;
  userEmail?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  active: boolean;
  userRole?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StaffService {
  private apiUrl = `${environment.apiUrl}/staff`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  getAll(): Observable<Staff[]> {
    const headers = this.getAuthHeaders();
    const url = headers ? `${this.apiUrl}?t=${Date.now()}` : `${this.apiUrl}/public?t=${Date.now()}`;
    return this.http.get<Staff[] | { value: Staff[] }>(url, headers ? { headers } : undefined).pipe(
      map((raw) => {
        const list = Array.isArray(raw) ? raw : (raw?.value ?? []);
        return list.map((staff) => ({
          ...staff,
          services: parseServices(staff.services)
        }));
      })
    );
  }

  create(staff: Staff): Observable<Staff> {
    const headers = this.getAuthHeaders();
    return this.http.post<Staff>(this.apiUrl, staff, headers ? { headers } : undefined);
  }

  update(id: number, staff: Partial<Staff>): Observable<Staff> {
    const headers = this.getAuthHeaders();
    return this.http.put<Staff>(`${this.apiUrl}/${id}`, staff, headers ? { headers } : undefined);
  }

  delete(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/${id}`, headers ? { headers } : undefined);
  }
}
