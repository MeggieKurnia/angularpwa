import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from './auth-service';
import { inject } from '@angular/core';
import { map,tap } from 'rxjs/operators';


export const loginGuard: CanActivateFn = async (route, state) => {
  const service = inject(AuthService);
  const router = inject(Router);
  const cek = await service.onCeklogin();
  const res = await cek.json();
  if(res.status){
      router.navigate(['welcome']);
      return false;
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
