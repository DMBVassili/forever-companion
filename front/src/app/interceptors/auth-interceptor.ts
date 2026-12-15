import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'
import { Router } from '@angular/router'
import { catchError, throwError } from 'rxjs'
import { AuthService } from '../services/auth'
import { environment } from '../../environments/environment'

// Passe sur CHAQUE requête HttpClient de l'application
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(AuthService)
    const router = inject(Router)

    // Le token ne part QUE vers notre API.
    // Le "/" final évite qu'une adresse comme http://localhost:30001 passe le test.
    const isApiRequest = req.url.startsWith(`${environment.apiUrl}/`)
    const token = auth.currentToken()

    // Une requête est IMMUABLE : on en crée une copie avec l'en-tête en plus
    const request = isApiRequest && token
        ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : req

    return next(request).pipe(
        catchError((error: unknown) => {
            // 401 sur une requête qui PORTAIT un token = token expiré ou invalide.
            // (Un 401 sans token, comme un mauvais mot de passe au login, ne déconnecte personne.)
            if (isApiRequest && token && error instanceof HttpErrorResponse && error.status === 401) {
                auth.logout()
                router.navigate(['/login'], { queryParams: { returnUrl: router.url } })
            }
            // On relance l'erreur : le composant peut quand même la traiter
            return throwError(() => error)
        }),
    )
}