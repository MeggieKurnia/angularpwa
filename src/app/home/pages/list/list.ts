import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, formatDate, registerLocaleData} from '@angular/common';
import { ActivatedRoute,Router } from '@angular/router';
import { ListService } from './list-service';
import { Action } from '../action/action';
import { AuthService } from '../../../auth-service';
import localeId from '@angular/common/locales/id';

registerLocaleData(localeId, 'id-ID');

@Component({
  selector: 'app-list',
  imports: [CommonModule, Action],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
 loading = signal(false);
 title = signal<string | null>(null);
 route = inject(ActivatedRoute);
 router = inject(Router);
 service = inject(ListService);
 auth = inject(AuthService);
 header = signal<string[] | null>(null);
 data = signal<any | null>(null);
 key?:string[];
 useCreate = signal(false);

 ngOnInit(){
  this.getData();
 }

 getData(){
    this.route.paramMap.subscribe(params => {
      const slug = params.get("slug")!;
      this.loading.set(true);
      setTimeout(()=>{
        this.service.onGetList(slug!).then((v: any)=> {
          console.log(v);
          this.title.set(slug);
          this.loading.set(false);
          if(v['status'] == true){
            if(v['data'].length > 0){
              this.key = Object.keys(v['data'][0]);
              if(slug == 'outlet'){
                this.key = this.key.filter(k => !['outlet_code','updated_at','outlet_id','created_at'].includes(k));
              }
              if(slug == "customer"){
                this.key = this.key.filter(k => !['customer_id','active_flag','created_at','updated_at','address'].includes(k));
              }
              if(slug == "rak"){
                if(typeof v.hasoutlet !== 'undefined'){
                  this.key = this.key.filter(k => !['rack_id'].includes(k));
                }else{
                  this.key = this.key.filter(k => !['rack_id','outlet_code','outlet_name'].includes(k));
                }
              }
              if(slug == 'service'){
                if(typeof v.hasoutlet !== 'undefined'){
                  this.key = this.key.filter(k => !['service_id','outlet_id'].includes(k));
                }else{
                  this.key = this.key.filter(k => !['service_id','outlet_id','outlet_code','outlet_name'].includes(k));
                }
              }
              if(slug == 'user'){
                this.key = this.key.filter(k => k == 'username');
              }
              if(slug == 'menu'){
                this.key = this.key.filter(k => !['parent_id','child_id','child_path'].includes(k));
              }

              this.key.push("action");
              this.header.set(this.key);
              this.data.set(v['data']);
              this.useCreate.set(true);
            }else{
              this.header.set(["Data Tidak Ditemukan"]);
              this.data.set(null);
              this.useCreate.set(true);
            }
          }else{
            this.header.set(["Data Tidak Ditemukan"]);
            this.data.set(null);
            this.useCreate.set(false);
          }
        }).catch((err: any)=>{
          if(err.status === 401){
            this.auth.onLogout().then((v:any)=>{
              alert("Session expired");
              this.router.navigate(['login']);
            });
          }
        });
      },100);
    });
 }


 range(n: number) {
  return Array.from({ length: n });
 }

 callbackHeader(title:string):string{
  if(this.title() == 'outlet'){
    if(title == "outlet_code") return "Kode Outlet";
    else if(title == "outlet_name") return "Nama Outlet";
    else if(title == "created_at") return "Created At";
  }
  if(this.title() == 'menu'){
    if(title == 'parent_name') return "Menu Name";
  }
  return title.replaceAll("_"," ");
 }

 callbackRender(arr:any, kys: string){
  if(kys == 'action'){
    if(this.title() == 'outlet'){
      return {action:['delete','edit','add'], data:arr};
    }else{
      return {action:['delete','edit'], data:arr};
    }
  }
  if(this.title() == 'outlet'){
    const vl = arr[kys];
    if(kys == 'created_at'){
      if(!vl) return "-";
      const dt = new Date(vl);
      const format = formatDate(dt, "EEEE dd MMM yyyy HH:mm:ss","id-ID")
      return format;
    }
    if(kys == 'active_flag'){
      if(vl == 'Y'){
       return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
  }
  if(this.title() == 'menu'){
    const vl = arr[kys];
    if(kys == 'parent_is_active' || kys == 'child_is_active'){
      if(vl){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
  }
  if(["service","rak"].includes(this.title()!)) {
    const vl = arr[kys];
    if(kys == 'is_active'){
      if(vl){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
    if(kys == 'is_used'){
      if(vl){
        return '<span class="badge bg-label-danger me-1">TRUE</span>';
      }else{
        return '<span class="badge bg-label-primary me-1">FALSE</span>';
      }
    }
  }
  return arr[kys];
 }

 actHandler(event: {type: string ; data: any}){
  let id:string = '';
  let slug = this.title()!;
  if(slug == 'customer'){
    id = event.data['customer_id'];
  }else if(slug == 'outlet'){
    id = event.data['outlet_id'];
  }else if(slug == 'rak'){
    id = event.data['rack_id'];
  }else if(slug == 'user'){
    id = event.data['user_id'];
  }else if(slug == 'service'){
    id = event.data['service_id'];
  }
  if(id){
    if(event.type === 'delete'){
      this.service.onDeleteData(slug, id).then((v:any)=>{
        this.getData();
      }).catch((er:any)=>{
        alert("Elor");
      });
    }else if(event.type == 'edit'){
      this.router.navigate([`dynamic/${slug}/form/edit/${id}`]);
    }
  }else{
    alert("ID Not found");
  }
 }


 createForm(){
    const frm = this.title();
    if(frm){
      this.router.navigate([`dynamic/${frm}/form/create`]);
    }
 }

 ucTitle() {
    const txt = this.title()!;
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }

}
