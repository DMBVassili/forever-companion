import { Routes } from '@angular/router'
import { Home } from './pages/home/home'
import { Login } from './pages/login/login'
import { Register } from './pages/register/register'
import { Characters } from './pages/characters/characters'
import { authGuard } from './guards/auth-guard'

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'characters', component: Characters, canActivate: [authGuard] },
    { path: '**', redirectTo: '' },   // URL inconnue -> accueil (toujours en DERNIER)
]