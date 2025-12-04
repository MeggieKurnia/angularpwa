import { Component, signal,inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VerifyService } from './verify-service';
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

  async verify(){
    //endpoint verify customer untuk dapatkan order id + status, klo done jangan tampilkan barcode
    const req:any = await this.service.onValidateUser(this.datauser);
    console.log(req);
    return;
    if(this.datauser == '111100'){

      const req: any = await this.service.onGetDataBarcode('123');
      this.base64.set(req.base64);
      this.state.set('verify_ok');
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

}
