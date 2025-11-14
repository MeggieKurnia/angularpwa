import { HttpInterceptorFn } from '@angular/common/http';

export const authIntercepInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
