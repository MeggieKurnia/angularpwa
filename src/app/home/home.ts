import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal} from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { Helper } from '@app/helper';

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
      // $(document).ready(()=>{
      //   setTimeout(()=>{
          
      //   },100)
      // });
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
