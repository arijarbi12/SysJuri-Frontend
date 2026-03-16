import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService, RoleType } from '../services/auth.service';
import { map } from 'rxjs/operators';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed = (route.data?.['roles'] as RoleType[]) ?? [];
  if (allowed.length === 0) return true;

  return auth.ensureMeLoaded().pipe(
    map(me => {
      const mine = me?.roles ?? [];
      const ok = !!me && allowed.some(r => mine.includes(r));
      if (!ok) router.navigateByUrl('/forbidden');
      return ok;
    })
  );
};
