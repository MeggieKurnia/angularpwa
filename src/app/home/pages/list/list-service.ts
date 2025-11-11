import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ListService {
  private http = inject(HttpClient);
  async onGetList(param: string){
    return await firstValueFrom(this.http.get('api/listof/'+param, { withCredentials: true }));
  }
}
