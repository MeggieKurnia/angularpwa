import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { OrderService } from './order-service';

@Component({
  selector: 'app-order',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order implements OnInit {

  fb = inject(FormBuilder);
  formdata!: FormGroup; 
  isloading = signal(true);
  srv = inject(OrderService);
  dataservice:any[] = [];
  constructor(){
    this.formdata = this.fb.group({
      phone:[''],
      nama:['',Validators.required],
      orders:this.fb.array([]),
      remark:['']
    });
  }

  ngOnInit(){
    this.srv.onGetService().then((val: any)=>{
      if(val.data?.length > 0){
        const s = val.data.map((v: any)=>{
          return {
            value:v.service_id,
            title:v.service_name
          }
        });
        this.dataservice = s;
        console.log(this.dataservice);
      }
      this.isloading.set(false);
    });
  }
}
