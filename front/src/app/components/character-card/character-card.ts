import { Component, computed, input } from '@angular/core'
import { Character } from '../../services/character'

@Component({
    selector: 'app-character-card',
    templateUrl: './character-card.html',
    styleUrl: './character-card.scss',
})
export class CharacterCard {

    readonly character = input.required<Character>()

    readonly factionClass = computed(() =>
        this.character().race.faction.name === 'Alliance' ? 'alliance' : 'horde',
    )
}