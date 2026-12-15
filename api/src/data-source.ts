import { DataSource } from 'typeorm'
import { Faction } from './entities/Faction.js'
import { Race } from './entities/Race.js'
import { WowClass } from './entities/WowClass.js'
import { RuleSet } from './entities/RuleSet.js'
import { Profession } from './entities/Profession.js'
import { Guild } from './entities/Guild.js'
import { User } from './entities/User.js'
import { Character } from './entities/Character.js'
import { CharacterProfession } from './entities/CharacterProfession.js'

// Le DataSource est la "porte d'entrée" vers Postgres : il sait COMMENT se connecter (host, user...) et QUELLES entités/migrations existent.
// Tout passera par lui : repositories, migrations, requêtes.
export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.PG_HOST!,
    port: Number(process.env.PG_PORT!),
    username: process.env.PG_USER!,
    password: process.env.PG_PASSWORD!,
    database: process.env.PG_DATABASE!,

    // Jamais true : TypeORM modifierait le schéma tout seul à chaque démarrage pour coller aux entités, et pourrait supprimer des colonnes (donc des données).
    // C'est le rôle des migrations, qu'on écrit et relit nous-mêmes.
    synchronize: false,

    logging: false,

    entities: [Faction, Race, WowClass, RuleSet, Profession, Guild, User, Character, CharacterProfession],

    // Où trouver les migrations, et les appliquer automatiquement au démarrage.
    migrations: ['src/migrations/*.ts'],
    migrationsRun: true,
})