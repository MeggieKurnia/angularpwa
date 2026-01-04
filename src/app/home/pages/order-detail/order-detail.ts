import { Component, inject, signal, OnInit, NgZone, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { OrderService } from '../order/order-service';
import { ActivatedRoute,Router } from '@angular/router';
import { CommonModule, Location,  } from '@angular/common'
import { FormsModule } from '@angular/forms';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { NgbDatepickerModule, NgbInputDatepicker, NgbDateStruct,NgbTimepickerModule, NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { Helper } from '@app/helper';

declare var bootstrap: any;

@Component({
  selector: 'app-order-detail',
  imports: [CommonModule,NgbDatepickerModule, NgbTimepickerModule, FormsModule],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail implements OnInit, AfterViewInit {

  service = inject(OrderService);
  router = inject(Router);
  srvmenu = inject(AuthServiceMenu);
  location = inject(Location);
  isloading = signal(true);
  route = inject(ActivatedRoute);
  helper = inject(Helper);
  dataOrder:any = {};
  loadingPopup = signal(false);
  dropdownRak:any[][] = [];
  viewDropdownRak:any[] = [];
  dropdownStatus:any[][] = [];
  viewDropdownStatus:any[] = [];
  dataSelected:any[] = [];
  statusSelected:any = '';
  popupId:any = '';
  ngZone = inject(NgZone);
  currStatus:{ordId:any, value:any}[] = [];
  showdatepicker = false;
  cdr = inject(ChangeDetectorRef);
  minDate: NgbDateStruct = {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    day: new Date().getDate()
  };
  datenow!: NgbDateStruct;
  orderPopup:any[]= [];
  datastatus:any[] = [
    {
      id:"pending",title:"Pending"
    },
    {
      id:"washing",title:"Washing"
    },
    {
      id:"done",title:"Done"
    },
    {
      id:"cancelled",title:"Cancel"
    }
  ];
  calender = inject(NgbCalendar);
  paid:any = signal(null);
  repayment:any = '';
  sbayar:boolean = false;
  ngOnInit(){
    this.datenow = this.minDate;
  }

  ngAfterViewInit(){
    this.route.paramMap.subscribe(async (param) => {
      const num = param.get("id")!;
      if(!num){
        alert("Not Found");
        this.router.navigate(['welcome']);
      }
      this.service.onGetByOrderNum(num).then((res:any)=>{
        if(res.code == 403){
          this.location.back();
        }
        if(res.data){
          this.dataOrder = res.data[0];
          this.paid.set(this.helper.formatRupiah(this.dataOrder.partially_paid));
          if(this.dataOrder['order_items'] != null){
            console.log(this.dataOrder.payment_status);
            this.dataOrder['order_items'].forEach((v:any)=>{
              this.dropdownRak.push(v.order_item_id);
              this.dropdownStatus.push(v.order_item_id);
              this.dataSelected.push({order_item_id:v.order_item_id,status:v.status,rack_id:v.rack_id, service_id:v.service_id});
              this.currStatus.push({ordId:v.order_item_id, value:{status:v.status,rak:v.rack_id}});
            });
          }
        }
        this.isloading.set(false);
        this.cdr.detectChanges();
      });
    });
  }

  onRepayment(e:any){
    const val = e.target.value;
    if(val){
      const x = parseInt(val.toString().replaceAll("Rp","").replaceAll(".","").replaceAll(" ",""));
      this.repayment = this.helper.formatRupiah(x);
      const total_payment = x + (this.dataOrder?.paid ?? 0);
      if(total_payment > this.dataOrder.total_amount){
        alert('Input Invalid');
        this.repayment = '';
        e.target.value='';
      }
      this.cdr.detectChanges();
    }else{
      this.repayment = '';
    }
  }


  back(){
    this.location.back();
  }

  openPopup(status:string,index:any){
    const modalEl = document.getElementById('myModal')!;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
    this.loadingPopup.set(true);
    this.service.onGetRak().then((res:any)=>{
      this.statusSelected = '';
      this.popupId = index;
      this.dropdownRak[index] = res.data;
      //console.log(res.data);
      if(this.viewDropdownRak.length == 0){
        this.viewDropdownRak.push(...res.data);
      }
      // if(status.toLowerCase() != 'pending'){
      //   this.dropdownStatus[index] = [
      //     {"id":"onprogress","title":"On Progress"},
      //     {"id":"done","title":"Done"},
      //   ];
      //   this.viewDropdownStatus = this.dropdownStatus[index];
      // }else if(status.toLowerCase() == 'onprogress'){
      //   this.dropdownStatus[index] = [
      //     {"id":"done","title":"Done"}
      //   ];
      //   this.viewDropdownStatus = this.dropdownStatus[index];
      // }
      this.viewDropdownStatus = this.datastatus;
      this.loadingPopup.set(false);
    });
  }

  setStatus(e:any){
    const val = e.target.value;
    const obj = this.dataSelected.find(x=>x.order_item_id == this.popupId);
    if(obj){
      obj.status=val;
    }
    if(val != 'done'){
      //this.dataSelected[this.popupId].rak = '';
    }
   
    this.statusSelected = val;
  }

  setRak(e:any){
    const val = e.target.value;
    const obj = this.dataSelected.find(x=>x.order_item_id == this.popupId);
    if(obj){
      obj.rack_id=parseInt(val);
    }
  }

  get status(){
    return this.statusSelected;
  }

  onlyNumber(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
  }

  updateData(done:boolean = false){
    if(done){
      if(this.dataOrder.payment_status?.toString().toLowerCase() == 'partial paid' && this.dataOrder.partially_paid > 0){
        if(this.sbayar){
          const c = confirm('Are you sure?');
          if(!c) return;
          this.setDone();
        }else{
          alert('Please check sudah bayar');
        }
      }else{
        const crm = confirm('Are you sure?');
        if(!crm) return;
        this.setDone();
      }
    }else{
      const curr = this.currStatus.find((c:any)=>c.ordId == this.popupId);
      if(curr){
        const obj = this.dataSelected.find(x=>x.order_item_id == this.popupId);
        if(obj.status == 'done'){
          if(obj.rack_id == 0 || isNaN(obj.rack_id)){
            alert("Input Rak Not Valid");
            return;
          }
        }
        if(obj){
          if(typeof obj?.rak !== 'undefined'){
            curr.value={...{rak:obj.value.rak}};
          }
        }
        curr.value.status = this.statusSelected;
      }
    }
    const modalEl = document.getElementById('myModal')!;
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();
  }

  dataDisabled(id:any, status:any){
    const curr = this.currStatus.find((c:any)=>c.ordId == id);
    if(curr){
      if(curr.value.status == 'cancelled' && status != 'cancelled') return true;
      if(curr.value.status == 'washing' && status == 'pending') return true;
      if(curr.value.status == 'pending' && status == 'done') return true;
      return curr.value.status == status;
    }
    return false;
  }

  selectedData(id:any, x:any){
    const curr = this.currStatus.find((c:any)=>c.ordId == id);
    if(curr){
      return curr.value.status == x;
    }
    return false;
  }

  getStatusRow(ord:any){
    const c = this.currStatus.filter((d:any)=>d.ordId == ord);
    if(c){
      return c[0].value?.status;
    }
    return '-'
  }

  async submitEdit(){
    if(this.dataOrder.status.toLowerCase() == 'done'){
      this.openPopupDone();
    }else{
      const c = confirm('Are you sure ?');
      if(!c) return;
      let paystatus = this.dataOrder.payment_status.toString()?.toLowerCase().replaceAll(" ","_");
      let repay = 0;
      if(this.repayment){
        repay = parseInt(this.repayment.toString().replaceAll("Rp","").replaceAll(".","").replaceAll(" ",""));
        if(repay > this.dataOrder.total_amount){
          alert("Input Not Valid");
          return;
        }
        if(repay == this.dataOrder.total_amount){
          paystatus = 'paid';
        }else{
          paystatus = 'partial_paid';
        }
      }
      const data:{[key:string]:any} = {
        order_id:this.dataOrder.order_id,
        order_number:this.dataOrder.order_number,
        order_items:this.dataSelected,
        repayment:repay,
        payment_status:paystatus,
        method:this.dataOrder.method?.toString().toLowerCase()
      };
      
      if(!repay){
        delete data['repayment'];
      }
      //console.log(data); return;
      const req:any = await this.service.onSubmitEdit(data);
      if(req.status == true){
        this.srvmenu.onGetTransPending();
        alert("Update Successfully");
        //this.router.navigate([`dynamic/order-list/list`]);
        //this.router.navigate([`order-detail/${this.dataOrder.order_number}`]);
        window.location.reload();
      }else{
        alert("Update Failed With Status Code "+req.code);
      }
    }
  }

  showOrderCancel(){
    let res = true;
    for(let i = 0; i<this.dataSelected.length; i++){
      if (!['pending'].includes(this.dataSelected[i].status)){
        res = false;
        break;
      }
    }
    return res;
  }

  showOrderSubmit(){
    let res = false;
    const w = this.dataOrder.order_items;
    for(let i = 0; i<w.length; i++){
      if (!['cancelled','delivered'].includes(w[i].status)){
        res = true;
        break;
      }
    }
    return res;
  }

  isDoneAll(){
    let res = true;
    const w = this.dataOrder.order_items;
    for(let i = 0; i<w.length; i++){
      if (!['done','cancelled'].includes(w[0].status.toLowerCase())){
        res = false;
        break;
      }
    }
    return res;
  }

  async cancelOrder(){
    let c = confirm("are you sure?");
    if(c){
      this.dataSelected = this.dataSelected.map(f=>{ return {...f,status:'cancelled',rack_id:0 }; });
      this.submitEdit();
    }
  }

  openPopupDone(){
    this.orderPopup = this.dataOrder.order_items.map((k:any)=>{
      return {
        order_item_id:k.order_item_id,
        item_name:k.item_name,
        quantity:k.quantity,
        price_per_unit:k.price_per_unit,
        status:k.status,
        checked:k.status.toLowerCase() == 'done' ? true : false,
        use_delivery:k.status.toLowerCase() == 'done' ? true : false
      };
    });
    const modalEl = document.getElementById('myModalDone')!;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
     
  }


  onDateSelect(date: NgbDateStruct, dp: NgbInputDatepicker){
    this.datenow = date;
  }

  formatDate(date?: NgbDateStruct): string {
    if (!date) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(date.day)}-${pad(date.month)}-${date.year}`;
  }

  get displayDate(): string {
    if (!this.datenow) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    const res = `${pad(this.datenow.year)}-${pad(this.datenow.month)}-${this.datenow.day}`;
    return res;
  }

  async setDone(){
    const now = new Date();

    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const res = `${this.datenow.year}-${this.datenow.month}-${this.datenow.day} ${h}:${m}:${s}`;
    this.dataSelected = this.dataSelected.map((g:any)=>{
      const cek = this.orderPopup.find((s:any)=>s.order_item_id == g.order_item_id);
      if(cek){
        if(cek.use_delivery){
          return {...g,status:'delivered'};
        }else{
          return {...g,status:g.status};
        }
      }
      return g;
    });
    const paid = parseInt(this.paid().toString()?.replaceAll("Rp","").replaceAll(".",""));
    // console.log(this.dataSelected,paid);
    // return;
    const data = {
        order_id:this.dataOrder.order_id,
        order_number:this.dataOrder.order_number,
        delivery_time:res,
        order_items:this.dataSelected,
        repayment:paid,
        method:'cash',
        payment_status:'paid'
      };
      const req:any = await this.service.onSubmitEdit(data);
      const modalEl = document.getElementById('myModalDone')!;
      bootstrap.Modal.getInstance(modalEl)?.hide();
      if(req.status == true){
        alert("Update Successfully");
        //this.router.navigate([`dynamic/order-list/list`]);
        //this.router.navigate([`order-detail/${this.dataOrder.order_number}`]);
        window.location.reload();
      }else{
        alert("Update Failed With Status Code "+req.code);
      }
  }

  setOrderDelivered(e:any){
    const ck = e.target;
    let x = this.orderPopup.find((k:any)=>k.order_item_id == ck.value);
    if(x){
      if(ck.checked){
        x.use_delivery = true;
      }else{
        x.use_delivery = false;
      }
    }
  }

  deliveryValidate(){
    let x = true;
    const data = this.orderPopup
    const len = data.length;
    for(let i=0 ;i<len; i++){
      if(data[i].use_delivery){
        x = false;
      }
    }
    return x;
  }

  sudhBayar(){
    return this.sbayar;
  }

  xbayar(e:any){
    const ck = e.target;
    console.log(ck.checked);
    this.sbayar = ck.checked;
  }

}
