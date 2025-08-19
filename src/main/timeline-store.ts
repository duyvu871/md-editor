import { diff_match_patch } from 'diff-match-patch'
import { getPrisma } from './db'

export type TimelineEvent = {
    id: string
    filePath: string
    kind: 'local' | 'git'
    ts: number
    meta?: { message?: string; author?: string; sha?: string }
    baseHash?: string
    patch?: string
}

export async function saveTimelineEvent(e: TimelineEvent) {
    const prisma = getPrisma() as any
    const note = await prisma.note.findFirst({ where: { path: e.filePath } })
    await prisma.timelineEvent.create({
        data: {
            filePath: e.filePath,
            kind: e.kind,
            ts: new Date(e.ts),
            metaMessage: e.meta?.message,
            metaAuthor: e.meta?.author,
            sha: e.meta?.sha,
            baseHash: e.baseHash,
            patch: e.patch,
            noteId: note?.id
        }
    })
}

export async function getLocalEvents(filePath: string): Promise<TimelineEvent[]> {
    const prisma = getPrisma() as any
    const rows = await prisma.timelineEvent.findMany({ where: { filePath }, orderBy: { ts: 'asc' } })
    return rows.map((r) => ({
        id: r.id,
        filePath: r.filePath,
        kind: (r.kind as any),
        ts: r.ts.getTime(),
        meta: { message: r.metaMessage ?? undefined, author: r.metaAuthor ?? undefined, sha: r.sha ?? undefined },
        baseHash: r.baseHash ?? undefined,
        patch: r.patch ?? undefined
    }))
}

export async function getLastContentFor(filePath: string): Promise<string> {
    const events = await getLocalEvents(filePath)
    let content = ''
    for (const e of events) {
        if (e.kind === 'local' && e.patch) {
            const [patched] = new diff_match_patch().patch_apply(new diff_match_patch().patch_fromText(e.patch), content)
            content = patched
        }
    }
    return content
}

export async function getContentAtEvent(filePath: string, eventId: string): Promise<string> {
    const events = await getLocalEvents(filePath)
    let content = ''
    for (const e of events) {
        if (e.kind === 'local' && e.patch) {
            const [patched] = new diff_match_patch().patch_apply(new diff_match_patch().patch_fromText(e.patch), content)
            content = patched
        }
        if (e.id === eventId) break
    }
    return content
}
