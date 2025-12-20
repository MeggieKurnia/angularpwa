import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule} from '@angular/common';
import {  RouterModule, Router} from '@angular/router';
import {ProfileService} from './profile-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
@Component({
  selector: 'app-profile',
  imports: [CommonModule,RouterModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {

  srv = inject(ProfileService);
  isloading = signal(true);
  route = inject(Router);
  srvmenu = inject(AuthServiceMenu);
  totalPending = signal(0);
  data:any = {};
  ngOnInit(){
    this.srv.onGetDataUser().then((v:any)=>{
      this.data.username = v.username;
      this.data.role = v.role_name;
      this.isloading.set(false);
    });
    setTimeout(()=>{
      this.srvmenu.onGetTransPending();
      this.srvmenu.getTransPending$().subscribe((val:any)=>{
        if(val){
          if(val.data.length > 0){
            const f = val.data.filter((k:any) =>  k.status == 'pending').length;
            this.totalPending.set(f);
          }
        }
      });
     },1000);
  }


  goTo(val:string){
    console.log(`dynamic/order-list/list/${val}`);
    this.route.navigate([`dynamic/order-list/list/${val}`]);
  }
}
