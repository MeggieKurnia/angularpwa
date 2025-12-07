import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators'; 

export const authIntercepInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
