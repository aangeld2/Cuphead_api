import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';
import { AlertController } from '@ionic/angular';


@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.page.html',
  styleUrls: ['./user-dashboard.page.scss'],
})
export class UserDashboardPage implements OnInit {
  personajes: any[] = [];
  searchQuery: string = '';

  constructor(private router: Router,     private api: ApiService,
    private alertCtrl: AlertController) {}

  

  logout() {
    
    console.log('Cerrando sesión...');
    
    this.router.navigate(['/login']);
  }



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

  buscarPersonaje() {
    if (!this.searchQuery.trim()) {
      this.loadCharacters(); 
      return;
    }
  
    this.api.buscarPersonajePorNombre(this.searchQuery).subscribe({
      next: (response: any) => {
        if (response && Array.isArray(response.data)) {
          this.personajes = response.data; 
        } else {
          console.error('La búsqueda no devolvió un arreglo:', response);
          this.personajes = []; 
        }
      },
      error: (error) => {
        console.error('Error al buscar personajes:', error);
        this.showAlert('Error', 'No se encontraron personajes con ese nombre.');
      },
    });
  }
  
  goToCharacterDetail(personaje: any) {
    
    if (personaje && personaje.idpersonaje) {
      console.log('ID del personaje:', personaje.idpersonaje);  
      this.router.navigate(['/detalle-personaje', personaje.idpersonaje]);
    } else {
      console.error('No se recibió un idpersonaje válido', personaje);
    }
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
