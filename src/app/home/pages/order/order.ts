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
        name:['',Validators.required],
        address:[''],
        pickup_time:[''],
        delivery_time:[''],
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
      item_id:[''],
      item_name:[''],
      delivery_time:[''],
      pickup_time:[''],
      unit:[''],
      quantity:[1],
      status:[''],
      note:[''],
      price_per_unit:[''],
      duration:['']
    })
  }


  async changeService(val: any,i: any){
    const value = val.target.value;
    const txt = val.target.options[val.target.selectedIndex].text;
    if(value){
      const req: any = await this.srv.onGetChange(value);
      this.orders.at(i).patchValue({
          item_id:parseInt(value),
          item_name:txt,
          price_per_unit:req['data'][0]?.price,
          unit:req['data'][0]?.unit,
          status:'pending',
          delivery_time:this.formatDateTime(new Date()),
          pickup_time:this.formatDateTime(new Date(Date.now() + parseInt(req['data'][0]?.duration) * 24 * 60 * 60 * 1000)),
          duration:parseInt(req['data'][0]?.duration)
      });
      this.cd.detectChanges();
    }else{
      console.log('empty');
    }
  }

  formatDateTime(date: Date): string {
    const yyyy = date.getFullYear();
    const mm   = String(date.getMonth() + 1).padStart(2, '0');
    const dd   = String(date.getDate()).padStart(2, '0');
    const HH   = String(date.getHours()).padStart(2, '0');
    const ii   = String(date.getMinutes()).padStart(2, '0');
    const ss   = String(date.getSeconds()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd} ${HH}:${ii}:${ss}`;
 }

  addItem(){
    this.orders.push(
      this.initOrder()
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
   if(allOrders[0]['service'] != ""){
     const filteredOrders = allOrders.filter((order: any) => order.service && order.service !== '');
     const h = Math.max(...filteredOrders.map((item: any) => item.duration));
     this.formdata.value['delivery_time'] = this.formatDateTime(new Date());
     filteredOrders.forEach((i: any)=>{
        this.formdata.value['pickup_time'] = this.formatDateTime(new Date(Date.now() + parseInt(i.duration) * 24 * 60 * 60 * 1000));
        ["item_id","service","duration"].forEach((d: any)=> delete i[d]);
     });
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
