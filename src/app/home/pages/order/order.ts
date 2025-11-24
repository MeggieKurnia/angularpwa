import { Component, inject, signal, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { OrderService } from './order-service';

@Component({
  selector: 'app-order',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order implements OnInit,AfterViewInit {

  fb = inject(FormBuilder);
  formdata!: FormGroup; 
  cd = inject(ChangeDetectorRef);
  isloading = signal(true);
  srv = inject(OrderService);
  dataservice:any[] = [];
  constructor(){
    
  }

  ngOnInit(){
    
  }

  ngAfterViewInit(){
    this.srv.onGetService().then((val: any)=>{
      if(val.data?.length > 0){
        const s = val.data.filter((k: any)=> k.is_active == 'Y')
        .map((v: any)=>{
          return {
            value:v.service_id,
            title:v.service_name
          }
        });
        this.dataservice = s;
      }
      this.formdata = this.fb.group({
        phone:[''],
        nama:['',Validators.required],
        orders: this.fb.array(
          [this.initOrder()]
        ),
        remark:['']
      });
      this.isloading.set(false);
    });
  }

  get orders() {
    return this.formdata.get('orders') as FormArray;
  }

  initOrder(){
    return this.fb.group({
      service: [''],
      unit:[''],
      quantity:[1],
      note:[''],
      price_per_unit:['']
    })
  }


  async changeService(val: any,i: any){
    const value = val.target.value;
    if(value){
      const req: any = await this.srv.onGetChange(value);
      this.orders.at(i).patchValue({
          service:parseInt(value),
          price_per_unit:req['data'][0]?.price,
          unit:req['data'][0]?.unit,
      });
      this.cd.detectChanges();
    }else{
      console.log('empty');
    }
  }

  addItem(){
    this.orders.push(
      this.fb.group({
        service: [''],
        unit:[''],
        quantity:[''],
        note:[''],
        price_per_unit:['']
      })
    );
    this.orders.value.map((c:any)=>{
      if(c.service){
        console.log('das');
        this.dataservice.filter((k:any)=> k.value != c.service);
      }
    });
    this.cd.detectChanges();
    console.log(this.dataservice,this.orders.value);
  }

  getAvailableServices(i: number) {
    const selectedServices = this.orders.value
      .map((c: any) => c.service)
      .filter((val: any) => val !== null && val !== '');

    return this.dataservice.filter(
      s => !selectedServices.includes(s.value) || s.value === this.orders.at(i).get('service')?.value
    );
  }

  getValStr(i: any,type: any){
    if(this.orders.at(i).get(type)?.value != null){
      return this.orders.at(i).get(type)?.value;
    }
  }

  totalRow(i: number){
    const q = this.orders.at(i).get('quantity')?.value;
    const p = this.orders.at(i).get('price_per_unit')?.value;
    if(q && p){
      return parseInt(q) * parseInt(p);
    }
    return '';
  }

  submitForm(){
   const allOrders = this.formdata.get('orders')?.value || [];
   console.log(this.formdata.value['orders'].length,allOrders);
   if(allOrders[0]['service'] != ""){
     const filteredOrders = allOrders.filter((order: any) => order.service && order.service !== '');
     const res = {
      ...this.formdata.value,
      orders:filteredOrders
     };
     console.log(res);
   }else{
    alert("Please Insert Item Order");
   }
  }
}
