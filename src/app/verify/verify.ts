import { Component, signal,inject, AfterViewInit } from '@angular/core';
import { FormsModule,NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VerifyService } from './verify-service';
import { Helper } from '../helper';
@Component({
  selector: 'app-verify',
  imports: [CommonModule, FormsModule],
  templateUrl: './verify.html',
  styleUrl: './verify.css',
})
export class Verify implements AfterViewInit {

  datauser = '';
  base64 = signal<string | null>(null);
  state = signal('need-verify');
  service = inject(VerifyService);
  listdata: any[] = [];
  helper = inject(Helper);
  detaildata:{ [key: string]: any, order_items:any[] } = {order_items: []};
  tab = signal('listing');
  search:string = '';
  listSearch = signal<any[]>([]);
  dataOrder = {
    name:'',
    alamat:'',
    service:'',
    outlet_id:''
  };
  historyOrder:any = []; 
  async ngAfterViewInit(){
    
  }

  async verify(){
    //endpoint verify customer untuk dapatkan order id + status, klo done jangan tampilkan barcode
    const request:any = await this.service.onValidateUser(this.datauser)
    if(request.status){
      this.listdata = request.data;
      this.dataOrder.name = this.listdata[0].name;
      this.dataOrder.alamat = this.listdata[0].adress;
      // const req: any = await this.service.onGetDataBarcode(request.order_number);
      // this.base64.set(req.base64);
      this.state.set('searchOrselectOutlet')
      console.log(this.datauser);
      await this.service.onHistoryOrder(this.datauser);;
      // if ('geolocation' in navigator) {
      //   navigator.geolocation.getCurrentPosition(
      //     position => {
      //       console.log('Latitude:', position.coords.latitude);
      //       console.log('Longitude:', position.coords.longitude);
      //     },
      //     error => {
      //       console.error('Error:', error);
      //     }
      //   );
      // }
    }else{
      alert("Failed");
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
    this.tab.set(val);
  }

  toList(){
    this.state.set("list");
  }

  submitOrder(form:NgForm){

  }

  pilihOutlet(){
    this.state.set("list");
  }

  async searchOutlet(){
    if(this.search){
      const resData:any = await this.service.onSearchOutler(this.search);
      if(resData?.status){
        if(resData?.data != null){
          this.listSearch.set(resData?.data);
        }else{
          this.listSearch.set(['notfound']);
          console.log(this.listSearch());
        }
      }
    }else{
      this.listSearch.set([]);
    }
  }

}
