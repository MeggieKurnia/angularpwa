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
    const local:any = localStorage.getItem('user');
    if(local){
      const j = JSON.parse(local);
      return j ?? [];
    }
  }


  cekAuthAction(slug:string,action:string){
    let res;
    this.menus$.subscribe((menu:any)=>{
      const m = menu.menu;
      const parent = m.find((d:any)=>{
        const z = d.child.find((ch:any)=>{
          if(ch.path == `/${slug}`){
            const act = ch.actions.find((q:any)=> q.action_name?.toLowerCase() == action && q.is_allowed == 'Y');
            if(act){
              return true;
            }
            return false;
          }
          return false;
        });
        if(z){
          return true;
        }
        return false;
      });
      res = parent ? true : false;
    });
    return res;
  }

}
