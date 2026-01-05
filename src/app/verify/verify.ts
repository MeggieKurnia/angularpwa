import { Component, signal,inject, AfterViewInit, ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, FormArray,FormsModule, Validators, ReactiveFormsModule,NgForm } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { VerifyService } from './verify-service';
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
  base64 = signal<string | null>(null);
  state = signal('need-verify');
  service = inject(VerifyService);
  listdata: any[] = [];
  loadingList = signal(false);
  platform = inject(PLATFORM_ID);
  cdr = inject(ChangeDetectorRef);
  helper = inject(Helper);
  detaildata:{ [key: string]: any, order_items:any[] } = {order_items: []};
  tab = signal('listing');
  search:string = '';
  listSearch = signal<any[]>([]);
  outletSelected = '';
  listService:any = [];
  dataOrder = {
    name:'',
    alamat:'',
    service:'',
    outlet_id:''
  };
  historyOrder:any = []; 
  async ngAfterViewInit(){
    if(isPlatformBrowser(this.platform)){
      const user = sessionStorage.getItem('user');
      if(user){
        const dataSessUser = JSON.parse(user);
        setTimeout(()=>{
          this.datauser = dataSessUser.user;
          this.verify();
        },500);
      }
    }
  }

  async verify(){
    //endpoint verify customer untuk dapatkan order id + status, klo done jangan tampilkan barcode
    if(this.datauser == '' || isNaN(parseInt(this.datauser))){
      alert('Harap Isi No handphone');
      return;
    }
    const request:any = await this.service.onValidateUser(this.datauser)
    const userLogin = sessionStorage.getItem('user');
    if(request.status){
      if(!userLogin){
        sessionStorage.setItem('user',JSON.stringify({user:this.datauser}));
      }
      this.listdata = request.data;
      this.historyOrder = Array.from(new Map(this.listdata.map(i => [i.outlet_id,i])).values());
      this.state.set('searchOrselectOutlet');
    }else{
      if(request.code == 404){
        if(!userLogin){
          sessionStorage.setItem('user',JSON.stringify({user:this.datauser}));
        }
        this.state.set('searchOrselectOutlet');
      }else{
        alert("Failed");
      }
    }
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
    const orders = this.order.value.map((i:any) => ({
      ...i,
      service_id:parseInt(i.service_id)
    }));
    this.formdata.value.order_items = orders;
    this.service.onSubmitOrder(this.formdata.value).then((res:any)=>{
      console.log(res);
      if(res.status){
        this.formdata.reset();
        alert("Submit Order Successfully");
        this.pilihOutlet(this.outletSelected);
        this.changeTab('listing');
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
    setTimeout(()=>{
      this.service.onOrderByPhone(this.datauser,outletid).then((v:any)=>{
          this.listdata = v.data;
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

  onLogout(){
    sessionStorage.removeItem('user');
    window.location.reload();
  }

}
