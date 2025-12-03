import { Component, inject, signal, OnInit } from '@angular/core';
import { OrderService } from '../order/order-service';
import { ActivatedRoute,Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common'
import { Helper } from '@app/helper';

declare var bootstrap: any;

@Component({
  selector: 'app-order-detail',
  imports: [CommonModule],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail implements OnInit {

  service = inject(OrderService);
  router = inject(Router);
  location = inject(Location);
  isloading = signal(true);
  route = inject(ActivatedRoute);
  helper = inject(Helper);
  dataOrder:any = {};
  loadingPopup = signal(false);
  dropdownRak:any[][] = [];
  viewDropdownRak:any[] = [];
  dropdownStatus:any[][] = [];
  viewDropdownStatus:any[] = [];
  dataSelected:{ordId:any,value:any}[] = [];
  statusSelected:any = '';
  popupId:any = '';

  ngOnInit(){
    this.route.paramMap.subscribe(async (param) => {
      const num = param.get("id")!;
      if(!num){
        alert("Not Found");
        this.router.navigate(['welcome']);
      }
      this.service.onGetByOrderNum(num).then((res:any)=>{
        this.dataOrder = res.data[0];
        this.dataOrder['order_items'].forEach((v:any)=>{
          this.dropdownRak.push(v.order_item_id);
          this.dropdownStatus.push(v.order_item_id);
          this.dataSelected.push({ordId:v.order_item_id,value:{}});
        });
        this.isloading.set(false);
        console.log(this.dataOrder);
      });
    });
  }

  back(){
    this.location.back();
  }

  openPopup(status:string,index:any){
    const modalEl = document.getElementById('myModal')!;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
    this.loadingPopup.set(true);
    this.service.onGetRak().then((res:any)=>{
      this.popupId = index;
      this.dropdownRak[index] = res.data;
      //console.log(res.data);
      this.viewDropdownRak.push(...res.data);
      console.log(this.viewDropdownRak);
      if(status.toLowerCase() == 'pending'){
        this.dropdownStatus[index] = [
          {"id":"onprogress","title":"On Progress"},
          {"id":"done","title":"Done"},
        ];
        this.viewDropdownStatus = this.dropdownStatus[index];
      }else if(status.toLowerCase() == 'onprogress'){
        this.dropdownStatus[index] = [
          {"id":"done","title":"Done"}
        ];
        this.viewDropdownStatus = this.dropdownStatus[index];
      }
      this.loadingPopup.set(false);
    });
  }

  setStatus(e:any){
    const val = e.target.value;
    const obj = this.dataSelected.find(x=>x.ordId == this.popupId);
    if(obj){
      obj.value.status=val;
    }
    console.log(this.dataSelected);
    if(val != 'done'){
      //this.dataSelected[this.popupId].rak = '';
    }
    this.statusSelected = val;
  }

  setRak(e:any){
    const val = e.target.value;
    const obj = this.dataSelected.find(x=>x.ordId == this.popupId);
    if(obj){
      obj.value.rak=val;
    }
    console.log(this.dataSelected);
    //this.dataSelected[this.popupId].rak = val;
  }

  get status(){
    return this.statusSelected;
  }

  updateData(){
    console.log(this.popupId,this.dataSelected);
  }

}
