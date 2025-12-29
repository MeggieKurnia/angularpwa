import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from './auth-service';
import { isPlatformBrowser} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { ServiceMessaging } from '@app/service-messaging';


export const authGuard: CanActivateFn = async (route, state) => {
  const platformId = inject(PLATFORM_ID);
  const servicemessaging = inject(ServiceMessaging);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }
  if(isPlatformBrowser(platformId)){
    const service = inject(AuthService);
    const router = inject(Router);
    const cek = await service.onCeklogin();
    const res = await cek.json();
    if(res.status){
      if(state.url == "/login" || state.url == "/"){
        return router.parseUrl('/welcome');
      }
    }else{
      if(state.url !== "/login"){
        servicemessaging.deleteFcmToken();
        return router.parseUrl('/login');
      }
    }
    return true;
  }
  return true;
};
