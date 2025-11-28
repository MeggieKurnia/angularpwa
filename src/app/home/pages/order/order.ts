import { Component, inject, signal, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { OrderService } from './order-service';
import { Helper } from '@app/helper';

declare var bootstrap: any;
@Component({
  selector: 'app-order',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order implements OnInit,AfterViewInit {

  fb = inject(FormBuilder);
  formdata!: FormGroup; 
  cd = inject(ChangeDetectorRef);
  isloading = signal(true);
  helper = inject(Helper);
  srv = inject(OrderService);
  dataservice:any[] = [];
  dataSendEmail = '';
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
        phone:['',Validators.required],
        name:['',Validators.required],
        address:[''],
        pickup_time:[''],
        delivery_time:[''],
        customer_id:[''],
        orders: this.fb.array(
          [this.initOrder()]
        ),
        notes:['']
      });
       //this.updateAvailableServices();
      this.isloading.set(false);
    });
  }

  get phone(){
    return this.formdata.get('phone');
  }

  get name(){
    return this.formdata.get('name');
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
      notes:[''],
      price_per_unit:[''],
      duration:['']
    })
  }

  async searchCust(val: any){
    const value = val.target.value;
    if(value){
      const search: any = await this.srv.onSearchCustomer(value,'customer');
      if(search.data?.length > 0){
        const data = search.data[0];
        this.formdata.patchValue({name:data.name,address:data.address,customer_id:data.customer_id});
      }
    }
  }


  async changeService(val: any,i: any){
    const value = val.target.value;
    const fnd = this.orders.controls.find((d:any)=>{
      return d.get("item_id")?.value == value;
    });
    if(typeof fnd !== 'undefined'){
      this.orders.at(i).patchValue({
          item_id:'',
          item_name:'',
          price_per_unit:'',
          unit:'',
          status:'pending',
          delivery_time:this.formatDateTime(new Date()),
          pickup_time:'',
          quantity:1,
          notes:'',
          duration:'',
          service:''
      });
      this.cd.detectChanges();
      
      alert(`${fnd.get("item_name")?.value} Sudah dipilih, harap pilih service lain`);
      return;
    }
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
      this.orders.at(i).patchValue({
          item_id:'',
          item_name:'',
          price_per_unit:'',
          unit:'',
          status:'pending',
          delivery_time:this.formatDateTime(new Date()),
          pickup_time:'',
          quantity:1,
          notes:'',
          duration:''
      });
      this.cd.detectChanges();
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
  }

  getAvailableServices(i: number) {
    const selectedServices = this.orders.value
      .map((c: any) => {
        console.log(typeof c.service);
        return parseInt(c.service)
      })
      .filter((val: any) => val !== '');
    if(selectedServices){
      const sr =  this.dataservice.map((s:any)=>{
        if(!selectedServices.includes(s.value) || s.value === this.orders.at(i).get('service')?.value){
          return {...s,disabled:true};
        }
        return s;
      });
      console.log(sr);
      return sr;
    }
    return this.dataservice;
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
      return parseFloat(q) * parseInt(p);
    }
    return 0;
  }

  async submitForm(){
   if(this.formdata.valid){
     const allOrders = this.formdata.get('orders')?.value || [];
     if(allOrders[0]['service'] != ""){
       const filteredOrders = allOrders.filter((order: any) => order.service && order.service !== '');
       const h = Math.max(...filteredOrders.map((item: any) => item.duration));
       this.formdata.value['pickup_time'] = this.formatDateTime(new Date(Date.now() + h * 24 * 60 * 60 * 1000));
       this.formdata.value['delivery_time'] = this.formatDateTime(new Date());
       filteredOrders.forEach((i: any)=>{
          ["item_id","service","duration"].forEach((d: any)=> delete i[d]);
       });
       const res = {
        ...this.formdata.value,
        order_items:filteredOrders
       };
       const request = await this.srv.onSubmitOrder(res);
       this.formdata.reset();
       this.orders.clear();

     }else{
      alert("Please Insert Item Order");
     }
   }else{
    console.log("dsad");
    this.formdata.markAllAsTouched();
   }
  }

  getTotalAmount(){
    let x: any = [];
    this.orders.value.forEach((d:any)=>{
      if(d.service != '' && (d.quantity != '' && d.price_per_unit != '')){
        x.push(d.quantity * d.price_per_unit);
      }
    });
    return x.reduce((a:any,c:any) => a + c, 0);
  }

  getDeleteAble(i:any){
    return false;
    //return this.orders.at(i).get("service")?.value == '';
  }

  deleteRow(i:any){
    this.orders.removeAt(i);
    if(this.orders.value.length == 0){
      this.orders.push(this.initOrder());
    }
  }

  openPopup(){
    const modalEl = document.getElementById('myModal')!;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  async sendBarcode(){
    const req: any = await this.srv.onGetBarcode(this.dataSendEmail);
    console.log(req);
  }
}
