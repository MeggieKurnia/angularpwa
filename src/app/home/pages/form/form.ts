import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { ConfigForm } from '@app/config-form';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormService } from './form-service';
import { Helper } from '@app/helper';

@Component({
  selector: 'app-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form.html',
  styleUrl: './form.css',
})
export class Form implements OnInit, AfterViewInit {

  route = inject(ActivatedRoute)
  fb = inject(FormBuilder)
  formData!: FormGroup;
  helper = inject(Helper);
  formName?:string;
  configForm:any;
  location = inject(Location);
  typeForm?: string;
  formService = inject(FormService); 
  slug:string = '';
  router = inject(Router);
  isloading = signal(true)
  fields: any[] = [];
  idform:any;
  constructor(){
  }

  ngOnInit(){
    this.route.paramMap.subscribe(async (param) => {
      this.slug = param.get('slug')!;
      const type = param.get('type')!;
      const id = param.get('id')!;
      this.formService.onGetFormUseMaster().then((val:any)=>{
        this.setForm(this.slug, val, id ? true:false).then(async(formz:any)=>{
          if(typeof formz.form !== 'undefined'){
            let formEdit: any;
            if(id){
              formEdit = await this.formService.onGetById(id,this.slug!);
              if(formEdit === false){
                alert("Not Found");
                this.location.back();
                return;
              }
              if(this.slug == 'outlet'){
                this.idform = formEdit['outlet_id'];
              }else if(this.slug == 'customer'){
                this.idform = formEdit['customer_id'];
              }else if(this.slug == 'rack'){
                this.idform = formEdit['rack_id'];
              }else if(this.slug == 'service'){
                this.idform = formEdit['service_id'];
              }else if(this.slug == 'user'){
                this.idform = formEdit['user_id'];
              }
              
            }
            this.typeForm =  type!;
            this.formName = formz.name!;
            this.configForm = formz.form;
            let data:{[key: string]:any[]} = {};
            formz.form.forEach(async(f: any,k:any)=>{
              const x = Object.keys(f)[0];
              this.fields.push({key:x,...f[x]});
              let val = '';
              if(id){
                val = formEdit[x];
              }
              const validate = [];
              if(typeof f[x].required !== 'undefined'){
                if(f[x].required){
                  validate.push(Validators.required);
                }
              }
              if(typeof f[x].validate !== 'undefined'){
                  f[x].validate.forEach((i: any,k:any)=>{
                    if(['email','number'].includes(i)){
                      if(i == 'email'){
                        validate.push(Validators.email);
                      }else if(i == 'number'){
                        validate.push(Validators.pattern("^[0-9]*$"));
                      }
                    }
                  });
              }
              data[x] = [val,validate];
            });
            if(this.idform){
              data['id'] = this.idform;
            }
            this.formData = this.fb.group(data)!;
            this.isloading.set(false);
          }
        });
      });
    })
  }

  setForm(slug: any, usemaster: any,edit: boolean){
    return new Promise(async(res,rej)=>{
      let frm = ConfigForm?.[slug];
      if(!usemaster.status){
        if(this.slug == 'user'){
            await Promise.all(
             frm.form.map(async (l: any) => {
                const key = Object.keys(l)[0];
                if (key == 'role_id') {
                  const role: any = await this.formService.onGetData('idrole');
                  if(role.data?.length > 0){
                    const opt = role?.data.filter((f:any)=> f.is_active == "Y").map((ky: any) => ({
                      value: ky.role_id,
                      title: ky.role_name,
                    }));
                    l[key] = {
                      ...l[key],
                      option: opt,
                    };
                  }
                }else if(key == 'password'){
                  if(edit){
                    l['password'] = {
                      ...l[key],required:false
                    }
                  }
                }
              })
            );
        }
        const x = frm.form.filter((k:any)=>{
          const s = Object.keys(k)[0];
          return s != 'outlet_id'
        });
        res({name:frm.name,form:x});
      }else{
        await Promise.all(
          frm.form.map(async (l: any) => {
            const key = Object.keys(l)[0];
            if (key == 'outlet_id') {
              const getOutlet: any = await this.formService.onGetData('outlet');
              const opt = getOutlet?.data.map((ky: any) => ({
                value: ky.outlet_id,
                title: ky.outlet_name,
              }));

              l[key] = {
                ...l[key],
                option: opt,
              };
            }
            if(key == 'role_id' && this.slug == 'user'){
              const role: any = await this.formService.onGetData('idrole');
              if(role.data?.length > 0){
                const opt = role?.data.filter((f:any)=> f.is_active == "Y").map((ky: any) => ({
                  value: ky.role_id,
                  title: ky.role_name,
                }));
                l[key] = {
                  ...l[key],
                  option: opt,
                };
              }
            }
            if(slug == 'user'){
              if(edit){
                l['password'] = {
                  ...l[key],required:false
                }
              }
            }
          })
        );
        res(frm);
      }
    });
  }

  ngAfterViewInit(){
    
  }

  async submitForm(){
    const req:any = await this.formService.onSubmitForm("form-"+this.slug+"-"+this.typeForm,this.formData.value);
    if(this.typeForm == 'create'){
      this.formData.reset();
    }
    let msg = "No Response from server";
    if(typeof req.status !== 'undefined'){
      msg = this.typeForm == 'create' ? 'Insert Successfully' : 'Update Successfully';
      if(req.status == false){
        msg = `Error ${this.typeForm == 'create' ? 'Insert' : 'Update'} with Status Code ${req.code}`
      }
    }
    alert(msg);
  }

  back(){
    const path = "dynamic/"+this.slug+"/list";
    this.router.navigate([path]);
  }

  setDisabled(k:any){
    console.log(this.typeForm);
    if(k == 'username' && this.typeForm == 'edit'){
      return true;
    }
    return false;
  }


}
