import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from './auth-service';
import { isPlatformBrowser} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { map,tap } from 'rxjs/operators';


export const loginGuard: CanActivateFn = async (route, state) => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }
  if (isPlatformBrowser(platformId)) {
    const service = inject(AuthService);
    const router = inject(Router);

    const cek = await service.onCeklogin();
    const res = await cek.json();
    if(res.status){
        return router.parseUrl('/welcome');
        return false;
    }
    return true;
  }
  return true;
    // return service.onCeklogin().pipe(
    //   map(res=>{
    //     console.log("return api/me",res);
    //     if((res as any)['status'] == true) return true;
    //     router.navigate(['/login']);
    //     return false;
    //   })
    // );
  
};
