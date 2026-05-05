import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const start = Date.now();
  console.log(`[Tempo] → ${req.method} ${req.urlWithParams}`);

  return next(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        console.log(
          `[Tempo] ← ${req.method} ${req.urlWithParams} ${event.status} (${Date.now() - start}ms)`
        );
      }
    }),
    catchError((err: HttpErrorResponse) => {
      console.error(
        `[Tempo] ✗ ${req.method} ${req.urlWithParams} (${Date.now() - start}ms)`,
        err.message
      );
      return throwError(() => err);
    })
  );
};
