import { Component, OnInit } from '@angular/core';
import { ApiService } from '../service/api.service';

@Component({
  selector: 'app-comments',
  templateUrl: './comments.page.html',
  styleUrls: ['./comments.page.scss'],
})
export class CommentsPage implements OnInit {
  comentarios: any[] = []; 

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadComments(); 
  }

  loadComments() {
    this.api.getAllComments().subscribe({
      next: (response) => {
        if (response.success) {
          this.comentarios = response.data; 
        } else {
          console.error('Error al cargar los comentarios:', response.message);
        }
      },
      error: (err) => {
        console.error('Error en la solicitud de comentarios:', err);
      },
    });
  }

  deleteComment(idcomentario: number) {
    if (confirm('¿Estás seguro de que quieres eliminar este comentario?')) {
      this.api.deleteComment(idcomentario).subscribe({
        next: () => {
          
          this.comentarios = this.comentarios.filter(
            (comentario) => comentario.idcomentario !== idcomentario
          );
          console.log('Comentario eliminado correctamente.');
        },
        error: (err) => {
          console.error('Error al eliminar el comentario:', err);
        },
      });
    }
  }
}