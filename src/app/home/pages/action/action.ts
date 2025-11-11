import { Component, Input,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-action',
  imports: [CommonModule],
  templateUrl: './action.html',
  styleUrl: './action.css',
})
export class Action implements OnInit{
  @Input() data?:Record<string,any>;
  config:Record<string,Record<string,any>> = {
    delete:{
      "color":"danger",
      "txt":"Delete",
    },
    edit:{
      "color":"warning",
      "txt":"Edit"
    },
    add:{
      "color":"success",
      "txt":"Add"
    }
  };
  ngOnInit(){
    console.log(this.data);
  }

}
