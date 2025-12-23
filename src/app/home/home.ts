import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal } from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { Helper } from '@app/helper';
import { ServiceMessaging } from '@app/service-messaging';
import { onMessage } from '@angular/fire/messaging';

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
            //Event ketika click notif; ------------> Background/Minimize
            navigator.serviceWorker.addEventListener('message', (event) => {  
              console.log('Message from SW:', event.data);
              const notif = event.data?.data?.data;
              if(notif){
                const j = JSON.parse(notif);
                if(j?.order_number){
                  this.router.navigate([`order-detail/${j?.order_number}`]);  
                }
              }
            });
        } else {
          console.warn('No service worker controlling the page yet.');
        }
        this.messaging.requestPermission().then((token:any)=>{
          if(token){
            console.log("TOKEN : "+token);
            //Page Sedang Aktif
            onMessage(this.messaging.msg, (payload) => {
              console.log('Foreground message received:', payload);
              //alert(payload.notification?.title + ': ' + payload.notification?.body);
            });
          }
        });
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
