import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.currentUser$.pipe(
        take(1),
        map(user => {
            if (user) {
                // Check role if specified in route data
                const expectedRole = route.data['role'];
                if (expectedRole && user.role !== expectedRole) {
                    router.navigate([user.role === 'admin' ? '/admin' : '/student']);
                    return false;
                }
                return true;
            }
            router.navigate(['/auth/login']);
            return false;
        })
    );
};

export const guestGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.currentUser$.pipe(
        take(1),
        map(user => {
            if (user) {
                router.navigate([user.role === 'admin' ? '/admin' : '/student']);
                return false;
            }
            return true;
        })
    );
};
