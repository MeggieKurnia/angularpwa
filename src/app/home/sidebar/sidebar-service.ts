import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {

    http = inject(HttpClient);
  
    async onGetFormUseMaster(){
      return await firstValueFrom(this.http.get("/cekoutlet", {withCredentials:true}));
    }

}
