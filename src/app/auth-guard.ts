import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from './auth-service';
import { isPlatformBrowser} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { map,tap } from 'rxjs/operators';


export const authGuard: CanActivateFn = async (route, state) => {
  console.log("AUTH GUARG");
  const platformId = inject(PLATFORM_ID);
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
        return false;
      }
    }else{
      if(state.url !== "/login"){
        return router.parseUrl('/login');
        return false;
      }
    }
    return true;
  }
  return true;
};
