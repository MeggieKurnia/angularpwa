import { Injectable, inject } from '@angular/core';
import { environment } from '../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  async onCeklogin(){
    return await fetch(`${window.location.origin}/me`, {
      credentials: 'include'
    });
    //return this.http.get("/me",{ withCredentials: true });
  }

  async onLogout(){
    return await fetch(`${window.location.origin}/logout`, {
      credentials: 'include'
    });
  }
}
