import { Component, signal,inject, AfterViewInit, ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup,FormControl, FormArray,FormsModule, Validators, ReactiveFormsModule,NgForm } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { VerifyService } from './verify-service';
import { OverlayService } from '../overlay/overlay-service';
import { Helper } from '../helper';
@Component({
  selector: 'app-verify',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './verify.html',
  styleUrl: './verify.css',
})
export class Verify implements AfterViewInit {
  fb = inject(FormBuilder);
  formdata!: FormGroup; 
  datauser = '';
  password = '';
  base64 = signal<string | null>(null);
  state = signal('need-verify');
  service = inject(VerifyService);
  listdata: any[] = [];
  orderList:any[] = [];
  loadingList = signal(false);
  platform = inject(PLATFORM_ID);
  overlay = inject(OverlayService);
  cdr = inject(ChangeDetectorRef);
  dataOutletSelected:any = {};
  helper = inject(Helper);
  detaildata:{ [key: string]: any, order_items:any[] } = {order_items: []};
  tab = signal('listing');
  search:string = '';
  listSearch = signal<any[]>([]);
  listOutlet:any = [];
  outletSelected = '';
  listService:any = [];
  dataOrder = {
    name:'',
    alamat:'',
    service:'',
    outlet_id:''
  };
  dataUserRegis = {
    phone:'',
    name:'',
    email:'',
    address:'',
    password:'',
    outlet_id:0
  };
  dataOutlet:any = [];
  historyOrder:any = []; 
  async ngAfterViewInit(){
    if(isPlatformBrowser(this.platform)){
      const user = sessionStorage.getItem('user');
      if(user){
        const dataSessUser = JSON.parse(user);
        setTimeout(()=>{
          this.datauser = dataSessUser.user;
          this.listdata = dataSessUser.outlet;
          this.listOutlet = dataSessUser.outlet;
          if(this.listOutlet[0]['outlets'].length || typeof this.listOutlet[0]['outlets'] === 'undefined'){
            this.historyOrder = Array.from(new Map(this.listOutlet[0]['outlets'].map((i:any) => [i.outlet_id,i])).values());
          }
          this.state.set('searchOrselectOutlet');
        },500);
      }
    }
  }

  // async onValidate(){
  //   this.overlay.show();
  //   const request:any = await this.service.onValidateUser2(this.datauser)
  //   console.log(request);
  //   const userLogin = sessionStorage.getItem('user');
  //   if(request.status || request.code == 404){
  //     sessionStorage.setItem('user',JSON.stringify({user:this.datauser}));
  //     if(request.code != 404){
  //       this.listdata = request.data;
  //       this.listOutlet = request.user
  //       console.log(this.listOutlet,this.listdata);
  //       this.historyOrder = Array.from(new Map(this.listOutlet['outlets'].map((i:any) => [i.outlet_id,i])).values());
  //     }
  //     this.state.set('searchOrselectOutlet');
  //   }
  //   this.overlay.hide();
  // }

  async verify(){
    this.overlay.show();
    //endpoint verify customer untuk dapatkan order id + status, klo done jangan tampilkan barcode
    if(this.datauser == '' || isNaN(parseInt(this.datauser))){
      setTimeout(()=>{
        alert('Harap Isi No handphone');
      },1000);
      this.overlay.hide();
      return;
    }
    const request:any = await this.service.onValidateUser(this.datauser,this.password)
    const userLogin = sessionStorage.getItem('user');
    if(request.status || request.code == 404){
      sessionStorage.setItem('user',JSON.stringify({user:this.datauser,data:request.data,outlet:request.user}));
      this.listdata = request.user;
      this.listOutlet = request.user;
      this.historyOrder = Array.from(new Map(this.listOutlet[0]['outlets'].map((i:any) => [i.outlet_id,i])).values());
      
      this.state.set('searchOrselectOutlet');
    }
    this.overlay.hide();
  }

  downloadImage() {
    if (!this.base64()) return;

    const link = document.createElement('a');
    link.href = this.base64()!;
    link.download = 'qrcode.png';
    link.click();
  }

  async barcode(id:any){
      const req: any = await this.service.onGetDataBarcode(id);
      const x = this.listdata.find((v:any)=>v.order_number == id);
      this.detaildata = x;
      this.base64.set(req.base64);
      this.state.set('verify_ok');
  }

  changeTab(val:string){
    if(val == 'order'){
      this.createForm();
    }
    this.tab.set(val);
  }

  async toRegis(){
    this.overlay.show();
    const req:any = await this.service.onGetOutlet();
    this.overlay.hide();
    if(req.status){
      this.dataOutlet = req.data;
    } 
    this.state.set('register');
  }

  toLogin(){
    this.state.set("need-verify");
  }

  toList(){
    this.state.set("list");
  }

  submitOrder(){
    if(this.formdata.invalid){
      if(this.formdata.get('order_items')?.invalid){
        alert("Harap Isi Service");
      }else{
        alert("Harap Isi Form anda");
      }
      return;
    }
    if(this.order.length == 0){
      alert("Harap Isi Service");
      return;
    }
    if(Object.keys(this.dataOutletSelected).length > 0){
      if(this.dataOutletSelected['active_flag'] == 'P'){
        this.formdata.addControl('is_active', new FormControl('N'));
      }
    }else{
      this.formdata.addControl('is_active', new FormControl('N'));
    }
    const orders = this.order.value.map((i:any) => ({
      ...i,
      service_id:parseInt(i.service_id)
    }));
    this.formdata.value.order_items = orders;
    
    this.service.onSubmitOrder(this.formdata.value).then((res:any)=>{
      if(res.status){
        this.formdata.reset();
        alert("Submit Order Successfully");
        this.pilihOutlet(this.outletSelected);
        this.changeTab('listing');
      }else{
        if(typeof res.message !== 'undefined'){
          alert(res.message);
        }else{
          alert("Something Wrong!");
        }
      }

    });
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

  pilihOutlet(outletid:any){
    this.state.set("list");
    this.loadingList.set(true);
    this.outletSelected = outletid;

    const data = (this.listdata && this.listdata.length > 0) 
    ? this.listdata.filter(v => v.outlet_id == outletid) 
    : [];
    if(data.length){
      this.dataOutletSelected = data[0];
    }else{
      this.dataOutletSelected = {};
    }
    console.log(data);
    setTimeout(()=>{
      this.service.onOrderByPhone(this.datauser,outletid).then((v:any)=>{
          this.orderList = v.data;
          this.loadingList.set(false);
      });
      this.service.onGetServiceType(outletid).then((s:any)=>{
        if(s.data != null){
          this.listService = s.data;
        }
      });
    },1000);
  }

  isEmptyData(data:any){
    if(data == null) return true;
    return Object.keys(data).length > 0 ? false : true ;
  }

  async searchOutlet(){
    if(this.search){
      const resData:any = await this.service.onSearchOutler(this.search);
      if(resData?.status){
        if(resData?.data != null){
          if(resData.data.length > 0){
            this.listSearch.set(resData?.data);
          }else{
            this.listSearch.set(['notfound']);  
          }
        }else{
          this.listSearch.set(['notfound']);
        }
      }
    }else{
      this.listSearch.set([]);
    }
  }

  createForm(){
    console.log(this.listdata);
    this.formdata = this.fb.group({
      phone:[this.datauser, Validators.required],
      outlet_id:[this.outletSelected],
      name:[this.listdata[0]?.name,Validators.required],
      address:[this.listdata[0]?.address,Validators.required],
      payment_status:['unpaid'],
      method:['cash'],
      amount:[0],
      is_online:['Y'],
      customer_id:[this.listdata[0]?.customer_id],
      order_items:this.fb.array([]),
      pickup_time:[this.formatDateTime(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000))],
      delivery_time:[this.formatDateTime(new Date())],
    });
  }

  get order(): FormArray{
    return this.formdata.get('order_items') as FormArray;
  }

  initOrder(){
    return this.fb.group({
      service_id:['',Validators.required],
      item_name:[''],
      status:['pending'],
      pickup_time:[this.formatDateTime(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000))],
      delivery_time:[this.formatDateTime(new Date())],
      quantity:[1],
      duration:[3],
      price_per_unit:[0],
      unit:[''],
      notes:['']
    })
  }

  disableService(srvid:any){
    const d = this.order.value.find((x:any)=>x.service_id == srvid);
    if(d) return true;
    return false;
  }

  changeSrv(e:any,index:any){
    const select = e.target as HTMLSelectElement;
    const text = select.options[select.selectedIndex].text;
    const srvid = select.value;
    const srv = this.listService.find((s:any)=>s.service_id == srvid);
    this.order.at(index).patchValue({item_name:text,price_per_unit:srv.price,unit:srv.unit});
    console.log(this.order.at(index));
  }

  availAdd(){
    if(this.order.length){
      const x = this.order.at(-1).get("service_id")?.value;
      if(this.order.length == this.listService.length) return false;
      if(!x) return false;
      return true;
    }
    return true;
  }

  addService(){
    this.order.push(this.initOrder());
  }

  delOrder(i:any){
    this.order.removeAt(i);
  }

  async registUser(){
    this.overlay.show();
    const x = this.dataUserRegis['outlet_id'].toString();
    this.dataUserRegis['outlet_id'] = parseInt(x);
    console.log(this.dataUserRegis);
    const req:any = await this.service.onRegisUser(this.dataUserRegis);
    if(req.status){
      alert("Register Successfully");
      window.location.reload();
    }else{
      this.overlay.hide();
      alert("Register Failed");
    }
  }

  onLogout(){
    sessionStorage.removeItem('user');
    window.location.reload();
  }


}
