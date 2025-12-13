import { Injectable } from '@angular/core';
import { formatDate, registerLocaleData} from '@angular/common';
import localeId from '@angular/common/locales/id';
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

  dateFormat(date:string){
    if(date == '') return '-';
    registerLocaleData(localeId, 'id-ID');
    const dt = new Date(date);
    return formatDate(dt, "dd MMM yyyy HH:mm:ss","id-ID");
  }
}
