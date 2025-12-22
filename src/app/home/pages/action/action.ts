import { Component, Input,OnInit, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListService } from '../list/list-service';

@Component({
  selector: 'app-action',
  imports: [CommonModule],
  templateUrl: './action.html',
  styleUrl: './action.css',
})
export class Action implements OnInit{
  @Input() data?:Record<string,any>;
  @Output() handlerAct = new EventEmitter<{type: string; data:any}>();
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
    },
    detail:{
      "color":"success",
      "txt":"Process"
    }
  };


  ngOnInit(){

  }

  act(type: string){
    if(type == 'delete'){
      const confim = window.confirm('Yakin mau hapus data ?');
      if(confim){
        const data = this.data?.['data'];
        this.handlerAct.emit({type:type,data:data})
      }
    }else{
      const data = this.data?.['data'];
      this.handlerAct.emit({type:type,data:data})
    }
  }

  callbackClass(c:any){
    if(this.config[c]['txt'] == 'Process' && ['delivered','cancelled'].includes(this.data?.['data']?.status)){
      return 'warning';
    }
    return this.config[c]['color'];
  }

}
