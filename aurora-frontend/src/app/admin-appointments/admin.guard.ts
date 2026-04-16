
import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.currentUserValue; // pl. BehaviorSubject

  if (user && user.role === 'admin') {
    return true;
  }

  router.navigate(['/main/login'], { queryParams: { returnUrl: state.url } });
  return false;
};