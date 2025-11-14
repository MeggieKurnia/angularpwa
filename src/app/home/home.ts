import { Component, inject, PLATFORM_ID , OnInit, AfterViewInit, signal} from '@angular/core';
import {  RouterModule,RouterOutlet, Router } from '@angular/router';
import { isPlatformBrowser, CommonModule} from '@angular/common';
import { Sidebar } from './sidebar/sidebar';
import { AuthService } from '../auth-service';

declare var $: any;
@Component({
  selector: 'app-home',
  imports: [RouterOutlet,RouterModule,Sidebar, CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class Home implements OnInit,AfterViewInit{
   private platformId = inject(PLATFORM_ID);
   private scripts: HTMLScriptElement[] = [];
   private router = inject(Router);
   user?: Record<string,any>;
   srvlogin = inject(AuthService)
   loading = signal(true);

  ngOnInit(){
    if(typeof window !== 'undefined'){
      const local = localStorage.getItem("user");
      if(local){
        this.user = JSON.parse(local);
      }
    }
  }

  ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
      $(document).ready(()=>{
        setTimeout(()=>{
          this.loading.set(false);
          this.reInitJs();
        },100)
      });
    }
  }

  reInitJs():void{
    try {
     var helper = (window as any).Helpers;
     const layoutMenuElements = Array.from(document.querySelectorAll<HTMLElement>('#layout-menu'));
      layoutMenuElements.forEach(function (element: HTMLElement) {
        const menux = (window as any).Menu;
        const menu = new menux(element, {
          orientation: 'vertical',
          closeChildren: false
        });

        // Change parameter to true if you want scroll animation
        helper.scrollToActive(false);
        helper.mainMenu = menu;
     });

     let menuToggler = document.querySelectorAll('.layout-menu-toggle');
      menuToggler.forEach(item => {
        item.addEventListener('click', event => {
          event.preventDefault();
          helper.toggleCollapsed();
        });
     });

     const layoutMenu = document.getElementById('layout-menu');
      if (layoutMenu) {
        this.delay(layoutMenu, () => {
          if (!helper.isSmallScreen()! ) {
            const toggleEl = document.querySelector('.layout-menu-toggle') as HTMLElement | null;
            if (toggleEl) {
              toggleEl.classList.add('d-block');
            }
          }
        });
      }

     const accordionActiveFunction = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const item = target.closest('.accordion-item') as HTMLElement | null;
        if (!item) return;

        if (e.type === 'show.bs.collapse') {
          item.classList.add('active');
        } else if (e.type === 'hide.bs.collapse') {
          item.classList.remove('active');
        }
      };

      const accordionElements = Array.from(document.querySelectorAll<HTMLElement>('.accordion'));

      accordionElements.forEach((accordionEl) => {
        accordionEl.addEventListener('show.bs.collapse', accordionActiveFunction);
        accordionEl.addEventListener('hide.bs.collapse', accordionActiveFunction);
      });

      const fd = document.getElementById('layout-menu') as HTMLElement | null;
      if (fd) {
        this.delay(fd, function () {
          // not for small screen
          if (!helper.isSmallScreen()) {
            var r = document.querySelector('.layout-menu-toggle') as HTMLElement | null;
            if(r){
              r.classList.add('d-block');
            }
          }
        });
      }
     helper.init();
     helper.setAutoUpdate(true);
     helper.setCollapsed(true, false);
    } catch (e) {
      console.error(' Sneat reinit failed:', e);
    }
  }

  delay(elem: HTMLElement, callback: () => void): void {
    let timeout: ReturnType<typeof setTimeout> | null = null;

    elem.onmouseenter = () => {
      const helper = (window as any).Helpers;
      if (!helper.isSmallScreen()) {
        timeout = setTimeout(callback, 300);
      } else {
        timeout = setTimeout(callback, 0);
      }
    };

    elem.onmouseleave = () => {
      const toggleEl = document.querySelector('.layout-menu-toggle') as HTMLElement | null;
      if (toggleEl) toggleEl.classList.remove('d-block');
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
    };
 }

  onLogout(){
    this.srvlogin.onLogout().then(async (res: any)=>{
        this.router.navigate(['/login']);
    });
  }

}
