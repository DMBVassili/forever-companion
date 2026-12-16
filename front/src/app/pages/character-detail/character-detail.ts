import { Component, computed, effect, inject, input, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { CharacterService } from '../../services/character'
import { CatalogService } from '../../services/catalog'
import { apiErrorMessage } from '../../services/auth'
import {
    CharacterProfessionService,
    MAX_PRIMARY_PROFESSIONS,
    MAX_SKILL_LEVEL,
    MIN_SKILL_LEVEL,
    buildProfessionOptions,
    countPrimary,
} from '../../services/character-profession'
import { CharacterCard } from '../../components/character-card/character-card'

@Component({
    selector: 'app-character-detail',
    imports: [ReactiveFormsModule, RouterLink, CharacterCard],
    templateUrl: './character-detail.html',
    styleUrl: './character-detail.scss',
})
export class CharacterDetail {

    private characterService = inject(CharacterService)
    private professionService = inject(CharacterProfessionService)
    private catalog = inject(CatalogService)
    private router = inject(Router)
    private fb = inject(NonNullableFormBuilder)

    readonly id = input.required<string>()
    readonly characterId = computed(() => Number(this.id()))

    readonly character = this.characterService.byId(this.characterId)
    readonly professions = this.professionService.forCharacter(this.characterId)
    readonly catalogProfessions = this.catalog.professions()

    readonly notFound = computed(() => {
        const error = this.character.error()
        return error instanceof HttpErrorResponse && error.status === 404
    })

    readonly knownProfessions = computed(() =>
        this.professions.hasValue() ? this.professions.value() : [],
    )

    readonly primaryCount = computed(() => countPrimary(this.knownProfessions()))

    readonly professionOptions = computed(() =>
        buildProfessionOptions(
            this.catalogProfessions.hasValue() ? this.catalogProfessions.value() : [],
            this.knownProfessions(),
        ),
    )

    readonly maxPrimary = MAX_PRIMARY_PROFESSIONS
    readonly minSkill = MIN_SKILL_LEVEL
    readonly maxSkill = MAX_SKILL_LEVEL

    readonly editForm = this.fb.group({
        name: ['', [Validators.required, Validators.pattern(/^\p{L}{2,12}$/u)]],
        level: [1, [Validators.required, Validators.min(1), Validators.max(60)]],
    })

    readonly addForm = this.fb.group({
        professionId: [null as number | null, Validators.required],
        skillLevel: [1, [Validators.required, Validators.min(MIN_SKILL_LEVEL), Validators.max(MAX_SKILL_LEVEL)]],
    })

    readonly saving = signal(false)
    readonly editError = signal<string | null>(null)
    readonly confirmingDelete = signal(false)
    readonly deleteError = signal<string | null>(null)
    readonly professionError = signal<string | null>(null)

    constructor() {
        effect(() => {
            if (!this.character.hasValue()) return
            const { name, level } = this.character.value()
            this.editForm.setValue({ name, level })
            this.editForm.markAsPristine()
        })
    }

    save(): void {
        if (this.editForm.invalid) {
            this.editForm.markAllAsTouched()
            return
        }
        this.saving.set(true)
        this.editError.set(null)

        this.characterService.update(this.characterId(), this.editForm.getRawValue()).subscribe({
            next: () => {
                this.character.reload()
                this.saving.set(false)
            },
            error: (error: unknown) => {
                this.editError.set(apiErrorMessage(error))
                this.saving.set(false)
            },
        })
    }

    askDelete(): void {
        this.deleteError.set(null)
        this.confirmingDelete.set(true)
    }

    cancelDelete(): void {
        this.confirmingDelete.set(false)
    }

    confirmDelete(): void {
        this.characterService.remove(this.characterId()).subscribe({
            next: () => this.router.navigateByUrl('/characters'),
            error: (error: unknown) => {
                this.deleteError.set(apiErrorMessage(error))
                this.confirmingDelete.set(false)
            },
        })
    }

    addProfession(): void {
        if (this.addForm.invalid) {
            this.addForm.markAllAsTouched()
            return
        }
        const { professionId, skillLevel } = this.addForm.getRawValue()
        if (professionId === null) return

        this.setProfession(professionId, skillLevel, () => this.addForm.reset())
    }

    saveLevel(professionId: number, skillLevel: number): void {
        if (!Number.isInteger(skillLevel) || skillLevel < MIN_SKILL_LEVEL || skillLevel > MAX_SKILL_LEVEL) {
            this.professionError.set(`Le niveau doit être un entier entre ${MIN_SKILL_LEVEL} et ${MAX_SKILL_LEVEL}.`)
            return
        }
        this.setProfession(professionId, skillLevel)
    }

    removeProfession(professionId: number): void {
        this.professionError.set(null)
        this.professionService.remove(this.characterId(), professionId).subscribe({
            next: () => this.professions.reload(),
            error: (error: unknown) => this.professionError.set(apiErrorMessage(error)),
        })
    }

    private setProfession(professionId: number, skillLevel: number, onSuccess?: () => void): void {
        this.professionError.set(null)
        this.professionService.set(this.characterId(), professionId, skillLevel).subscribe({
            next: () => {
                this.professions.reload()
                onSuccess?.()
            },
            error: (error: unknown) => this.professionError.set(apiErrorMessage(error)),
        })
    }
}