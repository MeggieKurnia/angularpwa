import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceMenu {
  private http = inject(HttpClient);
  private menus = new BehaviorSubject<any[]>([]);
  menus$ = this.menus.asObservable();

  constructor(){
    console.log('dsa');
  }

  async onCekMenu(params: any, type:string){
    try{
       const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
      let url = 'menux';
      if(type == 'action') url = "act";
      return await firstValueFrom(this.http.post(url,{params:params},httpOptions));
    }catch(er){
      return {status:false};
    }
  }

  setMenu(data:any){
    this.menus.next(data);
  }

  loadFromBackend(){

  }


}
