import { Component, Input, OnInit, inject, signal, PLATFORM_ID, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import {  RouterModule, Router, NavigationEnd, Event } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { filter } from 'rxjs/operators';
import { SidebarService } from './sidebar-service';
import { AuthServiceMenu } from '@app/auth/auth-service-menu';

declare var $: any;
@Component({
  selector: 'app-sidebar',
  imports: [RouterModule,CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit, AfterViewInit {
  @Input() data?:Record<string,any>;
  active = signal('/');
  route = inject(Router);
  sidebarsrv = inject(SidebarService);
  platform = inject(PLATFORM_ID);
  srvmenu=inject(AuthServiceMenu);
  cdf = inject(ChangeDetectorRef);
  menus:any[] = [];
  menusMaster:any[] = [];
  hasoutlet = signal(false);
  countPending: number = 0;
  constructor(){
    
  }

  ngOnInit(){
     this.active.set(this.route.url);
     this.route.events
    .pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    )
    .subscribe((event: NavigationEnd) => {
        this.active.set(event.urlAfterRedirects);
    });
    if(this.data?.['menu'] !== null){
      this.menus = this.data?.['menu'] ? [...this.data?.['menu']].sort((a,b)=>a.sort_order - b.sort_order) : [];
      this.menus = this.menus.filter((k:any) => k. menu_name.toString().toLowerCase() != 'setting');

      this.menusMaster = this.data?.['menu'].filter((vl:any) => vl['menu_name'].toString().toLowerCase() == 'setting');
    }
    if(isPlatformBrowser(this.platform)){
      $(document).ready(function(){
        const helper = (window as any).Helpers;
        $('.tolnk').click(()=>{
          helper.toggleCollapsed();
        });
      })
    }
  }

  ngAfterViewInit() {
    if(isPlatformBrowser(this.platform)){
    this.sidebarsrv.onGetFormUseMaster().then((v:any)=>{
      setTimeout(()=>{
        this.hasoutlet.set(v['status']);
      },100);
    });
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

     const accordionActiveFunction = (e: any) => {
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
        accordionEl.addEventListener('show.bs.collapse' as any, accordionActiveFunction as any);
        accordionEl.addEventListener('hide.bs.collapse' as any, accordionActiveFunction as any);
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
     setTimeout(()=>{
      this.srvmenu.onGetTransPending();
      this.srvmenu.getTransPending$().subscribe((val:any)=>{
        if(val){
          if(val.data.length > 0){
            const f = val.data.filter((k:any) =>  k.status == 'pending').length;
            this.countPending = f;
            this.cdf.detectChanges();
          }
        }
      });
     },1000);
   }
  }

  isParentOrder(c:any){
    const d = c.find((d:any)=>d.path == '/order-list');
    if(d){
      return true;
    }
    return false;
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

 isActive(x: any){
  return this.setActiveMenu(x.path) || this.childActive(x);
 }

 childActive(data:any){
  const a = this.active()!;
  let ret = false;
  if(data['child'] != null){
    if(data['child'].length > 0){
      data['child'].forEach((v: any,k: any)=>{
        if(a == `/dynamic${v['path']}/list`){
          ret = true;
        }else if(a.indexOf(v['path']) !== -1){
          ret = true;
        }
      })
    }
  }
  return ret;
 }

 linkTo(path: any){
  if(path == '/order') return path;
  return `/dynamic${path}/list`;
 }

 setActiveMenu(path:string){
  if(this.active()! == path){
    return true;
  }else if(this.active()! == '/dynamic'+path+'/list'){
    return true;
  }
  return false;
 }

  getIcon(p :string):string{
    const x = p.toLowerCase();
    if(x.includes('customer')){
      return 'bx-user';
    }else if(x.includes('order')){
      return 'bx-cart';
    }else if(x.includes('outlet')){
      return 'bx-store';
    }else if(x.includes('rak')){
      return 'bx-cabinet';
    }else if(x.includes('role')){
      return 'bx-lock-open-alt';
    }

    return "bx-right-indent";
  }
}
