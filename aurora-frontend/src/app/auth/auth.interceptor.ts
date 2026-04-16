
import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();
  if (!token) {
    return next(req).pipe(
      catchError((error) => handleAuthError(error, req, next, authService))
    );
  }

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq).pipe(
    catchError((error) => handleAuthError(error, req, next, authService))
  );
};

const handleAuthError = (
  error: unknown,
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService
): ReturnType<HttpHandlerFn> => {
  if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
    return throwError(() => error);
  }

  if (req.url?.includes('/auth/refresh')) {
    authService.logout(true);
    return throwError(() => error);
  }

  return authService.refreshTokens().pipe(
    switchMap(() => {
      const refreshedToken = authService.getToken();
      if (!refreshedToken) {
        authService.logout(true);
        return throwError(() => error);
      }
      const retryReq = req.clone({
        setHeaders: { Authorization: `Bearer ${refreshedToken}` }
      });
      return next(retryReq);
    }),
    catchError((refreshError) => {
      authService.logout(true);
      return throwError(() => refreshError);
    })
  );
};