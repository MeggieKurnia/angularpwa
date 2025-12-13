import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceMenu } from './service-menu';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';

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
  edit: boolean = false;
  menu_id : string = '';
  optdata: any[] = [];
  err: string = '';

  constructor(){
    const data = {
      menu_name:['',Validators.required],
      path:[''],
      parent_id:['',Validators.required],
      is_active:[''],
      is_master:[''],
      actions: this.fb.array([])
    };
    this.formData = this.fb.group(data)!;
    this.optdata = [
        {
          id:"index",
          title:"Listing"
        },
        {
          id:"create",
          title:"Create"
        },
        {
          id:"read",
          title:"Read"
        },
        {
          id:"update",
          title:"Update"
        },
        {
          id:"delete",
          title:"Delete"
        },
      ];
  }


  get actions():FormArray {
    return this.formData.get('actions') as FormArray;
  }

  checkValue(e:any){
    const checkbox = e.target;
    if (checkbox.checked) {
      this.actions.push(this.fb.control(checkbox.value));
    }else{
      const idx = this.actions.controls.findIndex(c => c.value == checkbox.value);
      if(idx){
        this.actions.removeAt(idx);
      }
    }
  }

  ngOnInit(){
    this.list();
  }

  list(){
    this.isloading.set(true);
    this.servicemenu.onGetMenu().then((v:any)=>{
      let res:{[key:string]: any}[] = [];
      if(v.code == 200){
        if(typeof v.data !== 'undefined'){  
          if(v.data != null ){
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
          }
          this.headerTable.push(...["Menu Name","Is Active","Action"]);
          this.dataTable = res;
          this.isloading.set(false);
        }else{
          this.err = "Error With Access Code "+v.code;
          this.dataTable = [];
          this.isloading.set(false);
        }
      }else{
        this.err = "Error With Access Code "+v.code;
        this.dataTable = [];
        this.isloading.set(false);
      }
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

  createForm(edit?: any){
    this.state.set('form');
    this.isloading.set(true);
    this.servicemenu.onGetMenu().then((val:any)=>{
      if(val.data != null){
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
      }
      
      if(typeof edit === 'undefined'){
        this.formData.patchValue({
            parent_id: 0
        });
      }
      this.isloading.set(false);
    });
  }

  back(){
    this.headerTable = [];
    this.dataTable= [];
    this.formData.reset();
    this.edit = false;
    this.menu_id = '';
    this.toggleOpen.update((o) => {
      const newState: Record<string, boolean> = {};
      
      for (const key in o) {
        newState[key] = false; 
      }
      
      return newState;
    });
    this.list();
    this.state.set('table');
  }

  async submitForm(){
    let typex = false;
    if(this.edit && this.menu_id){
      this.formData.value['menu_id'] = this.menu_id;
      typex = true; 
    }
    const req: any = await this.servicemenu.onSubmitMenu(this.formData.value, typex);
    if(req.status){
      if(!this.edit){
        alert("Insert Successfully");
        this.formData.reset();
      }else{
        alert("Update Successfully");
        this.back();
      }
    }else{
      alert("Insert Failed");
    }
  }

  async getById(id:any){
    const req: any = await this.servicemenu.onGetById(id);
    if(typeof req.status !== 'undefined' && req.status){
      const data = req.data[0];
      this.actions.clear();
      if(data.actions != null){
        this.actions.clear();
        data.actions.forEach((c:any)=>this.actions.push(this.fb.control(c.action_name)));
      }
      this.formData.patchValue({
          menu_name: data['menu_name'],
          path:data['path'],
          parent_id:data['parent_id'],
          is_active:data['is_active'] == 'true' ? 'Y' : data['is_active']
      });
      this.menu_id = data['menu_id'];
      this.edit = true;
     // console.log(this.actions.value);
      this.createForm(true);
    }else{
      alert('Failed Get form');
    }

  }

  async delMenu(id:any){
    if (confirm("Yakin ingin menghapus item ini?")) {
      const req:any = await this.servicemenu.onDeleteMenu(id);
      if(req.status){
        alert("Delete Successfully");
      }else{
        alert("Delete Failed");
      }
      this.back();
    }
  }

  changeParent(e:Event){
    const val = (e.target as HTMLSelectElement).value;
    if(val == '0: 0'){
      this.actions.clear();
    }
  }
}
