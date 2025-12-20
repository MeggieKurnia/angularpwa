import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  
  private http = inject(HttpClient);

  async onGetService(){
    return await firstValueFrom(this.http.get("/api/master/get-endpoint-service", {withCredentials:true}));
  }

  async onGetChange(id: any){
    return await firstValueFrom(this.http.get("/api/get/get-endpoint-service-"+id,{withCredentials:true}));
  }

  async onSearchCustomer(val:any,type:any){
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      }),
      withCredentials:true
    };
    return await firstValueFrom(this.http.post("/api/search/"+type,{v:val},httpOptions));
  }

  async onSubmitOrder(body: any,edit:boolean){
    try{
      const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        }),
        withCredentials:true
      };
      let u = '/api/form-order-create';
      if(edit) u = '/api/form-order-update';
      return await firstValueFrom(this.http.post(u,body,httpOptions));
    }catch(er){
      console.log(er);
      return false;
    }
  }

  async onGetBarcode(str: string){
    return await firstValueFrom(this.http.get("/api/barcode/"+str,{withCredentials:true}));
  }

  async onGetByOrderNum(num: string){
    return await firstValueFrom(this.http.get("/api/get/get-order-"+num,{withCredentials:true}));
  }

  async onGetRak(){
    return await firstValueFrom(this.http.get("/api/master/get-endpoint-rak", {withCredentials:true}));
  }

  async onSubmitEdit(body:any){
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      }),
      withCredentials:true
    };
    return await firstValueFrom(this.http.post("/api/form-orderdetail-update/",body,httpOptions));
  }

  async onCancelOrder(){
    
  }
}
