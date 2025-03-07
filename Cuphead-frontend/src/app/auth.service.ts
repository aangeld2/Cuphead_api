import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private tokenKey = 'authToken'; 

  constructor() {}

  
  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

 
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  
  getUserData(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      return jwtDecode(token);
    } catch (error) {
      console.error('Error al decodificar el token JWT:', error);
      return null;
    }
  }

  
  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  
  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token; 
  }
}
