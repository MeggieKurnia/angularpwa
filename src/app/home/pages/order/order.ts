import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'app-order',
  imports: [CommonModule],
  templateUrl: './order.html',
  styleUrl: './order.css',
})
export class Order {

  isloading = signal(true);

  ngOnInit(){
    setTimeout(()=>{
      this.isloading.set(false);
    },2000);
  }
}
