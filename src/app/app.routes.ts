import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./presentation/components/developer-profile-form/developer-profile-form.component').then(m => m.DeveloperProfileFormComponent)
  }
];
