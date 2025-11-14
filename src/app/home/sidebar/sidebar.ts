import { Component, Input, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import {  RouterModule, Router, NavigationEnd, Event } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { filter } from 'rxjs/operators';


declare var $: any;
@Component({
  selector: 'app-sidebar',
  imports: [RouterModule,CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit {
  @Input() data?:Record<string,any>;
  active = signal('/');
  route = inject(Router);
  platform = inject(PLATFORM_ID);


  ngOnInit(){
     this.active.set(this.route.url);
     this.route.events
    .pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    )
    .subscribe((event: NavigationEnd) => {
        this.active.set(event.urlAfterRedirects);
    });
    if(isPlatformBrowser(this.platform)){
      $(document).ready(function(){
        var helper = (window as any).Helpers;
        $('.tolnk').click(()=>{
          helper.toggleCollapsed();
        });
        $('.layout-menu-toggle').click(()=>{
          helper.toggleCollapsed();
        });
        $('.menu-toggle').click((event: any)=>{
           // const el = $(event.currentTarget); // currentTarget adalah element yang diklik
           // const prn = el.parent();
           // prn.toggleClass('open');
            // if (prn.hasClass('open')) {
            //   prn.removeClass('open');
            // } else {
            //   prn.addClass('open');
            // }
        })
      })
    }
  }

  getIcon(p :string):string{
    const x = p.toLowerCase();
    if(x.includes('customer')){
      return 'bx-user';
    }else if(x.includes('order')){
      return 'bx-cart';
    }else if(x.includes('outlet')){
      return 'bx-store';
    }
    return "bx-right-indent";
  }
}
