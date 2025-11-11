import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ListService } from './list-service';

@Component({
  selector: 'app-list',
  imports: [CommonModule],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List implements OnInit {
 loading = signal(false);
 title = signal<string | null>(null);
 route = inject(ActivatedRoute);
 service = inject(ListService);

 ngOnInit(){
    this.route.paramMap.subscribe(params => {
      const slug = params.get("slug")!;
      this.loading.set(true);
      setTimeout(()=>{
        this.service.onGetList(slug!).then((v: any)=> {
          this.title.set(slug);
          this.loading.set(false);
        });
      },1400);
    });
 }

 range(n: number) {
  return Array.from({ length: n });
 }

}
