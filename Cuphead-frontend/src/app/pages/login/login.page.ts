import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';
import { AlertController } from '@ionic/angular';
import { jwtDecode } from 'jwt-decode';



@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  username = '';
  password = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    
    const token = localStorage.getItem('token');
    if (token) {
      this.api.getUserRole().subscribe({
        next: (response: any) => {
          console.log('Login exitoso:', response);
          const role = response.role;
          this.api.setUserRole(role);
  
          if (role === 'admin') {
            console.log('Redirigiendo al panel de administrador...');
            this.router.navigate(['/admin-dashboard']);
          } else if (role === 'user') {
            this.router.navigate(['/user-dashboard']);
          } else {
            this.presentAlert('Error', 'Rol no reconocido');
          }
        },
        error: () => {
          console.error('Token inválido o caducado');
          localStorage.removeItem('token'); 
        },
      });
    }
  }

  login() {
    this.api.login(this.username, this.password).subscribe({
      next: (response: any) => {
        const token = response.token; 
        const role = response.role;

        const decodedToken: any = jwtDecode(token);
        const userId = decodedToken?.sub;


        
        localStorage.setItem('token', token);

        
        this.api.setUserRole(role);

        
        if (role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else if (role === 'user') {
          this.router.navigate(['/user-dashboard']);
        } else {
          this.presentAlert('Error', 'Rol no reconocido');
        }
      },
      error: (err) => {
        console.error(err);
        this.presentAlert('Error', 'Usuario o contraseña incorrectos');
      },
    });
  }

  async presentAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['Aceptar'],
    });

    await alert.present();
  }
}
