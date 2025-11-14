import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';



@Injectable({
  providedIn: 'root'
})
export class Servicelogin {
  http = inject(HttpClient)

  async onLogin(uname: string, password: string) {
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          })
        };
      return await firstValueFrom(this.http.post("/api/login",{client:uname,secret:password},httpOptions));
    }catch(er){
      return {status:false};
    }
  }
  
}
