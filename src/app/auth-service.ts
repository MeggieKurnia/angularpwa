import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { environment } from '../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  http = inject(HttpClient);

  async onCeklogin(){
    return await fetch(`${window.location.origin}/me`, {
      credentials: 'include'
    });
    //return this.http.get("/me",{ withCredentials: true });
  }
}
