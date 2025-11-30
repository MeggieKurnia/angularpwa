import { Component, inject, signal, OnInit } from '@angular/core';
import { OrderService } from '../order/order-service';
import { ActivatedRoute,Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common'

@Component({
  selector: 'app-order-detail',
  imports: [],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail implements OnInit {

  service = inject(OrderService);
  router = inject(Router);
  isloading = signal(true);
  route = inject(ActivatedRoute);

  ngOnInit(){
    this.route.paramMap.subscribe(async (param) => {
      const num = param.get("id")!;
      if(!num){
        alert("Not Found");
        this.router.navigate(['welcome']);
      }
      this.service.onGetByOrderNum(num).then((res:any)=>{
        console.log(res,)
      });
    });
  }


}
