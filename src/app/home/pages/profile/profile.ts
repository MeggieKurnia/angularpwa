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
  displayedValues:any = {};
  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    // We use these empty structures as placeholders for dynamic theming.
    responsive: true,
    scales: {
      x: {
        min:0
      },
      y: {
        min: 0,
        ticks: {
          // Menghilangkan koma atau angka desimal di sumbu Y
          stepSize: 1  
        },
      },
    },
    plugins: {
      title: {
        display: true,
        text: 'Data Outlet', // Ganti dengan judul yang sesuai
        font: {
          size: 18,  // Ukuran font judul
          weight: 'bold', // Berat font
          family: 'Arial', // Jenis font
        },
        padding: {
          top: 20,  // Jarak padding atas
          bottom: 20, // Jarak padding bawah
        },
        color: '#333' // Warna font
      },
      legend: {
        display: false,
      }
    },
  };
  public barChartTotalUser: ChartConfiguration<'bar'>['options'] = {
    // We use these empty structures as placeholders for dynamic theming.
    responsive: true,
    indexAxis:'y',
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          // Menghilangkan koma atau angka desimal di sumbu Y
          stepSize: 1  
        },
      },
      y: {
        min: 0,
      },
    },
    plugins: {
      title: {
        display: true,
        text: 'Data Total User Outlet', // Ganti dengan judul yang sesuai
        font: {
          size: 18,  // Ukuran font judul
          weight: 'bold', // Berat font
          family: 'Arial', // Jenis font
        },
        padding: {
          top: 20,  // Jarak padding atas
          bottom: 20, // Jarak padding bawah
        },
        color: '#333' // Warna font
      },
      legend: {
        display: false,
      }
    },
  };
  barChatTotalUser:ChartData<'bar'> = {
    labels: [],
    datasets: []
  };
  barChatTotalUserOutlet:ChartData<'bar'> = {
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
        this.barChatTotalUser.labels = ['Total', 'Aktif', 'Nonaktif'];
        this.barChatTotalUser.datasets = [
          {
              data: [
                total_outlet.data['total_outlets'],
                total_outlet.data['total_active'],
                total_outlet.data['total_inactive'] ?? 0
              ],
              backgroundColor: ['#3b82f6', '#22c55e', '#ef4444']
          }
        ];
        const len = total_user_outlet.data.length;
        this.barChatTotalUserOutlet.labels = total_user_outlet.data.map((i:any) => i.outlet_name);
        this.barChatTotalUserOutlet.datasets = [
          {
              data: total_user_outlet.data.map((i:any) => i.total_users),
              backgroundColor: ['#3b82f6', '#22c55e', '#ef4444'].sort(() => Math.random() - 0.5).slice(0, len)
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
