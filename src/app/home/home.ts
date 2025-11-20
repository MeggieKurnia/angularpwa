import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal} from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';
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
   loading = signal(true);

  ngOnInit(){
    if(typeof window !== 'undefined'){
      const local = localStorage.getItem("user");
      if(local){
        this.user = JSON.parse(local);
      }
    }
  }

  ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
      $(document).ready(()=>{
        setTimeout(()=>{
          this.loading.set(false);
        },100)
      });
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
