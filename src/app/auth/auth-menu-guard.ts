import { CanActivateFn } from '@angular/router';
import { isPlatformBrowser, Location} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { AuthServiceMenu } from './auth-service-menu';

export const authMenuGuard: CanActivateFn = async(route, state) => {
  return true;
};
