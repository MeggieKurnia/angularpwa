import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Helper {

  constructor(){}
  
  ucfirst(str: any){
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  formatRupiah(value: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0, // desimal minimal
      maximumFractionDigits: 0  // desimal maksimal
    }).format(value);
  }
}
