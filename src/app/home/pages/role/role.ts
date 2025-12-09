import { Component, inject, signal,WritableSignal,OnInit, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormService } from '../form/form-service';
import { Helper } from '@app/helper';

declare var $: any;
@Component({
  selector: 'app-role',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './role.html',
  styleUrl: './role.css',
})
export class Role implements OnInit, AfterViewInit{

  route = inject(ActivatedRoute)
  formbuid = inject(FormBuilder);
  location = inject(Location);
  formData!: FormGroup;
  frmsrv = inject(FormService);
  isloading = signal(true);
  menus:any[] = [];
  xval: WritableSignal<any[]> = signal([]);
  xparent: WritableSignal<any[]> = signal([]);
  id:any = '';
  action_menu:{ menu: any, action: any }[] = [];
  show_menu_assign = signal(true);
  helper = inject(Helper);
  ismaster = false;

  ngOnInit(){
    this.route.paramMap.subscribe(async (param) => {
      this.id = param.get('id')!;
    });
  }

  ngAfterViewInit(){
    this.frmsrv.onGetData('role-menu-view').then(async(val: any)=>{
      if(typeof val.hasoutlet !== 'undefined'){
        this.ismaster = true;
      }
      if(this.id){
          const formEdit = await this.frmsrv.onGetById(this.id,'role');
          this.formData = this.formbuid.group({
            role_name:[formEdit['role_name'],Validators.required],
            role_id:formEdit['role_id'],
            description:[formEdit['description'],Validators.required],
            is_active:[formEdit['is_active'].toLowerCase(),Validators.required],
            is_master:[formEdit['is_master']],
            menu:this.formbuid.array([])
          });
          if(formEdit['menu']){
            formEdit['menu'].forEach((d:any)=>{
              this.selectedMenus.push(this.formbuid.control(d.menu_id));
              const id = d.menu_id;
              const valmn = val.data.find((d:any)=> d.menu_id == id);
              if(valmn.menu_type.toLowerCase() == 'parent'){
                this.xparent.update(arr => [...arr,valmn.menu_id]);
              }else{
                this.xval.update(arr => [...arr,valmn.menu_id]);
              }
              if(d.actions != null){
                this.action_menu.push({menu:id,action:d.actions});
              }
            })
          }
      }else{
        this.formData = this.formbuid.group({
            role_name:['',Validators.required],
            role_id:[0],
            description:['',Validators.required],
            is_active:['',Validators.required],
            is_master:[''],
            menu:this.formbuid.array([])
        });
      }
      if(val.data){
        val.data.map((k:any)=>{
          if(k.menu_type.toString().toLowerCase() == 'parent'){
            const x = val.data.filter((v: any)=>{
              if(v.parent_id == k.menu_id){
                return true;
              }
              return false;
            });
            this.menus.push({id:k.menu_id,label:k.menu_name,child:x ?? []});
          }
        });
        console.log(this.menus);
      }
      setTimeout(()=>{
        this.isloading.set(false);
      },1000);
    });
  }

  get selectedMenus(): FormArray {
    return this.formData.get('menu') as FormArray;
  }

  get act_menus(){
    return this.action_menu;
  }

  showAssign(e:any){
    const s = e.target.checked;
    if(s){
      this.show_menu_assign.set(true);
    }else{
      this.show_menu_assign.set(false);
    }
  }

  actionSelected(menuId:any,action:any){
    const mid = this.act_menus.find(x=>x.menu == menuId);
    if(mid){
      const actionselect = mid.action.find((act:any) => act.action_name == action);
      if(actionselect){
        return actionselect.is_allowed == 'Y' ? true : false;
      }
    }
    return false;
  }

  setAction(e:any,menu:any){
    const ck = e.target;
    if(ck.checked){
      const cek = this.action_menu.find((d:any)=>d.menu == menu);
      if(cek){
        cek.action.push({action_name:ck.value,is_allowed:"Y"});
      }else{
        this.action_menu.push({menu:menu,action:[{action_name:ck.value,is_allowed:"Y"}]});
      }
    }else{
      const cek = this.action_menu.find((d:any)=>d.menu == menu);
      if(cek){
        const x = cek.action.find((a:any)=>a.action_name == ck.value);
        x.is_allowed = 'N';
      }
    }
  }

  setActionByValue(menu:number,value:boolean){
    const result = this.menus
                    .filter(item => item.child?.length > 0)
                    .flatMap(item => item.child) 
                    .filter((c:any) => c.menu_id == menu);
    
    if(result){
      const act = result.flatMap(a=>a.actions).map((s:any)=>({action_name:s.action_name,is_allowed:value ? 'Y' : 'N'}));
      if(act){
        const ds = this.action_menu.find(fs=>fs.menu == menu);
        if(ds){
          ds.action = act;
        }else{
          this.action_menu.push({menu:menu,action:act});
        }
      }
    }
    
    // if(value){
    //   const cek = this.action_menu.find((d:any)=>d.menu == menu);
    //   if(cek){
    //     cek.action.push({action_name:ck.value,is_allowed:"Y"});
    //   }else{
    //     this.action_menu.push({menu:menu,action:[{action_name:ck.value,is_allowed:"Y"}]});
    //   }
    // }else{
    //   const cek = this.action_menu.find((d:any)=>d.menu == menu);
    //   if(cek){
    //     const x = cek.action.find((a:any)=>a.action_name == ck.value);
    //     x.is_allowed = 'N';
    //   }
    // }
  }

  setValue(e: any, id?: any, pid?:any) {
    const checkbox = e.target;
    if (checkbox.checked) {
      //if(!this.selectedMenus.value.includes(checkbox.value)){
      if(pid != null){
        const idfind = this.selectedMenus.controls.find((c:any)=>c.get('menu_id')?.value == pid);
        if(idfind){
          const cek = this.action_menu.find((d:any)=>d.menu == parseInt(checkbox.value));
          if(cek){

          }
          const arrChild = idfind.get("child") as FormArray;
          arrChild.value.push({parent_id:pid,menu_id:parseInt(checkbox.value),action:this.formbuid.array([])})
        }else{
          const cek = this.menus.find((d:any)=>d.id == pid);
          if(cek){
           const chl = cek.child.find((f:any)=>f.menu_id == checkbox.value);
           if(chl){
              if(chl.actions != null){
                if(chl.actions.length > 0){
                  const sd:any = [];
                  chl.actions.forEach((fd:any)=>{
                    sd.push({action_name:fd.action_name,is_allowed:'Y'});
                  });
                  const fnd = this.act_menus.find((l:any)=>l.menu == checkbox.value);
                  if(fnd){
                    fnd.action = sd;
                  }else{
                    this.action_menu.push({menu:parseInt(checkbox.value),action:sd});
                  }
                }
              }
           }
          }
        }
      }else{
        
        let datac = [];
        const m = this.menus.find((g:any)=>g.id == id);
        if(m){
          const getf = m.child.map((w:any)=>({parent_id:id,menu_id:w.menu_id,action:[]}));
          datac.push(getf);
        } 
        const d = this.selectedMenus.value.find((ff:any)=>ff.menu_id == id);
        if(d){
          d.get("child").value = datac;
        }else{
          const item = this.formbuid.group({
            menu_id:id,
            action:this.formbuid.array([]),
            child:datac
          });
          this.selectedMenus.push(item);
        }
      }
      //}
      
      // if(id != null){
      //   this.xparent.set([...this.xparent(),checkbox.value]);
      //   this.setChildVal(true,id)
      // }else{
      //   // if(!this.selectedMenus.value.includes(pid.toString())){
      //   //   this.selectedMenus.push(this.formbuid.control(pid.toString()));
      //   // }
      //   this.xparent.set([...this.xparent(),pid]);
      // }
    } else {
      if(pid != null){
        const i = this.selectedMenus.controls.find((x:any)=> x.menu_id == id);
        if(i){
          let ch = i?.get('child') as FormArray;
          console.log(ch.value);
          const indx = ch.value.findIndex((f:any)=>f.menu_id == checkbox.value);
          console.log(indx);
          if(indx != -1){
            ch.at(indx);
            ch.reset();
          }
          this.removeAction(id,checkbox.value);
        }else{
          this.removeAction(id,checkbox.value);
        }
        this.setActionByValue(checkbox.value, false);
      }else{

        const i = this.selectedMenus.controls.findIndex((x:any)=> x.menu_id == id);
        this.selectedMenus.removeAt(i);
        this.menus.filter(m=>m.id == id).forEach(f=>{
          if(f.child != null && f.child.length > 0){
            f.child.forEach((g:any)=>{
              this.setActionByValue(g.menu_id, false);
            })
          }
        })
        
      }
      // const index = this.selectedMenus.controls.findIndex(x => x.value.toString() == checkbox.value.toString());
      // if (index >= 0) {
      //   this.selectedMenus.removeAt(index);
      // }

      // if(pid != null){
      //   this.setChildVal(false,id);
      // }else{
      //   this.removeParent(id,pid);
      // }
    }
  }

  removeAction(parentid:any,menuid:any){
    // const d = this.menus.find((f:any)=>f.id == parentid);
    // if(d){
    //   const c = d.find((q:any)=>q.menu_id == menuid);
    //   if(c){

    //   }
    // }
    const m = this.act_menus.find((m:any)=>m.menu == menuid);
    if(m){
      m.action = [...[]];
    }
  }

  isMenuSelected(id:number,parent?:number){
    if(typeof parent === 'undefined'){
      const idx = this.selectedMenus.controls.findIndex((c:any)=> c.menu_id == id);
      return idx !== -1 ? true : false;
    }else{
      const dataparent = this.selectedMenus.controls.find((c:any)=>parseInt(c.value.menu_id) == parent);
      if(dataparent){
        const formchild = dataparent.get('child') as FormArray;
        const child = formchild.value.findIndex((d:any)=>d.menu_id == id);
        if(child !== -1){
          console.log(id);
          this.setActionByValue(id,true);
          return true;
        }else{
          this.setActionByValue(id,false);
          return false;
        }
        //return child !== -1 ? true : false;
      }
      return false;
    }
  }

  removeParent(id:any,pid: any){
    const x = this.menus.filter(k=> k.id ==pid)
    .flatMap(m=>m.child.map((c:any)=>c.menu_id.toString()));
    const rf = this.selectedMenus.controls.filter(l => x.includes(l.value));
    if(!rf.length){
      const indexd = this.selectedMenus.controls.findIndex(x => x.value == pid);
      if (indexd >= 0) {
        this.selectedMenus.removeAt(indexd);
      }
      setTimeout(()=>{
        //this.xparent.set(this.xparent().filter(val=> val.toString() !== pid.toString()));
        const dd = this.xparent().filter(val=> val.toString() !== pid.toString());
        this.xparent.set(dd);
      },100)
    }

    
  }

  setChildVal(ck: boolean, id:any){
    const x = this.menus.filter(k=>k.id == id && k.child.length > 0)
    .flatMap(m=>m.child.map((c: any)=>c.menu_id));
    if(ck){
      x.map(k=>{
        if(!this.selectedMenus.value.includes(k)){
          this.selectedMenus.push(this.formbuid.control(k.toString()));
        }
        this.xval.update(ar=>{
          if(!ar.includes(k)){
            return [...ar,k];
          }
          return ar;
        });
      });

    }else{
      x.map(kz=>{
        const index = this.selectedMenus.controls.findIndex(xz => xz.value.toString() == kz.toString());
        if (index >= 0) {
          this.selectedMenus.removeAt(index);
          this.xval.set(this.xval().filter(d=> d.toString() != kz.toString()));
        }
        
      });
     
    }
  }

  async formSubmit(){
    console.log(this.formData.value); 
    return;
    if(this.formData.invalid){
      alert("Please Check your Form");
      return;
    }else{
      //const m = this.selectedMenus.value.map((v:any) => ({menu_id:v,role_id:'',user_id:''}));
      
      const m = this.selectedMenus.value.map((v:any)=>{
        const act = this.action_menu.find((d:any)=>d.menu == v);
        if(act){
          return{
            menu_id:v,
            action:act.action
          };
        }
        return {menu_id:v,action:[]};
      });
      console.log(m);
      this.selectedMenus.clear();
      m.forEach((val:any)=>{
        console.log(val);
        this.selectedMenus.push(
          this.formbuid.group({
            menu_id: parseInt(val.menu_id),
            actions:[val.action]
          })
        );
      });
      const is_active = this.formData.value['is_active'];
      this.formData.patchValue({ is_active: is_active == 'y' ? "Y" : "N" });
      if(!this.id){
        delete this.formData.value['role_id'];
      }

      let url = 'form-role-create';
      if(this.id) url = 'form-role-update';
      console.log(this.formData.value, this.xval(),this.xparent());

      return;
      const req:any = await this.frmsrv.onSubmitForm(url,this.formData.value);
      
      if(req['status']){
        if(!this.id){
          alert("Insert Successfully");
          this.xparent.set([]);
          this.xval.set([]);
          this.formData.reset();
          this.selectedMenus.clear();
          $('input[type="checkbox"]').prop('checked',false);
        }else{
          alert("Update Successfully");
          this.back();
        }
      }else{
        alert("Insert Failed");
      }
    }
  }

  back(){
    this.location.back();
  }
}
