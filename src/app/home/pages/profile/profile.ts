import { Component,ViewChild, inject, OnInit, signal, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule} from '@angular/common';
import {  RouterModule, Router} from '@angular/router';
import {ProfileService} from './profile-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';
import { ChartConfiguration,ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-profile',
  imports: [CommonModule,RouterModule, BaseChartDirective],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit, AfterViewInit {
  @ViewChild(BaseChartDirective) chart: BaseChartDirective<'bar'> | undefined;
  srv = inject(ProfileService);
  isloading = signal(true);
  route = inject(Router);
  srvmenu = inject(AuthServiceMenu);
  cdf = inject(ChangeDetectorRef);
  totalPending = signal(0);
  data:any = {};
  isMaster:boolean = false;
  dashboardMaster:any = {};
  barChartType = 'bar' as const;
  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    // We use these empty structures as placeholders for dynamic theming.
    scales: {
      x: {},
      y: {
        min: 10,
      },
    },
    plugins: {
      legend: {
        display: true,
      }
    },
  };
  barChatTotalUser:ChartData<'bar'> = {
    labels: [],
    datasets: []
  };


  ngOnInit(){
    
  }

  ngAfterViewInit(){
    this.srv.onGetDataUser().then(async(v:any)=>{
      this.data.username = v.username;
      this.data.role = v.role_name;
      if(typeof v.role_name === 'undefined'){
        this.isMaster = true;
        this.cdf.detectChanges();
        const dataDashboard:any = await this.srv.onGetDashboardMaster();
        const total_outlet = dataDashboard.total_outlet;
        const total_user_outlet = dataDashboard.total_user_outlet;
        console.log(total_user_outlet);
        this.barChatTotalUser.labels = ['Total', 'Aktif', 'Nonaktif'];
        this.barChatTotalUser.datasets = [
          {
              data: [
                total_outlet.data['total_outlets'],
                total_outlet.data['total_active'],
                total_outlet.data['total_inactive']
              ],
              backgroundColor: ['#3b82f6', '#22c55e', '#ef4444']
          }
        ];
        setTimeout(()=>{
          this.isloading.set(false);
        },1000);
      }else{
        setTimeout(()=>{
          this.srvmenu.onGetTransPending();
          this.srvmenu.getTransPending$().subscribe((val:any)=>{
            if(val){
              if(val.data.length > 0){
                const f = val.data.filter((k:any) =>  k.status == 'pending').length;
                this.totalPending.set(f);
              }
            }
          });
          this.isloading.set(false);
          this.cdf.detectChanges();
       },1000);
      }
    });
  }


  goTo(val:string){
    console.log(`dynamic/order-list/list/${val}`);
    this.route.navigate([`dynamic/order-list/list/${val}`]);
  }
}
