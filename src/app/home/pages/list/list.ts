import { Component, inject, OnInit, signal, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule, formatDate, registerLocaleData} from '@angular/common';
import { ActivatedRoute,Router } from '@angular/router';
import { ListService } from './list-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { Action } from '../action/action';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../auth-service';
import localeId from '@angular/common/locales/id';
import { Helper } from '@app/helper';
import {
    NgbDatepicker, 
    NgbInputDatepicker, 
    NgbDateStruct, 
    NgbCalendar, 
    NgbDate,
    NgbDatepickerModule,
    NgbDateAdapter,
    NgbDateParserFormatter} from '@ng-bootstrap/ng-bootstrap';
import * as XLSX from 'xlsx';
//import { saveAs } from 'file-saver';
import { saveAs } from 'file-saver-es';
//import * as FileSaver from 'file-saver';

registerLocaleData(localeId, 'id-ID');

@Component({
  selector: 'app-list',
  imports: [CommonModule, Action, FormsModule, NgbDatepickerModule],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit, AfterViewInit {

  fromDate: NgbDate | null = null;
  toDate: NgbDate | null = null;
  hoveredDate: NgbDate | null = null;



 loading = signal(false);
 title = signal<string | null>(null);
 route = inject(ActivatedRoute);
 router = inject(Router);
 service = inject(ListService);
 auth = inject(AuthService);
 srvmenu = inject(AuthServiceMenu);
 header = signal<string[] | null>(null);
 data = signal<any | null>(null);
 key?:string[];
 useCreate = signal(false);
 useSearch = signal(false);
 txtsearch = '';
 loadingtable = signal(false);
 idActive = signal(null);
 helper = inject(Helper);
 accessForbidden = false;
 notfound = false;
 page:number = 1;
 totalPage:number = 0;
 totalRow:number = 0;
 itemPerpage:number = 10;
 loadingexport = signal(false);
 statusx:string = ''; 
 ngOnInit(){
  this.getData();
 }

 getData(){
    this.route.paramMap.subscribe(params => {
      this.header.set(null);
      this.data.set(null);
      this.useCreate.set(true);
      const slug = params.get("slug")!;
      this.statusx = params.get("status")!;
      this.loading.set(true);
      setTimeout(()=>{
        this.service.onGetList(slug!,null,0,this.itemPerpage,false,this.statusx).then((v: any)=> {
          this.idActive.set(v.userdata ?? null);
          this.title.set(slug);
          this.loading.set(false);
          if(v['status'] == true){
            this.accessForbidden = false;
            if(v['data'] != null && v['data'].length > 0){
              
              this.setHeaderTable(v,slug!);

              if(slug == 'order-list'){
                this.useSearch.set(true);
                this.page = v['page'] == 0 ? 1 : v['page'];
                this.totalPage = v['totalPages'];
                this.totalRow = v['totalRows'];
                
              }else{
                this.useSearch.set(false);
                this.page = 0;
                this.totalPage = 0;
                this.totalRow = 0;
              }
              
              this.data.set(v['data']);
             
              
            }else{
              //this.header.set(["Data Tidak Ditemukan"]);
              this.data.set(null);
            }

            if(slug != 'order-list'){
              this.useCreate.set(this.srvmenu.cekAuthAction(slug,"create") ?? false);
            }else{
              this.useCreate.set(false);
            }
            if(slug == 'outlet'){
              if(typeof v.hasoutlet === 'undefined'){
                this.useCreate.set(false);
              }
            }
            if(v['code'] == 403){
              this.accessForbidden = true;
              this.header.set(["Forbidden Access"]);
              this.useCreate.set(false);
            }
          }else{
            if(v['code'] == 403){
              this.accessForbidden = true;
            }else{
              this.notfound = true;
            }
          }

          
        }).catch((err: any)=>{
          if(err.status === 401){
            this.auth.onLogout().then((v:any)=>{
              alert("Session expired");
              this.router.navigate(['login']);
            });
          }else if(err.status == 403){
            this.accessForbidden = true;
            
          }else if(err.status == 404){
            this.notfound = true;
          }
          this.loading.set(false);
        });
      },100);
    });
 }

 ngAfterViewInit(){

 }

 setHeaderTable(v:any, slug:string){
    this.key = Object.keys(v['data'][0]);
    if(slug == 'outlet'){
      if(typeof v.hasoutlet !== 'undefined'){
        this.key = this.key.filter(k => !['updated_at','outlet_id','created_at'].includes(k));
        //console.log(Object.keys(v['data'][0]));
        this.header.set(['Kode Outlet', 'Nama Outlet', 'address', 'email', 'contact number',  'active flag', 'action']);
      }else{
        this.key = this.key.filter(k => !['outlet_code','updated_at','outlet_id','created_at'].includes(k));
        this.header.set(['Nama Outlet','address','email','contact number','active flag','Action']);
      }
    }
    if(slug == "customer"){
      if(typeof v.hasoutlet !== 'undefined'){
        this.key = this.key.filter(k => !['outlet_id','customer_id','active_flag','created_at','updated_at','address'].includes(k));
        this.header.set([ "name", "phone", "email", "outlet_code", "outlet_name", "action" ]);
      }else{
        this.key = this.key.filter(k => !['outlet_id','outlet_code','outlet_name','customer_id','active_flag','created_at','updated_at','address'].includes(k));
        this.header.set(['Name','phone','email','Action']);
      }
    }
    if(slug == "rack"){
      if(typeof v.hasoutlet !== 'undefined'){
        this.key = this.key.filter(k => !['rack_id'].includes(k));
        this.header.set([ "outlet_code", "outlet_name", "rack_code", "rack_name", "description", "is_active", "is_used", "max_load", "created_at", "updated_at",'action']);
      }else{
        this.key = this.key.filter(k => !['rack_id','outlet_code','outlet_name'].includes(k));
        this.header.set(['rack_code', 'rack_name', 'description', 'is_active', 'is_used', 'max_load', 'created_at', 'updated_at','action']);
      }
      
    }
    if(slug == 'service'){
      if(typeof v.hasoutlet !== 'undefined'){
        this.key = this.key.filter(k => !['service_id','outlet_id'].includes(k));
        this.header.set([ "outlet_code", "outlet_name", "service_code", "service_name", "unit", "price", "duration", "is_active", "remarks", "created_at","updated_at","action"]);
      }else{
        this.key = this.key.filter(k => !['service_id','outlet_id','outlet_code','outlet_name'].includes(k));
        this.header.set(['service_code', 'service_name', 'unit', 'price', 'duration', 'is_active', 'remarks', 'created_at', 'updated_at','action']);
      }
      
    }
    if(slug == 'user'){
      if(typeof v.hasoutlet !== 'undefined'){
        this.key = this.key.filter(k => ['outlet_name','outlet_code','username','active_flag'].includes(k));
        this.header.set(["outlet_name", "outlet_code","username", "active_flag",'action']);
      }else{
        this.key = this.key.filter(k => ['username','active_flag'].includes(k));
        this.header.set(['username', 'active_flag','action'])
      }
      
    }
    if(slug == 'role'){
      this.key = this.key.filter(k => !['role_id','created_at','updated_at','menu'].includes(k));
      this.header.set([ "role_name", "description", "is_active", "action"]);
      
    }
    if(slug == 'order-list'){

      if(typeof v.hasoutlet !== 'undefined'){
        //this.key = this.key.filter(k => !['is_online','order_items','order_id','outlet_id','customer_id'].includes(k));
        // this.key = ['order_number','outlet_code','outlet_name', 'name', 'phone', 'status', 'total_amount', 'paid', 'partially_paid', 'payment_status', 'notes', 'created_by','pickup_time'];
        // this.header.set(["order_number", "outlet_code", "outlet_name", "name", "phone","status", "adress", "email", "status", "pickup_time", "delivery_time","total_amount","paid","partially_paid","payment_status","method","paid_at","notes","created_by","action"])
        this.key = ["outlet_code","outlet_name",'order_number', 'name', 'phone', 'status', 'total_amount', 'paid', 'partially_paid', 'payment_status', 'notes', 'created_by','pickup_time'];
        this.header.set(["outlet_code","outlet_name",'order_number', 'name', 'phone', 'status','Total Amount','paid', 'partially_paid','payment_status','notes','created_by','pickup_time','action']);
      }else{
        //this.key = this.key.filter(k => !['is_online','order_items','order_id','outlet_id','customer_id','outlet_code','email','outlet_name','method','paid_at','delivery_time','adress'].includes(k));
        this.key = ['order_number', 'name', 'phone', 'status', 'total_amount', 'paid', 'partially_paid', 'payment_status', 'notes', 'created_by','pickup_time'];
        this.header.set(['order_number', 'name', 'phone', 'status','Total Amount','paid', 'partially_paid','payment_status','notes','created_by','pickup_time','action']);
      }
      
    }
    this.key.push('action');
 }

 titleList(){
  if(!this.accessForbidden) return this.title()! == 'order-list' ? 'List Order' : `List of ${this.ucTitle()}`;
  return '';
 }


 range(n: number) {
  return Array.from({ length: n });
 }

 callbackHeader(title:string):string{
  if(this.title() == 'outlet'){
    if(title == "outlet_code") return "Kode Outlet";
    else if(title == "outlet_name") return "Nama Outlet";
    else if(title == "created_at") return "Created At";
  }
  if(this.title() == 'menu'){
    if(title == 'parent_name') return "Menu Name";
  }
  return title.replaceAll("_"," ");
 }

 callbackRender(arr:any, kys: string){
  if(kys == 'action'){
    let act:{data:any,action:string[]} = {data:arr,action:[]};
    if(this.title() == 'user'){
      if(this.idActive() == arr.user_id){
        return {action:['edit'], data:arr};  
      }
    }else if(this.title() == 'order-list'){
      if(this.srvmenu.cekAuthAction('order',"read")){
        act.action.push("detail");
      }
      if(this.srvmenu.cekAuthAction(this.title()!,"update")){
        if(arr?.status?.toLowerCase() == 'pending'){
          act.action.push("edit");
        }
      }
      return act;
    }
    
    if(this.srvmenu.cekAuthAction(this.title()!,"delete") && this.title()! != 'outlet'){
      act.action.push("delete");
    }
    if(this.srvmenu.cekAuthAction(this.title()!,"update")){
      act.action.push("edit");
    }
    return act;
  }
  if(this.title() == 'outlet'){
    const vl = arr[kys];
    if(kys == 'created_at'){
      if(!vl) return "-";
      const dt = new Date(vl);
      const format = formatDate(dt, "EEEE dd MMM yyyy HH:mm:ss","id-ID")
      return format;
    }
    if(kys == 'active_flag'){
      if(vl == 'Y'){
       return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
  }
  if(this.title() == 'order-list'){
    const v = arr[kys];
    if(kys == 'status'){
      if(!v) return '-';
      if(v.toLowerCase() == 'cancelled'){
        return '<span class="badge bg-label-danger me-1">'+this.helper.ucfirst(v)+'</span>';
      }else{
        return '<span class="badge bg-label-primary me-1">'+this.helper.ucfirst(v)+'</span>';
      }
    }
    if(kys == 'phone'){
      return '<a href="https://wa.me/'+v+'" target="_blank">'+v+'</a>'
    }
    if(['total_amount','paid','partially_paid'].includes(kys)){
      return this.helper.formatRupiah(v);
    }
  }
  if(this.title() == 'menu'){
    const vl = arr[kys];
    if(kys == 'parent_is_active' || kys == 'child_is_active'){
      if(vl){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
  }
  if(["rack"].includes(this.title()!)) {
    const vl = arr[kys];
    if(kys == 'is_active'){
      if(vl == 'Y'){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
    if(kys == 'is_used'){
      if(vl == 'Y'){
        return '<span class="badge bg-label-danger me-1">TRUE</span>';
      }else{
        return '<span class="badge bg-label-primary me-1">FALSE</span>';
      }
    }
  }
  if(["service","role"].includes(this.title()!)){
    const vl = arr[kys];
    if(kys == 'is_active'){
      if(vl == "Y"){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
    if(kys == 'is_used'){
      if(vl){
        return '<span class="badge bg-label-danger me-1">TRUE</span>';
      }else{
        return '<span class="badge bg-label-primary me-1">FALSE</span>';
      }
    }
  }
  if(['user'].includes(this.title()!)){
    const vl = arr[kys];
    if(kys == 'active_flag'){
      if(vl == "Y"){
        return '<span class="badge bg-label-primary me-1">Active</span>';
      }else{
        return '<span class="badge bg-label-danger me-1">Inactive</span>';
      }
    }
  }
  return arr[kys];
 }

 actHandler(event: {type: string ; data: any}){
  let id:string = '';
  let slug = this.title()!;
  if(slug == 'customer'){
    id = event.data['customer_id'];
  }else if(slug == 'outlet'){
    id = event.data['outlet_id'];
  }else if(slug == 'rack'){
    id = event.data['rack_id'];
  }else if(slug == 'user'){
    id = event.data['user_id'];
  }else if(slug == 'service'){
    id = event.data['service_id'];
  }else if(slug == 'role'){
    id = event.data['role_id'];
  }else if(slug == 'order-list'){
    id = event.data['order_number'];
  }
  if(id){
    if(event.type === 'delete'){
      this.service.onDeleteData(slug, id).then((v:any)=>{
        if(v.status){
          alert("Delete Successfully");
        }else{
          alert("Delete Failed");
        }
        this.getData();
      }).catch((er:any)=>{
        alert("Elor");
      });
    }else if(event.type == 'edit'){
      if(slug == 'role'){
        this.router.navigate([`role/create/${id}`]);
      }else if(slug == 'order-list'){
        this.router.navigate([`order/${id}`]);
      }else{
        this.router.navigate([`dynamic/${slug}/form/edit/${id}`]);
      }
    }else if(event.type == 'detail'){
      this.router.navigate([`order-detail/${id}`]);
    }
  }else{
    alert("ID Not found");
  }
 }


 createForm(){
    const frm = this.title();
    if(frm){
      if(frm == 'role'){
        this.router.navigate([`${frm}/create`]);
      }else{
        this.router.navigate([`dynamic/${frm}/form/create`]);
      }
    }
 }

 ucTitle() {
    const txt = this.title()!;
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }

 searchData(pg:number = 0){
    this.loadingtable.set(true);
    const slug = this.title()!;
    this.service.onGetList(slug, this.txtsearch,pg,this.itemPerpage,false,this.statusx).then((v: any)=> {
      this.data.set(v['data']);
      this.page = v['page'] == 0 ? 1 : v['page'];
      this.totalPage = v['totalPages'];
      this.loadingtable.set(false);
      this.totalRow = v['totalRows'];
     
    });
  
 }

 pagesTo(pg:number){
  this.searchData(pg);
 }

 prevNext(type:string){
  if(type == 'prev'){
    if(this.page > 1){
      const p = this.page - 1;
      this.searchData(p);
    }
  }
  if(type == 'next'){
    if(this.totalRow > this.page){
      const p = this.page + 1;
      this.searchData(p);
    }
  }
 }

 onDateSelection(date: NgbDate,q:any) {
    if (!this.fromDate && !this.toDate) {
      console.log('a');
      this.fromDate = date;
    } else if (this.fromDate && !this.toDate && date.after(this.fromDate)) {
      this.toDate = date;
      q?.close();
    } else {
      this.fromDate = date;
      this.toDate = null;
    }
  }

  clearDate(){
    this.fromDate = null;
    this.toDate = null;
    this.hoveredDate = null;
  }

  isFrom(date: NgbDate): boolean {
    return this.fromDate ? date.equals(this.fromDate) : false;
  }

  isTo(date: NgbDate): boolean {
    return this.toDate ? date.equals(this.toDate) : false;
  }

  isRange(date: NgbDate): boolean {
    if (!this.fromDate) return false;

    if (this.toDate && date.after(this.fromDate) && date.before(this.toDate)) {
      return true;
    }

    // hover preview
    if (this.hoveredDate && !this.toDate && date.after(this.fromDate) && date.before(this.hoveredDate)) {
      return true;
    }

    return false;
  }

  formatRange(): string {
    if (!this.fromDate) return '';
    const from = `${this.fromDate.year}/${this.fromDate.month}/${this.fromDate.day}`;
    const to = this.toDate ? `${this.toDate.year}/${this.toDate.month}/${this.toDate.day}` : '';
    return to ? `${from} - ${to}` : from;
  }

  exportData(){
    const slug = this.title()!;
    this.loadingexport.set(true);
    this.service.onGetList(slug, this.txtsearch,0,10,true,this.statusx).then((v: any)=> {
      if(v['data']){
        const res = v['data'].map((val: any) => ({
          'Order Number': val.order_number,
          'Name': val.name,
          'Phone': val.phone,
          'Address': val.address,
          'Email': val.email,
          'Total Amount': val.total_amount,
          'Payment Status': val.payment_status,
          'Method': val.method,
          'Status':val.status?.toLowerCase(),
          'Note': val.notes,
          'Created By': val.created_by,
          'Total Item': val.order_items?.length
        }));

        // Buat worksheet dari data
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(res);

        // Set header secara manual
        const headers = ['Order Number', 'Name', 'Phone', 'Address', 'Email', 'Total Amount', 'Payment Status', 'Method', 'Note', 'Created By', 'Total Item'];
        headers.forEach((header, index) => {
          // Set header ke baris pertama
          const cell = ws[XLSX.utils.encode_cell({ r: 0, c: index })];
          if (cell) {
            cell.v = header; // Menambahkan nama header
            cell.s = {  // Styling header
              font: { bold: true },
              fill: { fgColor: { rgb: '4F81BD' } },
              alignment: { horizontal: 'center' }
            };
          }
        });

        // Buat workbook dan append worksheet
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

        // Convert workbook ke array binary
        const wbout: ArrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

        // Simpan dan download file
        const uniqueFilename = `data_${new Date().toISOString()}.xls`;
        const blob = new Blob([wbout], { type: 'application/octet-stream' });
        saveAs(blob, uniqueFilename);
      }
      this.loadingexport.set(false);
    });
  }

  changeStatus(e:any){
    const x = e.target.value;
    this.statusx = x;
    this.searchData();
  }

  perPageSelect(e:any){
    const d = e.target.value;
    this.itemPerpage = parseInt(d);
    this.searchData();
  }

}
