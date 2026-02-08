import { Injectable,inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private http = inject(HttpClient);

  async onGetDataUser(){
    return firstValueFrom(this.http.get('/api/userdata'));
  }

  async onGetDashboardMaster(){
    const total_outlet = await firstValueFrom(this.http.get('/api/dashboard/master/total-outlet'));
    const total_user_outlet = await firstValueFrom(this.http.get('/api/dashboard/master/total-user-outlet'));
    return {
      total_outlet:total_outlet,
      total_user_outlet:total_user_outlet
    };
  }

  async onFilterDashboard(data:any){
    return await firstValueFrom(this.http.get('/api/dashboard/master/filter-dashboard',{params:data}));
  }

  async onGetOutlet(){
    return await firstValueFrom(this.http.get('/api/listof/outlet'));
  }
}
