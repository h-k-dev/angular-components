import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'button' },
  {
    path: 'button',
    title: 'Button',
    loadComponent: async () => (await import('./button/button-demo')).ButtonDemo,
  },
  {
    path: 'input-group',
    title: 'Input group',
    loadComponent: async () => (await import('./input-group/input-group-demo')).InputGroupDemo,
  },
  { path: '**', redirectTo: 'button' },
];
