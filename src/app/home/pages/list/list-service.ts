import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ListService {
  private http = inject(HttpClient);
  
  async onGetList(param: string, search:any = null, pg:number = 0,perPage:number = 10,exp:boolean=false, status:string = ''){
    
    if(param == 'order-list'){
      param = 'order';
    }
    if(param == 'order'){
      if(search){
        param+="?search="+search;
      }
      if(pg != 0){
        if(!param.includes("search")){
          param+="?page="+pg;
        }else{
          param+="&page="+pg;
        }
      }

      if(status != ''){
        if(param.substring(5,6) == '?'){
          param+="&status="+status;
        }else{
          param+="?status="+status;
        }
      }
      
      if(!exp){
        if(param.substring(5,6) == '?'){
          param+="&limit="+perPage;
        }else{
          param+="?limit="+perPage;
        }
      }
    }
    return await firstValueFrom(this.http.get('api/listof/'+param, { withCredentials: true }));
  }

  async onDeleteData(type: any, param:any){
    return await firstValueFrom(this.http.delete('api/delete/'+type+'/'+param, { withCredentials: true }));
  }

}
