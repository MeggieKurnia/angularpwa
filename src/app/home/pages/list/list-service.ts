import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ListService {
  private http = inject(HttpClient);
  
  async onGetList(param: string){
    if(param == 'list-order'){
      param = 'order';
    }
    return await firstValueFrom(this.http.get('api/listof/'+param, { withCredentials: true }));
  }

  async onDeleteData(type: any, param:any){
    return await firstValueFrom(this.http.delete('api/delete/'+type+'/'+param, { withCredentials: true }));
  }
}
