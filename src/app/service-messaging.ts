import { Injectable, inject } from '@angular/core';
import { getMessaging,Messaging, getToken, deleteToken } from '@angular/fire/messaging';
import {environment} from '../environments/environment';
import {HomeService} from './home/home-service';

@Injectable({ providedIn: 'root' })
export class ServiceMessaging {
  msg = inject(Messaging);
  homeservice = inject(HomeService);
  constructor() {}

  requestPermission() {
    //const swReg = await navigator.serviceWorker.ready;
    return getToken(this.msg, {
      vapidKey: environment.firebase.vapidKey
      //serviceWorkerRegistration:swReg
    });
  }

  async deleteFcmToken(id?:any){
    if(id){
      this.homeservice.onDeleteTokenFcm();
    }
    const messaging = getMessaging();
    await deleteToken(messaging);
  }

}
