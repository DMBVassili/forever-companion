import { Component, computed, inject, signal } from '@angular/core'
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { CharacterService } from '../../services/character'
import { CatalogService } from '../../services/catalog'
import { apiErrorMessage } from '../../services/auth'
import { CharacterCard } from '../../components/character-card/character-card'

@Component({
    selector: 'app-characters',
    imports: [ReactiveFormsModule, CharacterCard],
    templateUrl: './characters.html',
    styleUrl: './characters.scss',
})
export class Characters {

    private characterService = inject(CharacterService)
    private catalog = inject(CatalogService)
    private fb = inject(NonNullableFormBuilder)

    readonly characters = this.characterService.mine()
    readonly races = this.catalog.races()
    readonly ruleSets = this.catalog.ruleSets()

    readonly importForm = this.fb.group({
        name: ['', Validators.required],
        surname: ['', Validators.required],
    })

    readonly importing = signal(false)
    readonly importError = signal<string | null>(null)
    readonly importMessage = signal<string | null>(null)

    readonly form = this.fb.group({
        name: ['', [Validators.required, Validators.pattern(/^\p{L}{2,12}$/u)]],
        level: [1, [Validators.required, Validators.min(1), Validators.max(60)]],
        ruleSetId: [null as number | null, Validators.required],
        raceId: [null as number | null, Validators.required],
        wowClassId: [{ value: null as number | null, disabled: true }, Validators.required],
    })

    private readonly selectedRaceId = toSignal(this.form.controls.raceId.valueChanges, { initialValue: null })

    readonly availableClasses = this.catalog.classesForRace(this.selectedRaceId)

    readonly catalogUnavailable = computed(() =>
        Boolean(this.races.error() || this.ruleSets.error() || this.availableClasses.error()),
    )

    readonly apiError = signal<string | null>(null)
    readonly submitting = signal(false)

    constructor() {
        this.form.controls.raceId.valueChanges
            .pipe(takeUntilDestroyed())
            .subscribe((raceId) => {
                const classControl = this.form.controls.wowClassId
                classControl.reset(null)
                if (raceId === null) classControl.disable()
                else classControl.enable()
            })
    }

    importCharacter(): void {
        if (this.importForm.invalid) {
            this.importForm.markAllAsTouched()
            return
        }
        this.importing.set(true)
        this.importError.set(null)
        this.importMessage.set(null)

        this.characterService.importFromBlizzard(this.importForm.getRawValue()).subscribe({
            next: (response) => {
                const character = response.body
                if (character) {
                    const action = response.status === 201 ? 'importé' : 'mis à jour'
                    const count = character.professions?.length ?? 0
                    const professionsText = count === 0 ? 'sans métier' : `avec ${count} métier${count > 1 ? 's' : ''}`
                    this.importMessage.set(`${character.name} ${action} (niveau ${character.level}) ${professionsText}.`)
                } else {
                    this.importMessage.set('Import terminé.')
                }
                this.characters.reload()
                this.importForm.reset()
                this.importing.set(false)
            },
            error: (error: unknown) => {
                this.importError.set(apiErrorMessage(error))
                this.importing.set(false)
            },
        })
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched()
            return
        }
        const { name, level, raceId, wowClassId, ruleSetId } = this.form.getRawValue()
        if (raceId === null || wowClassId === null || ruleSetId === null) return

        this.submitting.set(true)
        this.apiError.set(null)

        this.characterService.create({ name, level, raceId, wowClassId, ruleSetId }).subscribe({
            next: () => {
                this.characters.reload()
                this.form.reset()
                this.submitting.set(false)
            },
            error: (error: unknown) => {
                this.apiError.set(apiErrorMessage(error))
                this.submitting.set(false)
            },
        })
    }
}