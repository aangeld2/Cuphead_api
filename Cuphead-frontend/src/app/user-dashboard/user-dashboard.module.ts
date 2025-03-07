import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/service/api.service';
import { Router } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { UserDashboardPageRoutingModule } from './user-dashboard-routing.module';

import { UserDashboardPage } from './user-dashboard.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UserDashboardPageRoutingModule
  ],
  declarations: [UserDashboardPage]
})
export class UserDashboardPageModule {
  constructor(private api: ApiService, private router: Router) {}

  logout() {
    this.api.clearUserRole();
    this.router.navigate(['/login']);
  }
}
