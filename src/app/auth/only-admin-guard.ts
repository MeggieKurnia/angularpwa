import { CanActivateFn } from '@angular/router';
import { isPlatformBrowser, Location} from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { FormService } from '../home/pages/form/form-service';


export const onlyAdminGuard: CanActivateFn = async (route, state) => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }
  if(isPlatformBrowser(platformId)){
    const service = inject(FormService);
    const loc = inject(Location);
    const cek: any = await service.onGetFormUseMaster();
    if(!cek['status']){
        loc.back();
        return false;
    }
    return true;
  }
  return true;
};
