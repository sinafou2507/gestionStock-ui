import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError(error => {
      if (error.status === 401) {
        authService.logout();
      } else if (error.status === 403) {
        toastService.error('Acces interdit. Vous n\'avez pas les droits necessaires.');
      }
      return throwError(() => error);
    })
  );
};
