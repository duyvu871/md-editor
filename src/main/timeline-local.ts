import chokidar from 'chokidar'
import { diff_match_patch } from 'diff-match-patch'
import crypto from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { getLastContentFor, saveTimelineEvent } from './timeline-store'

const dmp = new diff_match_patch()

export function watchFileForLocalHistory(absPath: string) {
    const watcher = chokidar.watch(absPath, { ignoreInitial: true, awaitWriteFinish: true })
    watcher.on('change', async (path) => {
        try {
            const now = Date.now()
            const next = await readFile(path, 'utf8')
            const prev = await getLastContentFor(path)
            const patch = dmp.patch_toText(dmp.patch_make(prev ?? '', next))
            const baseHash = crypto.createHash('sha1').update(prev ?? '').digest('hex')
            await saveTimelineEvent({
                id: crypto.randomUUID(),
                filePath: path,
                kind: 'local',
                ts: now,
                baseHash,
                patch
            })
        } catch (e) {
            console.error('local history watcher error:', e)
        }
    })
    return watcher
}
