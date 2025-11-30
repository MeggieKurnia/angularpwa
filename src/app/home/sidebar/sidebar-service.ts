import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {

    http = inject(HttpClient);
  
    async onGetFormUseMaster(){
      const storage = localStorage.getItem("user")!;
      const decode = JSON.parse(storage);
      return decode['outlet_id'] == 0 ? {status:true} : {status:false};
      return await firstValueFrom(this.http.get("/cekoutlet", {withCredentials:true}));
    }

}
