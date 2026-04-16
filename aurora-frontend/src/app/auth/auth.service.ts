
﻿import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuroraToast } from '../shared/alerts';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl + '/auth';
  private logoutTimer: ReturnType<typeof setTimeout> | null = null;
  private currentUserSubject = new BehaviorSubject<any>(null);
  currentUser$ = this.currentUserSubject.asObservable();
  private storage: Storage = localStorage;
  constructor(private http: HttpClient) {
    this.restoreSession();
  }
  register(data: { name: string; email: string; password: string; confirmPassword: string }): Observable<any> {
    return this.http.post(this.apiUrl + '/register', data);
  }
  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(this.apiUrl + '/login', data).pipe(
      tap((response: any) => {
        this.setSession(response.token, response.refreshToken, response.user);
      })
    );
  }
  completeOAuth(token: string, refreshToken?: string): Observable<any> {
    this.setSession(token, refreshToken);
    const headers = new HttpHeaders({
      Authorization: 'Bearer ' + token
    });
    return this.http.get(environment.apiUrl + '/users/me', { headers }).pipe(
      tap((user: any) => {
        this.setSession(token, refreshToken, user);
      })
    );
  }
  refreshTokens(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken || this.isTokenExpired(refreshToken)) {
      return throwError(() => new Error('Missing or expired refresh token'));
    }
    return this.http.post(this.apiUrl + '/refresh', { refreshToken }).pipe(
      tap((response: any) => {
        this.setSession(response.token, response.refreshToken, response.user);
      }),
      catchError((err) => {
        this.logout(true);
        return throwError(() => err);
      })
    );
  }
  requestPasswordReset(email: string): Observable<any> {
    return this.http.post(this.apiUrl + '/forgot-password', { email });
  }
  resetPassword(token: string, password: string, confirmPassword: string): Observable<any> {
    return this.http.post(this.apiUrl + '/reset-password', { token, password, confirmPassword });
  }
  setRememberMe(remember: boolean) {
    this.setStorage(remember ? localStorage : sessionStorage);
  }
  getMe(): Observable<any> {
    const token = this.getToken();
    if (token) {
      const headers = new HttpHeaders({
        Authorization: 'Bearer ' + token
      });
      return this.http.get(environment.apiUrl + '/users/me', { headers });
    }
    return this.http.get(environment.apiUrl + '/users/me');
  }
  updateProfile(userId: number, data: {
    name?: string;
    phone?: string;
    addressZip?: string;
    addressCity?: string;
    addressStreet?: string;
    addressHouseNumber?: string;
    newsletter?: boolean;
  }): Observable<any> {
    const token = this.getToken();
    if (token) {
      const headers = new HttpHeaders({
        Authorization: 'Bearer ' + token
      });
      return this.http.put(environment.apiUrl + '/users/' + userId, data, { headers });
    }
    return this.http.put(environment.apiUrl + '/users/' + userId, data);
  }
  setCurrentUser(user: any) {
    this.storage.setItem('user', JSON.stringify(user));
    this.clearOtherStorage('user');
    this.currentUserSubject.next(user);
  }
  logout(showToast = false, message = 'A munkamenet lejárt. Kérlek jelentkezz be újra.') {
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
      this.logoutTimer = null;
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('user');
    this.currentUserSubject.next(null);
    if (showToast) {
      AuroraToast.fire({ icon: 'warning', title: message });
    }
  }
  getToken(): string | null {
    const token = this.getStoredValue('token');
    if (!token || this.isTokenExpired(token)) {
      return null;
    }
    return token;
  }
  getRefreshToken(): string | null {
    return this.getStoredValue('refreshToken');
  }
  getAuthHeaders(): HttpHeaders | null {
    const token = this.getToken();
    if (!token) return null;
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
  getStoredUser<T = any>(): T | null {
    const savedUser = this.getStoredValue('user', false);
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser) as T;
    } catch {
      return null;
    }
  }
  get currentUserValue() {
    return this.currentUserSubject.value;
  }
  isAdmin(): boolean {
    return this.currentUserValue?.role === 'admin';
  }
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (token) return true;
    const refreshToken = this.getRefreshToken();
    return !!refreshToken && !this.isTokenExpired(refreshToken);
  }
  private restoreSession() {
    this.setStorage(this.findStorageWithAuth());
    const token = this.getStoredValue('token', false);
    if (!token || this.isTokenExpired(token)) {
      const refreshToken = this.getRefreshToken();
      if (refreshToken && !this.isTokenExpired(refreshToken)) {
        this.refreshTokens().subscribe({
          error: () => this.logout(true)
        });
        return;
      }
      this.logout();
      return;
    }
    const savedUser = this.getStoredUser();
    if (savedUser) this.currentUserSubject.next(savedUser);
    this.startAutoLogoutTimer(token);
  }
  private setSession(token: string, refreshToken?: string, user?: any) {
    this.storage.setItem('token', token);
    if (refreshToken) {
      this.storage.setItem('refreshToken', refreshToken);
    }
    this.clearOtherStorage('token');
    this.clearOtherStorage('refreshToken');
    if (user) {
      this.storage.setItem('user', JSON.stringify(user));
      this.clearOtherStorage('user');
      this.currentUserSubject.next(user);
    }
    this.startAutoLogoutTimer(token);
  }
  private startAutoLogoutTimer(token: string) {
    const expiresAt = this.getTokenExpiryMs(token);
    if (!expiresAt) {
      this.logout();
      return;
    }
    const timeoutMs = Math.max(expiresAt - Date.now() - 30000, 0);
    if (timeoutMs <= 0) {
      this.refreshTokens().subscribe({
        error: () => this.logout(true)
      });
      return;
    }
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
    }
    this.logoutTimer = setTimeout(() => {
      this.refreshTokens().subscribe({
        error: () => this.logout(true)
      });
    }, timeoutMs);
  }
  private getTokenExpiryMs(token: string): number | null {
    const payload = this.getTokenPayload(token);
    if (!payload || typeof payload.exp !== 'number') {
      return null;
    }
    return payload.exp * 1000;
  }
  private isTokenExpired(token: string): boolean {
    const expiresAt = this.getTokenExpiryMs(token);
    if (!expiresAt) return true;
    return Date.now() >= expiresAt;
  }
  private getTokenPayload(token: string): any | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const payload = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(parts[1].length / 4) * 4, '=');
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  private setStorage(storage: Storage) {
    this.storage = storage;
  }

  private findStorageWithAuth(): Storage {
    if (localStorage.getItem('token') || localStorage.getItem('refreshToken')) {
      return localStorage;
    }
    if (sessionStorage.getItem('token') || sessionStorage.getItem('refreshToken')) {
      return sessionStorage;
    }
    return localStorage;
  }

  private getStoredValue(key: string, updateStorage = true): string | null {
    const current = this.storage.getItem(key);
    if (current) return current;
    const other = this.storage === localStorage ? sessionStorage : localStorage;
    const fallback = other.getItem(key);
    if (fallback && updateStorage) {
      this.storage = other;
    }
    return fallback;
  }

  private clearOtherStorage(key: string) {
    const other = this.storage === localStorage ? sessionStorage : localStorage;
    other.removeItem(key);
  }
}
