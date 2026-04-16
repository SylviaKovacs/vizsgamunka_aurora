
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NewsletterService {

  private apiUrl = `${environment.apiUrl}/newsletter`;
  private fallbackApiUrl = '/api/newsletter';
  private localFallbackApiUrl = 'http://localhost:5000/api/newsletter';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders | null {
    return this.authService.getAuthHeaders();
  }

  subscribe(email: string) {
    const payload = { email };
    return this.trySubscribeWithFallback(payload, this.getSubscribeUrls());
  }

  getSubscribers() {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(`${this.apiUrl}/subscribers`, headers ? { headers } : undefined);
  }

  importSubscribers(payload: { emails?: string[]; emailsText?: string }) {
    const headers = this.getAuthHeaders();
    return this.http.post(`${this.apiUrl}/subscribers/import`, payload, headers ? { headers } : undefined);
  }

  sendNewsletter(payload: { subject: string; content: string; recipients?: string[]; recipientsText?: string }) {
    const headers = this.getAuthHeaders();
    return this.http.post(`${this.apiUrl}/send`, payload, headers ? { headers } : undefined);
  }

  getCampaigns() {
    const headers = this.getAuthHeaders();
    return this.http.get<any[]>(`${this.apiUrl}/campaigns`, headers ? { headers } : undefined);
  }

  private shouldTryFallback(error: unknown): error is HttpErrorResponse {
    return error instanceof HttpErrorResponse && (error.status === 0 || error.status === 404);
  }

  private getSubscribeUrls(): string[] {
    const urls = [this.apiUrl, this.fallbackApiUrl];
    if (this.isLocalBrowser()) {
      urls.push(this.localFallbackApiUrl);
    }
    return Array.from(new Set(urls));
  }

  private trySubscribeWithFallback(
    payload: { email: string },
    urls: string[],
    index = 0,
    firstError?: unknown
  ): Observable<{ message?: string }> {
    return this.http.post<{ message?: string }>(urls[index], payload).pipe(
      catchError((error) => {
        const originalError = firstError ?? error;
        const hasNext = index + 1 < urls.length;
        if (!hasNext) {
          return throwError(() => originalError);
        }
        if (!this.shouldTryFallback(error)) {
          return throwError(() => error);
        }
        return this.trySubscribeWithFallback(payload, urls, index + 1, originalError);
      })
    );
  }

  private isLocalBrowser(): boolean {
    if (typeof window === 'undefined') return false;
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1';
  }
}
