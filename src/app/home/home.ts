import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal } from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { Helper } from '@app/helper';
import { ServiceMessaging } from '@app/service-messaging';
import {HomeService} from './home-service';
import { getMessaging, onMessage} from 'firebase/messaging';
import { OverlayService } from '../overlay/overlay-service';

declare var $: any;
@Component({
  selector: 'app-home',
  imports: [RouterOutlet,RouterModule,Sidebar, CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class Home implements OnInit,AfterViewInit{
   private platformId = inject(PLATFORM_ID);
   private router = inject(Router);
   user?: Record<string,any>;
   helper = inject(Helper);
   messaging = inject(ServiceMessaging);
   srvlogin = inject(AuthService)
   srvmenu = inject(AuthServiceMenu);
   homeservice = inject(HomeService)
   loading = signal(true);
   overlay = inject(OverlayService);
   message: any;
   deferredPrompt: any;
  ngOnInit(){
    if(typeof window !== 'undefined'){
      this.srvmenu.menus$.subscribe(async(menu:any)=>{
        if(menu.length == 0){
          const backend = await this.srvmenu.loadFromBackend();
          this.srvmenu.setMenu(backend);
          if(backend){
            this.user = backend;
          }else{
            const local = localStorage.getItem("user");
            if(local){
              const menuLocal = JSON.parse(local);
              this.user = menuLocal;
            }else{
              this.srvlogin.onLogout().then((v:any)=>{
                this.router.navigate(['login']);
              });
            }
          }
        }else{
          this.user = menu;
        }
        this.loading.set(false);
      });
    }
  }

  ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
      if (!('Notification' in window)) {
        console.warn('Browser tidak support notification');
        return;
      }
      Notification.requestPermission().then(permission => {
        if(permission === 'granted'){
          this.initFirebase();
        }else{
          alert("Please Enable Permission Notification");
          this.listenNotificationPermission();
        }
      });
    }
  }

  initFirebase(){
    this.messaging.requestPermission().then((v:any)=>{
      console.log(v);
      const channel = new BroadcastChannel('fcm-channel');

      let isLeader = true;
      channel.postMessage({ type: 'who-is-leader' });

      channel.onmessage = event => {
        if (event.data.type === 'leader-exists') {
          isLeader = false;
        }

        if (event.data.type === 'who-is-leader' && isLeader) {
          channel.postMessage({ type: 'leader-exists' });
        }
      };
      this.homeservice.onPostFcm(v);
      navigator.serviceWorker.addEventListener('message', event => {
        console.log('onMessage',event);
        const data = event.data;
        let num = data?.data?.order_number;
        if(!num){
          num = data?.data?.notification?.data?.order_number;
        }
        if(data.messageType == "notification-clicked"){ //handle background
          console.log('BG', data);
          this.router.navigate([`order-detail/${num}`]);
        }else if(data.type == 'NAVIGATE'){
          this.router.navigate([data.url]);
        }else{
          if(event.data.notification?.title){
            const notif = new Notification(
              event.data.notification?.title + ' FG',
              {
                body: event.data.notification?.body + ' FG',
                icon: '/icons/icon-72x72.png',
                data: { order_number: num }
              }
            );
            notif.onclick = (e) => {
              e.preventDefault();
              window.focus(); // 🔥 ini yg kamu mau
              this.router.navigate([`order-detail/${num}`]);
              notif.close();
            };
          }
        }
      });
    }).catch(er=>console.log('err get token fcm'));
  }

  async listenNotificationPermission() {
    if (!('permissions' in navigator)) return;

    const status = await navigator.permissions.query({
      name: 'notifications' as PermissionName
    });

    console.log('Initial permission:', status.state);

    status.onchange = () => {
      console.log('Permission changed:', status.state);

      if (status.state === 'granted') {
        // permission baru di-allow
        console.log("granted");
        this.initFirebase();
      }

      if (status.state === 'denied') {
        console.log("denied");
      }
    };
  }

  onLogout(){
    this.overlay.show();
    this.srvlogin.onLogout().then(async (res: any)=>{
      const user = localStorage.getItem("user")!;
      if(user){
        localStorage.removeItem("user");
      }
      this.messaging.deleteFcmToken();
      this.overlay.hide();
      this.router.navigate(['/login']);
    });
  }

}
