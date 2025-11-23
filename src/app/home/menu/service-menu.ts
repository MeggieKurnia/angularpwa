import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServiceMenu {

  private http = inject(HttpClient);
  

  async onGetMenu(){
    return await firstValueFrom(this.http.get('api/listof/menu', {withCredentials:true}));
  }

  async onSubmitMenu(body:any,edit=false){
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
      let url = '/api/form-menu-create';
      if(edit) url = '/api/form-menu-edit';
      return await firstValueFrom(this.http.post(url,body,httpOptions));
    }catch(er){
      return {status:false};
    }
  }

  async onGetById(id:any){
    return await firstValueFrom(this.http.get("/api/get/get-menu-"+id,{withCredentials:true})); 
  }

   async onDeleteMenu(id: any){
    return await firstValueFrom(this.http.delete('api/delete/menu/'+id,{ withCredentials: true }));
  }
}
