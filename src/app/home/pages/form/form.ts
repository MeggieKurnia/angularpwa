import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { ConfigForm } from '@app/config-form';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormService } from './form-service';

@Component({
  selector: 'app-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form.html',
  styleUrl: './form.css',
})
export class Form implements OnInit {

  route = inject(ActivatedRoute)
  fb = inject(FormBuilder)
  formData!: FormGroup;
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
      const form = ConfigForm?.[this.slug!];
      if(typeof form.form !== 'undefined'){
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
          }
          
        }
        this.typeForm =  type!;
        this.formName = form.name!;
        this.configForm = form.form;
        let data:{[key: string]:any[]} = {};
        form.form.forEach((f: any,k:any)=>{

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
    })
  }

  async submitForm(){
    const req = await this.formService.onSubmitForm("form-"+this.slug+"-"+this.typeForm,this.formData.value);
    if(this.typeForm == 'create'){
      this.formData.reset();
    }
    const msg = this.typeForm == 'create' ? 'Insert Successfully' : 'Update Successfully';
    alert(msg);
  }

  ucfirst(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  back(){
    const path = "dynamic/"+this.slug+"/list";
    this.router.navigate([path]);
  }


}
