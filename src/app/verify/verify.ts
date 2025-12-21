import { Component, signal,inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VerifyService } from './verify-service';
import { Helper } from '../helper';
@Component({
  selector: 'app-verify',
  imports: [CommonModule, FormsModule],
  templateUrl: './verify.html',
  styleUrl: './verify.css',
})
export class Verify {

  datauser = '';
  base64 = signal<string | null>(null);
  state = signal('need-verify');
  service = inject(VerifyService);
  listdata: any[] = [];
  helper = inject(Helper);
  detaildata:{ [key: string]: any, order_items:any[] } = {order_items: []};
  tab = signal('listing');

  async verify(){
    //endpoint verify customer untuk dapatkan order id + status, klo done jangan tampilkan barcode
    const request:any = await this.service.onValidateUser(this.datauser)
    if(request.status){
      this.listdata = request.data;
      // const req: any = await this.service.onGetDataBarcode(request.order_number);
      // this.base64.set(req.base64);
      this.state.set('list');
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

}
