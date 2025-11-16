import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Helper {

  constructor(){}
  
  ucfirst(str: string){
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}
