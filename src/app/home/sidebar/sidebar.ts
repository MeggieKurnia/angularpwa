import { Component, Input, OnInit, inject, signal } from '@angular/core';
import {  RouterModule, Router, NavigationEnd, Event } from '@angular/router';
import { CommonModule } from '@angular/common';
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

  ngOnInit(){
     this.active.set(this.route.url);
     this.route.events
    .pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    )
    .subscribe((event: NavigationEnd) => {
        this.active.set(event.urlAfterRedirects);
    });
  }

  hideMenu():void{
    const minner = $(".menu-inner").hasClass("overflow-auto");
    if(minner){
      const helper = (window as any).Helpers;
      helper.toggleCollapsed();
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
