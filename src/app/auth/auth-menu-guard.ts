import { CanActivateFn } from '@angular/router';
import { isPlatformBrowser, Location} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { AuthServiceMenu } from './auth-service-menu';

export const authMenuGuard: CanActivateFn = async(route, state) => {
  console.log("dsada");
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId) || state['url'] == '/welcome') {
    return true;
  }
  if(isPlatformBrowser(platformId)){
    const service = inject(AuthServiceMenu);
    const loc = inject(Location);
    const cek: any = await service.onCekMenu(state['url'], 'menu');
    if(!cek['status']){
        loc.back();
        return false;
    }
    return true;
  }
  return true;
};
