import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/service/api.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-characters',
  templateUrl: './characters.page.html',
  styleUrls: ['./characters.page.scss'],
})
export class CharactersPage implements OnInit {
  personajes: any[] = [];
  editingCharacter: any = null; 
  nombre: string = '';
  descripcion: string = '';
  imagen: File | null = null;

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.loadCharacters();
  }

  
  loadCharacters() {
    this.api.getAllPersonajes().subscribe({
      next: (response: any) => {
        this.personajes = response.data;
      },
      error: (error) => {
        console.error('Error al cargar personajes:', error);
        this.showAlert('Error', 'No se pudo cargar la lista de personajes.');
      },
    });
  }

  
  startEdit(personaje: any) {
    this.editingCharacter = personaje;
    this.nombre = personaje.nombre;
    this.descripcion = personaje.descripcion;
  }

  
  resetForm() {
    this.editingCharacter = null;
    this.nombre = '';
    this.descripcion = '';
    this.imagen = null;
  }

  
  onFileChange(event: any) {
    if (event.target.files && event.target.files[0]) {
      this.imagen = event.target.files[0];
    }
  }

  
  saveCharacter() {
    if (!this.nombre || !this.descripcion) {
      this.showAlert('Error', 'El nombre y la descripción son obligatorios.');
      return;
    }

    const formData = new FormData();
    formData.append('nombre', this.nombre);
    formData.append('descripcion', this.descripcion);

    if (this.imagen) {
      formData.append('imagen', this.imagen);
    }

    if (this.editingCharacter) {
      
      this.api.updatePersonaje(this.editingCharacter.idpersonaje, formData).subscribe({
        next: () => {
          this.resetForm();
          this.loadCharacters();
          this.showAlert('Éxito', 'Personaje actualizado correctamente.');
        },
        error: (error) => {
          console.error('Error al actualizar personaje:', error);
          this.showAlert('Error', 'No se pudo actualizar el personaje.');
        },
      });
    } else {
      
      this.api.createPersonaje(formData).subscribe({
        next: () => {
          this.resetForm();
          this.loadCharacters();
          this.showAlert('Éxito', 'Personaje creado correctamente.');
        },
        error: (error) => {
          console.error('Error al crear personaje:', error);
          this.showAlert('Error', 'No se pudo crear el personaje.');
        },
      });
    }
  }

  
  async deleteCharacter(id: number) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar',
      message: '¿Estás seguro de que deseas eliminar este personaje?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.api.deletePersonaje(id).subscribe({
              next: () => {
                this.loadCharacters();
                this.showAlert('Éxito', 'Personaje eliminado correctamente.');
              },
              error: (error) => {
                console.error('Error al eliminar personaje:', error);
                this.showAlert('Error', 'No se pudo eliminar el personaje.');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  
  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK'],
    });

    await alert.present();
  }
}
