import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerifyService {
  private http = inject(HttpClient);

  async onValidateUser(num:any){
    return await firstValueFrom(this.http.post('/api/validate/',{phone:num}));
  }

  async onGetDataBarcode(id:string){
    return await firstValueFrom(this.http.get('/api/barcode/'+id));
  }
}
