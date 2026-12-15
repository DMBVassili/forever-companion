import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { QueryFailedError } from 'typeorm'
import { AppDataSource } from '../data-source.js'
import { User } from '../entities/User.js'
import { validateRegistration, normalizeEmail } from '../components/registration-rules.js'
import { BadRequestError, ConflictError, UnauthorizedError, ValidationError } from '../middlewares/errors.js'
import type { TokenPayload } from '../middlewares/authenticate.js'

// Coût du hash : 10 = 2^10 tours. Plus c'est haut, plus c'est lent à calculer, pour nous comme pour un attaquant.
const SALT_ROUNDS = 10

// Hash "leurre" : utilisé quand l'email n'existe pas (voir signin)
const DUMMY_HASH = bcrypt.hashSync('leurre-anti-enumeration', SALT_ROUNDS)

export class AuthenticateService {

    private repository = AppDataSource.getRepository(User)

    signup = async (email: unknown, pseudo: unknown, password: unknown) => {
        // 1. Règles métier (composant pur)
        const result = validateRegistration({ email, pseudo, password })
        if (!result.valid) throw new ValidationError(result.errors.join(' '))
        const data = result.data

        // 2. Unicité : un seul aller-retour en base pour les deux champs (where en tableau = OR)
        const existing = await this.repository.findOne({
            where: [{ email: data.email }, { pseudo: data.pseudo }],
        })
        if (existing) {
            throw new ConflictError(existing.email === data.email ? 'Email déjà utilisé' : 'Pseudo déjà utilisé')
        }

        // 3. Hash : on ne stocke JAMAIS le mot de passe en clair
        const user = this.repository.create({
            email: data.email,
            pseudo: data.pseudo,
            passwordHash: await bcrypt.hash(data.password, SALT_ROUNDS),
        })

        // 4. Enregistrement
        let saved: User
        try {
            saved = await this.repository.save(user)
        } catch (error) {
            // Deux inscriptions simultanées peuvent passer l'étape 2 en même temps.
            // C'est alors la contrainte UNIQUE de Postgres qui bloque (code 23505) :
            // on la traduit en 409 au lieu de laisser une 500.
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
                throw new ConflictError('Email ou pseudo déjà utilisé')
            }
            throw error
        }

        // 5. save() renvoie l'objet AVEC le hash (select: false ne protège que les lectures).
        // La déstructuration sépare le hash du reste ; on ne renvoie que le reste.
        const { passwordHash: _hash, ...safeUser } = saved
        return safeUser
    }

    signin = async (email: unknown, password: unknown) => {
        if (typeof email !== 'string' || typeof password !== 'string') {
            throw new BadRequestError('Email et mot de passe requis')
        }

        // select: false sur passwordHash -> on le demande EXPLICITEMENT, ici seulement
        const user = await this.repository.findOne({
            where: { email: normalizeEmail(email) },
            select: { id: true, passwordHash: true },
        })

        // Anti-énumération :
        // - même erreur pour "email inconnu" et "mauvais mot de passe" ;
        // - bcrypt.compare est exécuté DANS LES DEUX CAS (avec le hash leurre si l'email n'existe pas), sinon la réponse "email inconnu" serait plus rapide, et la différence de temps trahirait l'information.
        const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
        if (!user || !passwordOk) throw new UnauthorizedError('Identifiants invalides')

        // Le strict minimum dans le token : l'id. Il est lisible par tous (signé, pas chiffré).
        const payload: TokenPayload = { id: user.id }
        const token = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' })
        return { token }
    }
}