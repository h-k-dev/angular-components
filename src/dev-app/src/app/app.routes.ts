// Globals
import { Type } from '@angular/core';
import { Route, Routes } from '@angular/router';

// App
import { ComponentDocs } from './docs/docs';

/** A component's page: its three tabs as child routes, each loaded when first opened. */
function component(
  path: string,
  name: string,
  load: {
    docs: () => Promise<ComponentDocs>;
    overview: () => Promise<Type<unknown>>;
  },
): Route {
  const docs = { docs: load.docs };
  return {
    path,
    title: name,
    data: { name },
    loadComponent: async () => (await import('./docs/component-page')).ComponentPage,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', loadComponent: load.overview },
      {
        path: 'api',
        data: { name },
        resolve: docs,
        loadComponent: async () => (await import('./docs/docs-api')).DocsApi,
      },
      {
        path: 'styling',
        data: { name },
        resolve: docs,
        loadComponent: async () => (await import('./docs/docs-styling')).DocsStyling,
      },
    ],
  };
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'button' },
  component('button', 'Button', {
    docs: async () => (await import('./button/button.docs')).BUTTON_DOCS,
    overview: async () => (await import('./button/button-demo')).ButtonDemo,
  }),
  component('form-field', 'Form field', {
    docs: async () => (await import('./form-field/form-field.docs')).FORM_FIELD_DOCS,
    overview: async () => (await import('./form-field/form-field-demo')).FormFieldDemo,
  }),
  component('select', 'Select', {
    docs: async () => (await import('./select/select.docs')).SELECT_DOCS,
    overview: async () => (await import('./select/select-demo')).SelectDemo,
  }),
  {
    path: 'theming',
    title: 'Theming',
    loadComponent: async () => (await import('./theming/theming')).Theming,
  },
  { path: '**', redirectTo: 'button' },
];
