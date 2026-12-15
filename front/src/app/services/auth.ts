import { Injectable, computed, inject, signal } from '@angular/core'
import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { tap } from 'rxjs'
import { environment } from '../../environments/environment'

// ----- Ce qu'on envoie et ce que l'API renvoie (mêmes noms que côté Express) -----

export interface LoginPayload {
    email: string
    password: string
}

export interface RegisterPayload extends LoginPayload {
    pseudo: string
}

export interface LoginResponse {
    token: string
}

// Réponse du 201 de /register (l'utilisateur SANS le hash)
export interface RegisteredUser {
    id: number
    email: string
    pseudo: string
    createdAt: string   // une date JSON arrive toujours sous forme de chaîne
}

const TOKEN_KEY = 'wow-companion.token'

// Lit l'expiration (champ exp) d'un JWT, en millisecondes.
// Le JWT = 3 parties en base64url séparées par des points : en-tête.CONTENU.signature
function readExpiration(token: string): number | null {
    try {
        const payload = token.split('.')[1]
        if (!payload) return null
        // base64url -> base64 classique (atob ne connaît que ce dernier)
        const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        const { exp } = JSON.parse(json) as { exp?: unknown }
        return typeof exp === 'number' ? exp * 1000 : null   // exp est en SECONDES
    } catch {
        return null   // token illisible = considéré comme invalide
    }
}

function isExpired(token: string): boolean {
    const expiration = readExpiration(token)
    return expiration === null || expiration <= Date.now()
}

// Transforme une erreur HTTP en message affichable
export function apiErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
        // status 0 = la requête n'a jamais eu de réponse : serveur arrêté, ou CORS
        if (error.status === 0) return 'Serveur injoignable.'
        // Format de ton errMiddleware : { error: "message" }
        const body = error.error as { error?: unknown } | null
        if (body && typeof body.error === 'string') return body.error
    }
    return 'Une erreur inattendue est survenue.'
}

@Injectable({ providedIn: 'root' })
export class AuthService {

    private http = inject(HttpClient)
    private url = environment.apiUrl

    // État PRIVÉ : seul ce service peut le modifier.
    // Initialisé depuis le localStorage -> on reste connecté après un rechargement.
    private readonly token = signal<string | null>(this.readStoredToken())

    // Vues PUBLIQUES en lecture seule
    readonly currentToken = this.token.asReadonly()
    readonly isLoggedIn = computed(() => this.token() !== null)

    login(payload: LoginPayload) {
        return this.http.post<LoginResponse>(`${this.url}/login`, payload).pipe(
            // tap : effet de bord sans modifier la réponse -> on mémorise le token
            tap(({ token }) => this.saveToken(token)),
        )
    }

    register(payload: RegisterPayload) {
        return this.http.post<RegisteredUser>(`${this.url}/register`, payload)
    }

    logout(): void {
        localStorage.removeItem(TOKEN_KEY)
        this.token.set(null)
    }

    // Un computed ne se recalcule que si un signal change, PAS quand le temps passe.
    // Cette méthode vérifie l'expiration MAINTENANT (appelée par le guard).
    ensureValidSession(): boolean {
        const token = this.token()
        if (token && isExpired(token)) this.logout()
        return this.token() !== null
    }

    private saveToken(token: string): void {
        localStorage.setItem(TOKEN_KEY, token)
        this.token.set(token)
    }

    // Au démarrage : un token périmé dans le localStorage est jeté tout de suite
    private readStoredToken(): string | null {
        const stored = localStorage.getItem(TOKEN_KEY)
        if (stored && isExpired(stored)) {
            localStorage.removeItem(TOKEN_KEY)
            return null
        }
        return stored
    }
}