import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { Register } from './features/auth/register/register';
import { Home } from './features/home/home';
import { NotFound } from './features/not-found/not-found';
import { GestionMesas } from './features/gestion-mesas/gestion-mesas';
import { Perfil } from './features/perfil/perfil';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
    { path: 'admin/mesas', component: GestionMesas, canActivate: [adminGuard] },
    { path: 'perfil', component: Perfil, canActivate: [authGuard] },
    { path: '**', component: NotFound }
];
