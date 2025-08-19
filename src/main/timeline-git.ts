import crypto from 'node:crypto'
import path from 'node:path'
import simpleGit from 'simple-git'
import { saveTimelineEvent } from './timeline-store'

export async function loadGitHistory(repoRoot: string, absFile: string) {
    const rel = path.relative(repoRoot, absFile).replace(/\\/g, '/')
    const git = simpleGit(repoRoot)
    const logs = await git.log({ file: rel, '--': null as any })
    for (const l of logs.all) {
        await saveTimelineEvent({
            id: crypto.randomUUID(),
            filePath: absFile,
            kind: 'git',
            ts: new Date(l.date).getTime(),
            meta: { sha: l.hash, author: l.author_name, message: l.message }
        })
    }
}
