import { PrismaClient } from '@prisma/client'
import { app } from 'electron'
import fs from 'fs'
import path from 'path'

let prisma: PrismaClient | null = null

export function getPrisma() {
    if (!prisma) {
        // Point SQLite to a stable location in production builds
        const isProd = !!app?.isPackaged
        const userDataDir = isProd ? app.getPath('userData') : path.resolve(process.cwd(), 'prisma')
        const dbPath = path.join(userDataDir, 'dev.db')

        if (isProd) {
            try {
                if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true })
                if (!fs.existsSync(dbPath)) {
                    // Copy a bundled template DB on first run if available
                    const candidatePaths = [
                        path.join(process.resourcesPath, 'prisma', 'dev.db'),
                        path.join(process.resourcesPath, 'app.asar.unpacked', 'prisma', 'dev.db')
                    ]
                    const template = candidatePaths.find(p => fs.existsSync(p))
                    if (template) {
                        fs.copyFileSync(template, dbPath)
                    } else {
                        // If no template, create an empty file; schema will be created on first migration if used
                        fs.writeFileSync(dbPath, '')
                    }
                }
            } catch (e) {
                // best-effort; continue
            }
        } else {
            // dev: ensure prisma/dev.db exists to match datasource
            const devDir = path.dirname(dbPath)
            if (!fs.existsSync(devDir)) fs.mkdirSync(devDir, { recursive: true })
            if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, '')
        }

        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: `file:${dbPath}`
                }
            }
        })
    }
    return prisma
}

export async function disconnectPrisma() {
    if (prisma) {
        await prisma.$disconnect()
        prisma = null
    }
}
