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

  constructor(){
    const data = {
      menu_name:['',Validators.required],
      path:['',Validators.required],
      parent_id:['',Validators.required],
    };
    this.formData = this.fb.group(data)!;
  }

  ngOnInit(){
    this.servicemenu.onGetMenu().then((v:any)=>{
      this.headerTable.push(...["Menu Name","Action"]);
      v.data.map((f:any)=>{
        this.dataTable.push({"menu_name":f.menu_name});  
      })
      this.isloading.set(false);
    });
  }

  createForm(){
    this.state.set('form');
  }

  back(){
    this.state.set('table');
  }

  submitForm(){
    console.log(this.formData.value);
  }

}
