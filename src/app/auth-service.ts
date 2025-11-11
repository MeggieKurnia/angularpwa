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
    return new Promise(async(res,rej)=>{
      const logout = await fetch(`${window.location.origin}/logout`, {
        credentials: 'include'
      });
      const j = await logout.json();
      if(j.status){
        localStorage.removeItem("user");
        res(true);
      }else{
        rej(false);
      }

    });

  }
}
