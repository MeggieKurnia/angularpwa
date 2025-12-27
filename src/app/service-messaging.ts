import { Injectable, inject } from '@angular/core';
import { getMessaging,Messaging, getToken, deleteToken } from '@angular/fire/messaging';
import {environment} from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class ServiceMessaging {
  msg = inject(Messaging);

  constructor() {}

  requestPermission() {
    //const swReg = await navigator.serviceWorker.ready;
    return getToken(this.msg, {
      vapidKey: environment.firebase.vapidKey
      //serviceWorkerRegistration:swReg
    });
    // .then((v)=>{
    //   if(v) console.log("TOKEN FCM:", v);
    // }).catch((e)=>console.log(e));
  }

  async deleteFcmToken(){
    const messaging = getMessaging();
    await deleteToken(messaging);
  }

}
