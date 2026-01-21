import { Component, inject, signal, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router,ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { OrderService } from './order-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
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
  route = inject(Router);
  routeActive = inject(ActivatedRoute);
  isloading = signal(true);
  helper = inject(Helper);
  srv = inject(OrderService);
  srvmenu = inject(AuthServiceMenu);
  loc = inject(Location);
  dataservice:any[] = [];
  dataSendEmail = '';
  isEdit:boolean = false;
  orderNum:string = '';
  constructor(){
    
  }

  ngOnInit(){
    
  }

  ngAfterViewInit(){
    this.routeActive.paramMap.subscribe(async (param) => {
      if(param.get("id")){
        this.isEdit = true;
        const num = param.get("id")!
        this.orderNum = num;
        this.srv.onGetByOrderNum(num).then((res:any)=>{
          this.getService(res);
        });
      }else{
        this.getService();
      }
    });
  }

  getService(arr?:any){
    this.srv.onGetService().then((val: any)=>{
      if(val.data?.length > 0){
        console.log(val.data);
        const s = val.data.filter((k: any)=> k.is_active == 'Y')
        .map((v: any)=>{
          return {
            value:v.service_id,
            title:v.service_name,
            price:v.price,
            unit:v.unit,
            duration:v.duration
          }
        });
        this.dataservice = s;
       
      }
      let res_pay = '';
      if(arr?.data[0]?.payment_status){
        const pm = arr?.data[0]?.payment_status?.toLowerCase();
        if(pm == 'paid'){
          res_pay = 'lunas';
         }else if(pm == 'partial paid'){
          res_pay = 'sebagian';
         }else{
          res_pay = 'belum';
         }
      }
      this.formdata = this.fb.group({
        phone:[arr?.data[0]?.phone,Validators.required],
        name:[arr?.data[0]?.name,Validators.required],
        address:[arr?.data[0]?.address],
        pickup_time:[arr?.data[0]?.pickup_time],
        delivery_time:[arr?.data[0]?.delivery_time],
        customer_id:[arr?.data[0]?.customer_id],
        type_pembayaran:[res_pay],
        pembayaran_sebagian:[arr?.data[0].paid],
        orders: arr?.data[0].order_items ? this.fb.array(this.getOrderEdit(arr?.data[0].order_items)) : this.fb.array(
          [this.initOrder(arr?.data[0].order_items)]
        ),
        notes:[arr?.data[0].notes]
      });
       //this.updateAvailableServices();
      this.formdata.get('type_pembayaran')?.valueChanges.subscribe(tipe => {
        const bayar = this.formdata.get("pembayaran_sebagian")!;
        if(tipe == "sebagian"){
          this.formdata.patchValue({pembayaran_sebagian:''});
          this.formdata.get("pembayaran_sebagian")?.setValidators(Validators.required);
        }else if(tipe == 'lunas'){
          this.formdata.patchValue({
            pembayaran_sebagian:this.helper.formatRupiah(this.getTotalAmount())
          })
          this.formdata.get("pembayaran_sebagian")?.clearValidators();
        }else{
          this.formdata.patchValue({
            pembayaran_sebagian:this.helper.formatRupiah(0)
          });
          this.formdata.get("pembayaran_sebagian")?.clearValidators();
        }
        this.formdata.get("pembayaran_sebagian")?.updateValueAndValidity();
      });
      this.isloading.set(false);
      if(this.isEdit){
        if(res_pay){
          setTimeout(()=>{
            this.formdata.get('type_pembayaran')?.setValue(res_pay);
            this.formdata.get('pembayaran_sebagian')?.setValue(this.helper.formatRupiah(arr?.data[0].paid));
          },100);
        }
      }
    });
  }

  blurPembayaran(){
    const type = this.formdata.get('type_pembayaran')?.value;
    if(type == 'sebagian'){
      const v = this.formdata.get("pembayaran_sebagian")?.value;
      const r = v.replaceAll("Rp","").replaceAll(".","").toString();
      if(r){
        if(parseInt(r) >= this.getTotalAmount()){
          alert("Input Not Valid");
          this.formdata.patchValue({
            pembayaran_sebagian:this.helper.formatRupiah(0)
          })
          return;
        }
        this.formdata.patchValue({
          pembayaran_sebagian:this.helper.formatRupiah(parseInt(r.trim()))
        })
      }
    }
  }

  get phone(){
    return this.formdata.get('phone');
  }

  get name(){
    return this.formdata.get('name');
  }

  get pembayaran_sebagian(){
    return this.formdata.get("pembayaran_sebagian");
  }

  get orders() {
    return this.formdata.get('orders') as FormArray;
  }

  getOrderEdit(data:any){
    const x = [];
    if(data){
      if(data.length){
        for(let i = 0; i < data.length; i++){
          x.push(this.initOrder(data[i]));
        }
      }
    }
    return x;
  }

  initOrder(data?:any){
    return this.fb.group({
      item_id:[data?.service_id],
      item_name:[data?.item_name],
      delivery_time:[data?.delivery_time],
      pickup_time:[data?.pickup_time],
      unit:[data?.unit],
      quantity:[data?.quantity],
      status:[data?.status],
      notes:[data?.notes],
      price_per_unit:[data?.price_per_unit ?? ''],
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
    // const fnd = this.orders.controls.find((d:any)=>{
    //   return d.get("item_id")?.value == value;
    // });
    // console.log(fnd?.value.item_id,fnd?.value);
    // if(typeof fnd !== 'undefined'){
    //   this.orders.at(i).patchValue({
    //       item_id:'',
    //       item_name:'',
    //       price_per_unit:'',
    //       unit:'',
    //       status:'pending',
    //       delivery_time:this.formatDateTime(new Date()),
    //       pickup_time:'',
    //       quantity:1,
    //       notes:'',
    //       duration:'',
    //       service:''
    //   });
    //   this.cd.detectChanges();
      
    //   alert(`${fnd.get("item_name")?.value} Sudah dipilih, harap pilih service lain`);
    //   return;
    // }
    const txt = val.target.options[val.target.selectedIndex].text;
    if(value){
      const req = this.dataservice.find((s:any)=>s.value == parseInt(value));
      console.log(req);
      this.orders.at(i).patchValue({
          item_id:parseInt(value),
          item_name:txt,
          price_per_unit:req?.price,
          unit:req?.unit,
          status:'pending',
          delivery_time:this.formatDateTime(new Date()),
          pickup_time:this.formatDateTime(new Date(Date.now() + parseInt(req?.duration) * 24 * 60 * 60 * 1000)),
          duration:req?.duration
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

  async submitForm(open?: any){
   if(this.formdata.valid){
     const allOrdersx = this.formdata.get('orders')?.value || [];
     if(allOrdersx[0].item_id == null || allOrdersx[0].quantity == null){
      const x = [];
      if(allOrdersx[0].item_id == null){
        x.push("Service");
      }
      if(allOrdersx[0].quantity == null){
        x.push("Quantity");
      }
      alert(`Please Select ${x.join(" And ")}`);
      
      return;
     }
     if(this.formdata.value?.type_pembayaran == ""){
      alert("Please Check Your Form");
      return;
     }
     if(this.formdata.value?.type_pembayaran == 'sebagian'){
      const ps = parseInt(this.formdata.value?.pembayaran_sebagian?.toString().replaceAll("Rp","").replaceAll(".","").replaceAll(" ",""));
      if(ps > this.getTotalAmount()){
        alert("Pembayaran harus lebih kecil");
        return;
      }
     }
     if(open){
        this.openPopup();
        return;
      }
     const allOrders = this.formdata.get('orders')?.value || [];
     if(allOrders[0]['item_id'] != null){
       let filteredOrders = allOrders.filter((order: any) => order.item_id && order.item_id !== '');
       const h = Math.max(...filteredOrders.map((item: any) => item.duration));
       this.formdata.value['pickup_time'] = this.formatDateTime(new Date(Date.now() + h * 24 * 60 * 60 * 1000));
       this.formdata.value['delivery_time'] = this.formatDateTime(new Date());
       filteredOrders = filteredOrders.map((d:any)=>({...d,service_id:d.item_id}));
       filteredOrders.forEach((i: any)=>{
          ["item_id","service","duration"].forEach((d: any)=> delete i[d]);
       });
       const amount = this.formdata.get("pembayaran_sebagian")?.value;
       let res_amount = amount.replaceAll("Rp","").replaceAll(".","").trim();
       const pay_method = this.formdata.get("type_pembayaran")?.value;
       let res_payment = '';
       if(pay_method == 'lunas'){
        res_payment = 'paid';
        res_amount = this.getTotalAmount();
       }else if(pay_method == 'sebagian'){
        res_payment = 'partial_paid';
       }else{
        res_payment = 'unpaid';
        res_amount = 0;
       }
       const res = {
        ...this.formdata.value,
        order_items:filteredOrders,
        amount:parseInt(res_amount),
        payment_status:res_payment,
        method:pay_method != 'belum' ? 'cash' : '-',
        email:this.dataSendEmail,
        is_online:'N',
        is_active:'Y'
       };
       if(this.isEdit && this.orderNum){
        res.order_number = this.orderNum;
       }
       delete res.type_pembayaran;
       delete res.pembayaran_sebagian;
       delete res.orders;
       
       const request:any = await this.srv.onSubmitOrder(res,this.isEdit);
       this.formdata.reset();
       this.orders.clear();
       this.addItem();
       return request;
     }else{
      alert("Please Insert Item Order");
     }
   }else{
    alert("Please Check your form");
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

  dataServiceSelected(id:any){
    const x = this.orders.value.find((d:any)=>parseInt(d.item_id) == parseInt(id));
    if(x) return true;
    return false;
  }

  deleteRow(i:any){
    this.orders.removeAt(i);
    if(this.orders.value.length == 0){
      this.orders.push(this.initOrder());
      this.formdata.patchValue({
        pembayaran_sebagian:'',
        type_pembayaran:''
      });
    }else{
      const type = this.formdata.get('type_pembayaran')?.value;
      if(type == 'lunas'){
        this.formdata.patchValue({
          pembayaran_sebagian:this.helper.formatRupiah(this.getTotalAmount())
        });
      }
    }
  }

  getAvailAdd(){
    if(this.orders.length){
    const x = this.orders.at(-1).get("item_id")?.value;
    if(this.orders.length == this.dataservice.length) return false;
    if(!x) return false;
    return true;
    }
    return false;
  }

  openPopup(){
    const modalEl = document.getElementById('myModal')!;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  sendBarcode(){
    this.submitForm().then(async(v:any)=>{
      if(v.status){
        const number = '62811515111';
        const msg = window.location.origin+"/verify_pickup";
        const text = 'Halo, ini pesan dari Angular! \n buka '+msg+' Link Open Barcode';
        const url = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
        const modalEl = document.getElementById('myModal')!;
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
        alert("Insert Successfully");
        this.srvmenu.onGetTransPending();
        if(this.srvmenu.cekAuthAction('order',"read")){
          this.route.navigate(['order-detail/'+v.data[0].order_number]);
        }else{
          this.route.navigate(['dynamic/order-list/list']);
        }
        // buka di tab baru
        //window.open(url, '_blank');
      }else{
        alert("Error With Status Code "+v.code);
      }
    });
  }

  async scanqr(){
    this.route.navigate(['scanqr']);
  }

  onlyNumber(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
  }
}
