import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerifyService {
  private http = inject(HttpClient);

  async onValidateUser(num:any,pass:any){
    try{
      const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
        return await firstValueFrom(this.http.post('/customer/login',{username:num,password:pass}, httpOptions));
    }catch(er){
      console.log(er);
      return false;
    }
    
  }

  async onValidateUser2(num:any){
    try{
      const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
        return await firstValueFrom(this.http.post('/api/validate',{phone:num}, httpOptions));
    }catch(er){
      console.log(er);
      return false;
    }
    
  }

  async onGetDataBarcode(id:string){
    return await firstValueFrom(this.http.get('/api/barcode/'+id));
  }

  async onSearchOutler(q:string){
    return await firstValueFrom(this.http.get('/customer/searchOutlet?search='+q));
  }

  // async onHistoryOrder(phone:string){
  //   return await firstValueFrom(this.http.get('/customer/history-order?phone='+phone));
  // }

  async onOrderByPhone(phone:any, outletid:any){
    return await firstValueFrom(this.http.post('/customer/get-history-order',{phone:phone,outletid:outletid}));
  }

  async onGetServiceType(outletid:any){
    return await firstValueFrom(this.http.get('/customer/service-type?id='+outletid));
  }

  async onSubmitOrder(data:any){
    try{
      const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          })
        };
        return await firstValueFrom(this.http.post('/customer/order',data, httpOptions));
    }catch(er){
      return false;
    }
  }

  async onRegisUser(data:any){
    try{
      const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          })
        };
        return await firstValueFrom(this.http.post('/customer/regist',data, httpOptions));
    }catch(er){
      return false;
    }
  }

  async onGetOutlet(){
    return await firstValueFrom(this.http.get('/customer/outlet'));
  }
}
