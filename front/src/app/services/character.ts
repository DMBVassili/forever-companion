import { Injectable, Signal, inject } from '@angular/core'
import { HttpClient, httpResource } from '@angular/common/http'
import { environment } from '../../environments/environment'
import { CharacterProfession } from './character-profession'

export interface CharacterFaction {
    id: number
    name: string
}

export interface CharacterRace {
    id: number
    name: string
    faction: CharacterFaction
}

export interface CharacterClass {
    id: number
    name: string
}

export interface CharacterRuleSet {
    id: number
    name: string
}

export type GuildRole = 'maitre' | 'officier' | 'membre'

export interface Character {
    id: number
    name: string
    level: number
    role: GuildRole | null
    race: CharacterRace
    wowClass: CharacterClass
    ruleSet: CharacterRuleSet
    professions?: CharacterProfession[]
}

export interface CreateCharacterPayload {
    name: string
    level: number
    raceId: number
    wowClassId: number
    ruleSetId: number
}

export interface UpdateCharacterPayload {
    name?: string
    level?: number
}

export interface ImportCharacterPayload {
    name: string
    surname: string
}

@Injectable({ providedIn: 'root' })
export class CharacterService {

    private http = inject(HttpClient)
    private url = `${environment.apiUrl}/characters`

    mine() {
        return httpResource<Character[]>(() => this.url, { defaultValue: [] })
    }

    byId(id: Signal<number>) {
        return httpResource<Character>(() => `${this.url}/${id()}`)
    }

    create(payload: CreateCharacterPayload) {
        return this.http.post<Character>(this.url, payload)
    }

    importFromBlizzard(payload: ImportCharacterPayload) {
        return this.http.post<Character>(`${this.url}/import`, payload, { observe: 'response' })
    }

    update(id: number, payload: UpdateCharacterPayload) {
        return this.http.patch<Character>(`${this.url}/${id}`, payload)
    }

    remove(id: number) {
        return this.http.delete<void>(`${this.url}/${id}`)
    }
}