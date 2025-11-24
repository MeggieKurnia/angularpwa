import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  
  private http = inject(HttpClient);

  async onGetService(){
    return await firstValueFrom(this.http.get("/api/master/service", {withCredentials:true}));
  }

  async onGetChange(id: any){
    console.log(id);
    return await firstValueFrom(this.http.get("/api/get/get-service-"+id,{withCredentials:true}));
  }
}
