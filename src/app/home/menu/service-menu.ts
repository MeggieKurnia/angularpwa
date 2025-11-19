import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServiceMenu {

  private http = inject(HttpClient);
  

  async onGetMenu(){
    return await firstValueFrom(this.http.get('api/listof/menu', {withCredentials:true}));
  }
}
