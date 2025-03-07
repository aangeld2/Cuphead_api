import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { CharacterDetailPageModule } from './character-detail/character-detail.module';


const routes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full' 
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./pages/register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'user-dashboard',
    loadChildren: () => import('./user-dashboard/user-dashboard.module').then( m => m.UserDashboardPageModule),
    canActivate: [AuthGuard],
    data: { role: 'user' },
  },
  {
    path: 'admin-dashboard',
    loadChildren: () => import('./admin-dashboard/admin-dashboard.module').then( m => m.AdminDashboardPageModule),
    canActivate: [AuthGuard],
    data: { role: 'admin' },
  },
  {
    path: 'characters',
    loadChildren: () => import('./admin-dashboard/characters/characters.module').then(m => m.CharactersPageModule),
    canActivate: [AuthGuard],
    data: { role: 'admin' },
  },
  {
    path: 'users',
    loadChildren: () => import('./admin-dashboard/users/users.module').then(m => m.UsersPageModule),
    canActivate: [AuthGuard],
    data: { role: 'admin' },
  },
  {
    path: 'character-detail',
    loadChildren: () => import('./character-detail/character-detail.module').then( m => m.CharacterDetailPageModule)
  },
 
  { path: 'detalle-personaje/:idpersonaje', 
    loadChildren: () => import('./character-detail/character-detail.module').then(m => m.CharacterDetailPageModule) 
  },
  {
    path: 'comments',
    loadChildren: () => import('./comments/comments.module').then( m => m.CommentsPageModule)
  },
  
  

];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
