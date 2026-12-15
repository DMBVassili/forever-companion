import { Component, computed, inject } from '@angular/core'
import { CatalogService, Race } from '../../services/catalog'

// Un groupe à afficher : une faction et ses races
interface FactionGroup {
    faction: string
    races: Race[]
}

@Component({
    selector: 'app-home',
    templateUrl: './home.html',
    styleUrl: './home.scss',
})
export class Home {

    // Appelé à l'initialisation du champ -> contexte d'injection OK pour httpResource
    readonly races = inject(CatalogService).races()

    // Signal dérivé : recalculé automatiquement quand races.value() change
    readonly byFaction = computed<FactionGroup[]>(() => {
        const groups = new Map<string, Race[]>()
        for (const race of this.races.value()) {
            const list = groups.get(race.faction) ?? []
            list.push(race)
            groups.set(race.faction, list)
        }
        return [...groups].map(([faction, races]) => ({ faction, races }))
    })
}