import { Routes } from '@angular/router';

// Standalone komponensek importalasa
import { ServicesComponent } from './pages/services/services.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { TeamComponent } from './pages/team/team.component';
import { NotFoundComponent } from './shared/not-found/not-found.component';
import { adminGuard } from './admin-appointments/admin.guard';
import { staffGuard } from './staff/staff.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'main' },

  // ADMIN WORLD
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin-appointments/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: 'appointments',
        loadComponent: () =>
          import('./admin-appointments/admin-appointments.component')
            .then(m => m.AdminAppointmentsComponent)
      },
      {
        path: 'staff',
        loadComponent: () =>
          import('./admin/staff/admin-staff-list.component')
            .then(m => m.AdminStaffListComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./admin/users/users.component')
            .then(m => m.UsersComponent)
      },
      {
        path: 'newsletters',
        loadComponent: () =>
          import('./admin/newsletters/newsletters.component')
            .then(m => m.NewslettersComponent)
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('./admin/coupons/coupons.component')
            .then(m => m.CouponsComponent)
      },
      {
        path: 'reviews',
        loadComponent: () =>
          import('./admin/reviews/reviews.component')
            .then(m => m.ReviewsComponent)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./admin/reports/reports.component')
            .then(m => m.ReportsComponent)
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('./admin/messages/messages.component')
            .then(m => m.MessagesComponent)
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'appointments'
      }
    ]
  },

  // PUBLIC WORLD
  {
    path: 'main',
    loadComponent: () =>
      import('./layout/layout.component').then(m => m.LayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./pages/contact/contact.component').then(m => m.ContactComponent)
      },
      {
        path: 'appointment',
        loadComponent: () =>
          import('./pages/appointment/appointment.component').then(m => m.AppointmentComponent)
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./pages/search/search.component').then(m => m.SearchComponent)
      },
      {
        path: 'payment-result',
        loadComponent: () =>
          import('./pages/payment-result/payment-result.component')
            .then(m => m.PaymentResultComponent)
      },
      {
        path: 'fodraszat',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'fodraszat' }
      },
      {
        path: 'kozmetika',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'kozmetika' }
      },
      {
        path: 'mukorom',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'mukorom' }
      },
      {
        path: 'szempilla',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'szempilla' }
      },
      {
        path: 'sminktetovalas',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'sminktetovalas' }
      },
      {
        path: 'masszazs',
        loadComponent: () =>
          import('./pages/service-detail/service-detail.component')
            .then(m => m.ServiceDetailComponent),
        data: { serviceKey: 'masszazs' }
      },
      {
        path: 'account',
        loadComponent: () =>
          import('./pages/account/account.component').then(m => m.AccountComponent)
      },
      {
        path: 'my-appointments',
        loadComponent: () =>
          import('./pages/my-appointments/my-appointments.component')
            .then(m => m.MyAppointmentsComponent)
      },
      {
        path: 'services',
        component: ServicesComponent
      },
      {
        path: 'arak',
        loadComponent: () =>
          import('./pages/arak/arak.component').then(m => m.ArakComponent)
      },
      {
        path: 'galeria',
        loadComponent: () =>
          import('./pages/galeria/galeria.component').then(m => m.GaleriaComponent)
      },
      {
        path: 'login',
        component: LoginComponent
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./auth/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./auth/reset-password/reset-password.component')
            .then(m => m.ResetPasswordComponent)
      },
      {
        path: 'register',
        component: RegisterComponent
      },
      {
        path: 'oauth-callback',
        loadComponent: () =>
          import('./auth/oauth-callback/oauth-callback.component')
            .then(m => m.OauthCallbackComponent)
      },
      {
        path: 'team',
        component: TeamComponent
      },
      {
        path: 'aszf',
        loadComponent: () =>
          import('./pages/aszf/aszf.component').then(m => m.AszfComponent)
      },
      {
        path: 'adatkezeles',
        loadComponent: () =>
          import('./pages/adatkezeles/adatkezeles.component')
            .then(m => m.AdatkezelesComponent)
      },
      {
        path: 'szalonetikett',
        loadComponent: () =>
          import('./pages/szalonetikett/szalonetikett.component')
            .then(m => m.SzalonetikettComponent)
      }
    ]
  },

  // STAFF WORLD
  {
    path: 'staff',
    canActivate: [staffGuard],
    loadComponent: () =>
      import('./staff/staff-layout.component').then(m => m.StaffLayoutComponent),
    children: [
      {
        path: 'appointments',
        loadComponent: () =>
          import('./staff/staff-appointments.component')
            .then(m => m.StaffAppointmentsComponent)
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'appointments'
      }
    ]
  },

  // 404
  { path: '**', component: NotFoundComponent }
];
