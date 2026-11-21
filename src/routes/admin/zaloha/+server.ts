import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { UPLOADS_DIR } from '$app/env/private';
import { requireAdmin } from '../../../lib/server/auth';
import { prisma } from '../../../lib/server/db';
import type { RequestHandler } from './$types';

// Streams one .tar.gz with a consistent copy of the database and every uploaded file.
// Restore by unpacking it into the persistent volume: app.db to /data/app.db, uploads/ to /data/uploads
export const GET: RequestHandler = async ({ locals }) => {
	requireAdmin(locals);

	// Staging folder holds the database copy plus a link to the uploads, so the archive has a fixed layout
	const staging = await mkdtemp(join(tmpdir(), 'backup-'));

	try {
		// VACUUM INTO writes a consistent snapshot even while the site is saving, unlike copying the live file.
		// The path comes from mkdtemp, so it contains no quote characters
		await prisma.$executeRawUnsafe(`VACUUM INTO '${join(staging, 'app.db')}'`);

		await mkdir(UPLOADS_DIR, { recursive: true });
		await symlink(resolve(UPLOADS_DIR), join(staging, 'uploads'));
	} catch (error) {
		await rm(staging, { recursive: true, force: true });
		throw error;
	}

	// -h follows the uploads link, so the files themselves go into the archive
	const tar = spawn('tar', ['-czh', '-f', '-', '-C', staging, 'app.db', 'uploads'], {
		stdio: ['ignore', 'pipe', 'inherit']
	});
	tar.on('close', () => rm(staging, { recursive: true, force: true }));

	const date = new Date().toISOString().slice(0, 10);

	return new Response(Readable.toWeb(tar.stdout) as ReadableStream, {
		headers: {
			'Content-Type': 'application/gzip',
			'Content-Disposition': `attachment; filename="beh-zubrohlava-zaloha-${date}.tar.gz"`,
			'Cache-Control': 'no-store'
		}
	});
};
