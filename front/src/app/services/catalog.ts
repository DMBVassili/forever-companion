import { Injectable } from '@angular/core'
import { httpResource } from '@angular/common/http'
import { environment } from '../../environments/environment'

// Forme EXACTE d'une ligne de la vue api.race (PostgREST renvoie ces colonnes telles quelles)
export interface Race {
    id: number
    name: string
    faction_id: number
    faction: string
}

// Accès au catalogue public (PostgREST, lecture seule)
@Injectable({ providedIn: 'root' })
export class CatalogService {

    private readonly url = environment.catalogUrl

    // httpResource : la requête + son état (chargement, erreur, valeur) sous forme de signaux.
    // À appeler dans un contexte d'injection (initialisation d'un champ de composant).
    // order=name.asc : tri fait par PostgREST, côté base.
    races() {
        return httpResource<Race[]>(() => `${this.url}/race?order=name.asc`, { defaultValue: [] })
    }
}
