import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ListService } from './list-service';
import { Action } from '../action/action';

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
 service = inject(ListService);
 header = signal<string[] | null>(null);
 data = signal<any | null>(null);
 key?:string[];

 ngOnInit(){
    this.route.paramMap.subscribe(params => {
      const slug = params.get("slug")!;
      this.loading.set(true);setTimeout(()=>{
        this.service.onGetList(slug!).then((v: any)=> {
          this.title.set(slug);
          this.loading.set(false);
          if(v['status'] == true){
            if(v['data'].length > 0){
              this.key = Object.keys(v['data'][0]);
              if(slug == 'outlet'){
                this.key = this.key.filter(k => !['updated_at','outlet_id'].includes(k));
              }
              this.key.push("action");
              this.header.set(this.key);
              this.data.set(v['data']);
            }else{
              this.header.set(["Data Tidak Ditemukan"]);
              this.data.set(null);
            }
          }else{
            this.header.set(["Data Tidak Ditemukan"]);
            this.data.set(null);
          }
        });
      },100);
    });
 }

 range(n: number) {
  return Array.from({ length: n });
 }

 callbackRender(arr:any, kys: string){
  if(kys == 'action'){
    //return {action:['delete','edit','add'], data:arr};
    // const x = this.header();
    // const d = x?.filter(k => k != 'action');
    // //console.log(d);
    // this.header.set(d!);
    return {};
  }
  return arr[kys];
 }

}
