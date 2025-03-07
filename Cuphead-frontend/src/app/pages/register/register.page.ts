import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/service/api.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
  username = '';
  password = '';

  constructor(private api: ApiService, private alertCtrl: AlertController) {}

  ngOnInit() {}

  register() {
    
    if (!this.username || !this.password) {
      this.presentAlert('Error', 'Por favor completa todos los campos.');
      return;
    }

    
    this.api.register(this.username, this.password).subscribe({
      next: (data: any) => {
        
        this.presentAlert('Éxito', data.message || 'Usuario registrado correctamente.');
      },
      error: (error: any) => {
        
        const errorMessage = error?.error?.message || 'Ocurrió un error. Intenta más tarde.';
        this.presentAlert('Error', errorMessage);
      },
    });
  }

  
  async presentAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header: header,
      message: message,
      buttons: ['Aceptar'],
    });

    await alert.present();
  }
}
