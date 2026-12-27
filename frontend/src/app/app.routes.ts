import { Routes } from '@angular/router';

import { signedInOnly, signedOutOnly } from './auth/auth.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'register' },
  {
    path: 'register',
    title: 'Create an account',
    canActivate: [signedOutOnly],
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'login',
    title: 'Sign in',
    canActivate: [signedOutOnly],
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'account',
    title: 'Your account',
    canActivate: [signedInOnly],
    loadComponent: () => import('./account/account.component').then((m) => m.AccountComponent),
  },
  { path: '**', redirectTo: 'register' },
];
