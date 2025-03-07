import { Component, OnInit } from '@angular/core';
import { ApiService } from '../service/api.service';
import { ActivatedRoute } from '@angular/router';
import { jwtDecode } from 'jwt-decode';


@Component({
  selector: 'app-character-detail',
  templateUrl: './character-detail.page.html',
  styleUrls: ['./character-detail.page.scss'],
})
export class CharacterDetailPage implements OnInit {
  personaje: any | null = null; 
  comentarios: any[] = []; 
  nuevoComentario: string = ''; 

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    
    const personajeId = Number(this.route.snapshot.paramMap.get('idpersonaje'));
    console.log('ID del personaj:', this.route.snapshot.paramMap.get('idpersonaje'));
    
    if (personajeId && !isNaN(personajeId)) {
      this.loadCharacterDetails(personajeId);
      this.loadComments(personajeId);
    } else {
      console.error('ID de personaje inválido o no proporcionado.');
    }

  }

  
  loadCharacterDetails(id: number) {
    this.api.getCharacterById(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.personaje = response.data; 
          console.log('Detalles del personaje:', this.personaje);
        } else {
          console.error('La respuesta de la API no contiene datos del personaje.');
          this.personaje = null; 
        }
      },
      error: (err) => {
        console.error('Error al cargar los detalles del personaje:', err);
        this.personaje = null; 
      },
    });
  }

  
  loadComments(id: number) {
    this.api.getCommentsByCharacter(id).subscribe({
      next: (response) => {
        console.log('Respuesta de la API:', response);
        if (response.success && Array.isArray(response.data)) {
          this.comentarios = [];
          response.data.forEach((comentario) => {
            this.api.getUserById(comentario.iduser).subscribe({
              next: (userResponse) => {
                console.log(userResponse)
                comentario.usuario = userResponse.username || 'Usuario desconocido';
                console.log(comentario.usuario)
                this.comentarios.push(comentario);  
              },
              error: (err) => {
                console.error('Error al obtener el nombre del usuario:', err);
                comentario.usuario = 'Usuario desconocido'; 
                this.comentarios.push(comentario);
              }
            });
          });
          console.log('Comentarios cargados:', this.comentarios);
        } else {
          console.error('La respuesta de la API no es un arreglo.');
          this.comentarios = []; 
        }
      },
      error: (err) => {
        console.error('Error al cargar comentarios:', err);
        this.comentarios = []; 
      },
    });
    
    
  }

  
  addComment() {
    if (!this.nuevoComentario.trim()) {
      alert('El comentario no puede estar vacío.');
      return;
    }
  
    if (!this.personaje || !this.personaje.idpersonaje) {
      alert('El personaje no está cargado correctamente.');
      return;
    }
  
    const token = localStorage.getItem('token');
    if (!token) {
      alert('No se encontró un token de autenticación.');
      return;
    }
  
    
    let userId: number | null = null;
    try {
      const decodedToken: any = jwtDecode(token); 
      userId = decodedToken.sub; 
      console.log('User ID from token:', userId);
    } catch (error) {
      console.error('Error al decodificar el token:', error);
      alert('El token de autenticación es inválido.');
      return;
    }
  
    if (!userId) {
      alert('No se pudo obtener el id del usuario.');
      return;
    }
  
    const comentarioData = {
      idpersonaje: this.personaje.idpersonaje,
      comentario: this.nuevoComentario.trim(),
      iduser: userId, 
    };
  
    this.api.addComment(comentarioData).subscribe({
      next: (response) => {
        this.comentarios = this.comentarios || [];
        this.comentarios.unshift({
          idcomentario: response.data.id,
          ...comentarioData,
          fecha: new Date(), 
        });
        this.nuevoComentario = '';
        console.log('Comentario agregado exitosamente.');
      },
      error: (err) => {
        console.error('Error al agregar comentario:', err);
        alert('Hubo un error al agregar el comentario.');
      },
    });
  }
  

  
}  
