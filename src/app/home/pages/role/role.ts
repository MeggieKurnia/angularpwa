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
              this.selectedMenus.push(
                this.formbuid.group(
                  {
                    menu_id:d.menu_id,
                    actions:[],
                    child:this.formbuid.array(
                      d.child.map((chld:any)=>{
                          this.action_menu.push({menu:chld.menu_id,action:chld?.actions ?? []});
                          return {menu_id:chld.menu_id,
                          actions:chld.actions};

                      })
                    )
                  }
                )
              );
              const id = d.menu_id;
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
      },100);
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
      const result = this.menus
                    .filter(item => item.child?.length > 0)
                    .flatMap(item => item.child) 
                    .filter((c:any) => c.menu_id == menu);
      if(cek){
        if(cek.action.length == 0){
          const mn = result.filter(dx=>dx.menu_id == menu).flatMap(a=>a.actions).map((s:any)=>({action_name:s.action_name,is_allowed:s.action_name == ck.value ? 'Y' : 'N'}));
          cek.action = [...mn];
        }else{
          const ceknm = cek.action.find((nm:any) => nm.action_name == ck.value);
          if(ceknm){
            cek.action = cek.action.map((s:any)=>s.action_name == ck.value ? {...s, is_allowed:'Y'} : s);
          }else{
            cek.action.push({action_name:ck.value,is_allowed:'Y'});
          }
        }
        console.log(cek.action,ck.value);
      }else{
        const mn = result.filter(dx=>dx.menu_id == menu).flatMap(a=>a.actions).map((s:any)=>({action_name:s.action_name,is_allowed:s.action_name == ck.value ? 'Y' : 'N'}));
        this.action_menu.push({menu:menu,action:mn});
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
      const act = result.filter(dx=>dx.menu_id == menu).flatMap(a=>a.actions).map((s:any)=>({action_name:s.action_name,is_allowed:value ? 'Y' : 'N'}));
      if(act){
        const ds = this.action_menu.findIndex(fs=>fs.menu == menu);
        if(ds != -1){
          this.act_menus[ds] = {
            ...this.act_menus[ds],
            action:[...act]
          };
        }else{
          this.action_menu.push({menu:menu,action:act});
        }
      }
    }else{
    }
  }

  setValue(e: any, id?: any, pid?:any) {
    const checkbox = e.target;
    if (checkbox.checked) {
      if(pid != null){
        const idfind = this.selectedMenus.controls.find((c:any)=>c.get('menu_id')?.value == pid);
        if(idfind){
          const arrChild = idfind.get("child") as FormArray;
          arrChild.value.push({menu_id:parseInt(checkbox.value),actions:[]});
          this.setActionByValue(parseInt(checkbox.value),true);
        }else{
          const cek = this.menus.find((d:any)=>d.id == pid);
          if(cek){
           const chl = cek.child.find((f:any)=>f.menu_id == checkbox.value);
           if(chl){
              if(chl.actions != null){
                if(chl.actions.length > 0){
                  this.setActionByValue(chl.menu_id,true);
                }
              }
           }
          }
        }
      }else{
        let datac = [];
        const m = this.menus.find((g:any)=>g.id == id);
        if(m){
          const getf = m.child.map((w:any)=>({menu_id:w.menu_id,actions:[]}));
          datac.push(getf);
        } 
        const d = this.selectedMenus.controls.find((ff:any)=>ff.get('menu_id')?.value == id);
        if(d){
          const x = d.get("child") as FormArray;
          x.push(this.formbuid.array(
            datac[0].map((d:any)=>{
                  this.setActionByValue(d.menu_id,true);
                  return this.formbuid.group(
                    {
                      menu_id:[d.menu_id],
                      actions:[d.action]
                    });
            }
          )));
        }else{
          const item = this.formbuid.group({
            menu_id:id,
            actions:this.formbuid.array([]),
            child:this.formbuid.array(
                    datac[0].map((d:any)=>{
                          this.setActionByValue(d.menu_id,true);
                          return this.formbuid.group(
                            {
                              menu_id:[d.menu_id],
                              actions:[d.action]
                            });
                    }
                ))
          })
          this.selectedMenus.push(item);
          //console.log(this.selectedMenus.value);
        }
      }
    } else {
      if(pid != null){
        const i = this.selectedMenus.controls.find((x:any)=> x.get('menu_id')?.value == pid);
        if(i){
          let ch = i?.get('child') as FormArray;
          const indx = ch.controls.findIndex((f:any)=>f.value.menu_id == checkbox.value);
          if(indx != -1){
            ch.removeAt(indx);
            if(ch?.value.length == 0){
              const menuMain = this.selectedMenus.controls.findIndex((b:any)=> b.value.menu_id == pid);
              if(menuMain != -1){
                this.selectedMenus.removeAt(menuMain);
              }
            }
          }
          this.removeAction(id,checkbox.value);
        }else{
          this.removeAction(id,checkbox.value);
        }
        console.log(this.selectedMenus.value);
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
        console.log(this.selectedMenus.value);
      }
    }
  }

  removeAction(parentid:any,menuid:any){
    // const d = this.menus.find((f:any)=>f.id == parentid);
    // if(d){
    //   const c = d.find((q:any)=>q.menu_id == menuid);
    //   if(c){

    //   }
    // }
    const m = this.act_menus.findIndex((m:any)=>m.menu == menuid);
    if(m != -1){
     this.act_menus.splice(m,1);
    }
  }

  isMenuSelected(id:number,parent?:number){
    if(typeof parent === 'undefined'){
      const idx = this.selectedMenus.controls.findIndex((c:any)=> c.value.menu_id == id);
      return idx !== -1 ? true : false;
    }else{
      const dataparent = this.selectedMenus.controls.find((c:any)=>parseInt(c.value.menu_id) == parent);
      if(dataparent){
        const formchild = dataparent?.get('child') as FormArray;
        if(formchild){
          const child = formchild.controls.findIndex((d:any)=>{ return d.value.menu_id == id});
          if(child !== -1){
            return true;
          }else{
            return false;
          }
        }
        //return child !== -1 ? true : false;
      }
      return false;
    }
  }

  async formSubmit(){
    
    if(this.formData.invalid){
      alert("Please Check your Form");
      return;
    }else{
      //const m = this.selectedMenus.value.map((v:any) => ({menu_id:v,role_id:'',user_id:''}));
      
      const m = this.selectedMenus.value.map((v:any)=>{
        const child = v.child.map((x:any)=>{

           const act = this.action_menu.find((r:any) => r.menu == x.menu_id);
           if(act){
             return {
                      ...x,
                      actions:act.action
                    };
           }
           return {...x,actions:[]};
        });
        return { ...v, child };;
      });
      const menuFA = this.formData.get('menu') as FormArray;
      menuFA.clear();

      m.forEach((menu:any) => {
        const childFA = this.formbuid.array(
          menu.child.map((ch:any) => this.formbuid.group({
            menu_id: [ch.menu_id],
            name: [ch.name],
            actions: this.formbuid.array(ch.actions || [])
          }))
        );

        menuFA.push(this.formbuid.group({
          menu_id: [menu.menu_id],
          name: [menu.name],
          child: childFA
        }));
      });
      
      const is_active = this.formData.value['is_active'];
      this.formData.patchValue({ is_active: is_active == 'y' ? "Y" : "N" });

      // console.log(this.formData.value);
      // return;

      if(!this.id){
        delete this.formData.value['role_id'];
      }

      let url = 'form-role-create';
      if(this.id) url = 'form-role-update';
      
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
