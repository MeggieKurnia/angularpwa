import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FormService {
  
  http = inject(HttpClient);

  async onSubmitForm(type: string, body: any){
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
      return await firstValueFrom(this.http.post("/api/"+type,body,httpOptions));
    }catch(er){
      return {status:false};
    }
  }

  async onGetById(id: string, slug:string){
    try{
      const req: any = await firstValueFrom(this.http.get("/api/get/get-"+slug+"-"+id,{withCredentials:true}));
      if(typeof req.status !== 'undefined' && typeof req.data !== 'undefined'){
        if(req['status']){
          return req['data'][0];
        }else{
          return false;
        }
      }
      return false;
    }catch(er){
      return false;
    }
  }

  async onGetData(param: string){
    return await firstValueFrom(this.http.get("/api/master/"+param, {withCredentials:true}));
  }

  async onGetFormUseMaster(){
    // const storage = localStorage.getItem("user")!;
    // const decode = JSON.parse(storage);
    // return decode['outlet_id'] == 0 ? {status:true} : {status:false};
    return await firstValueFrom(this.http.get("/cekoutlet", {withCredentials:true}));
  }

}
