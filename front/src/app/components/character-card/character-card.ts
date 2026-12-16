import { Component, computed, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { Character } from '../../services/character'
import { slugify } from '../../utils/slug'

@Component({
    selector: 'app-character-card',
    imports: [RouterLink],
    templateUrl: './character-card.html',
    styleUrl: './character-card.scss',
})
export class CharacterCard {

    readonly character = input.required<Character>()

    readonly factionClass = computed(() => slugify(this.character().race.faction.name))

    readonly classSlug = computed(() => slugify(this.character().wowClass.name))
}