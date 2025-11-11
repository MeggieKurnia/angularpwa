import { Component, inject, PLATFORM_ID , OnInit, OnDestroy, AfterViewInit} from '@angular/core';
import {  RouterModule,RouterOutlet } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Sidebar } from './sidebar/sidebar';

declare var $: any;
@Component({
  selector: 'app-home',
  imports: [RouterOutlet,RouterModule,Sidebar],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class Home implements OnInit, OnDestroy,AfterViewInit{
   private platformId = inject(PLATFORM_ID);
   private scripts: HTMLScriptElement[] = [];
   user?: Record<string,any>;
  ngOnInit(){
    if(typeof window !== 'undefined'){
      this.user = JSON.parse(localStorage.getItem("user")!);
    }
  }

  ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
    const scripts = [
      '/assets/vendor/js/helpers.js',
      '/assets/js/config.js',
      '/assets/vendor/libs/jquery/jquery.js',
      '/assets/vendor/libs/popper/popper.js',
      '/assets/vendor/js/bootstrap.js',
      '/assets/vendor/libs/perfect-scrollbar/perfect-scrollbar.js',
      '/assets/vendor/js/menu.js',
      '/assets/vendor/libs/apex-charts/apexcharts.js',
      '/assets/js/main.js'
    ];

    // Fungsi untuk load script satu per satu
    const loadScript = (src: string) => {
      return new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => resolve();
        script.onerror = () => reject(`Failed to load ${src}`);
        document.body.appendChild(script);
      });
    };

    // Load semua script berurutan
    scripts.reduce((p, src) => p.then(() => loadScript(src)), Promise.resolve())
      .then(() => {
        $(document).ready(() => {
          (window as any)['Helpers']?.setAutoUpdate(true);
          $('.menu-link').click(()=>{
            $('.customizer-hide').removeClass('layout-menu-expanded');
          });
        });
      })
      .catch(err => console.error(err));
  }
  }

  ngOnDestroy() {
    //this.scripts.forEach(s => s.remove());
  }

}
