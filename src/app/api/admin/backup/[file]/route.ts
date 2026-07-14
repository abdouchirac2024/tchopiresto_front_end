import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const BACKUP_DIR = path.join(process.cwd(), 'backups');

type Ctx = { params: Promise<{ file: string }> };

/** N'autorise que les noms de sauvegarde attendus (anti path-traversal). */
function safeName(file: string): string | null {
  const base = path.basename(file);
  if (base !== file) return null;
  if (!/^backup-[\w-]+\.db$/.test(base)) return null;
  return base;
}

// GET /api/admin/backup/[file] — Télécharger une sauvegarde
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { file } = await params;
    const name = safeName(file);
    if (!name) return NextResponse.json({ error: 'Nom invalide' }, { status: 400 });

    const full = path.join(BACKUP_DIR, name);
    const buffer = await fs.readFile(full);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Content-Length': String(buffer.length),
      },
    });
  } catch (error) {
    console.error('Backup download error:', error);
    return NextResponse.json({ error: 'Sauvegarde introuvable' }, { status: 404 });
  }
}

// DELETE /api/admin/backup/[file]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { file } = await params;
    const name = safeName(file);
    if (!name) return NextResponse.json({ error: 'Nom invalide' }, { status: 400 });

    await fs.unlink(path.join(BACKUP_DIR, name));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Backup delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
