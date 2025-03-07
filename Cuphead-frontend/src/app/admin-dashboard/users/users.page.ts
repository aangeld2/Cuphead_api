import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/service/api.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-users',
  templateUrl: './users.page.html',
  styleUrls: ['./users.page.scss'],
})
export class UsersPage implements OnInit {
  usuarios: any[] = [];
  editingUser: any = null; 
  username: string = '';
  password: string = '';
  role: string = '';

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  
  loadUsers() {
    this.api.getAllUsers().subscribe({
      next: (response: any) => {
        
        if (response && response.data && Array.isArray(response.data)) {
          this.usuarios = response.data.map((user: any) => {
            
            if (!user.id && user.iduser) {
              user.id = user.iduser; 
            }
            return user;
          });
  
          console.log('Usuarios cargados:', this.usuarios); 
        } else {
          console.error('La respuesta no contiene datos válidos:', response);
          this.showAlert('Error', 'La respuesta del servidor es inválida.');
        }
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.showAlert('Error', 'No se pudo cargar la lista de usuarios.');
      },
    });
  }
  

  
  startEdit(user: any) {
    this.editingUser = user;
    this.username = user.username;
    this.password = ''; 
    this.role = user.role;
  }

  
  resetForm() {
    this.editingUser = null;
    this.username = '';
    this.password = '';
    this.role = '';
  }

  
  saveUser() {
    
    
    if (!this.username || !this.role) {
      
      this.showAlert('Error', 'El nombre de usuario y el rol son obligatorios.');
      return;
    }
  
    const userData = {
      username: this.username,
      password: this.password, 
      role: this.role,
    };

    
  
    
    if (this.editingUser && this.editingUser.id) {
      
      
      this.api.updateUser(this.editingUser.id, userData).subscribe({
        next: () => {
          this.showAlert('Éxito', 'Usuario actualizado correctamente.');
          this.resetForm(); 
          this.loadUsers(); 
        },
        error: (error) => {
          console.error('Error al actualizar usuario:', error);
          this.showAlert('Error', 'No se pudo actualizar el usuario.');
        },
      });
    } else {
      
      this.api.createUsuario(userData).subscribe({
        next: () => {
          this.showAlert('Éxito', 'Usuario creado correctamente.');
          this.resetForm(); 
          this.loadUsers(); 
        },
        error: (error) => {
          console.error('Error al crear usuario:', error);
          this.showAlert('Error', 'No se pudo crear el usuario.');
        },
      });
    }
  }
  
  

  
  async deleteUser(id: number) {
    console.log(id)

    const alert = await this.alertCtrl.create({
      header: 'Confirmar',
      message: '¿Estás seguro de que deseas eliminar este usuario?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.api.deleteUser(id).subscribe({
              next: () => {
                this.loadUsers();
                this.showAlert('Éxito', 'Usuario eliminado correctamente.');
              },
              error: (error) => {
                console.error('Error al eliminar usuario:', error);
                this.showAlert('Error', 'No se pudo eliminar el usuario.');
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
