import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'objects', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'objects',
    loadComponent: () => import('./main/main').then((m) => m.Main),
    canActivate: [authGuard],
  },
  {
    path: 'formulas',
    loadComponent: () => import('./formulas/formulas').then((m) => m.Formulas),
    canActivate: [authGuard],
  },
  {
    path: 'exercises',
    loadComponent: () => import('./exercises/exercises').then((m) => m.Exercises),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'objects' },
];
