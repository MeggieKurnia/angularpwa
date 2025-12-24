import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal } from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { Helper } from '@app/helper';
import { ServiceMessaging } from '@app/service-messaging';
import {HomeService} from './home-service';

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
      setTimeout(()=>{
         if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', (event) => {  
              const notif = event.data?.data?.data;
              const msgType = event.data?.messageType;
              if(notif){
                const j = JSON.parse(notif);
                if(j?.order_number){
                  if(msgType == "notification-clicked"){
                    this.router.navigate([`order-detail/${j?.order_number}`]);
                  }else{
                    if (Notification.permission === 'granted') {
                      const notiflocal = new Notification(event.data.notification?.title || 'Notifikasi', {
                        body: event.data.notification?.body,
                        icon: '/assets/icons/icon-72x72.png',
                        data: event.data,
                      });

                      notiflocal.onclick = () => {
                        console.log('Foreground notification clicked', notiflocal.data);

                        const order = notiflocal.data?.data?.data;
                        if (order) {
                          const jx = JSON.parse(order);
                          if(jx?.order_number){
                            this.router.navigate([`/order-detail/${jx?.order_number}`]);
                          }
                        }
                        window.focus();
                        notiflocal.close();
                      };
                    }
                  }
                }
              }
            });
        } else {
          console.warn('No service worker controlling the page yet.');
        }
        this.messaging.requestPermission().then((token:any)=>{
          if(token){
            console.log("TOKEN : "+token);
            this.homeservice.onPostFcm(token);
          }
        });
        //Page Sedang Aktif
        
      })
    }
  }

  onLogout(){
    this.srvlogin.onLogout().then(async (res: any)=>{
      const user = localStorage.getItem("user")!;
      if(user){
        localStorage.removeItem("user");
      }
      this.router.navigate(['/login']);
    });
  }

}
