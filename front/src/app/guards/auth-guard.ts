import { CanActivateFn, Router } from '@angular/router'
import { inject } from '@angular/core'
import { AuthService } from '../services/auth'

// Confort utilisateur, PAS sécurité : la vraie barrière est authMiddleware côté API.
export const authGuard: CanActivateFn = (_route, state) => {
    const auth = inject(AuthService)
    const router = inject(Router)

    if (auth.ensureValidSession()) return true

    // UrlTree : le routeur REDIRIGE (au lieu d'un simple false, qui laisse sur une page blanche).
    // state.url = l'adresse demandée, pour y revenir après la connexion.
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })
}