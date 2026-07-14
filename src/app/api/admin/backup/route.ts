import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const BACKUP_DIR = path.join(process.cwd(), 'backups');

// Prisma résout le chemin SQLite relatif au dossier du schéma (prisma/).
// On teste plusieurs emplacements pour rester robuste.
const DB_CANDIDATES = [
  path.join(process.cwd(), 'prisma', 'database', 'restaurant.db'),
  path.join(process.cwd(), 'database', 'restaurant.db'),
];

async function findDb(): Promise<string | null> {
  for (const candidate of DB_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      /* suivant */
    }
  }
  return null;
}

async function ensureDir() {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
}

// GET /api/admin/backup — Liste des sauvegardes
export async function GET() {
  try {
    await ensureDir();
    const files = await fs.readdir(BACKUP_DIR);
    const backups = await Promise.all(
      files
        .filter((f) => f.endsWith('.db'))
        .map(async (f) => {
          const stat = await fs.stat(path.join(BACKUP_DIR, f));
          return { name: f, size: stat.size, createdAt: stat.mtime };
        })
    );
    backups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json(backups);
  } catch (error) {
    console.error('Backup list error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/admin/backup — Crée une sauvegarde de la base
export async function POST() {
  try {
    await ensureDir();

    const dbPath = await findDb();
    if (!dbPath) {
      return NextResponse.json({ error: 'Base de données introuvable' }, { status: 404 });
    }

    const now = new Date();
    const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const name = `backup-${stamp}.db`;
    await fs.copyFile(dbPath, path.join(BACKUP_DIR, name));

    const stat = await fs.stat(path.join(BACKUP_DIR, name));
    return NextResponse.json(
      { name, size: stat.size, createdAt: stat.mtime },
      { status: 201 }
    );
  } catch (error) {
    console.error('Backup create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
