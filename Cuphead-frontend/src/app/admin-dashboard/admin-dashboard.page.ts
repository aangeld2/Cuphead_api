import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.scss'],
})
export class AdminDashboardPage implements OnInit {

  constructor(private api: ApiService, private router: Router) { }

  logout() {
    this.api.clearUserRole();
    this.router.navigate(['/login']);
  }

  ngOnInit() {
  }

}
