import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceMenu } from './service-menu';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  private servicemenu = inject(ServiceMenu);
  isloading = signal(true);
  headerTable:string[] = [];
  dataTable:any[] = [];
  state = signal<'table' | 'form'>('table');
  fb = inject(FormBuilder)
  formData!: FormGroup;
  toggleOpen = signal<Record<string, any>>({});
  select = signal<{ value: any; title: string }[]>([]);

  constructor(){
    const data = {
      menu_name:['',Validators.required],
      path:['',Validators.required],
      parent_id:['',Validators.required],
    };
    this.formData = this.fb.group(data)!;
  }

  ngOnInit(){
    this.list();
  }

  list(){
    this.isloading.set(true);
    this.servicemenu.onGetMenu().then((v:any)=>{
      let res:{[key:string]: any}[] = [];
      const parent = v.data.map((val: any)=>{
        if(val.menu_type.toLowerCase() == 'parent'){
          const child = v.data.filter((ch:any)=>{
            return ch.parent_id == val.menu_id && ch.menu_type.toLowerCase() == 'child';
          });
          const reschild = [...child].sort((a,b)=> a.sort_order - b.sort_order);
          if(reschild.length > 0){
            this.toggleOpen.update((o) => {
             return {
                ...o,
                ['menu_' + val.menu_id]: false
              };
            });
          }
          res.push({menu_id:val.menu_id,menu_name:val.menu_name,is_active:val.is_active,open:false, child:reschild});
        }
      });
      this.headerTable.push(...["Menu Name","Is Active","Action"]);
      this.dataTable = res;
      this.isloading.set(false);
    });
  }

  toggle(id:any){
    this.toggleOpen.update((o) => {
     return {
        ...o,
        ['menu_' + id]: !o['menu_' + id]
      };
    });
  }

  createForm(){
    this.state.set('form');
    this.isloading.set(true);
    this.servicemenu.onGetMenu().then((val:any)=>{
      const opt = val.data
      .filter((k: any) => k.menu_type.toLowerCase() == 'parent')
      .map((k:any)=>({
        value: k.menu_id,
        title: k.menu_name
      }));
      this.select.update(l=>[
        ...l,
        {value:0,title:"as parent"}
      ]);
      this.select.set(opt);
      this.formData.patchValue({
          parent_id: 0
      });
      this.isloading.set(false);
    });
  }

  back(){
    this.headerTable = [];
    this.dataTable= [];
    this.toggleOpen.update((o) => {
      console.log(o);
      const newState: Record<string, boolean> = {};
      
      for (const key in o) {
        console.log(key);
        newState[key] = false; 
      }
      
      return newState;
    });
    this.list();
    this.state.set('table');
  }

  submitForm(){
    console.log(this.formData.value);
  }

}
