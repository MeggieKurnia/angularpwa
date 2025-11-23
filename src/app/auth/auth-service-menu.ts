import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceMenu {
  private http = inject(HttpClient);

  async onCekMenu(params: any){
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
      const url = 'menux';
      return await firstValueFrom(this.http.post(url,{params:params},httpOptions));
    }catch(er){
      return {status:false};
    }
  }
}
