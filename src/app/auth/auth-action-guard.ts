import { CanActivateFn } from '@angular/router';

export const authActionGuard: CanActivateFn = (route, state) => {
  return true;
};
