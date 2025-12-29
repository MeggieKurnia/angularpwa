import { Injectable,inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private http = inject(HttpClient);

  async onPostFcm(fcm:string){
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
      return await firstValueFrom(this.http.post("/api/postfcm",{fcm_token:fcm},httpOptions));
    }catch(er){
      return {status:false};
    }
  }

  async onDeleteTokenFcm(){
    return await firstValueFrom(this.http.get("/api/delete-fcm"));
  }
}
