import { HttpInterceptorFn } from '@angular/common/http';

export const authIntercepInterceptor: HttpInterceptorFn = (req, next) => {
  console.log("DSDS");
  return next(req);
};
