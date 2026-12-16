import { Injectable, Signal, inject } from '@angular/core'
import { HttpClient, httpResource } from '@angular/common/http'
import { environment } from '../../environments/environment'
import { Profession, ProfessionType } from './catalog'

export const MAX_PRIMARY_PROFESSIONS = 2
export const MIN_SKILL_LEVEL = 1
export const MAX_SKILL_LEVEL = 300

export interface CharacterProfession {
    characterId: number
    professionId: number
    skillLevel: number
    profession: Profession
}

export interface ProfessionOption {
    id: number
    name: string
    type: ProfessionType
    disabled: boolean
}

export function countPrimary(known: CharacterProfession[]): number {
    return known.filter((link) => link.profession.type === 'principal').length
}

export function buildProfessionOptions(catalog: Profession[], known: CharacterProfession[]): ProfessionOption[] {
    const knownIds = new Set(known.map((link) => link.professionId))
    const primaryFull = countPrimary(known) >= MAX_PRIMARY_PROFESSIONS

    return catalog
        .filter((profession) => !knownIds.has(profession.id))
        .map((profession) => ({
            id: profession.id,
            name: profession.name,
            type: profession.type,
            disabled: profession.type === 'principal' && primaryFull,
        }))
}

@Injectable({ providedIn: 'root' })
export class CharacterProfessionService {

    private http = inject(HttpClient)
    private url = `${environment.apiUrl}/characters`

    forCharacter(characterId: Signal<number>) {
        return httpResource<CharacterProfession[]>(
            () => `${this.url}/${characterId()}/professions`,
            { defaultValue: [] },
        )
    }

    set(characterId: number, professionId: number, skillLevel: number) {
        return this.http.put<CharacterProfession>(
            `${this.url}/${characterId}/professions/${professionId}`,
            { skillLevel },
        )
    }

    remove(characterId: number, professionId: number) {
        return this.http.delete<void>(`${this.url}/${characterId}/professions/${professionId}`)
    }
}