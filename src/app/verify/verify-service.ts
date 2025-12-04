import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerifyService {
  private http = inject(HttpClient);

  async onValidateUser(num:any){
    try{
      const httpOptions = {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          }),
          withCredentials:true
        };
        console.log(num);
        return await firstValueFrom(this.http.post('/api/validate',{phone:num}, httpOptions));
    }catch(er){
      console.log(er);
      return false;
    }
    
  }

  async onGetDataBarcode(id:string){
    return await firstValueFrom(this.http.get('/api/barcode/'+id));
  }
}
