import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  http = inject(HttpClient);

  async onCeklogin(){
    return await fetch("http://localhost:4200/me", {
      credentials: 'include'
    });
    //return this.http.get("/me",{ withCredentials: true });
  }
}
