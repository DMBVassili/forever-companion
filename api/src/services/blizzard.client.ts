import { createClient } from '@pinta365/blizzard_api'

export const blizzard = createClient({
    region: 'eu',
    locale: 'fr_FR',
    clientId: process.env.BLIZZARD_CLIENT_ID!,
    clientSecret: process.env.BLIZZARD_CLIENT_SECRET!,
})