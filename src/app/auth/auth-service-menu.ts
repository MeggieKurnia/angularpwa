import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom, BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceMenu {
  private http = inject(HttpClient);
  private menus = new BehaviorSubject<any[]>([]);
  menus$ = this.menus.asObservable();
  private transPending$ = new Subject<any>();

  constructor(){
  }

  async onCekMenu(params: any, type:string){
    console.log(params,type,"AAAA");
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

  async loadFromBackend(){
    const local:any = localStorage.getItem('user');
    if(local){
      const j = JSON.parse(local);
      const dataUser:any = await firstValueFrom(this.http.get('/api/userdata', {withCredentials:true}));
      const menu:any = await firstValueFrom(this.http.get('/api/get/get-endpoint-role-'+dataUser['role_id'], {withCredentials:true}));
      if(!dataUser['has_outlet']){
        return j;
      }
      if(menu){
        j['menu'] = menu['data'][0]['menu'];
        localStorage.setItem('user',JSON.stringify(j));
      }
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

  onGetTransPending(){
    this.http.get('api/listof/order?limit=1000', { withCredentials: true })
    .subscribe(res => {
      this.transPending$.next(res);
    });
  }

  getTransPending$() {
    return this.transPending$.asObservable();
  }

}
