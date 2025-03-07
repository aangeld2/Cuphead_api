import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, throwError, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment.prod';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  url = environment.backend;

  constructor(private http: HttpClient) {}

 
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); 
    return new HttpHeaders({
      Authorization: `Bearer ${token || ''}`,
    });
  }

  
  register(username: string, password: string): Observable<any> {
    return this.http.post(`${this.url}/api/usuarios/register`, { username, password }).pipe(
      catchError(this.handleError)
    );
  }

  
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.url}/api/usuarios/login`, { username, password }).pipe(
      catchError(this.handleError)
    );
  }

  
  getUserRole(): Observable<any> {
    return this.http.get(`${this.url}/api/user-role`, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError)
    );
  }

  
  setUserRole(role: string): void {
    localStorage.setItem('userRole', role);
  }

  
  clearUserRole(): void {
    localStorage.removeItem('userRole');
  }

  
  createPersonaje(data: FormData): Observable<any> {
    return this.http.post(`${this.url}/api/personajes/save`, data, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError)
    );
  }

  
  updatePersonaje(id: number, data: FormData): Observable<any> {
    return this.http.put(`${this.url}/api/personajes/update/${id}`, data, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError)
    );
  }

  
  deletePersonaje(id: number): Observable<any> {
    return this.http.delete(`${this.url}/api/personajes/delete/${id}`, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError)
    );
  }

  getAllPersonajes(): Observable<any> {
    return this.http.get(`${this.url}/api/personajes/getall`,{headers: this.getAuthHeaders(),}).pipe(
      catchError(this.handleError)
    );
  }

  getAllUsers(): Observable<any> {
    return this.http.get(`${this.url}/api/usuarios/`,{headers: this.getAuthHeaders(),}).pipe(
      catchError(this.handleError)
    );
  }

  createUser(userData: { username: string; password: string; role: string }): Observable<any> {
    return this.http.post(`${this.url}/api/usuarios/register`, userData, {headers: this.getAuthHeaders(),}).pipe(
      catchError(this.handleError)
    );
  }

  updateUser(id: number, userData: { username: string; password?: string; role: string }): Observable<any> {
    return this.http.put(`${this.url}/api/usuarios/update/${id}`, userData, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError)
    );
  }

  deleteUser(id: number): Observable<any> {
    
    console.log(id)
    return this.http.delete(`${this.url}/api/usuarios/delete/${id}`, {headers: this.getAuthHeaders(),}).pipe(
      catchError(this.handleError)
    );
  }

  createUsuario(userData: { username: string; password: string; role: string }): Observable<any> {
    return this.http.post(`${this.url}/api/usuarios/crear`, userData, {headers: this.getAuthHeaders(),}).pipe(
      catchError(this.handleError)
    );
  }

  buscarPersonajePorNombre(nombre: string): Observable<any> {
    return this.http.get(`${this.url}/api/personajes/buscar/${nombre}`).pipe(
      catchError(this.handleError)
    );
  }

  getCharacterById(id: number): Observable<any> {
    return this.http.get(`${this.url}/api/personajes/id/${id}`, {
      headers: this.getAuthHeaders(), 
    }).pipe(
      catchError(this.handleError) 
    );
  }
  
  getCommentsByCharacter(id: number): Observable<{ success: boolean; data: any[] }> {
    return this.http.get<{ success: boolean; data: any[] }>(`${this.url}/api/comentarios/${id}`, {
      headers: this.getAuthHeaders(),
    }).pipe(
      map((response) => {
        
        return response;
      }),
      catchError(() => of({ success: false, data: [] })) 
    );
  }
  
  
  addComment(comentarioData: any): Observable<any> {
    return this.http.post(`${this.url}/api/comentarios/save`, comentarioData, {
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError) 
    );
  }
  
  getUserById(iduser: number): Observable<any> {
    return this.http.get(`${this.url}/api/usuarios/user/${iduser}`, {
      headers: this.getAuthHeaders(), 
    }).pipe(
      catchError(this.handleError) 
    );
  }

  getAllComments(): Observable<any> {
    return this.http.get(`${this.url}/api/comentarios/getall`,{
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError) 
    );
  }

  deleteComment(idcomentario: number): Observable<any> {
    return this.http.delete(`${this.url}/api/comentarios/${idcomentario}`,{
      headers: this.getAuthHeaders(),
    }).pipe(
      catchError(this.handleError) 
    );
  }
  
  


  // Manejo de errores
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ocurrió un error desconocido.';
    if (error.error instanceof ErrorEvent) {
      // Error del cliente
      errorMessage = `Error del cliente: ${error.error.message}`;
    } else {
      // Error del servidor
      errorMessage = `Código de error: ${error.status}\nMensaje: ${error.message}`;
    }
    console.error(errorMessage); // Log opcional
    return throwError(() => new Error(errorMessage));
  }
}
