import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule} from '@angular/common';
import {ProfileService} from './profile-service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {

  srv = inject(ProfileService);
  isloading = signal(true);
  data:any = {};
  ngOnInit(){
    this.srv.onGetDataUser().then((v:any)=>{
      this.data.username = v.username;
      this.data.role = v.role_name;
      console.log(v);
      this.isloading.set(false);
    });
  }

}
