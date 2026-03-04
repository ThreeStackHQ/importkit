import { NextRequest, NextResponse } from 'next/server';
import { db, importSessions } from '@importkit/db';
import { eq, and } from 'drizzle-orm';
import { authenticateApiKey } from '@/lib/auth-api';
import { withCors, corsOptions } from '@/lib/cors';
import { Queue } from 'bullmq';
import path from 'path';
import { writeFile, mkdtemp } from 'fs/promises';
import os from 'os';

const ALLOWED_EXTS = ['.csv', '.xlsx', '.xls'];
const MAX_SIZE = 50 * 1024 * 1024;

const uploadWindows = new Map<string, number[]>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const window = uploadWindows.get(key) ?? [];
  const filtered = window.filter((t) => now - t < 3600000);
  if (filtered.length >= 10) return false;
  filtered.push(now);
  uploadWindows.set(key, filtered);
  return true;
}

function getQueue(): Queue {
  return new Queue('import-file', {
    connection: {
      host: process.env.REDIS_HOST ?? 'localhost',
      port: parseInt(process.env.REDIS_PORT ?? '6379'),
    },
  });
}

export async function OPTIONS(): Promise<NextResponse> {
  return corsOptions();
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return withCors(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    );
  }

  if (!checkRateLimit(auth.workspaceId)) {
    return withCors(
      NextResponse.json(
        { error: 'Rate limit exceeded: 10 uploads/hr' },
        { status: 429 },
      ),
    );
  }

  const [session] = await db()
    .select()
    .from(importSessions)
    .where(
      and(
        eq(importSessions.id, params.id),
        eq(importSessions.workspaceId, auth.workspaceId),
      ),
    )
    .limit(1);
  if (!session) {
    return withCors(
      NextResponse.json({ error: 'Session not found' }, { status: 404 }),
    );
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return withCors(
      NextResponse.json({ error: 'No file provided' }, { status: 400 }),
    );
  }

  if (file.size > MAX_SIZE) {
    return withCors(
      NextResponse.json(
        { error: 'File too large (max 50MB)' },
        { status: 413 },
      ),
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTS.includes(ext)) {
    return withCors(
      NextResponse.json(
        { error: 'Invalid file type. Accept: .csv, .xlsx, .xls' },
        { status: 400 },
      ),
    );
  }

  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'importkit-'));
  const filePath = path.join(tmpDir, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  await db()
    .update(importSessions)
    .set({ fileName: file.name, fileSize: file.size, status: 'processing' })
    .where(eq(importSessions.id, params.id));

  const queue = getQueue();
  await queue.add('import-file', {
    sessionId: params.id,
    filePath,
    fileName: file.name,
    schema: session.schema,
    webhookUrl: session.webhookUrl,
    delimiter: session.delimiter ?? ',',
  });
  await queue.close();

  return withCors(NextResponse.json({ message: 'processing' }));
}
