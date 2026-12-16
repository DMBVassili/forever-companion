import { Injectable, Signal } from '@angular/core'
import { httpResource } from '@angular/common/http'
import { environment } from '../../environments/environment'

export interface Race {
    id: number
    name: string
    faction_id: number
    faction: string
}

export interface WowClass {
    id: number
    name: string
}

export interface RuleSet {
    id: number
    name: string
}

export interface RaceClass {
    race_id: number
    race: string
    class_id: number
    class: string
}

export type ProfessionType = 'principal' | 'secondaire'

export interface Profession {
    id: number
    name: string
    type: ProfessionType
}

@Injectable({ providedIn: 'root' })
export class CatalogService {

    private readonly url = environment.catalogUrl

    races() {
        return httpResource<Race[]>(() => `${this.url}/race?order=name.asc`, { defaultValue: [] })
    }

    classes() {
        return httpResource<WowClass[]>(() => `${this.url}/wow_class?order=name.asc`, { defaultValue: [] })
    }

    ruleSets() {
        return httpResource<RuleSet[]>(() => `${this.url}/rule_set?order=name.asc`, { defaultValue: [] })
    }

    professions() {
        return httpResource<Profession[]>(() => `${this.url}/profession?order=type.asc,name.asc`, { defaultValue: [] })
    }

    classesForRace(raceId: Signal<number | null>) {
        return httpResource<RaceClass[]>(
            () => {
                const id = raceId()
                return id === null ? undefined : `${this.url}/race_class?race_id=eq.${id}&order=class.asc`
            },
            { defaultValue: [] },
        )
    }
}