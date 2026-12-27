import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

export const signedInOnly: CanActivateFn = () =>
  inject(AuthService).user() ? true : inject(Router).createUrlTree(['/login']);

export const signedOutOnly: CanActivateFn = () =>
  inject(AuthService).user() ? inject(Router).createUrlTree(['/account']) : true;
