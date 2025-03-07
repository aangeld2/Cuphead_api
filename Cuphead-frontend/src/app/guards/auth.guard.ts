import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { ApiService } from '../service/api.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private api: ApiService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    
    const token = localStorage.getItem('token');
    if (!token) {
      console.warn('Token no encontrado. Redirigiendo al login.');
      this.router.navigate(['/login']);
      return false;
    }

    
    const expectedRole = route.data['role']; 
    const userRole = localStorage.getItem('userRole'); 

    console.log('Rol esperado:', expectedRole);
    console.log('Rol del usuario:', userRole);

    
    if (!userRole || (expectedRole && userRole !== expectedRole)) {
      console.warn('Rol no autorizado. Redirigiendo al login.');
      this.router.navigate(['/login']);
      return false;
    }

    
    return true;
  }
}
