export interface LocalEntry {
    id: number
    name: string
}

export interface RemoteEntry {
    id: number
    name: string | null
}

export interface MatchedEntry {
    localId: number
    localName: string
    blizzardId: number
    blizzardName: string | null
    manual: boolean
}

export interface AmbiguousEntry {
    localName: string
    candidates: RemoteEntry[]
}

export interface MatchReport {
    matched: MatchedEntry[]
    ambiguous: AmbiguousEntry[]
    onlyLocal: LocalEntry[]
    onlyRemote: RemoteEntry[]
}

export function normalizeName(name: string): string {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
}

export function matchByName(
    local: LocalEntry[],
    remote: RemoteEntry[],
    manualIds: Record<string, number> = {},
): MatchReport {
    const remoteById = new Map(remote.map((entry) => [entry.id, entry]))
    const remoteByName = new Map<string, RemoteEntry[]>()
    for (const entry of remote) {
        if (entry.name === null) continue
        const key = normalizeName(entry.name)
        remoteByName.set(key, [...(remoteByName.get(key) ?? []), entry])
    }

    const report: MatchReport = { matched: [], ambiguous: [], onlyLocal: [], onlyRemote: [] }
    const usedRemoteIds = new Set<number>()

    for (const entry of local) {
        const manualId = manualIds[entry.name]
        const manualMatch = manualId === undefined ? undefined : remoteById.get(manualId)
        if (manualMatch) {
            report.matched.push({ localId: entry.id, localName: entry.name, blizzardId: manualMatch.id, blizzardName: manualMatch.name, manual: true })
            usedRemoteIds.add(manualMatch.id)
            continue
        }

        const candidates = remoteByName.get(normalizeName(entry.name)) ?? []
        const [single] = candidates
        if (candidates.length === 1 && single) {
            report.matched.push({ localId: entry.id, localName: entry.name, blizzardId: single.id, blizzardName: single.name, manual: false })
            usedRemoteIds.add(single.id)
        } else if (candidates.length > 1) {
            report.ambiguous.push({ localName: entry.name, candidates })
        } else {
            report.onlyLocal.push(entry)
        }
    }

    report.onlyRemote = remote.filter((entry) => !usedRemoteIds.has(entry.id))
    return report
}